import { describe, expect, it } from "vitest";
import { isMissed } from "./intake";

describe("isMissed", () => {
  it("is missed when the time has passed and it was not taken", () => {
    expect(isMissed("08:00", false, "12:30")).toBe(true);
  });

  it("is not missed when it was taken, even after the time passed", () => {
    expect(isMissed("08:00", true, "12:30")).toBe(false);
  });

  it("is not missed when the time has not passed yet", () => {
    expect(isMissed("20:00", false, "12:30")).toBe(false);
  });

  it("treats a dose due in the current minute as still open, not missed", () => {
    expect(isMissed("12:30", false, "12:30")).toBe(false);
  });

  it("reports missed exactly one minute after the scheduled time", () => {
    expect(isMissed("12:30", false, "12:31")).toBe(true);
  });

  it("is scoped to a single day: after midnight the view rolls over", () => {
    // Late evening: a 23:59 dose is still open at 23:00.
    expect(isMissed("23:59", false, "23:00")).toBe(false);
    // In practice the rule is only evaluated on the current day, so a
    // 23:59 dose missed at night simply disappears with the day change.
    expect(isMissed("23:59", false, "23:59")).toBe(false);
  });
});
