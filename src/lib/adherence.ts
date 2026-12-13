import { IntakeLog, Medication } from "../types";
import { lastNDates } from "./date";

export interface DayAdherence {
  date: string;
  taken: number;
  scheduled: number;
  percent: number;
}

/** Total scheduled intakes per day across all medications. */
export function scheduledPerDay(medications: Medication[]): number {
  return medications.reduce((sum, med) => sum + med.times.length, 0);
}

/** Adherence percentage, capped at 100; 0 when nothing is scheduled. */
export function adherencePercent(taken: number, scheduled: number): number {
  if (scheduled === 0) return 0;
  return Math.min(100, Math.round((taken / scheduled) * 100));
}

/**
 * Per-day adherence for the last `rangeDays` days (oldest first).
 * Scheduled = current plan applied per day; taken = recorded intakes.
 */
export function dailyAdherence(
  medications: Medication[],
  log: IntakeLog,
  rangeDays: number
): DayAdherence[] {
  const scheduled = scheduledPerDay(medications);
  return lastNDates(rangeDays).map((date) => {
    const dayLog = log[date] ?? {};
    const taken = Object.values(dayLog).reduce(
      (sum, times) => sum + times.length,
      0
    );
    return { date, taken, scheduled, percent: adherencePercent(taken, scheduled) };
  });
}
