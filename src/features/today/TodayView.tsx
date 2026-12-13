import { Card, Checkbox, Typography } from "core-ui-library/react";
import {
  DAY_PART_LABELS,
  DayPart,
  dayLabel,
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
  const now = new Date();
  const nowHM = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes()
  ).padStart(2, "0")}`;

  const scheduled: ScheduledItem[] = medications
    .flatMap((med) => med.times.map((time) => ({ medication: med, time })))
    .sort((a, b) => a.time.localeCompare(b.time));

  const parts: DayPart[] = ["morning", "midday", "evening"];
  const remaining = scheduled.filter(
    (item) => !isTaken(item.medication.id, item.time)
  ).length;

  return (
    <div>
      <Typography variant="h1" className="mc-page-title cui-mb-16">
        Today{" "}
        <span className="mc-page-title__sub cui-block cui-text-base cui-font-normal">
          {weekdayLabel(today)} {dayLabel(today)} — your schedule
        </span>
      </Typography>

      {scheduled.length === 0 && (
        <Card padding="large">
          <Typography variant="body1">
            No medications scheduled yet. Add your first medication on the
            Medications page to start your daily plan.
          </Typography>
        </Card>
      )}

      {scheduled.length > 0 && (
        <Typography
          variant="body1"
          weight="medium"
          className="mc-summary cui-inline-flex cui-items-center cui-justify-center cui-text-center cui-mb-16 cui-px-24 cui-py-12 cui-bg-secondary cui-rounded-full"
          aria-live="polite"
        >
          {remaining === 0
            ? "All scheduled intakes taken today. Well done."
            : `${remaining} of ${scheduled.length} scheduled intakes still open today.`}
        </Typography>
      )}

      {parts.map((part) => {
        const items = scheduled.filter((i) => dayPart(i.time) === part);
        if (items.length === 0) return null;
        return (
          <Card
            key={part}
            className="cui-mb-16 cui-shadow-sm"
            variant="tinted"
            padding="none"
          >
            <Typography
              variant="h2"
              className="mc-section__title cui-mb-10 cui-px-24 cui-pt-24"
            >
              {DAY_PART_LABELS[part]}
            </Typography>
            <ul className="mc-intake-list">
              {items.map(({ medication, time }, index) => {
                const taken = isTaken(medication.id, time);
                const missed = !taken && time < nowHM;
                const isLast = index === items.length - 1;
                return (
                  <li
                    key={`${medication.id}-${time}`}
                    className={`mc-intake cui-flex cui-flex-col cui-items-start cui-flex-row-sm cui-items-center-sm cui-justify-between-sm cui-gap-12 cui-px-24 cui-pt-12 cui-border-light cui-rounded-md ${
                      isLast
                        ? "cui-pb-24 cui-border-b-0"
                        : "cui-pb-12 cui-border-b"
                    }${
                      taken ? " mc-intake--taken" : ""
                    }${missed ? " mc-intake--missed" : ""}`}
                  >
                    <div className="cui-flex cui-flex-col cui-gap-2">
                      <Typography
                        tag="span"
                        variant="subtitle2"
                        weight="bold"
                        className="mc-intake__time cui-text-primary"
                      >
                        {time}
                        {missed && (
                          <Typography
                            tag="span"
                            variant="caption"
                            weight="bold"
                            color="danger"
                            className="mc-intake__missed cui-ml-8"
                          >
                            Missed
                          </Typography>
                        )}
                      </Typography>
                      <Typography
                        tag="span"
                        variant="body2"
                        className="mc-intake__name"
                      >
                        {medication.name}{" "}
                        <Typography
                          tag="span"
                          variant="body2"
                          color="text-light"
                          className="mc-intake__dose"
                        >
                          {medication.dose}
                        </Typography>
                      </Typography>
                    </div>
                    <Checkbox
                      checked={taken}
                      onChange={() => onToggle(medication, time)}
                      label={taken ? "Taken" : "Mark as taken"}
                      aria-label={`${medication.name} at ${time}`}
                      className="cui-text-nowrap"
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
