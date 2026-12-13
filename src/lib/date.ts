/** ISO date string ("YYYY-MM-DD") for a Date, in local time. */
export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** The last n dates including today, oldest first. */
export function lastNDates(n: number): string[] {
  const dates: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dates.push(toISODate(d));
  }
  return dates;
}

/** Shortened weekday label, e.g. "Mon". */
export function weekdayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    weekday: "short",
  });
}

/** Full weekday label, e.g. "Monday". */
export function weekdayLabelFull(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    weekday: "long",
  });
}

/** Short day+month label, e.g. "10 Dec". */
export function dayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export type DayPart = "morning" | "midday" | "evening";

export function dayPart(time: string): DayPart {
  const hour = Number(time.slice(0, 2));
  if (hour < 12) return "morning";
  if (hour < 18) return "midday";
  return "evening";
}

export const DAY_PART_LABELS: Record<DayPart, string> = {
  morning: "Morning",
  midday: "Midday",
  evening: "Evening",
};
