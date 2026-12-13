import { describe, expect, it } from "vitest";
import { adherencePercent, dailyAdherence, scheduledPerDay } from "./adherence";
import { lastNDates } from "./date";
import { IntakeLog, Medication } from "../types";

const med = (id: string, times: string[]): Medication => ({
  id,
  name: `Med ${id}`,
  dose: "100 mg",
  form: "tablet",
  times,
});

describe("scheduledPerDay", () => {
  it("is 0 with no medications", () => {
    expect(scheduledPerDay([])).toBe(0);
  });

  it("sums the scheduled times across medications", () => {
    const meds = [med("a", ["08:00", "20:00"]), med("b", ["12:00"])];
    expect(scheduledPerDay(meds)).toBe(3);
  });
});

describe("adherencePercent", () => {
  it("is 0 when nothing is scheduled", () => {
    expect(adherencePercent(0, 0)).toBe(0);
  });

  it("rounds to the nearest whole percent", () => {
    expect(adherencePercent(1, 3)).toBe(33);
    expect(adherencePercent(2, 3)).toBe(67);
    expect(adherencePercent(3, 4)).toBe(75);
  });

  it("is capped at 100 when more is taken than scheduled", () => {
    expect(adherencePercent(5, 4)).toBe(100);
  });
});

describe("dailyAdherence", () => {
  const meds = [med("a", ["08:00", "20:00"])];

  it("returns one entry per day, oldest first, ending today", () => {
    const days = dailyAdherence(meds, {}, 7);
    expect(days).toHaveLength(7);
    expect(days.map((d) => d.date)).toEqual(lastNDates(7));
  });

  it("counts taken intakes across medications per day", () => {
    const [today, yesterday] = [lastNDates(1)[0], lastNDates(2)[0]];
    const log: IntakeLog = {
      [today]: { a: ["08:00", "20:00"] },
      [yesterday]: { a: ["08:00"] },
    };
    const days = dailyAdherence(meds, log, 2);
    const byDate = Object.fromEntries(days.map((d) => [d.date, d]));

    expect(byDate[today]).toMatchObject({ taken: 2, scheduled: 2, percent: 100 });
    expect(byDate[yesterday]).toMatchObject({
      taken: 1,
      scheduled: 2,
      percent: 50,
    });
  });

  it("treats days missing from the log as 0%", () => {
    const days = dailyAdherence(meds, {}, 3);
    expect(days.every((d) => d.taken === 0 && d.percent === 0)).toBe(true);
  });

  it("sums intakes across multiple medications on the same day", () => {
    const multi = [med("a", ["08:00"]), med("b", ["12:00", "20:00"])];
    const today = lastNDates(1)[0];
    const log: IntakeLog = { [today]: { a: ["08:00"], b: ["12:00"] } };
    const [day] = dailyAdherence(multi, log, 1);
    expect(day).toMatchObject({ taken: 2, scheduled: 3, percent: 67 });
  });

  it("reports 0% everywhere when no medications are scheduled", () => {
    const today = lastNDates(1)[0];
    const log: IntakeLog = { [today]: { a: ["08:00"] } };
    const [day] = dailyAdherence([], log, 1);
    expect(day).toMatchObject({ taken: 1, scheduled: 0, percent: 0 });
  });
});
