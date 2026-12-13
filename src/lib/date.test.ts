import { describe, expect, it } from "vitest";
import {
  DAY_PART_LABELS,
  dayLabel,
  dayPart,
  lastNDates,
  toISODate,
  todayISO,
  weekdayLabel,
  weekdayLabelFull,
} from "./date";

describe("toISODate", () => {
  it("formats a date as YYYY-MM-DD in local time", () => {
    expect(toISODate(new Date(2024, 0, 5))).toBe("2024-01-05");
  });

  it("zero-pads month and day", () => {
    expect(toISODate(new Date(2024, 10, 9))).toBe("2024-11-09");
  });
});

describe("todayISO", () => {
  it("returns today's date in ISO format", () => {
    expect(todayISO()).toBe(toISODate(new Date()));
    expect(todayISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("lastNDates", () => {
  it("returns n dates ending today, oldest first", () => {
    const dates = lastNDates(3);
    expect(dates).toHaveLength(3);
    expect(dates[2]).toBe(todayISO());

    const expected: string[] = [];
    const today = new Date();
    for (let i = 2; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      expected.push(toISODate(d));
    }
    expect(dates).toEqual(expected);
  });

  it("returns just today for n = 1", () => {
    expect(lastNDates(1)).toEqual([todayISO()]);
  });

  it("handles month boundaries", () => {
    const dates = lastNDates(2);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    expect(dates).toEqual([toISODate(yesterday), todayISO()]);
  });
});

describe("weekdayLabel", () => {
  it("returns the short weekday name", () => {
    // 2024-01-01 was a Monday.
    expect(weekdayLabel("2024-01-01")).toBe("Mon");
    expect(weekdayLabel("2024-01-07")).toBe("Sun");
  });
});

describe("weekdayLabelFull", () => {
  it("returns the full weekday name", () => {
    expect(weekdayLabelFull("2024-01-01")).toBe("Monday");
  });
});

describe("dayLabel", () => {
  it("returns short day and month", () => {
    expect(dayLabel("2024-12-10")).toBe("10 Dec");
    expect(dayLabel("2024-01-01")).toBe("1 Jan");
  });
});

describe("dayPart", () => {
  it("classifies times of day", () => {
    expect(dayPart("00:00")).toBe("morning");
    expect(dayPart("11:59")).toBe("morning");
    expect(dayPart("12:00")).toBe("midday");
    expect(dayPart("17:59")).toBe("midday");
    expect(dayPart("18:00")).toBe("evening");
    expect(dayPart("23:59")).toBe("evening");
  });

  it("has a label for every day part", () => {
    expect(Object.keys(DAY_PART_LABELS).sort()).toEqual([
      "evening",
      "midday",
      "morning",
    ]);
  });
});
