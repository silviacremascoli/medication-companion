export type MedicationForm =
  | "tablet"
  | "capsule"
  | "syrup"
  | "oral solution"
  | "drops"
  | "injection"
  | "other";

/**
 * Mirrors the FHIR R4 `Medication` resource (plus the scheduling info of a
 * `MedicationRequest`): what the medication is and when it is taken.
 */
export interface Medication {
  /** Local id; maps to FHIR `Medication.id` / `MedicationRequest.id`. */
  id: string;
  /** Maps to FHIR `Medication.code` (display). */
  name: string;
  /** Quantity/strength only, e.g. "200 mg" or "5 ml" (the form is separate); maps to `MedicationRequest.dosageInstruction.doseAndRate`. */
  dose: string;
  /** Maps to `Medication.form` (tablet, capsule, ...). */
  form: MedicationForm;
  /** Free-text form when `form` is "other". */
  customForm?: string;
  /**
   * Scheduled intake times in "HH:MM" 24h format.
   * Maps to `MedicationRequest.dosageInstruction.timing`.
   */
  times: string[];
}

/**
 * Intake log, keyed by ISO date ("YYYY-MM-DD"), then by medication id,
 * containing an array of taken times ("HH:MM").
 * Mirrors FHIR R4 `MedicationStatement` records (status "completed",
 * effectiveDateTime = date + time), grouped per day for quick lookup.
 */
export interface IntakeLog {
  [date: string]: { [medId: string]: string[] };
}

export const MEDICATION_FORM_LABELS: Record<MedicationForm, string> = {
  tablet: "Tablet",
  capsule: "Capsule",
  syrup: "Syrup",
  "oral solution": "Oral solution",
  drops: "Drops",
  injection: "Injection",
  other: "Other",
};
