import { Button, Card, Typography } from "core-ui-library/react";
import { useToast } from "../../app/Toast";
import { dayLabel, lastNDates, todayISO, weekdayLabel } from "../../lib/date";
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
  const { notify } = useToast();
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

  const exportSummary = () => {
    const lines: string[] = [
      "Medication Companion — 7-day adherence summary",
      `Generated on ${todayISO()}`,
      "",
      "Medications:",
      ...medications.map(
        (med) => `- ${med.name} ${med.dose} at ${[...med.times].sort().join(", ")}`
      ),
      "",
      "Daily adherence:",
      ...days.map(
        (day) =>
          `${weekdayLabel(day.date)} ${dayLabel(day.date)}: ${day.taken}/${day.scheduled} intakes (${day.percent}%)`
      ),
      "",
      "Personal reflection aid, not a medical assessment.",
    ];
    const blob = new Blob([lines.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `medication-summary-${todayISO()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Summary exported as a text file.");
  };

  return (
    <div>
      <div className="cui-flex cui-flex-wrap cui-items-center cui-justify-between cui-gap-12 cui-mb-16">
        <Typography variant="h1" className="mc-page-title cui-mb-0">
          Overview{" "}
          <span className="mc-page-title__sub cui-block cui-text-base cui-font-normal">
            last 7 days
          </span>
        </Typography>
        <Button variant="outline" onClick={exportSummary}>
          Export summary
        </Button>
      </div>

      {scheduledPerDay === 0 ? (
        <Card>
          <Typography variant="body1">
            Add medications to your plan first; the overview will then show
            your adherence over the last seven days.
          </Typography>
        </Card>
      ) : (
        <Card className="cui-mb-16 cui-shadow-sm" variant="tinted">
          <Typography variant="h2" className="mc-section__title cui-mb-10">
            Daily adherence
          </Typography>
          <ul className="mc-adherence">
            {days.map((day) => (
              <li
                key={day.date}
                className="mc-adherence__day cui-grid cui-gap-10 cui-py-8 cui-items-center"
              >
                <Typography tag="span" variant="body2" weight="medium">
                  {weekdayLabel(day.date)}{" "}
                  <span className="mc-adherence__date cui-block cui-font-normal cui-text-sm">
                    {dayLabel(day.date)}
                  </span>
                </Typography>
                <div
                  className="mc-adherence__track cui-rounded-full cui-bg-background-secondary cui-overflow-hidden"
                  role="progressbar"
                  aria-valuenow={day.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${weekdayLabel(day.date)}: ${day.taken} of ${
                    day.scheduled
                  } intakes taken (${day.percent}%)`}
                >
                  <div
                    className="mc-adherence__fill cui-h-full cui-rounded-full"
                    style={{ width: `${day.percent}%` }}
                  />
                </div>
                <Typography
                  tag="span"
                  variant="body2"
                  weight="medium"
                  className="mc-adherence__value cui-text-right cui-text-primary"
                >
                  {day.percent}%
                </Typography>
              </li>
            ))}
          </ul>
          <Typography
            variant="body2"
            color="text-light"
            className="cui-mt-16"
          >
            This overview is a personal reflection aid, not a medical
            assessment. It is intended to support conversations with your
            doctor or pharmacist.
          </Typography>
        </Card>
      )}
    </div>
  );
}
