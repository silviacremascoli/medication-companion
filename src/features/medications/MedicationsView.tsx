import { FormEvent, useId, useState } from "react";
import {
  Button,
  Card,
  Input,
  Label,
  Modal,
  Select,
} from "@silviacremascoli/core-ui/react";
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
}

interface DraftState {
  editingId: string | null;
  name: string;
  dose: string;
  form: MedicationForm;
  times: string[];
}

const EMPTY_DRAFT: DraftState = {
  editingId: null,
  name: "",
  dose: "",
  form: "tablet",
  times: ["08:00"],
};

const FORM_OPTIONS = Object.entries(MEDICATION_FORM_LABELS).map(
  ([value, label]) => ({ value, label })
);

function newId() {
  return `med-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function MedicationsView({
  medications,
  onSave,
  onDelete,
}: MedicationsViewProps) {
  const [draft, setDraft] = useState<DraftState | null>(null);
  const { notify } = useToast();
  const nameId = useId();
  const doseId = useId();

  const openAdd = () => setDraft({ ...EMPTY_DRAFT });

  const openEdit = (med: Medication) =>
    setDraft({
      editingId: med.id,
      name: med.name,
      dose: med.dose,
      form: med.form,
      times: [...med.times],
    });

  const close = () => setDraft(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const times = draft.times.filter(Boolean).sort();
    if (!draft.name.trim() || times.length === 0) return;
    onSave({
      id: draft.editingId ?? newId(),
      name: draft.name.trim(),
      dose: draft.dose.trim(),
      form: draft.form,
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
    draft !== null && draft.name.trim() !== "" && draft.times.some(Boolean);

  return (
    <div>
      <div className="mc-page-head">
        <h1 className="mc-page-title">Medications</h1>
        <Button onClick={openAdd}>Add medication</Button>
      </div>

      {medications.length === 0 && (
        <Card>
          <p>
            Your medication list is empty. Use the “Add medication” button
            to create your personal plan.
          </p>
        </Card>
      )}

      <ul className="mc-med-list">
        {medications.map((med) => (
          <li key={med.id} className="mc-med-card">
            <div>
              <h2 className="mc-med-card__name">{med.name}</h2>
              <p className="mc-med-card__meta">
                {med.dose} · {MEDICATION_FORM_LABELS[med.form]} ·{" "}
                {[...med.times].sort().join(", ")}
              </p>
            </div>
            <div className="mc-med-card__actions">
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

      <Modal
        isOpen={draft !== null}
        onClose={close}
        title={draft?.editingId ? "Edit medication" : "Add medication"}
      >
        {draft && (
          <form onSubmit={submit} className="mc-form">
            <div className="mc-field">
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
            <div className="mc-field">
              <Label htmlFor={doseId}>Dose, e.g. 1 tablet (200 mg)</Label>
              <Input
                id={doseId}
                label="Dose"
                value={draft.dose}
                autoComplete="off"
                placeholder="e.g. 1 tablet (200 mg)"
                fullWidth
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    dose: (e as React.ChangeEvent<HTMLInputElement>).target
                      .value,
                  })
                }
              />
            </div>
            <div className="mc-field">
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
            <fieldset className="mc-field mc-fieldset">
              <legend className="mc-legend">Scheduled times</legend>
              <ul className="mc-times-list">
                {draft.times.map((time, index) => (
                  <li key={index}>
                    <Input
                      type="time"
                      label={`Time ${index + 1}`}
                      value={time}
                      onChange={(e) => {
                        const times = [...draft.times];
                        times[index] = (
                          e as React.ChangeEvent<HTMLInputElement>
                        ).target.value;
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
                  setDraft({ ...draft, times: [...draft.times, ""] })
                }
              >
                Add time
              </Button>
            </fieldset>
            <div className="mc-form__actions">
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
