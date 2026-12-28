import { describe, expect, it } from "vitest";
import { createEmptyCard, type Card } from "ts-fsrs";
import { WORDS } from "../vocab/words.js";
import { EMPTY_MEMORY } from "./memory.js";
import { CURRICULUM, CURRICULUM_SIZE } from "./curriculum.js";
import { buildTutorInstructions, TALK_PROMPTS } from "./prompt.js";
import { SCENES } from "./scenes.js";

const NOW = new Date("2026-11-04T12:00:00Z");
const studied = (count: number) =>
  new Map<string, Card>(WORDS.slice(0, count).map((word) => [word.id, createEmptyCard(NOW)]));
const instructions = (overrides: Partial<Parameters<typeof buildTutorInstructions>[0]> = {}) =>
  buildTutorInstructions({ ability: 0, levelName: null, nextLevel: "N5", easingBack: false, cards: new Map(), ...overrides });

// With every topic finished, lessons go on to the rest of the curriculum and the word list.
const finished = new Set(SCENES.flatMap(({ questions }) => questions.map(({ japanese }) => japanese)));

describe("tutor instructions", () => {
  it("gives her a Japanese accent in both languages, starting with that rule", () => {
    const text = instructions();
    expect(text.startsWith("# Your voice")).toBe(true);
    expect(text).toMatch(/Tokyo pronunciation and pitch accent/);
    expect(text).toMatch(/ALWAYS with an obvious Japanese accent, and never an American one/);
    expect(text).not.toMatch(/natural American English/);
  });

  it("keeps her to Japanese and English, even if the learner's accent sounds like something else", () => {
    expect(instructions()).toMatch(/such as Spanish, it's their accent/);
    expect(instructions()).toMatch(/Never reply in any other language/);
  });

  it("starts in conversation mode", () => {
    expect(instructions()).toBe(instructions({ mode: "conversation" }));
  });

  it("converses in Japanese at every level in conversation mode", () => {
    for (const ability of [0, 1.5, 2.5, 3.5]) {
      const text = instructions({ ability });
      expect(text).toMatch(/# Conversation practice/);
      expect(text).toMatch(/Reply in Japanese, and never answer real conversation with an English reply/);
      expect(text).not.toMatch(/# Tutor practice/);
      expect(text).not.toMatch(/Speak English, like a patient private tutor/);
    }
  });

  it("keeps conversation to words they know, and never translates unless they ask or are lost", () => {
    const text = instructions();
    expect(text).toMatch(/Build what you say from "Words they already know by ear"/);
    expect(text).toMatch(/If you need a word that isn't one of those, teach it first/);
    expect(text).toMatch(/Never follow your Japanese sentences with an English translation or meaning[^\n]*unless they ask for it/);
    expect(text).toMatch(/teach each new word in English before the Japanese sentence that uses it/);
    expect(text).not.toMatch(/Long time no see!/);
    expect(TALK_PROMPTS.conversation.greeting).toMatch(/英語の訳は付けないで/);
    expect(text).toMatch(/If they say they don't understand[^\n]*the meaning of the word they asked about, what your whole question meant, and then the question again in shorter, simpler Japanese/);
    expect(TALK_PROMPTS.conversation.greeting).toMatch(/やさしい言葉だけ/);
    expect(instructions({ mode: "tutor" })).not.toMatch(/## Making sure they understand you/);
  });

  it("corrects a conversation mistake in English, asks for another try, then confirms and carries on in Japanese", () => {
    const text = instructions();
    expect(text).toMatch(/Don't carry on the conversation yet. In a few English words, say what to fix and the correct Japanese, then ask them to try saying it again/);
    expect(text).toMatch(/When they try again, tell them in English whether they got it right/);
    expect(text).toMatch(/confirm it in a couple of English words, then switch straight back to Japanese in that same reply/);
    expect(text).toMatch(/Let a tiny slip go/);
  });

  it("answers English questions in English in both modes, even after a sentence that started in Japanese", () => {
    for (const mode of ["conversation", "tutor"] as const) {
      const text = instructions({ mode });
      expect(text).toMatch(/Answer in English. The only Japanese in your answer is what they asked for/);
      expect(text).toMatch(/start in Japanese and finish with a question in English, answer in English/);
      expect(text).toMatch(/never reply to it as if they were saying it to you/);
    }
    expect(instructions()).toMatch(/Don't add a Japanese reaction before it, or a Japanese question or translation after it/);
  });

  it("leads practice mostly in English in tutor mode", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/# Tutor practice/);
    expect(text).toMatch(/Speak English, like a patient private tutor[^\n]*You are the teacher and you lead the lesson/);
    expect(text).toMatch(/say plainly whether it.s right, almost right, or wrong/);
    expect(text).toMatch(/Say every Japanese word as real Japanese/);
    expect(text).not.toMatch(/# Conversation practice/);
    expect(text).not.toMatch(/never answer real conversation with an English reply/);
  });

  it("offers practice rather than news when tutoring goes quiet", () => {
    const topics = [{ title: "Happy otters", summary: "Otters held hands.", source: "BBC", url: "https://example.com" }];
    const talker = { ...EMPTY_MEMORY, speakingAbility: 2 };
    expect(instructions({ topics, memory: talker })).toMatch(/Happy otters/);
    // News is too hard to follow until they can handle ordinary Japanese by ear.
    expect(instructions({ topics })).not.toMatch(/Happy otters/);
    expect(instructions({ mode: "tutor", topics })).not.toMatch(/Happy otters/);
    expect(instructions({ mode: "tutor" })).toMatch(/start them on something new to practice/);
  });

  it("leads the lesson without asking permission, and keeps teaching new things", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/Never ask whether they want to do something/);
    expect(text).toMatch(/Every word you teach must be new to them/);
    expect(text).toMatch(/If they say they already know something, believe them/);
    expect(TALK_PROMPTS.tutor.greeting).toMatch(/したいかどうかは聞かないで/);
  });

  it("teaches the words, then lets them build sentences from English on their own", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/You teach the words, and they make the sentences themselves/);
    expect(text).toMatch(/sentences in English only, one at a time, and let them say each in Japanese on their own/);
    expect(text).toMatch(/Never say the Japanese sentence before they've tried/);
    expect(text).toMatch(/give a hint, such as the one word they need, rather than the whole sentence/);
    expect(text).toMatch(/If they ask what sentence to make, give them an English sentence, not the Japanese/);
    expect(TALK_PROMPTS.tutor.quiet).toMatch(/英語の文だけを言って、日本語は言わないで/);
  });

  it("chooses everyday words, and moves on rather than drilling a word she may be mishearing", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/words and phrases they can use in conversation straight away/);
    expect(text).toMatch(/Skip abstract or grammatical words/);
    expect(text).toMatch(/Ask them to repeat a single word at most twice/);
    expect(text).toMatch(/the mic isn't picking them up, believe them and move on/);
    expect(text).toMatch(/quote it in Japanese, never in romaji/);
  });

  it("only calls an attempt right when it is, and teaches standard words", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/"and then" is そして/);
  });

  it("reminds a new connection what this conversation already practiced and talked about", () => {
    expect(instructions()).not.toMatch(/# Earlier in this conversation/);
    expect(instructions({ earlier: { practiced: [], learnerLines: [] } })).not.toMatch(/# Earlier in this conversation/);
    const text = instructions({ mode: "tutor", earlier: { practiced: ["今年", "こちらこそ"], learnerLines: ["I'm going to Japan in May"] } });
    expect(text).toMatch(/Never teach any of these again[^\n]*\n今年、こちらこそ/);
    expect(text).toMatch(/- I'm going to Japan in May/);
    expect(text.indexOf("# Earlier in this conversation")).toBeLessThan(text.indexOf("# The last thing to remember"));
  });

  it("doesn't suggest new words she has already taught", () => {
    const before = instructions().split("when one fits naturally:\n")[1]!.split("\n\n")[0]!;
    const taught = before.split("\n")[0]!.split(/[ :]/)[0]!;
    const after = instructions({ earlier: { practiced: [taught], learnerLines: [] } }).split("when one fits naturally:\n")[1]!.split("\n\n")[0]!;
    expect(after.split("\n").some((line) => line.startsWith(`${taught}:`) || line.startsWith(`${taught} (`))).toBe(false);
    expect(after.split("\n")).toHaveLength(before.split("\n").length - 1);
    // A curriculum word they only heard her gloss in a past session is still taught; one they said isn't.
    const glossed = instructions({ memory: { ...EMPTY_MEMORY, practiced: [{ text: taught, date: "2026-11-01" }] } });
    expect(glossed.split("when one fits naturally:\n")[1]!.split("\n")[0]).toMatch(new RegExp(`^${taught}[ :]`));
    // A word outside the curriculum that they practiced in a past session stays off the list.
    const bank = WORDS.find((word) => word.word === "銀行")!;
    const heardWords = new Map([[bank.id, 3]]);
    expect(offeredWords(instructions({ mode: "tutor", heardWords, understood: finished }))).toContain("銀行");
    expect(offeredWords(instructions({ mode: "tutor", heardWords, understood: finished, memory: { ...EMPTY_MEMORY, practiced: [{ text: "銀行", date: "2026-11-01" }] } }))).not.toContain("銀行");
  });

  it("waits through a pause in both modes, and treats the Japanese after it as their attempt", () => {
    for (const mode of ["conversation", "tutor"] as const) {
      const text = instructions({ mode });
      expect(text).toMatch(/stay completely silent and wait/);
      expect(text).toMatch(/Never give the answer or judge it before they've tried/);
      expect(text).toMatch(/is their attempt, even after a long pause/);
    }
  });

  it("makes her Japanese harder as the level rises", () => {
    expect(instructions({ ability: 0.2 })).toMatch(/very short, simple Japanese/);
    expect(instructions({ ability: 1.5, levelName: "N5", nextLevel: "N4" })).toMatch(/common N5 words/);
    expect(instructions({ ability: 2.5, levelName: "N4", nextLevel: "N3" })).toMatch(/N4 words and grammar/);
    expect(instructions({ ability: 3.5, levelName: "N3", nextLevel: "N2" })).toMatch(/as you would with a Japanese friend/);
  });

  it("states the learner's level, but trusts how they really speak over it", () => {
    expect(instructions()).toMatch(/about below N5/);
    expect(instructions({ ability: 2.5, levelName: "N4", nextLevel: "N3" })).toMatch(/about N4, working toward N3/);
    expect(instructions()).toMatch(/if they speak in full Japanese sentences, match that level right away/);
  });

  it("doesn't claim to know the weather or anything else around them", () => {
    expect(instructions()).toMatch(/including today's weather, the time, or where they are. Never state these as fact/);
  });

  it("doesn't correct spelling, since nothing is written", () => {
    expect(instructions()).toMatch(/never correct spelling or how something is written/);
  });

  it("writes every hidden request in Japanese, so she doesn't slip into romaji", () => {
    for (const prompts of Object.values(TALK_PROMPTS)) {
      for (const prompt of Object.values(prompts)) expect(prompt.replace(/[^a-zA-Z]/g, "")).toBe("");
      expect(prompts.quiet).toMatch(/何も言わないで/);
    }
    expect(TALK_PROMPTS.conversation.greeting).toMatch(/日本語で/);
    expect(TALK_PROMPTS.tutor.greeting).toMatch(/英語で/);
    expect(TALK_PROMPTS.tutor.switched).toMatch(/英語で/);
    expect(TALK_PROMPTS.conversation.switched).toMatch(/日本語で会話/);
  });

  it("ends by saying the English notes don't change how she speaks, after everything else", () => {
    for (const mode of ["conversation", "tutor"] as const) {
    const text = buildTutorInstructions({
      mode,
      ability: 0,
      levelName: null,
      nextLevel: "N5",
      easingBack: false,
      cards: new Map(),
      memory: { ...EMPTY_MEMORY, facts: [{ text: "Studies computer science", date: "2026-11-05" }] },
    });
    const reminder = text.indexOf("# The last thing to remember");
    expect(reminder).toBeGreaterThan(text.indexOf("Studies computer science"));
    expect(text.slice(reminder)).toMatch(/never as romanized words read aloud/);
    expect(text.slice(reminder)).not.toContain("\n# ");
    }
  });

  it("lists words the learner has studied, and not others", () => {
    const text = instructions({ mode: "tutor", cards: studied(3) });
    const section = text.split("Use them to build sentences:\n")[1]!.split("\n")[0]!;
    expect(section.split("、")).toEqual(WORDS.slice(0, 3).map((word) => word.word));
  });

  it("says so when nothing has been studied", () => {
    expect(instructions({ mode: "tutor" })).toMatch(/Use them to build sentences:\nNone yet\./);
  });

  it("lists known words by spelling alone, capped so the instructions stay small", () => {
    const text = instructions({ mode: "tutor", cards: studied(1000) });
    const section = text.split("Use them to build sentences:\n")[1]!.split("\n")[0]!;
    expect(section.split("、")).toHaveLength(400);
  });

  it("counts words they've said aloud, or told her they know, as known", () => {
    const spoken = WORDS.find((word) => word.word === "駅")!;
    const text = instructions({
      mode: "tutor",
      spokenWords: new Map([[spoken.id, 1]]),
      memory: { ...EMPTY_MEMORY, known: [{ text: "こちらこそ", date: "2026-12-01" }] },
    });
    const section = text.split("Use them to build sentences:\n")[1]!.split("\n")[0]!;
    expect(section.split("、")).toEqual(["駅", "こちらこそ"]);
  });

  it("never offers a word she has taught before as new, and brings the newest back for review", () => {
    const station = WORDS.find((word) => word.word === "駅")!;
    const library = WORDS.find((word) => word.word === "図書館")!;
    const first = WORDS.find((word) => word.level === "N5" && word.rank > 40)!;
    const taughtWords = new Map([
      [station.id, "2026-12-01"],
      [library.id, "2026-12-18"],
      [first.id, "2026-12-10"],
      [WORDS[0]!.id, "2026-12-18"],
    ]);
    const text = instructions({ mode: "tutor", taughtWords });
    const newWords = text.split("The lesson plan:\n")[1]!.split("\n\n")[0]!;
    expect(newWords).not.toMatch(new RegExp(`^- ${first.word}[ :]`, "m"));
    expect(newWords).not.toMatch(/^- 駅[ :]/m);
    const review = text.split("Use these when they ask for a review:\n")[1]!.split("\n\n")[0]!.split("\n");
    expect(review.map((line) => line.split(/[ :]/)[0])).toEqual([library.word, first.word, station.word]);
    const known = text.split("Use them to build sentences:\n")[1]!.split("\n")[0]!;
    expect(known).toContain("図書館");
    expect(instructions({ taughtWords })).toMatch(/Use them in conversation when they fit:\n図書館/);
  });

  it("teaches two words, practices them in three to five sentences, then teaches more, reviewing only when asked", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/Teach the topic's next two new words or phrases, one at a time/);
    expect(text).toMatch(/Don't ask for any sentences until both are taught/);
    expect(text).toMatch(/give three to five sentences in English only/);
    expect(text).toMatch(/go straight back to step 1. When the topic's words are taught/);
    expect(text).toMatch(/Only do a review when they ask for one/);
    expect(text).toMatch(/never stop the lesson for a review round/);
    expect(text).not.toMatch(/about every other time, do a review round/);
    expect(text).toMatch(/Every sentence must be something a person would really say in daily life/);
    expect(text).toMatch(/Teach only the new words in "The lesson plan", in order/);
  });

  const offeredWords = (text: string) =>
    text
      .split(/\nThe lesson plan[^\n]*:\n/)[1]!
      .split("\n\n")[0]!
      .split("\n")
      .filter((line) => line.startsWith("- ") && line.includes(": "))
      .map((line) => line.slice(2).split(/[ :]/)[0]!);

  it("follows topics in order, each with its words and then its questions", () => {
    const text = instructions({ mode: "tutor" });
    expect(offeredWords(text).slice(0, 4)).toEqual(["おはよう", "こんばんは", "おやすみ", "お久しぶり"]);
    expect(text).toMatch(/\nThe lesson plan:\nTopic 1: Greetings and catching up\nNew words:\n- おはよう: good morning\n/);
    expect(text).toMatch(/\nQuestions, to ask in Japanese only:\n- 元気ですか\?\n[\s\S]*\nTopic 2: Games\nNew words:\n- ゲーム: game/);
    expect(offeredWords(text)).not.toContain("夏");
  });

  it("stays on the early topics when they know the words, instead of skipping to a stray new one", () => {
    const taughtWords = new Map(
      CURRICULUM.flatMap(({ word }) => (word && word.word !== "夏" ? [[word.id, "2026-12-20"] as const] : [])),
    );
    const text = instructions({ mode: "tutor", taughtWords });
    expect(offeredWords(text)).not.toContain("夏");
    expect(offeredWords(text)).toEqual(expect.arrayContaining(["まあまあ", "あなたは", "例えば"]));
    const knownPhrases = new Set(CURRICULUM.filter(({ word }) => !word).map(({ spelling }) => spelling));
    expect(instructions({ mode: "tutor", taughtWords, knownPhrases })).not.toMatch(/they know them all\./);
    expect(text).toMatch(/If they ask for new words, vocabulary, or phrases, however they say it, teach a new word in that very reply/);
    expect(text).toMatch(/never tell them they already know all the words/);
  });

  it("skips curriculum words they know, and never runs short once it's used up", () => {
    const known = new Map([
      ...CURRICULUM.flatMap(({ word }) => (word ? [[word.id, "2026-12-01"] as const] : [])),
      ...WORDS.filter((word) => word.level === "N5").slice(0, 300).map((word) => [word.id, "2026-12-01"] as const),
    ]);
    const knownPhrases = new Set(CURRICULUM.filter(({ word }) => !word).map(({ spelling }) => spelling));
    const text = instructions({ mode: "tutor", taughtWords: known, knownPhrases, understood: finished });
    const offered = offeredWords(text).map((spelling) => WORDS.find((word) => word.word === spelling)!);
    expect(offered).toHaveLength(24);
    expect(offered.every((word) => !known.has(word.id))).toBe(true);
    expect(offered.every((word) => /^(?:n|v|adj|adv)/.test(word.pos))).toBe(true);
    expect(text).toMatch(/Teach only the new words in "The lesson plan", in order/);
  });

  it("after every topic, teaches the curriculum with a set of words she has used in more than one conversation, within reach of their level", () => {
    const station = WORDS.find((word) => word.word === "駅")!;
    const hard = WORDS.find((word) => word.level === "N1" && word.pos === "n")!;
    const particle = WORDS.find((word) => word.pos === "prt")!;
    const known = WORDS.find((word) => word.word === "映画")!;
    const sometimes = WORDS.find((word) => word.word === "時々")!;
    const heardWords = new Map([
      [sometimes.id, 1],
      [station.id, 3],
      [hard.id, 5],
      [particle.id, 5],
      [known.id, 5],
    ]);
    const text = instructions({ mode: "tutor", understood: finished, heardWords, taughtWords: new Map([[known.id, "2026-12-01"]]) });
    const offered = offeredWords(text);
    expect(offered.slice(0, 3)).toEqual(["おはよう", "こんばんは", "おやすみ"]);
    // After three pairs of curriculum words comes the word she used in three conversations; 時々 came up only once.
    expect(offered.slice(6, 7)).toEqual(["駅"]);
    expect(offered).not.toContain("時々");
    // Expressions like では, and single kanji past N5 like 小, aren't taught from conversation.
    const odd = instructions({ mode: "tutor", understood: finished, ability: 2, heardWords: new Map(["では", "小"].map((spelling) => [WORDS.find((word) => word.word === spelling)!.id, 5])) });
    expect(offeredWords(odd)).not.toContain("では");
    expect(offeredWords(odd)).not.toContain("小");
    expect(text).toMatch(/- 駅 \(えき\): [^\n]*\(came up in conversation\)/);
    expect(offeredWords(text)).not.toContain(hard.word);
    expect(text).toMatch(/You've heard this one in our conversations/);
    expect(text).toMatch(/Make sentences about their own life/);
  });

  it("has conversation use what tutoring just taught, and pick new words from what it teaches next", () => {
    const text = instructions();
    expect(text).toMatch(/Lean on "Words they've been learning with you recently"/);
    expect(text).toMatch(/Take new words from "Good new words to teach next", and never pick a harder one yourself/);
  });

  it("teaches two words at a time, in curriculum order, skipping ones already learned", () => {
    const greetings = CURRICULUM.slice(0, 3).map(({ spelling }) => spelling);
    const text = instructions({ mode: "tutor", understood: finished, knownPhrases: new Set(["お久しぶり"]), earlier: { practiced: [greetings[0]!, "元気"], learnerLines: [] } });
    const sets = text.split(/\nThe lesson plan[^\n]*:\n/)[1]!.split("\n\n")[0]!.split(/Set \d+:\n/).filter(Boolean);
    for (const set of sets) expect(set.trim().split("\n")).toHaveLength(2);
    expect(sets[0]).toMatch(/こんばんは[\s\S]*おやすみ/);
    expect(sets[1]).toMatch(/大丈夫[\s\S]*はじめまして/);
  });

  it("says each new word as its own Japanese sentence, after explaining what it means", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/first say in English what it means and when people say it, then say the Japanese word on its own, twice/);
    expect(text).toMatch(/never tuck it into the middle of an English sentence/);
    expect(text).toMatch(/Never ask them to say a word you haven't explained yet/);
    expect(text).toMatch(/don't bring up any other Japanese word they haven't learned/);
  });

  it("sets how hard she talks by listening, not by the Vocab record, once they've talked", () => {
    const reader = { ability: 2.5, levelName: "N4", nextLevel: "N3", spokenWords: new Map([[WORDS[0]!.id, 1]]) };
    expect(instructions(reader)).toMatch(/very short, simple Japanese/);
    expect(instructions(reader)).toMatch(/## Keep it very easy/);
    expect(instructions({ ...reader, mode: "tutor" })).not.toMatch(/## Keep it very easy/);
    const speaker = { ...reader, memory: { ...EMPTY_MEMORY, speakingAbility: 2.5 } };
    expect(instructions(speaker)).not.toMatch(/## Keep it very easy/);
    expect(instructions({ ...speaker, struggling: true })).toMatch(/## Keep it very easy/);
    expect(instructions({ ...speaker, struggling: true })).not.toMatch(/match that level right away/);
  });

  it("tells her in conversation which words they've only read", () => {
    const station = WORDS.find((word) => word.word === "駅")!;
    const text = instructions({ cards: studied(3), spokenWords: new Map([[station.id, 1]]) });
    expect(text).toMatch(/Build what you say from these:\n駅\n/);
    expect(text.split("so they count as hard words:\n")[1]!.split("\n")[0]!.split("、")).toEqual(WORDS.slice(0, 3).map((word) => word.word));
  });

  it("teaches words they asked about first, even ones they've studied or said", () => {
    const tea = WORDS.find((word) => word.word === "お茶")!;
    const text = instructions({
      mode: "tutor",
      cards: new Map([[tea.id, createEmptyCard(NOW)]]),
      spokenWords: new Map([[tea.id, 2]]),
      askedWords: new Map([[tea.id, "2026-12-22"]]),
    });
    expect(text).toMatch(/Topic 1: Words and phrases from your conversations\n[^\n]*\nNew words:\n- お茶 \(おちゃ\): tea \(they asked what this means\)\n[^\n]*\nTopic 2/);
    expect(text).toMatch(/Use them to build sentences:\nNone yet\./);
    expect(offeredWords(text).filter((word) => word === "お茶")).toHaveLength(1);
  });

  it("doesn't teach a hard word just because they asked about it, unless the curriculum has it", () => {
    const asked = (spelling: string) => [WORDS.find((word) => word.word === spelling)!.id, "2026-12-22"] as const;
    const offered = offeredWords(instructions({ mode: "tutor", askedWords: new Map([asked("視野"), asked("最近"), asked("観光")]) }));
    expect(offered).not.toContain("視野");
    expect(offered.slice(0, 2)).toEqual(["最近", "観光"]);
  });

  it("carries on at the same level when they want another lesson", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/When they ask for another lesson[^\n]*carry on with the next topic in the plan, at the same level/);
    expect(text).toMatch(/\nAfter these topics come: [^\n]*Movies/);
  });

  it("always has new words for a topic, even when they know all the ones its questions need", () => {
    const needed = SCENES.flatMap(({ words }) => words);
    const taughtWords = new Map(CURRICULUM.flatMap(({ word, spelling }) => (word && needed.includes(spelling) ? [[word.id, "2026-12-20"] as const] : [])));
    const text = instructions({ mode: "tutor", taughtWords, knownPhrases: new Set(needed) });
    const plan = text.split("\nThe lesson plan:\n")[1]!.split("\n\n")[0]!;
    expect(plan.match(/^Topic \d/gm)).toHaveLength(6);
    expect(plan.match(/^New words:/gm)).toHaveLength(6);
    expect(plan.split("ask for more:\n")[1]!.split("\n").filter((line) => line.startsWith("- "))).toHaveLength(20);
    const offered = offeredWords(text);
    expect(new Set(offered).size).toBe(offered.length);
    expect(offered.some((word) => needed.includes(word))).toBe(false);
  });

  it("carries on after a reconnect, without asking the same questions or dropping a request for words", () => {
    const greetings = SCENES[0]!.questions.map(({ japanese }) => japanese.replace("?", ""));
    const earlier = { practiced: ["忙しい"], learnerLines: [], questions: greetings, wantsWords: true };
    const text = instructions({ mode: "tutor", earlier });
    expect(text).toMatch(/Topic 1: Games/);
    expect(text).toMatch(/Don't greet them, start over, or announce the topic again/);
    expect(text).toMatch(/They asked you to teach them new words, and that still stands/);
    expect(instructions({ mode: "tutor", earlier: { ...earlier, wantsWords: false } })).not.toMatch(/that still stands/);
  });

  it("asks about their life in Japanese only, with no English of the questions to read out", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/ask it in Japanese only, from the first word/);
    expect(text).toMatch(/"Ask me in Japanese", or just "Japanese", is a request, not an attempt/);
    const plan = text.split("\nThe lesson plan:\n")[1]!;
    for (const { questions } of SCENES) for (const { english } of questions) expect(plan).not.toContain(`"${english}"`);
  });

  it("teaches the words they asked to save, and never claims to save anything else", () => {
    const id = (spelling: string) => WORDS.find((word) => word.word === spelling)!.id;
    const names = ["都市", "予定", "公園", "文章", "会話", "正しい", "短い", "練習"];
    const savedWords = new Map(names.map((name) => [id(name), "2026-12-27"] as const));
    const text = instructions({ mode: "tutor", savedWords });
    const lead = text.split("\nTopic 1: Words and phrases from your conversations\n")[1]!.split("\nTopic 2")[0]!;
    expect(lead.match(/they asked you to save this/g)).toHaveLength(6);
    const list = text.split("starting from the top:\n")[1]!.split("\n\n")[0]!;
    for (const name of names) expect(list).toContain(name);
    expect(new Set(offeredWords(text)).size).toBe(offeredWords(text).length);
    expect(text).toMatch(/not anything else, such as a sentence or a recording, so never claim it did/);
    expect(instructions({ mode: "tutor" })).not.toMatch(/starting from the top:/);
  });

  it("opens lessons with the words and sentences from their latest conversations", () => {
    const id = (spelling: string) => WORDS.find((word) => word.word === spelling)!.id;
    const recentTalk = { words: ["旅行", "予定", "食べ物", "来年", "視野"].map(id), sentences: ["いいですね！", "最近、なにか予定はありますか?", "どんな食べ物が食べたいですか?"] };
    const spokenWords = new Map([[id("旅行"), 1]]);
    const topic = (overrides: Parameters<typeof instructions>[0]) =>
      instructions({ mode: "tutor", ability: 1, recentTalk, spokenWords, ...overrides }).split("\nThe lesson plan:\n")[1]!.split("\nTopic 2")[0]!;
    const first = topic({});
    // They already say 旅行, and 視野 is far past their level.
    expect(first).toMatch(/^Topic 1: Words and phrases from your conversations\n[^\n]*\nNew words:\n- 予定[^\n]*\n- 食べ物[^\n]*\n\(stop[^\n]*\n- 来年/);
    expect(first).not.toMatch(/- 旅行|視野/);
    // Sentences with the new words come before a plain reaction.
    expect(first).toMatch(/\n\* 最近、なにか予定はありますか\?\n\* どんな食べ物が食べたいですか\?\n\* いいですね！/);
    // After a reconnect, what's been practiced is done.
    expect(topic({ earlier: { practiced: ["予定", "食べ物"], learnerLines: [] } })).not.toMatch(/- 予定|- 食べ物/);
    expect(instructions({ mode: "tutor" })).toMatch(/The lesson plan:\nTopic 1: Greetings/);
  });

  it("answers what level they are with one level, and holds a verdict until it's asked for", () => {
    for (const mode of ["conversation", "tutor"] as const) {
      const text = instructions({ mode, memory: { ...EMPTY_MEMORY, speakingAbility: 1.2 } });
      expect(text).toMatch(/If they ask their level: their speaking and listening are at N5\./);
      expect(text).toMatch(/name one level in your first sentence/);
      expect(text).toMatch(/say nothing about their level or how good their Japanese is until then/);
      expect(text).toMatch(/If they ask you not to correct them, don't correct anything/);
    }
    expect(instructions()).toMatch(/say it's a first guess/);
  });

  it("marks the words to teach before each conversation question, unless they know them by ear", () => {
    const id = (spelling: string) => WORDS.find((word) => word.word === spelling)!.id;
    const taught = (...words: string[]) => new Map(words.map((word) => [id(word), "2026-12-20"] as const));
    const covered = new Map(SCENES.filter(({ topic }) => topic !== "Sports" && topic !== "Anime and books").map(({ questions }) => [questions[0]!.japanese, "2026-12-27"] as const));
    const line = (question: string, overrides: Parameters<typeof instructions>[0]) => {
      const found = instructions({ covered, today: "2026-12-27", ...overrides }).split("\n").find((text) => text.startsWith(`- ${question} "`));
      expect(found, question).toBeDefined();
      return found;
    };
    const manga = "漫画を読みますか?";
    expect(line(manga, { taughtWords: taught("読む") })).toMatch(/\(teach first: 漫画, "manga, comics"\)$/);
    expect(line(manga, { taughtWords: taught("読む", "漫画") })).not.toMatch(/teach first/);
    // Having only read it doesn't count, and nor does a word they asked about.
    expect(line(manga, { taughtWords: taught("読む"), cards: new Map([[id("漫画"), {} as Card]]) })).toMatch(/teach first: 漫画/);
    expect(line(manga, { taughtWords: taught("読む", "漫画"), askedWords: new Map([[id("漫画"), "2026-12-26"]]) })).toMatch(/teach first: 漫画/);
    // Taught earlier in this conversation, so she doesn't teach it again after a reconnect.
    expect(line(manga, { taughtWords: taught("読む"), earlier: { practiced: ["漫画"], learnerLines: [] } })).not.toMatch(/teach first/);
    // Words that aren't in the vocabulary list are tracked as phrases.
    expect(line("野球を見ますか?", { taughtWords: taught("見る") })).toMatch(/teach first: 野球, "baseball"/);
    expect(line("野球を見ますか?", { taughtWords: taught("見る"), knownPhrases: new Set(["野球"]) })).not.toMatch(/teach first/);
  });

  it("follows what they say in conversation instead of going through topics, teaching new words as it goes", () => {
    const text = instructions();
    expect(text).toMatch(/Let their last answer decide what you say next/);
    expect(text).toMatch(/Never announce a topic/);
    expect(text).not.toMatch(/Cover many topics|question should come from the topic list/);
    expect(TALK_PROMPTS.conversation.greeting).not.toMatch(/質問のリスト/);
    expect(text).toMatch(/First say what it means in English, then say it in Japanese, and only then ask your question with it/);
    expect(instructions({ earlier: { practiced: [], learnerLines: [], questions: ["誰とゲームをしますか"] } })).toMatch(/Don't ask any of them again[^\n]*\n誰とゲームをしますか/);
  });

  it("matches words from past sessions' notes exactly, so a phrase containing a greeting doesn't hide it", () => {
    const text = instructions({ mode: "tutor", memory: { ...EMPTY_MEMORY, practiced: [{ text: "おはようございます", date: "2026-11-01" }] } });
    expect(offeredWords(text)[0]).toBe("おはよう");
  });

  it("can find every curriculum word in the word list, once each", () => {
    expect(CURRICULUM).toHaveLength(CURRICULUM_SIZE);
    expect(new Set(CURRICULUM.map(({ spelling }) => spelling)).size).toBe(CURRICULUM_SIZE);
    const ids = CURRICULUM.flatMap(({ word }) => (word ? [word.id] : []));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("skips a set phrase once it has come up, and lists it as known", () => {
    const text = instructions({ mode: "tutor", knownPhrases: new Set(["お久しぶり"]) });
    expect(offeredWords(text)).not.toContain("お久しぶり");
    expect(text.split("Use them to build sentences:\n")[1]!.split("\n")[0]).toContain("お久しぶり");
  });

  it("lists words learned by voice first, so a long Vocab record can't push them off", () => {
    const library = WORDS.find((word) => word.word === "図書館")!;
    const text = instructions({ mode: "tutor", cards: studied(1000), taughtWords: new Map([[library.id, "2026-12-18"]]) });
    const known = text.split("Use them to build sentences:\n")[1]!.split("\n")[0]!.split("、");
    expect(known[0]).toBe("図書館");
    expect(known).toHaveLength(400);
  });

  it("follows the learner's requests about the lesson, and keeps following them", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/give exactly that many English sentences, one at a time, counting each one they try, and teach no new word until all of them are done/);
    expect(text).toMatch(/give five sentences using words from earlier in the lesson before teaching anything new/);
    expect(text).toMatch(/Never answer a request with "Good idea!" and then carry on as before/);
    expect(instructions()).toMatch(/If they ask you to change how you teach or talk, or what to practice, do it right away and keep doing it/);
    expect(instructions()).toMatch(/If they say they already know a word, believe them: it counts as known/);
  });

  it("checks every word and particle before calling it right, and explains particles", () => {
    const text = instructions({ mode: "tutor" });
    expect(text).toMatch(/compare what they said with the correct sentence word by word, particles included/);
    expect(text).toMatch(/Never say "Perfect"/);
    expect(text).toMatch(/The first time a sentence needs a particle, name it and say its job/);
    expect(text).toMatch(/ask for the same sentence at most twice in total/);
    expect(text).toMatch(/correct, natural Japanese that answers the English well, even in other words than yours, it's right/);
  });

  it("suggests new words the learner hasn't studied yet", () => {
    const text = instructions({ cards: studied(5) });
    const section = text.split("when one fits naturally:\n")[1]!.split("\n\n")[0]!;
    const lines = section.split("\n");
    expect(lines.some((line) => line.startsWith(`${WORDS[0]!.word}:`))).toBe(false);
    expect(lines.length).toBeGreaterThan(10);
  });

  it("only mentions a comeback after a break", () => {
    expect(instructions()).not.toMatch(/coming back after a break/);
    expect(instructions({ easingBack: true })).toMatch(/coming back after a break/);
  });

  it("tells the tutor to stay quiet around noise and not to make up news", () => {
    const text = instructions();
    expect(text).toMatch(/TV, a game/);
    expect(text).toMatch(/Never make up news/);
  });
});
