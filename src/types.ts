export type MedicationForm =
  | "tablet"
  | "capsule"
  | "drops"
  | "injection"
  | "other";

export interface Medication {
  id: string;
  name: string;
  /** e.g. "1 tablet (100 mg)" */
  dose: string;
  form: MedicationForm;
  /** Scheduled intake times in "HH:MM" 24h format. */
  times: string[];
}

/**
 * Intake log, keyed by ISO date ("YYYY-MM-DD"), then by medication id,
 * containing an array of taken times ("HH:MM").
 */
export interface IntakeLog {
  [date: string]: { [medId: string]: string[] };
}

export const MEDICATION_FORM_LABELS: Record<MedicationForm, string> = {
  tablet: "Tablet",
  capsule: "Capsule",
  drops: "Drops",
  injection: "Injection",
  other: "Other",
};
