import { SubmitEvent, useId, useState } from "react";
import {
  Button,
  Card,
  Fieldset,
  Input,
  Label,
  Modal,
  Select,
  Typography,
} from "core-ui-library/react";
import { useToast } from "../../app/Toast";
import {
  MEDICATION_FORM_LABELS,
  Medication,
  MedicationForm,
} from "../../types";

interface MedicationsViewProps {
  medications: Medication[];
  onSave: (medication: Medication) => void;
  onDelete: (id: string) => void;
  onResetAll: () => void;
}

interface TimeEntry {
  id: string;
  value: string;
}

interface DraftState {
  editingId: string | null;
  name: string;
  doseQuantity: string;
  doseUnit: string;
  form: MedicationForm;
  customForm: string;
  times: TimeEntry[];
}

const EMPTY_DRAFT: DraftState = {
  editingId: null,
  name: "",
  doseQuantity: "",
  doseUnit: "",
  form: "tablet",
  customForm: "",
  times: [{ id: newTimeId(), value: "08:00" }],
};

const FORM_OPTIONS = Object.entries(MEDICATION_FORM_LABELS).map(
  ([value, label]) => ({ value, label })
);

const DOSE_UNIT_OPTIONS = [
  { value: "mg", label: "mg" },
  { value: "g", label: "g" },
  { value: "mcg", label: "mcg" },
  { value: "ml", label: "ml" },
  { value: "IU", label: "IU" },
];

/** Splits a stored dose like "200 mg" or "1" into quantity and unit. */
function parseDose(dose: string): { quantity: string; unit: string } {
  const match = dose.trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match) return { quantity: dose.trim(), unit: "" };
  return { quantity: match[1], unit: match[2] ?? "" };
}

function newId() {
  return `med-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function newTimeId() {
  return `time-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function MedicationsView({
  medications,
  onSave,
  onDelete,
  onResetAll,
}: MedicationsViewProps) {
  const [draft, setDraft] = useState<DraftState | null>(null);
  const { notify } = useToast();
  const nameId = useId();
  const doseId = useId();
  const customFormId = useId();

  const openAdd = () => setDraft({ ...EMPTY_DRAFT });

  const openEdit = (med: Medication) => {
    const { quantity, unit } = parseDose(med.dose);
    setDraft({
      editingId: med.id,
      name: med.name,
      doseQuantity: quantity,
      doseUnit: unit,
      form: med.form,
      customForm: med.customForm ?? "",
      times: med.times.map((value) => ({ id: newTimeId(), value })),
    });
  };

  const close = () => setDraft(null);

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!draft) return;
    const times = draft.times
      .map((entry) => entry.value)
      .filter(Boolean)
      .sort();
    const dose = [draft.doseQuantity.trim(), draft.doseUnit.trim()]
      .filter(Boolean)
      .join(" ");
    if (!draft.name.trim() || !draft.doseQuantity.trim() || times.length === 0)
      return;
    if (draft.form === "other" && !draft.customForm.trim()) return;
    onSave({
      id: draft.editingId ?? newId(),
      name: draft.name.trim(),
      dose,
      form: draft.form,
      customForm:
        draft.form === "other" ? draft.customForm.trim() : undefined,
      times,
    });
    notify(
      draft.editingId
        ? `Updated ${draft.name.trim()}.`
        : `Added ${draft.name.trim()} to your plan.`
    );
    close();
  };

  const formValid =
    draft !== null &&
    draft.name.trim() !== "" &&
    draft.doseQuantity.trim() !== "" &&
    (draft.form !== "other" || draft.customForm.trim() !== "") &&
    draft.times.some((entry) => entry.value);

  return (
    <div>
      <div className="cui-flex cui-flex-wrap cui-items-center cui-justify-between cui-gap-12 cui-mb-24">
        <Typography variant="h1" className="cui-m-0 cui-mb-16">
          Medications
        </Typography>
        <Button onClick={openAdd}>Add medication</Button>
      </div>

      {medications.length === 0 && (
        <Card size="large">
          <Typography variant="body1">
            Your medication list is empty. Use the “Add medication” button
            to create your personal plan.
          </Typography>
        </Card>
      )}

      <ul className="mc-med-list cui-list-none cui-m-0 cui-p-0">
        {medications.map((med) => (
          <li
            key={med.id}
            className="mc-med-card cui-transition-normal cui-flex cui-flex-wrap cui-items-center cui-justify-between cui-gap-12 cui-bg-surface cui-border cui-border-light cui-rounded-lg cui-p-16 cui-mb-16 cui-shadow-sm"
          >
            <div className="cui-w-full">
              <Typography variant="h3" className="cui-m-0">
                {med.name}
              </Typography>
              <Typography
                variant="body2"
                color="text-light"
                className="cui-mt-4"
              >
                {med.dose} ·{" "}
                {med.form === "other" && med.customForm
                  ? med.customForm
                  : MEDICATION_FORM_LABELS[med.form]}{" "}
                ·{" "}
                {[...med.times].sort().join(", ")}
              </Typography>
            </div>
            <div className="cui-flex cui-gap-8 cui-flex-wrap">
              <Button variant="outline" onClick={() => openEdit(med)}>
                Edit
              </Button>
              <Button
                variant="danger"
                ariaLabel={`Delete ${med.name}`}
                onClick={() => {
                  onDelete(med.id);
                  notify(`Removed ${med.name} from your plan.`);
                }}
              >
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Card
        className="cui-mt-16 cui-shadow-sm"
        variant="tinted"
        size="large"
      >
        <Typography variant="h2" className="cui-m-0 cui-mb-10">
          Start over
        </Typography>
        <Typography variant="body2" color="text-light" className="cui-mb-16">
          Erase everything stored on this device: all medications and intake
          records.
        </Typography>
        <Button type="button" variant="danger" onClick={onResetAll}>
          Clear all data
        </Button>
      </Card>

      <Modal
        isOpen={draft !== null}
        onClose={close}
        title={draft?.editingId ? "Edit medication" : "Add medication"}
      >
        {draft && (
          <form
            onSubmit={submit}
            className="cui-flex cui-flex-col cui-gap-12"
          >
            <div className="cui-flex cui-flex-col cui-gap-6 cui-m-0 cui-p-0 cui-border-0">
              <Label htmlFor={nameId}>Name</Label>
              <Input
                id={nameId}
                label="Name"
                value={draft.name}
                required
                autoComplete="off"
                placeholder="e.g. Ibuprofen"
                fullWidth
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    name: (e as React.ChangeEvent<HTMLInputElement>).target
                      .value,
                  })
                }
              />
            </div>
            <div className="cui-flex cui-flex-col cui-gap-6 cui-m-0 cui-p-0 cui-border-0">
              <Label>Dose</Label>
              <div className="cui-flex cui-gap-8 cui-items-end">
                <div className="cui-flex cui-flex-col cui-gap-2 cui-flex-1">
                  <Label htmlFor={doseId} size="small" weight="medium">
                    Quantity
                  </Label>
                  <Input
                    id={doseId}
                    label="Quantity"
                    type="number"
                    min="0"
                    step="any"
                    value={draft.doseQuantity}
                    required
                    autoComplete="off"
                    placeholder="e.g. 200"
                    fullWidth
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        doseQuantity: (e as React.ChangeEvent<HTMLInputElement>)
                          .target.value,
                      })
                    }
                  />
                </div>
                <Select
                  label="Unit"
                  value={draft.doseUnit}
                  options={DOSE_UNIT_OPTIONS}
                  onChange={(value) =>
                    setDraft({ ...draft, doseUnit: value })
                  }
                />
              </div>
            </div>
            <div className="cui-flex cui-flex-col cui-gap-6 cui-m-0 cui-p-0 cui-border-0">
              <Select
                label="Form"
                value={draft.form}
                fullWidth
                options={FORM_OPTIONS}
                onChange={(value) =>
                  setDraft({ ...draft, form: value as MedicationForm })
                }
              />
            </div>
            {draft.form === "other" && (
              <div className="cui-flex cui-flex-col cui-gap-6 cui-m-0 cui-p-0 cui-border-0">
                <Label htmlFor={customFormId} size="small" weight="medium">
                  Custom form
                </Label>
                <Input
                  id={customFormId}
                  label="Custom form"
                  value={draft.customForm}
                  required
                  autoComplete="off"
                  placeholder="e.g. Suppository"
                  fullWidth
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      customForm: (e as React.ChangeEvent<HTMLInputElement>)
                        .target.value,
                    })
                  }
                />
              </div>
            )}
            <Fieldset
              legend="Scheduled times"
              className="cui-flex cui-flex-col cui-gap-10"
            >
              <ul className="mc-times-list cui-list-none cui-m-0 cui-p-0">
                {draft.times.map((entry, index) => (
                  <li
                    key={entry.id}
                    className="cui-flex cui-gap-8 cui-mb-8 cui-items-center cui-flex-wrap"
                  >
                    <Input
                      type="time"
                      label={`Time ${index + 1}`}
                      value={entry.value}
                      onChange={(e) => {
                        const times = draft.times.map((t, i) =>
                          i === index
                            ? {
                                ...t,
                                value: (
                                  e as React.ChangeEvent<HTMLInputElement>
                                ).target.value,
                              }
                            : t
                        );
                        setDraft({ ...draft, times });
                      }}
                    />
                    {draft.times.length > 1 && (
                      <Button
                        variant="outline"
                        ariaLabel={`Remove time ${index + 1}`}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            times: draft.times.filter((_, i) => i !== index),
                          })
                        }
                      >
                        Remove
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                onClick={() =>
                  setDraft({
                    ...draft,
                    times: [...draft.times, { id: newTimeId(), value: "" }],
                  })
                }
              >
                Add time
              </Button>
            </Fieldset>
            <div className="cui-flex cui-justify-end cui-gap-10">
              <Button variant="ghost" onClick={close}>
                Cancel
              </Button>
              <Button type="submit" disabled={!formValid}>
                Save
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
