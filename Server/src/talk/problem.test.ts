import { describe, expect, it } from "vitest";
import { closeReason, describeProblem } from "../../../Client/src/talk/problem.js";

describe("why a connection failed", () => {
  it("stops for problems that trying again can't fix", () => {
    for (const reason of ["code 1011: Your prepayment credits are depleted.", "The tutor isn't available right now. Gemini quota reached.", "code 1011: You exceeded your current quota, please check your plan and billing details.", "429 RESOURCE_EXHAUSTED"]) {
      expect(describeProblem(reason).final).toBe(true);
    }
    expect(describeProblem("Your prepayment credits are depleted.").message).toMatch(/credits/);
  });

  it("keeps trying after anything else", () => {
    for (const reason of ["code 1006", "code 1011: Internal error encountered.", "Failed to fetch", "Timed out connecting."]) {
      expect(describeProblem(reason).final).toBe(false);
    }
  });

  it("reads the code and reason from a closing connection", () => {
    expect(closeReason({ code: 1008, reason: "Policy" })).toBe("code 1008: Policy");
    expect(closeReason({ code: 1006, reason: "" })).toBe("code 1006");
    expect(closeReason(undefined)).toBe("closed without a reason");
  });
});
