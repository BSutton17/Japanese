import { describe, expect, it } from "vitest";
import { computeSpokenLevels } from "../progress/progress.js";
import { WORDS } from "../vocab/words.js";
import { wordsIn, wordsSaid, wordsTaught } from "./spoken.js";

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
  it("come from her lines that teach in English, in dictionary spelling", () => {
    const turns = [
      { role: "tutor" as const, text: `Let's learn 待つ, which means "to wait". Say 待つ.` },
      { role: "learner" as const, text: "映画" },
      { role: "tutor" as const, text: "今日は何をしましたか?" },
    ];
    expect(wordsTaught(turns)).toEqual(["待つ"]);
  });
});
