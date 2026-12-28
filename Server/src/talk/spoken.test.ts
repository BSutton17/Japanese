import { describe, expect, it } from "vitest";
import { computeSpokenLevels } from "../progress/progress.js";
import { WORDS } from "../vocab/words.js";
import { combineRecords, followed, idsAsked, idsSaved, idsHeard, phrasesIn, voiceRecord, withKnownWords, wordsClaimedKnown, wordsIn, wordsSaid, wordsTaught } from "./spoken.js";

const spelled = (ids: string[]) => ids.map((id) => WORDS.find((word) => word.id === id)!.word);

describe("finding vocabulary in what was said", () => {
  it("finds words in their dictionary spelling", () => {
    expect(spelled(wordsIn("すみません。水をください。"))).toEqual(["すみません", "水", "ください"]);
  });

  it("finds verbs and adjectives however they're conjugated", () => {
    expect(spelled(wordsIn("今年日本に行きます。"))).toEqual(["今年", "日本", "行く"]);
    expect(spelled(wordsIn("行っていいですか"))).toEqual(["行く", "いい"]);
    expect(spelled(wordsIn("食べてもいいですか"))).toEqual(["食べる", "いい"]);
    expect(spelled(wordsIn("昨日映画を見ました"))).toEqual(["昨日", "映画", "見る"]);
    expect(spelled(wordsIn("今日は暑かったです"))).toEqual(["今日", "暑い"]);
    expect(spelled(wordsIn("わかりません"))).toEqual(["分かる"]);
  });

  it("finds words written in kanji that the list spells in kana", () => {
    expect(spelled(wordsIn("本当にこれは面白いです。"))).toEqual(["ほんとう", "これ", "おもしろい"]);
  });

  it("finds nothing in English", () => {
    expect(wordsIn("Can you repeat that one more time?")).toEqual([]);
  });

  it("only counts the learner's lines", () => {
    const turns = [
      { role: "tutor" as const, text: "水をください" },
      { role: "learner" as const, text: "映画" },
    ];
    expect(spelled(wordsSaid(turns))).toEqual(["映画"]);
  });
});

describe("the speaking and listening level", () => {
  const n5 = WORDS.filter((word) => word.level === "N5");

  it("counts a word said in one conversation as half, and in two or more as whole", () => {
    const once = computeSpokenLevels(new Map(n5.map((word) => [word.id, 1])));
    expect(once[0]).toMatchObject({ level: "N5", remembered: Math.round(n5.length / 2) });
    const often = computeSpokenLevels(new Map(n5.map((word) => [word.id, 5])));
    expect(often[0]).toMatchObject({ remembered: n5.length, progress: 1 });
  });

  it("starts at nothing", () => {
    expect(computeSpokenLevels(new Map()).every((level) => level.progress === 0)).toBe(true);
  });
});

describe("the words she taught", () => {
  it("come from her lines that teach in English, in dictionary spelling, once they've said them", () => {
    const turns = [
      { role: "tutor" as const, text: `Let's learn 待つ and 映画. 待つ means "to wait".` },
      { role: "learner" as const, text: "待って" },
      { role: "tutor" as const, text: "今日は何をしましたか?" },
    ];
    expect(wordsTaught(turns)).toEqual(["待つ"]);
  });
});

describe("words they say they already know", () => {
  const taught = (text: string) => ({ role: "tutor" as const, text });
  const said = (text: string) => ({ role: "learner" as const, text });

  it("takes the word she had just taught", () => {
    expect(wordsClaimedKnown([taught(`Let's learn 年, which means "year". Say 年.`), said("I already know this word.")])).toEqual(["年"]);
    expect(wordsClaimedKnown([taught("Now let's learn 水. Say 水."), said("I know that one")])).toEqual(["水"]);
    expect(wordsClaimedKnown([taught("Let's practice 駅. Say 駅."), said("I've already learned that")])).toEqual(["駅"]);
  });

  it("prefers the Japanese they named themselves", () => {
    expect(wordsClaimedKnown([taught("Let's learn 年. Say 年."), said("I already know 水 too")])).toEqual(["水"]);
  });

  it("skips a line too full of words to tell which one they meant", () => {
    expect(wordsClaimedKnown([taught("Say 駅で荷物を買います."), said("I already know this")])).toEqual([]);
  });

  it("ignores everything else", () => {
    expect(wordsClaimedKnown([taught("Let's learn 年. Say 年."), said("年")])).toEqual([]);
    expect(wordsClaimedKnown([taught("Let's learn 年. Say 年."), said("I don't know this word")])).toEqual([]);
  });

  it("counts them in full toward the speaking level, by any spelling", () => {
    const year = WORDS.find((word) => word.word === "年")!;
    const really = WORDS.find((word) => word.word === "ほんとう")!;
    const combined = withKnownWords(new Map([[year.id, 1]]), ["年", "本当", "not a word"], 2);
    expect(combined.get(year.id)).toBe(2);
    expect(combined.get(really.id)).toBe(2);
    expect(combined.size).toBe(2);
  });
});

describe("what saved conversations show", () => {
  const id = (spelling: string) => WORDS.find((word) => word.word === spelling)!.id;

  it("records the words said, taught, and claimed as known in each conversation", () => {
    const record = voiceRecord([
      { role: "tutor", text: `Let's learn 図書館, which means "library". Say 図書館.` },
      { role: "learner", text: "図書館で本を読みます。" },
      { role: "tutor", text: `Let's learn 年, which means "year".` },
      { role: "learner", text: "I already know this word." },
    ]);
    // 年 was only heard, never said, so it counts as known because they said so, not as taught.
    expect(record.taught).toEqual([id("図書館")]);
    expect(record.said).toContain(id("本"));
    expect(record.known).toEqual([id("年")]);
  });

  it("counts conversations a word was said in, and keeps the latest date it was taught", () => {
    const record = { said: [id("駅")], taught: [id("駅")], known: [] };
    const words = combineRecords([
      { date: "2026-12-18", record },
      { date: "2026-12-01", record },
    ]);
    expect(words.said.get(id("駅"))).toBe(2);
    expect(words.taught.get(id("駅"))).toBe("2026-12-18");
  });
});

describe("words they ask her to save", () => {
  const her = (text: string) => ({ role: "tutor" as const, text });
  const them = (text: string) => ({ role: "learner" as const, text });
  const spelled = (ids: Iterable<string>) => [...ids].map((id) => WORDS.find((word) => word.id === id)!.word);
  const chat = [her("こんにちは！最近、なにか予定はありますか?"), them("家族と旅行します。"), her("楽しそうですね。どこの都市に行きますか?")];
  const request = them("I want you to save this. I want all of the words that you said today to be saved so we can be taught later.");

  it("are all of hers, without words that only sound the same", () => {
    const saved = spelled(idsSaved([...chat, request]));
    expect(saved).toEqual(expect.arrayContaining(["予定", "都市", "最近"]));
    for (const wrong of ["思想", "はあ", "今日", "旅行"]) expect(saved).not.toContain(wrong);
    expect(idsSaved(chat)).toEqual([]);
  });

  it("are just the latest for a single word", () => {
    const saved = spelled(idsSaved([...chat, them("Can you save that word?")]));
    expect(saved).toContain("都市");
    expect(saved).not.toContain("予定");
  });

  it("need an actual request", () => {
    for (const line of ["I don't remember the words.", "Do you remember the word?", "What does that word mean?", "Let's learn some more words."]) {
      expect(idsSaved([...chat, them(line)]), line).toEqual([]);
    }
    for (const line of ["Save these words for later.", "Please remember those words.", "Write down the words you used."]) {
      expect(idsSaved([...chat, them(line)]).length, line).toBeGreaterThan(0);
    }
  });

  it("wait until they learn them, and leave out ones they already say", () => {
    const first = { date: "2026-12-27", record: voiceRecord([...chat, request]) };
    expect(spelled(combineRecords([first]).saved.keys())).toEqual(expect.arrayContaining(["予定", "都市"]));
    const later = { date: "2026-12-28", record: voiceRecord([her("どうですか?"), them("予定があります。")]) };
    const after = spelled(combineRecords([first, later]).saved.keys());
    expect(after).toContain("都市");
    expect(after).not.toContain("予定");
  });
});

describe("what she said in conversation", () => {
  const talk = [
    { role: "tutor" as const, text: "こんにちは！最近、なにか予定はありますか?" },
    { role: "learner" as const, text: "家族と旅行します。" },
    { role: "tutor" as const, text: "いいですね！どこに行きますか?" },
    { role: "learner" as const, text: "いいですね" },
    { role: "tutor" as const, text: "楽しそうです。" },
    { role: "learner" as const, text: "はい。" },
  ];

  it("is kept for lessons, words and sentences, except what they said themselves", () => {
    const { recent } = combineRecords([{ date: "2026-12-27", record: voiceRecord(talk) }]);
    expect(recent.words.map((id) => WORDS.find((word) => word.id === id)!.word)).toContain("予定");
    expect(recent.sentences).toEqual(["こんにちは！", "最近、なにか予定はありますか?", "どこに行きますか?", "楽しそうです。"]);
  });

  it("is only from conversations, not lessons", () => {
    const lesson = [{ role: "tutor" as const, text: 'Next, "wind". 風。 風。 Your turn.' }, { role: "learner" as const, text: "風" }];
    expect(combineRecords([{ date: "2026-12-27", record: voiceRecord(lesson) }]).recent).toEqual({ words: [], sentences: [] });
  });
});

describe("set phrases from the curriculum", () => {
  it("are found only when they say them, not when she does", () => {
    expect(phrasesIn([{ role: "tutor", text: `Let's learn お久しぶり, which means "long time no see".` }])).toEqual([]);
    expect(phrasesIn([{ role: "learner", text: "ただいま！" }])).toEqual(["ただいま"]);
    expect(phrasesIn([{ role: "tutor", text: "お久しぶりです！元気ですか？" }])).toEqual([]);
    expect(phrasesIn([{ role: "tutor", text: `お久しぶり means "long time no see".` }, { role: "learner", text: "おひさしぶりです" }])).toEqual(["お久しぶり"]);
  });

  it("are kept across conversations", () => {
    const record = voiceRecord([{ role: "learner", text: "いってきます" }]);
    expect(combineRecords([{ date: "2026-12-20", record }]).phrases).toEqual(new Set(["いってきます"]));
  });
});

describe("finding words", () => {
  it("doesn't find a word inside a longer word that isn't in the list", () => {
    const id = (spelling: string) => WORDS.find((word) => word.word === spelling)?.id;
    expect(wordsIn("頑張ってください")).not.toContain(id("張る"));
    expect(wordsIn("今年日本に行きます")).toEqual(expect.arrayContaining([id("今年"), id("日本"), id("行く")]));
  });
});

describe("words she said in conversation", () => {
  it("come from her all-Japanese lines, not her teaching ones", () => {
    const id = (spelling: string) => WORDS.find((word) => word.word === spelling)!.id;
    const heard = idsHeard([
      { role: "tutor", text: "週末は何をしましたか？映画を見ましたか？" },
      { role: "tutor", text: `Let's learn 駅, which means "station".` },
      { role: "learner", text: "時々" },
    ]);
    expect(heard).toContain(id("映画"));
    expect(heard).not.toContain(id("駅"));
    expect(heard).not.toContain(id("時々"));
  });

  it("count the conversations each was heard in", () => {
    const record = voiceRecord([{ role: "tutor", text: "映画が好きですか？映画！" }]);
    const id = WORDS.find((word) => word.word === "映画")!.id;
    expect(combineRecords([{ date: "2026-12-01", record }, { date: "2026-12-02", record }]).heard.get(id)).toBe(2);
  });
});

describe("words they asked the meaning of", () => {
  const id = (spelling: string) => WORDS.find((word) => word.word === spelling)!.id;
  const her = (text: string) => ({ role: "tutor" as const, text });
  const them = (text: string) => ({ role: "learner" as const, text });

  it("are found in Japanese, in romaji, or from her answer", () => {
    expect(idsAsked([her("お茶をよく飲みます。"), them("お茶はどういう意味ですか?")])).toEqual([id("お茶")]);
    expect(idsAsked([her("いつも七時に起きます。"), them("いつももういう意味ですか?")])).toEqual([id("いつも")]);
    expect(idsAsked([her("最近はゲームをしますか？"), them("What does saikin mean?")])).toEqual([id("最近")]);
    expect(idsAsked([them("週末は暇ですか?"), her("ええ。"), them("I was asking what that word meant."), her('The word hima means "free time".')])).toEqual([id("暇")]);
    expect(idsAsked([her("何を飲みますか？"), them("normal はどういう意味ですか?"), her('The word I used was 飲む, which means "to drink".')])).toEqual([id("飲む")]);
  });

  it("ignore a word she never said, which is a mishearing", () => {
    expect(idsAsked([her("ゲームをしますか？"), them("視野はどういう意味ですか?"), her("ゲーム means game.")])).toEqual([]);
  });

  it("count a misheard もう一度お願いします as being lost", () => {
    const lines = ["有料お願いします。", "どう、うーん、一郎お願いします。", "よろしくお願いします。"].flatMap((reply) => [her("音楽が好きですか？"), them(reply)]);
    expect(followed(lines)).toEqual({ lines: 3, lost: 2 });
  });

  it("don't include words they explain themselves", () => {
    expect(idsAsked([her("楽しんでいますか？"), them("楽しんでいますか means enjoying.")])).toEqual([]);
  });

  it("aren't counted as said, and stay open until taught in a later conversation", () => {
    const asked = voiceRecord([her("暇ですか？"), them("暇はどういう意味ですか?")]);
    expect(asked.said).not.toContain(id("暇"));
    const taught = voiceRecord([her('"Free, not busy". 暇。 Your turn.'), them("暇")]);
    expect(combineRecords([{ date: "2026-12-22", record: asked }]).asked.has(id("暇"))).toBe(true);
    expect(combineRecords([{ date: "2026-12-22", record: asked }, { date: "2026-12-22", record: taught }]).asked.size).toBe(0);
  });

  it("notice when they're often lost, judged on recent conversations", () => {
    const talk = (replies: string[]) => replies.flatMap((reply) => [her("ゲームが好きですか？"), them(reply)]);
    const hard = talk(["はい", "ごめんなさい、分かりません。", "もう一度言ってください。", "What were you asking me?", "はい", "はい"]);
    const easy = talk(["はい", "はい", "いいえ", "はい", "はい", "水です", "はい", "はい"]);
    expect(followed(hard)).toEqual({ lines: 6, lost: 3 });
    expect(followed([her("Next, tea. お茶。"), them("分かりません")])).toEqual({ lines: 0, lost: 0 });
    const record = (turns: typeof hard) => ({ date: "2026-12-22", record: voiceRecord(turns) });
    expect(combineRecords([record(hard)]).struggling).toBe(true);
    expect(combineRecords([record(hard), record(easy), record(easy), record(easy)]).struggling).toBe(false);
  });

  it("don't mistake とっても for a door handle", () => {
    expect(wordsSaid([them("とっても楽しいです")])).not.toContain(id("取っ手"));
  });
});
