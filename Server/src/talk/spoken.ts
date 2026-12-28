import { OTHER_FORMS } from "../vocab/forms.js";
import { CURRICULUM_PHRASES } from "./curriculum.js";
import type { Word } from "../vocab/types.js";
import { WORDS } from "../vocab/words.js";
import { simplifyRomaji, toRomaji } from "./romaji.js";
import { questionAsked, repeatsQuestion } from "./scenes.js";
import type { TalkTurn } from "./store.js";

/** Raise this when matching changes, so conversations already saved are read again. */
export const SPOKEN_MATCH_VERSION = 11;

// Verbs and adjectives rarely appear in their dictionary form when spoken, so each also matches by the
// stems its common forms start with: 行き(ます), 行っ(て), 行か(ない), 食べ(ます), 高く, 高かっ(た).
const GODAN_I: Record<string, string> = { う: "い", く: "き", ぐ: "ぎ", す: "し", つ: "ち", ぬ: "に", ぶ: "び", む: "み", る: "り" };
const GODAN_TE: Record<string, string> = { う: "っ", つ: "っ", る: "っ", く: "い", ぐ: "い", す: "し", ぬ: "ん", ぶ: "ん", む: "ん" };
const GODAN_A: Record<string, string> = { う: "わ", く: "か", ぐ: "が", す: "さ", つ: "た", ぬ: "な", ぶ: "ば", む: "ま", る: "ら" };
const KANJI = /^[\u3400-\u9fff\uf900-\ufaff々]$/;
const HAS_KANJI = /[\u3400-\u9fff\uf900-\ufaff々]/;
// A stem written only in kana this short, like すか from すく, turns up inside other words.
const MIN_KANA_STEM_LENGTH = 3;
// Kana readings this short turn up inside too many other words to mean anything on their own.
const MIN_READING_LENGTH = 3;
// Endings that are also some rare word's reading, as ました is 真下's. とって is in とっても, and is also 取っ手's. 何で is nearly always 何ですか, and したい is 死体's.
const GRAMMAR_ENDINGS = new Set(["ました", "ません", "ましょう", "でした", "でしょう", "だった", "ですか", "ですね", "ですよ", "とって", "何で", "したい"]);

function stems(spelling: string, pos: string): string[] {
  const base = spelling.slice(0, -1);
  const last = spelling.slice(-1);
  if (pos.startsWith("v1") || pos === "vk") return [base];
  if (pos.startsWith("v5")) {
    const forms = [GODAN_I[last], GODAN_TE[last], GODAN_A[last]].filter((ending): ending is string => Boolean(ending)).map((ending) => base + ending);
    // 行く is the one godan verb with a different て form: 行って.
    if (pos === "v5k-s") forms.push(`${base}っ`);
    return forms;
  }
  if (pos === "adj-ix") return [`${spelling.slice(0, -2)}よく`, `${spelling.slice(0, -2)}よかっ`];
  if (pos === "adj-i") return [`${base}く`, `${base}かっ`];
  return [];
}

/** Too short to count on its own: anything one character long except a kanji, like 目 or 水. */
function usable(form: string): boolean {
  return form.length > 1 || KANJI.test(form);
}

// 甘い is also a rare way to write うまい, but it's 甘い's own spelling, so it only means that.
const DICTIONARY_SPELLINGS = new Set(WORDS.map((word) => word.word));

function spellingsOf(word: Word): string[] {
  // 今日は is also how こんにちは can be written, but said aloud it's nearly always 今日 and は.
  const others = (OTHER_FORMS[word.id] ?? []).filter((form) => !form.endsWith("は") && !DICTIONARY_SPELLINGS.has(form));
  const spellings = [word.word, ...others];
  if (word.reading !== word.word && word.reading.length >= MIN_READING_LENGTH) spellings.push(word.reading);
  return spellings.filter((spelling) => !GRAMMAR_ENDINGS.has(spelling));
}

function buildForms(): { forms: Map<string, string>; longest: number } {
  const forms = new Map<string, string>();
  // WORDS runs from most to least common, so a form two words share goes to the commoner one:
  // 行き is far more often 行きます than the noun 行き.
  for (const word of WORDS) {
    for (const spelling of spellingsOf(word)) {
      const stemmed = stems(spelling, word.pos).filter((stem) => HAS_KANJI.test(stem) || stem.length >= MIN_KANA_STEM_LENGTH);
      for (const form of [spelling, ...stemmed]) if (usable(form) && !GRAMMAR_ENDINGS.has(form) && !forms.has(form)) forms.set(form, word.id);
    }
  }
  const longest = Math.max(...[...forms.keys()].map((form) => form.length));
  return { forms, longest };
}

let cached: ReturnType<typeof buildForms> | undefined;

/** The ids of the vocabulary words in some Japanese, matching the longest word at each point. */
export function wordsIn(text: string): string[] {
  cached ??= buildForms();
  const { forms, longest } = cached;
  const found = new Set<string>();
  let index = 0;
  // A kanji no word started with belongs to a word that isn't in the list, so the kanji after it does
  // too: in 頑張って, 頑張る isn't listed, and 張って isn't 張る.
  let insideUnknownWord = false;
  while (index < text.length) {
    let matched = 0;
    for (let length = Math.min(longest, text.length - index); length > 0; length--) {
      const id = forms.get(text.slice(index, index + length));
      if (id) {
        if (!(insideUnknownWord && KANJI.test(text[index]!))) found.add(id);
        matched = length;
        break;
      }
    }
    insideUnknownWord = !matched && KANJI.test(text[index]!);
    index += matched || 1;
  }
  return [...found];
}

// "What does saikin mean?", "I was asking what that word meant", 暇はどういう意味ですか. The transcript often
// garbles どういう, so 意味 alone is enough. "X means Y" is them telling her, not asking.
const ASKS_MEANING = /\bwhat\b.*\b(?:mean|meant|meaning)\b|\bmeaning of\b|意味/i;
// Any sign they didn't follow her, including asking her to say it again. もう一度お願いします is often misheard,
// as 有料お願いします or 一郎お願いします, so its ending is enough.
const LOST =
  /\bwhat (?:were|are|did) you\b|\bwhat (?:sentence|question)\b|\b(?:don't|didn't|do not|can't|cannot) understand\b|\btrouble understanding\b|(?<!まだ)(?:分|わ)かりません|(?:分|わ)からない|もう一度|(?<!よろしく)お願いします/i;

function learnerText(turns: readonly TalkTurn[]): string {
  // Repeating a word to ask what it means isn't using it.
  return turns.filter((turn) => turn.role === "learner" && !ASKS_MEANING.test(turn.text)).map((turn) => turn.text).join("\n");
}

/** The vocabulary words the learner said in one conversation. Her lines don't count. */
export function wordsSaid(turns: readonly TalkTurn[]): string[] {
  return wordsIn(learnerText(turns));
}

// How far back a word they ask about can be, when the transcript spells it in Latin letters.
const ASKED_ABOUT_TURNS = 6;
// English words in these questions that are also how a Japanese word sounds.
const ENGLISH_NOT_ROMAJI = new Set(["are", "made", "same", "sore", "the", "that", "what", "does", "mean"]);

/** Words written in Latin letters, as in "What does saikin mean?", found among words that just came up. */
function idsInRomaji(text: string, recent: readonly string[]): string[] {
  const tokens = new Set(
    (text.toLowerCase().match(/[a-zāīūēō]{3,}/g) ?? []).filter((token) => !ENGLISH_NOT_ROMAJI.has(token)).map(simplifyRomaji),
  );
  wordsById ??= new Map(WORDS.map((word) => [word.id, word]));
  return recent.filter((id) => tokens.has(toRomaji(wordsById!.get(id)!.reading)));
}
let wordsById: Map<string, Word> | undefined;

/**
 * The words they asked her the meaning of: named in their question, in either script, or else the one
 * word her answer explains. These are the words they most need to be taught.
 */
export function idsAsked(turns: readonly TalkTurn[]): string[] {
  const asked = new Set<string>();
  turns.forEach((turn, index) => {
    if (turn.role !== "learner" || !ASKS_MEANING.test(turn.text)) return;
    const recent = wordsIn(turns.slice(Math.max(0, index - ASKED_ABOUT_TURNS), index).map((line) => line.text).join("\n"));
    const question = turn.text.replace(/(?:とは|と|って|は)?(?:どう|もう)?(?:いう|言う)?意味.*$/, "");
    const answer = turns[index + 1]?.role === "tutor" ? turns[index + 1]!.text : "";
    // The word they mean is the one right before "means", so anything misheard ahead of it is ignored.
    let ids = [...wordsIn(question).slice(-1), ...idsInRomaji(turn.text, recent)];
    if (!ids.length) {
      ids = [...wordsIn(answer), ...idsInRomaji(answer, recent)];
      if (new Set(ids).size > 1) ids = [];
    }
    // A misheard question can hold any word at all, as 視野 once did, so it only counts if it came from her.
    const hers = new Set(wordsIn([...turns.slice(Math.max(0, index - ASKED_ABOUT_TURNS), index).filter((line) => line.role === "tutor").map((line) => line.text), answer].join("\n")));
    const named = idsInRomaji(`${turn.text}\n${answer}`, recent);
    for (const id of ids) if (hers.has(id) || named.includes(id)) asked.add(id);
  });
  return [...asked];
}

// Fewer all-Japanese lines than this is a lesson or a false start, not a conversation to judge.
const MIN_JAPANESE_LINES = 3;

/** How many times they spoke in a conversation, and how many of those showed they were lost. */
export function followed(turns: readonly TalkTurn[]): { lines: number; lost: number } {
  if (turns.filter((turn) => turn.role === "tutor" && !LATIN.test(turn.text)).length < MIN_JAPANESE_LINES) return { lines: 0, lost: 0 };
  const lines = turns.filter((turn) => turn.role === "learner");
  return { lines: lines.length, lost: lines.filter(({ text }) => LOST.test(text) || ASKS_MEANING.test(text)).length };
}

const LATIN = /[A-Za-z]/;

/**
 * The vocabulary words she taught or used in practice, in their dictionary spelling. Only her lines
 * that mix in English count, because that's how she teaches (Let's learn 待つ, which means "to wait").
 * Her notes also list these, but this doesn't depend on a summary remembering them all.
 */
export function idsTaught(turns: readonly TalkTurn[]): string[] {
  // Hearing a word once, as when she glosses one in conversation, isn't learning it. It counts once
  // they've said it themselves in the same conversation.
  const said = new Set(wordsSaid(turns));
  return idsUsedTeaching(turns).filter((id) => said.has(id));
}

/** Every word in her lines that mix in English, whether or not they went on to say it. */
function idsUsedTeaching(turns: readonly TalkTurn[]): string[] {
  return wordsIn(turns.filter((turn) => turn.role === "tutor" && LATIN.test(turn.text)).map((turn) => turn.text).join("\n"));
}

let spellings: Map<string, string> | undefined;
function spelled(ids: readonly string[]): string[] {
  spellings ??= new Map(WORDS.map((word) => [word.id, word.word]));
  return ids.map((id) => spellings!.get(id)!);
}

export function wordsTaught(turns: readonly TalkTurn[]): string[] {
  return spelled(idsTaught(turns));
}

// "I already know this word", "I've learned that", "I know it already", and the like.
const CLAIMS_KNOWN = /\b(?:already\s+(?:know|knew|learned|learnt|studied|practiced|practised|did)|i\s+know\s+(?:this|that|it|these|those)\b|(?:know|learned|learnt)\s+(?:this|that|it)\s+already)/i;
// Her line can teach a word and give a sentence with it. Past this many words, it isn't clear which one they meant.
const MAX_WORDS_IN_TAUGHT_LINE = 2;

/**
 * The words the learner said they already know, in dictionary spelling: any Japanese in their own
 * line, or else the word she had just taught them. The summary of her notes also looks for these.
 */
export function idsClaimedKnown(turns: readonly TalkTurn[]): string[] {
  const claimed = new Set<string>();
  turns.forEach((turn, index) => {
    if (turn.role !== "learner" || !CLAIMS_KNOWN.test(turn.text)) return;
    let ids = wordsIn(turn.text);
    if (!ids.length) {
      const before = turns.slice(0, index).findLast((line) => line.role === "tutor");
      const taught = before ? wordsIn(before.text) : [];
      if (taught.length <= MAX_WORDS_IN_TAUGHT_LINE) ids = taught;
    }
    for (const id of ids) claimed.add(id);
  });
  return [...claimed];
}

export function wordsClaimedKnown(turns: readonly TalkTurn[]): string[] {
  return spelled(idsClaimedKnown(turns));
}

/** What one conversation shows about their vocabulary, by word id, saved with it. */
export interface VoiceRecord {
  said: string[];
  taught: string[];
  known: string[];
  /** Curriculum phrases that aren't in the word list, such as ただいま, that came up. Version 2 didn't have these. */
  phrases?: string[];
  /** Words she said to them in Japanese, in conversation rather than teaching. Older records don't have these. */
  heard?: string[];
  /** Words they asked the meaning of. Records before version 6 don't have this or the counts below. */
  asked?: string[];
  /** Times they spoke in Japanese conversation, and how many of those showed they were lost. */
  lines?: number;
  lost?: number;
  /** The practiced questions she asked: ones they answered, and ones that lost them. From version 7. */
  understood?: string[];
  missed?: string[];
  /** Every practiced question she asked, however they replied. From version 9. */
  covered?: string[];
  /** Words of hers they asked her to save for a later lesson. From version 10. */
  saved?: string[];
  /** The words and sentences she used, if it was a conversation. From version 11. */
  used?: string[];
  sentences?: string[];
}

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/;
// "Good! Now listen." can come before a question. More English than that is probably explaining it.
const MAX_ENGLISH_WORDS_BEFORE_QUESTION = 5;

/** Which practiced questions they understood by ear, going by how they replied the last time each was asked. */
export function questionsAnswered(turns: readonly TalkTurn[]): { understood: string[]; missed: string[] } {
  const results = new Map<string, boolean>();
  turns.forEach((turn, index) => {
    if (turn.role !== "tutor") return;
    const question = questionAsked(turn.text);
    const reply = turns[index + 1];
    if (!question || reply?.role !== "learner") return;
    if (LOST.test(reply.text) || ASKS_MEANING.test(reply.text) || repeatsQuestion(reply.text, question)) results.set(question, false);
    // Answering after she's just explained it in English doesn't show they could follow it.
    else if (JAPANESE.test(reply.text) && (turn.text.match(/[A-Za-z']+/g) ?? []).length <= MAX_ENGLISH_WORDS_BEFORE_QUESTION) results.set(question, true);
  });
  const those = (value: boolean) => [...results].filter(([, understood]) => understood === value).map(([question]) => question);
  return { understood: those(true), missed: those(false) };
}

export function questionsCovered(turns: readonly TalkTurn[]): string[] {
  return [...new Set(turns.filter((turn) => turn.role === "tutor").map((turn) => questionAsked(turn.text)).filter((question) => question !== undefined))];
}

/** Set phrases from the curriculum that she taught or they said, by their spelling. */
export function phrasesIn(turns: readonly TalkTurn[]): string[] {
  // Only ones they said themselves, for the same reason as taught words.
  const text = learnerText(turns);
  return CURRICULUM_PHRASES.filter((phrase) => text.includes(phrase.spelling) || text.includes(phrase.reading)).map((phrase) => phrase.spelling);
}

/** Words in her lines that are all Japanese, which is how she talks in conversation. */
export function idsHeard(turns: readonly TalkTurn[]): string[] {
  return wordsIn(turns.filter((turn) => turn.role === "tutor" && !LATIN.test(turn.text)).map((turn) => turn.text).join("\n"));
}

// "I want all of the words that you said today to be saved", "save that word", "remember these words".
const SAVE_WORDS =
  /\b(?:save|store|write down|make a note of|keep track of)\b.*\bwords?\b|\bwords?\b.*\b(?:be saved|saved for|written down)\b|(?<!(?:n't|not|never|you|i) )\bremember (?:(?:all|of|the|these|those|this|that|my|new) )+words?\b/i;

/** The words in her Japanese, more strictly than wordsIn, for ones that will be taught from it. */
function wordsUsed(japanese: string): string[] {
  // Split at は, or はあります reads as はあ.
  const text = japanese.replace(/(?<!こんにち|こんばん)は/g, "、");
  wordsById ??= new Map(WORDS.map((word) => [word.id, word]));
  return wordsIn(text).filter((id) => {
    // A word written in kanji has to appear that way, since 楽しそう isn't 思想 and 聞きやすい isn't 安い.
    const kanji = [...wordsById!.get(id)!.word].find((character) => KANJI.test(character));
    return !kanji || text.includes(kanji);
  });
}

// Shorter is a reaction like はい, and longer is too much to say back.
const MIN_SENTENCE_LENGTH = 5;
const MAX_SENTENCE_LENGTH = 24;

/** What she said to them in conversation, for lessons to go over. Nothing for a lesson, where she speaks English. */
export function conversationMaterial(turns: readonly TalkTurn[]): { used: string[]; sentences: string[] } {
  if (!followed(turns).lines) return { used: [], sentences: [] };
  const hers = turns.filter((turn) => turn.role === "tutor").map((turn) => turn.text);
  const said = new Set(turns.filter((turn) => turn.role === "learner").map((turn) => bare(turn.text)));
  const sentences = hers
    .flatMap((line) => line.match(/[^。！!？?\n]+[。！!？?]*/g) ?? [])
    .map((sentence) => sentence.replace(/^[\s"“”「]+/, "").trim())
    .filter((sentence) => !LATIN.test(sentence) && JAPANESE.test(sentence))
    .filter((sentence) => bare(sentence).length >= MIN_SENTENCE_LENGTH && sentence.length <= MAX_SENTENCE_LENGTH && !said.has(bare(sentence)));
  return { used: wordsUsed(hers.join("\n")), sentences: [...new Map(sentences.map((sentence) => [bare(sentence), sentence])).values()] };
}
const bare = (text: string) => text.replace(/[\s、。,.？?！!「」]/g, "");

/** The words they asked her to save: everything she had said, or for "save that word", what she had just said. */
export function idsSaved(turns: readonly TalkTurn[]): string[] {
  const saved = new Set<string>();
  turns.forEach((turn, index) => {
    if (turn.role !== "learner" || !SAVE_WORDS.test(turn.text)) return;
    const hers = turns.slice(0, index).filter((line) => line.role === "tutor");
    const meant = /\bwords\b/i.test(turn.text) ? hers : hers.slice(-1);
    for (const id of wordsUsed(meant.map((line) => line.text).join("\n"))) saved.add(id);
  });
  return [...saved];
}

/** Worth teaching as a word of its own, rather than grammar or part of a longer word. */
const TEACHABLE = /^(?:n|v1\S*|v5\S*|vk|vs\S*|adj-i|adj-ix|adj-na|adj-no|adj-pn|adv|int|pn)$/;
export function isTeachable(word: Word): boolean {
  return TEACHABLE.test(word.pos) && (word.word.length > 1 || word.level === "N5");
}

export function voiceRecord(turns: readonly TalkTurn[]): VoiceRecord {
  return { said: wordsSaid(turns), taught: idsTaught(turns), known: idsClaimedKnown(turns), phrases: phrasesIn(turns), heard: idsHeard(turns), asked: idsAsked(turns), ...followed(turns), ...questionsAnswered(turns), covered: questionsCovered(turns), saved: idsSaved(turns), ...conversationMaterial(turns) };
}

/** Everything the saved conversations show about their vocabulary, by word id. */
export interface VoiceWords {
  /** How many conversations each word was said in. */
  said: Map<string, number>;
  /** The last date she taught or practiced each word with them. */
  taught: Map<string, string>;
  /** Words they told her they already know. */
  known: Set<string>;
  /** Set phrases from the curriculum that have come up, by spelling. */
  phrases: Set<string>;
  /** How many conversations she said each word to them in Japanese. */
  heard: Map<string, number>;
  /** Words they asked the meaning of and haven't been taught or claimed since, with the date they last asked. */
  asked: Map<string, string>;
  /** Words they asked her to save and haven't learned since, with the date they asked. */
  saved: Map<string, string>;
  /** What she said in their latest conversations, newest first: words by id, and sentences. */
  recent: { words: string[]; sentences: string[] };
  /** Whether they've been lost often in their latest conversations. */
  struggling: boolean;
  /** Practiced questions they understood the last time she asked. */
  understood: Set<string>;
  /** When each practiced question last came up. */
  covered: Map<string, string>;
}

// Judged on the latest conversations only, so she gets harder again as they start to follow.
const RECENT_CONVERSATIONS = 3;
const MIN_LINES_TO_JUDGE = 6;
const STRUGGLING_SHARE = 0.15;

export const NO_VOICE_WORDS: VoiceWords = { said: new Map(), taught: new Map(), known: new Set(), phrases: new Set(), heard: new Map(), asked: new Map(), saved: new Map(), recent: { words: [], sentences: [] }, struggling: false, understood: new Set(), covered: new Map() };

/** Records must be in the order the conversations happened, oldest first. */
export function combineRecords(records: readonly { date: string; record: VoiceRecord }[]): VoiceWords {
  const words: VoiceWords = { said: new Map(), taught: new Map(), known: new Set(), phrases: new Set(), heard: new Map(), asked: new Map(), saved: new Map(), recent: { words: [], sentences: [] }, struggling: false, understood: new Set(), covered: new Map() };
  for (const { date, record } of records) {
    for (const id of new Set(record.said)) words.said.set(id, (words.said.get(id) ?? 0) + 1);
    for (const id of record.taught) if ((words.taught.get(id) ?? "") < date) words.taught.set(id, date);
    for (const id of record.known) words.known.add(id);
    for (const phrase of record.phrases ?? []) words.phrases.add(phrase);
    for (const id of new Set(record.heard ?? [])) words.heard.set(id, (words.heard.get(id) ?? 0) + 1);
    for (const question of record.covered ?? []) words.covered.set(question, date);
    for (const question of record.missed ?? []) words.understood.delete(question);
    for (const question of record.understood ?? []) words.understood.add(question);
    // Being taught it in a later conversation, or saying they know it, settles a word they asked about.
    for (const id of [...record.taught, ...record.known]) words.asked.delete(id);
    for (const id of [...record.taught, ...record.known]) words.saved.delete(id);
    for (const id of record.saved ?? []) words.saved.set(id, date);
    for (const id of record.asked ?? []) if (!record.known.includes(id)) words.asked.set(id, date);
  }
  // Saying a word shows they know it, unless they've asked what it means.
  wordsById ??= new Map(WORDS.map((word) => [word.id, word]));
  for (const id of [...words.saved.keys()]) {
    const word = wordsById.get(id);
    if (!word || !isTeachable(word) || ((words.said.has(id) || words.known.has(id)) && !words.asked.has(id))) words.saved.delete(id);
  }
  const recent = records.map(({ record }) => record).filter(({ lines }) => lines).slice(-RECENT_CONVERSATIONS);
  const talks = records.map(({ record }) => record).filter(({ used }) => used?.length).slice(-RECENT_CONVERSATIONS).reverse();
  words.recent = {
    words: [...new Set(talks.flatMap(({ used }) => used!))].filter((id) => isTeachable(wordsById!.get(id)!)),
    sentences: [...new Set(talks.flatMap(({ sentences }) => sentences ?? []))],
  };
  const lines = recent.reduce((sum, record) => sum + record.lines!, 0);
  const lost = recent.reduce((sum, record) => sum + (record.lost ?? 0), 0);
  words.struggling = lines >= MIN_LINES_TO_JUDGE && lost / lines >= STRUGGLING_SHARE;
  return words;
}

/** The id of the word written exactly like this, in any of its spellings or forms. */
function wordWritten(text: string): string | undefined {
  cached ??= buildForms();
  const trimmed = text.trim();
  return cached.forms.get(trimmed) ?? (wordsIn(trimmed).length === 1 ? wordsIn(trimmed)[0] : undefined);
}

/**
 * Adds the words they said they already know to the words they've said aloud, counting each in full,
 * as if used in enough conversations.
 */
export function withKnownWords(
  spoken: ReadonlyMap<string, number>,
  known: readonly string[],
  fullCredit: number,
  knownIds: Iterable<string> = [],
): Map<string, number> {
  const combined = new Map(spoken);
  const ids = [...knownIds, ...known.map(wordWritten).filter((id): id is string => Boolean(id))];
  for (const id of ids) combined.set(id, Math.max(combined.get(id) ?? 0, fullCredit));
  return combined;
}
