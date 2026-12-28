import { describe, expect, it } from "vitest";
import { WORDS } from "../vocab/words.js";
import { buildTutorInstructions } from "./prompt.js";
import { conversationTopics, moreSceneWords, openScenes, questionAsked, SCENES, sceneWords } from "./scenes.js";
import { combineRecords, questionsAnswered, voiceRecord, wordsIn } from "./spoken.js";

const her = (text: string) => ({ role: "tutor" as const, text });
const them = (text: string) => ({ role: "learner" as const, text });
const instructions = (overrides: Partial<Parameters<typeof buildTutorInstructions>[0]> = {}) =>
  buildTutorInstructions({ ability: 0, levelName: null, nextLevel: "N5", easingBack: false, cards: new Map(), ...overrides });
const all = new Set(SCENES.flatMap(({ questions }) => questions.map(({ japanese }) => japanese)));

describe("topics tutoring and conversation share", () => {
  it("have every word in the curriculum, and no question twice", () => {
    for (const scene of SCENES) expect(sceneWords(scene).map(({ spelling }) => spelling)).toEqual(scene.words);
    for (const scene of SCENES) {
      expect(moreSceneWords(scene).map(({ spelling }) => spelling)).toEqual(scene.more);
      expect(scene.more.length).toBeGreaterThanOrEqual(8);
    }
    expect(all.size).toBe(SCENES.flatMap(({ questions }) => questions).length);
  });

  it("never ask a question with a word no lesson has taught by then", () => {
    const taught = new Set(["する", "ある"]);
    for (const scene of SCENES) {
      for (const { spelling, word } of sceneWords(scene)) taught.add(word?.word ?? spelling);
      for (const { japanese } of scene.questions) {
        // Split at は, or はいつ reads as はい.
        const untaught = wordsIn(japanese.replace(/は/g, "、")).map((id) => WORDS.find((word) => word.id === id)!.word).filter((word) => !taught.has(word) && ![...taught].some((known) => known.includes(word)));
        expect(untaught, japanese).toEqual([]);
      }
    }
  });

  it("recognize a question however she punctuates it, and take the longest match", () => {
    expect(questionAsked("いいですね！朝は、何を食べますか？")).toBe("朝、何を食べますか?");
    expect(questionAsked("Now answer me in Japanese. 何を食べますか?")).toBe("何を食べますか?");
    expect(questionAsked("映画は楽しいです。")).toBeUndefined();
  });

  it("count a question as understood only when they answer it without help", () => {
    const question = "朝、何時に起きますか?";
    expect(questionsAnswered([her(question), them("七時に起きます。")]).understood).toEqual([question]);
    expect(questionsAnswered([her(question), them("ごめんなさい、分かりません。")])).toEqual({ understood: [], missed: [question] });
    expect(questionsAnswered([her(question), them("朝何時に起きますか?")])).toEqual({ understood: [], missed: [question] });
    expect(questionsAnswered([her(`I asked, "What time do you wake up in the morning?" ${question}`), them("七時です。")])).toEqual({ understood: [], missed: [] });
    const record = (reply: string) => ({ date: "2026-12-23", record: voiceRecord([her(question), them(reply)]) });
    expect(combineRecords([record("七時です。")]).understood).toEqual(new Set([question]));
    expect(combineRecords([record("七時です。"), record("分かりません")]).understood.size).toBe(0);
  });

  it("give tutoring and conversation the same questions", () => {
    const tutor = instructions({ mode: "tutor" });
    const taughtWords = new Map(SCENES.flatMap(sceneWords).flatMap(({ word }) => (word ? [[word.id, "2026-12-20"] as const] : [])));
    const conversation = instructions({ taughtWords });
    // Lessons take questions from anywhere, ones they have the words for first.
    const asked = tutor.split("Questions to ask, in Japanese only:\n")[1]!.split("\n\n")[0]!.split("\n").map((line) => line.slice(2));
    expect(asked).toHaveLength(12);
    for (const question of asked) expect(all).toContain(question);
    for (const { japanese, english } of SCENES.slice(0, 2).flatMap(({ questions }) => questions)) {
      expect(conversation).toContain(`- ${japanese} "${english}"`);
    }
    expect(tutor).toMatch(/ask two or three questions, one at a time, in Japanese only/);
    expect(conversation).toMatch(/take a question from "Ideas for when talk runs dry"/);
  });

  it("vary from one conversation to the next, starting with what lessons are on", () => {
    const first = conversationTopics(new Set(), new Map(), "2026-12-23", 2, 6);
    expect(first).toEqual(SCENES.slice(0, 6));
    const covered = new Map(first.flatMap(({ questions }) => questions.map(({ japanese }) => [japanese, "2026-12-23"] as const)));
    // Again the same day: nothing repeats.
    expect(conversationTopics(new Set(), covered, "2026-12-23", 2, 6)).toEqual(SCENES.slice(6, 12));
    // The next day: the lessons' topics come back, with fresh ones for the rest.
    expect(conversationTopics(new Set(), covered, "2026-12-24", 2, 6)).toEqual([...SCENES.slice(0, 2), ...SCENES.slice(6, 10)]);
    const record = voiceRecord([her("いいですね！よくゲームをしますか?"), them("もう一度お願いします。")]);
    expect(combineRecords([{ date: "2026-12-23", record }]).covered).toEqual(new Map([["よくゲームをしますか?", "2026-12-23"]]));
  });

  it("finish once most of their questions are understood, so one misheard question can't hold them back", () => {
    const [, games] = SCENES;
    const some = (count: number) => new Set(games!.questions.slice(0, count).map(({ japanese }) => japanese));
    expect(openScenes(some(2))).toContain(games);
    expect(openScenes(some(3))).not.toContain(games);
  });

  it("don't take まだ分かりません, a real answer, as being lost", () => {
    const question = "週末、何をしますか?";
    expect(questionsAnswered([her(question), them("まだ分かりません。")]).understood).toEqual([question]);
  });

  it("move on once a topic's questions are understood, and let conversation lean on them", () => {
    const understood = new Set(SCENES[0]!.questions.map(({ japanese }) => japanese));
    expect(openScenes(understood)[0]).toBe(SCENES[1]);
    const text = instructions({ understood, covered: new Map(SCENES.slice(1, 14).map(({ questions }) => [questions[0]!.japanese, "2026-12-20"])), today: "2026-12-23" });
    expect(text).toContain(`- ${SCENES[0]!.questions[0]!.japanese} "${SCENES[0]!.questions[0]!.english}" (understood before)`);
    for (const question of understood) expect(instructions({ mode: "tutor", understood })).not.toContain(`* ${question}`);
    const finished = instructions({ mode: "tutor", understood: all });
    expect(finished).not.toContain("Questions to ask, in Japanese only:");
    expect(finished).toMatch(/The lesson plan:\nWords and phrases to sound fluent:\n- /);
  });
});
