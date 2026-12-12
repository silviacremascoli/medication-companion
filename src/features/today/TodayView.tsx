import { Card, Checkbox } from "@silviacremascoli/core-ui/react";
import {
  DAY_PART_LABELS,
  DayPart,
  dayPart,
  todayISO,
  weekdayLabel,
} from "../../lib/date";
import { Medication } from "../../types";

interface ScheduledItem {
  medication: Medication;
  time: string;
}

interface TodayViewProps {
  medications: Medication[];
  isTaken: (medId: string, time: string) => boolean;
  onToggle: (medication: Medication, time: string) => void;
}

export function TodayView({
  medications,
  isTaken,
  onToggle,
}: TodayViewProps) {
  const today = todayISO();

  const scheduled: ScheduledItem[] = medications
    .flatMap((med) => med.times.map((time) => ({ medication: med, time })))
    .sort((a, b) => a.time.localeCompare(b.time));

  const parts: DayPart[] = ["morning", "midday", "evening"];
  const remaining = scheduled.filter(
    (item) => !isTaken(item.medication.id, item.time)
  ).length;

  return (
    <div>
      <h1 className="mc-page-title">
        Today{" "}
        <span className="mc-page-title__sub">
          {weekdayLabel(today)}, your schedule
        </span>
      </h1>

      {scheduled.length === 0 && (
        <Card>
          <p>
            No medications scheduled yet. Add your first medication on the
            Medications page to start your daily plan.
          </p>
        </Card>
      )}

      {scheduled.length > 0 && (
        <p className="mc-summary" aria-live="polite">
          {remaining === 0
            ? "All scheduled intakes taken today. Well done."
            : `${remaining} of ${scheduled.length} scheduled intakes still open today.`}
        </p>
      )}

      {parts.map((part) => {
        const items = scheduled.filter((i) => dayPart(i.time) === part);
        if (items.length === 0) return null;
        return (
          <Card key={part} className="mc-section" variant="tinted">
            <h2 className="mc-section__title">{DAY_PART_LABELS[part]}</h2>
            <ul className="mc-intake-list">
              {items.map(({ medication, time }) => {
                const taken = isTaken(medication.id, time);
                return (
                  <li key={`${medication.id}-${time}`} className="mc-intake">
                    <div className="mc-intake__info">
                      <span className="mc-intake__time">{time}</span>
                      <span className="mc-intake__name">
                        {medication.name}{" "}
                        <span className="mc-intake__dose">
                          {medication.dose}
                        </span>
                      </span>
                    </div>
                    <Checkbox
                      checked={taken}
                      onChange={() => onToggle(medication, time)}
                      label={taken ? "Taken" : "Mark as taken"}
                      aria-label={`${medication.name} at ${time}`}
                    />
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
