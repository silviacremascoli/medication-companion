import { Card } from "@silviacremascoli/core-ui/react";
import { dayLabel, lastNDates, weekdayLabel } from "../../lib/date";
import { IntakeLog, Medication } from "../../types";

interface OverviewViewProps {
  medications: Medication[];
  log: IntakeLog;
}

/**
 * Seven-day adherence overview.
 * Scheduled = current plan applied per day; taken = recorded intakes.
 */
export function OverviewView({ medications, log }: OverviewViewProps) {
  const scheduledPerDay = medications.reduce(
    (sum, med) => sum + med.times.length,
    0
  );

  const days = lastNDates(7).map((date) => {
    const dayLog = log[date] ?? {};
    const taken = Object.values(dayLog).reduce(
      (sum, times) => sum + times.length,
      0
    );
    const scheduled = scheduledPerDay;
    const percent =
      scheduled === 0
        ? 0
        : Math.min(100, Math.round((taken / scheduled) * 100));
    return { date, taken, scheduled, percent };
  });

  return (
    <div>
      <h1 className="mc-page-title">
        Overview <span className="mc-page-title__sub">last 7 days</span>
      </h1>

      {scheduledPerDay === 0 ? (
        <Card>
          <p>
            Add medications to your plan first; the overview will then show
            your adherence over the last seven days.
          </p>
        </Card>
      ) : (
        <Card className="mc-section" variant="tinted">
          <h2 className="mc-section__title">Daily adherence</h2>
          <ul className="mc-adherence">
            {days.map((day) => (
              <li key={day.date} className="mc-adherence__day">
                <span className="mc-adherence__label">
                  {weekdayLabel(day.date)}{" "}
                  <span className="mc-adherence__date">
                    {dayLabel(day.date)}
                  </span>
                </span>
                <div
                  className="mc-adherence__track"
                  role="progressbar"
                  aria-valuenow={day.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${weekdayLabel(day.date)}: ${day.taken} of ${
                    day.scheduled
                  } intakes taken (${day.percent}%)`}
                >
                  <div
                    className="mc-adherence__fill"
                    style={{ width: `${day.percent}%` }}
                  />
                </div>
                <span className="mc-adherence__value">{day.percent}%</span>
              </li>
            ))}
          </ul>
          <p className="mc-note">
            This overview is a personal reflection aid, not a medical
            assessment. It is intended to support conversations with your
            doctor or pharmacist.
          </p>
        </Card>
      )}
    </div>
  );
}
