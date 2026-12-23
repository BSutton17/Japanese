import { describe, expect, it } from "vitest";
import { earlierInSession, practicedIn } from "../../../Client/src/talk/earlier.js";

describe("what a new connection is reminded of", () => {
  it("picks out the Japanese being taught in a mostly English line", () => {
    expect(practicedIn(`Let's practice the word "and then," which is そして. Can you try saying that?`)).toEqual(["そして"]);
    expect(practicedIn("May is 五月. Can you try saying ごがつ?")).toEqual(["五月", "ごがつ"]);
    expect(practicedIn("Try saying こちらこそ、ありがとうございます。")).toEqual(["こちらこそ、ありがとうございます"]);
  });

  it("ignores conversation in Japanese and long sentences", () => {
    expect(practicedIn("昨日はどんな映画を見ましたか?")).toEqual([]);
    expect(practicedIn(`So you could say 今年の五月に友達と一緒に日本へ旅行に行く予定です in that case.`)).toEqual([]);
  });

  it("collects practice from the whole conversation, and learner lines from before the replayed part", () => {
    const turns = [
      { role: "tutor" as const, text: `"Year" in Japanese is 年. Can you try saying that?` },
      { role: "learner" as const, text: "This year is 今年." },
      { role: "tutor" as const, text: "Yes! Now say 今年日本に行きます." },
      { role: "learner" as const, text: "今年日本に行きます。" },
    ];
    expect(earlierInSession(turns, 2)).toEqual({
      practiced: ["年", "今年", "今年日本に行きます"],
      learnerLines: ["This year is 今年."],
      questions: [],
      wantsWords: false,
    });
    expect(earlierInSession(turns, 40).learnerLines).toEqual([]);
  });

  it("remembers a request for new words until they ask for something else", () => {
    const wants = (...lines: string[]) => earlierInSession(lines.map((text) => ({ role: "learner" as const, text })), 40).wantsWords;
    expect(wants("Let's learn some more basic vocabulary. That I can learn from.")).toBe(true);
    expect(wants("Let's learn some more words.", "読む", "思う")).toBe(true);
    expect(wants("No, teach me new words.")).toBe(true);
    expect(wants("What are some other words that are likely to come up in conversation?")).toBe(true);
    expect(wants("Teach me new words.", "Let's make some sentences now.")).toBe(false);
    expect(wants("Make 5 more sentences before we learn new words.")).toBe(false);
    expect(wants("I already know this word.", "What does that word mean?")).toBe(false);
  });

  it("lists every question she has asked, once each, wherever it was in her line", () => {
    const turns = [
      { role: "tutor" as const, text: "いいですね！誰とゲームをしますか？" },
      { role: "learner" as const, text: "どういう意味ですか?" },
      { role: "tutor" as const, text: `"音楽" means "music." 日本の音楽が好きですか?` },
      { role: "tutor" as const, text: "いいですね！誰とゲームをしますか？" },
      { role: "tutor" as const, text: "いいですね。" },
    ];
    expect(earlierInSession(turns, 40).questions).toEqual(["誰とゲームをしますか", "日本の音楽が好きですか"]);
  });
});
