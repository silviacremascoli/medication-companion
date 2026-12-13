import { useState } from "react";
import { Button, Card, Select, Typography } from "core-ui-library/react";
import { useToast } from "../../app/Toast";
import { dailyAdherence, scheduledPerDay } from "../../lib/adherence";
import { dayLabel, todayISO, weekdayLabelFull } from "../../lib/date";
import { IntakeLog, Medication } from "../../types";

interface OverviewViewProps {
  medications: Medication[];
  log: IntakeLog;
}

const RANGE_OPTIONS = [
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
];

/**
 * Adherence overview for a selectable period (7 or 30 days).
 * Scheduled = current plan applied per day; taken = recorded intakes.
 */
export function OverviewView({ medications, log }: OverviewViewProps) {
  const { notify } = useToast();
  const [rangeDays, setRangeDays] = useState(7);
  const scheduled = scheduledPerDay(medications);

  const days = dailyAdherence(medications, log, rangeDays);

  const exportSummary = () => {
    const lines: string[] = [
      `Medication Companion — ${rangeDays}-day adherence summary`,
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
          `${weekdayLabelFull(day.date)} ${dayLabel(day.date)}: ${day.taken}/${day.scheduled} intakes (${day.percent}%)`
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
      <div className="cui-flex cui-flex-wrap cui-items-center cui-justify-between cui-gap-12 cui-mb-24">
        <Typography variant="h1" className="cui-m-0">
          Overview{" "}
          <span className="cui-block cui-text-base cui-font-normal cui-text-text-light">
            last {rangeDays} days
          </span>
        </Typography>
        <div className="cui-flex cui-flex-wrap cui-items-center cui-gap-8">
          <Select
            label="Period"
            value={String(rangeDays)}
            options={RANGE_OPTIONS}
            onChange={(value) => setRangeDays(Number(value))}
          />
        </div>
      </div>

      {scheduled === 0 ? (
        <Card size="large">
          <Typography variant="body1">
            Add medications to your plan first; the overview will then show
            your adherence over the selected period.
          </Typography>
        </Card>
      ) : (
        <Card className="cui-shadow-sm" variant="tinted" size="large">
          <Typography variant="h2" className="cui-m-0 cui-mb-10">
            Daily adherence
          </Typography>
          <ul className="mc-adherence cui-list-none cui-m-0 cui-p-0">
            {days.map((day, index) => (
              <li
                key={day.date}
                className={`mc-adherence__day cui-grid cui-gap-10 cui-py-8 cui-items-center cui-border-light ${
                  index === days.length - 1
                    ? "cui-border-b-0"
                    : "cui-border-b"
                }`}
              >
                <Typography
                  tag="span"
                  variant="body2"
                  weight="medium"
                  className="cui-text-sm-base"
                >
                  {weekdayLabelFull(day.date)}{" "}
                  <span className="mc-adherence__date cui-block cui-font-normal cui-text-text-light cui-text-sm">
                    {dayLabel(day.date)}
                  </span>
                </Typography>
                <div
                  className="mc-adherence__track cui-rounded-full cui-bg-background-secondary cui-overflow-hidden"
                  role="progressbar"
                  aria-valuenow={day.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${weekdayLabelFull(day.date)}: ${day.taken} of ${
                    day.scheduled
                  } intakes taken (${day.percent}%)`}
                >
                  <div
                    className="mc-adherence__fill cui-h-full cui-rounded-full cui-transition-normal"
                    style={{ width: `${day.percent}%` }}
                  />
                </div>
                <Typography
                  tag="span"
                  variant="body2"
                  weight="medium"
                  className="mc-adherence__value cui-text-right cui-text-primary cui-text-sm-base"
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

      {scheduled > 0 && (
        <Card
          className="cui-mt-16 cui-shadow-sm"
          variant="tinted"
          size="large"
        >
          <Typography variant="h2" className="cui-m-0 cui-mb-10">
            Export summary
          </Typography>
          <Typography variant="body2" color="text-light" className="cui-mb-16">
            Download a plain-text summary of the last {rangeDays} days to bring
            to your next doctor or pharmacist visit.
          </Typography>
          <Button variant="outline" onClick={exportSummary}>
            Export summary
          </Button>
        </Card>
      )}
    </div>
  );
}
