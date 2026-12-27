const OUT_OF_CREDIT = /credit|prepay|payment|spending cap|billing account/i;
const OVER_LIMIT = /quota|rate limit|resource.?exhausted|too many requests|\b429\b/i;

export interface ConnectionProblem {
  message: string;
  /** Trying again right away can't fix it. */
  final: boolean;
}

/** Turns what Google or the server said about a failed connection into something the learner can act on. */
export function describeProblem(reason: string): ConnectionProblem {
  if (OUT_OF_CREDIT.test(reason)) return { message: "Google says there's a problem with your Gemini credits or billing. Check them in Google AI Studio, or switch to the free AI in Settings.", final: true };
  if (OVER_LIMIT.test(reason)) return { message: "Google says you've reached a Gemini usage limit. Wait a while, or switch to your other AI plan in Settings.", final: true };
  return { message: "Couldn't reach the tutor. Check your connection, then try again.", final: false };
}

/** What a closing connection said about why. */
export function closeReason(event: unknown): string {
  const { code, reason } = (event ?? {}) as { code?: number; reason?: string };
  return [code && `code ${code}`, reason].filter(Boolean).join(": ") || "closed without a reason";
}
