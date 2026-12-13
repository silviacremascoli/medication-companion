/**
 * Missed-dose rule.
 *
 * An intake is missed when its scheduled time has passed without a
 * confirmation. The comparison is strict: a dose due in the current
 * minute is still open, not missed, so the screen only ever reports
 * "Missed" once the moment to take it is truly gone.
 */
export function isMissed(time: string, taken: boolean, nowHM: string): boolean {
  return !taken && time < nowHM;
}
