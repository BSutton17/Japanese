// Kept free of imports, so the server's tests can load it directly.
interface Line {
  role: "learner" | "tutor";
  text: string;
}

export interface EarlierInSession {
  practiced: string[];
  learnerLines: string[];
  /** What she has asked in Japanese, so she doesn't come back to it. */
  questions: string[];
}

// A run of Japanese, allowing 、 and spaces between its words.
const JAPANESE_RUN = /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff66-\uff9f々〆〜～ー]+(?:[、\s]*[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff\uff66-\uff9f々〆〜～ー]+)*/g;
const LATIN = /[A-Za-z]/;
// Longer than this, it's a sentence said to them rather than something being taught.
const MAX_PRACTICED_LENGTH = 20;
const MAX_PRACTICED = 120;
const MAX_LEARNER_LINES = 40;
const MAX_LINE_LENGTH = 120;
const MAX_QUESTIONS = 60;
// The last sentence of Japanese before a question mark.
const QUESTION = /[\u3040-\u30ff\u3400-\u9fff、A-Za-z0-9\s]*[\u3040-\u30ff\u3400-\u9fff]\s*(?=[?？])/g;

/**
 * The Japanese being taught or asked about in a line. Only lines that mix in English count, because
 * that's how a word gets taught (Let's practice 今年, which means "this year"). A line all in Japanese
 * is conversation.
 */
export function practicedIn(text: string): string[] {
  if (!LATIN.test(text)) return [];
  return [...text.matchAll(JAPANESE_RUN)]
    .map((match) => match[0].replace(/\s+/g, "").replace(/、+$/, ""))
    .filter((run) => run.length > 0 && run.length <= MAX_PRACTICED_LENGTH);
}

/**
 * What a new connection should be reminded of from the conversation so far. She only gets the last
 * `replayedTurns` lines back word for word, so the rest would otherwise be forgotten.
 */
export function earlierInSession(turns: readonly Line[], replayedTurns: number): EarlierInSession {
  const practiced = [...new Set(turns.flatMap((turn) => practicedIn(turn.text)))].slice(-MAX_PRACTICED);
  const learnerLines = turns
    .slice(0, Math.max(0, turns.length - replayedTurns))
    .filter((turn) => turn.role === "learner")
    .map((turn) => turn.text.trim().slice(0, MAX_LINE_LENGTH))
    .filter(Boolean)
    .slice(-MAX_LEARNER_LINES);
  const questions = turns
    .filter((turn) => turn.role === "tutor")
    .flatMap((turn) => [...turn.text.matchAll(QUESTION)].map((match) => match[0].trim().slice(0, MAX_LINE_LENGTH)));
  return { practiced, learnerLines, questions: [...new Set(questions)].slice(-MAX_QUESTIONS) };
}
