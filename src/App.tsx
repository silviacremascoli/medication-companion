import { useMemo, useState } from "react";
import { Button } from "@silviacremascoli/core-ui/react";
import { ToastProvider, useToast } from "./app/Toast";
import { useLocalStorage } from "./lib/storage";
import { todayISO } from "./lib/date";
import { IntakeLog, Medication } from "./types";
import { TodayView } from "./features/today/TodayView";
import { MedicationsView } from "./features/medications/MedicationsView";
import { OverviewView } from "./features/overview/OverviewView";

type Page = "today" | "medications" | "overview";

const NAV: { id: Page; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "medications", label: "Medications" },
  { id: "overview", label: "Overview" },
];

function MedicationCompanion() {
  const [page, setPage] = useState<Page>("today");
  const [medications, setMedications, resetMedications] = useLocalStorage<
    Medication[]
  >("medications", []);
  const [log, setLog, resetLog] = useLocalStorage<IntakeLog>("log", {});
  const { notify } = useToast();

  const today = todayISO();

  const isTaken = (medId: string, time: string) =>
    (log[today]?.[medId] ?? []).includes(time);

  const toggleIntake = (medication: Medication, time: string) => {
    const takenNow = !isTaken(medication.id, time);
    setLog((prev) => {
      const day = { ...(prev[today] ?? {}) };
      const taken = new Set(day[medication.id] ?? []);
      if (taken.has(time)) {
        taken.delete(time);
      } else {
        taken.add(time);
      }
      day[medication.id] = Array.from(taken);
      return { ...prev, [today]: day };
    });
    notify(
      takenNow
        ? `Recorded ${time}: ${medication.name} taken.`
        : `Removed ${time}: ${medication.name} intake record.`
    );
  };

  const saveMedication = (medication: Medication) => {
    setMedications((prev) => {
      const exists = prev.some((m) => m.id === medication.id);
      return exists
        ? prev.map((m) => (m.id === medication.id ? medication : m))
        : [...prev, medication];
    });
  };

  const deleteMedication = (id: string) => {
    setMedications((prev) => prev.filter((m) => m.id !== id));
    setLog((prev) => {
      const next: IntakeLog = {};
      for (const [date, day] of Object.entries(prev)) {
        const { [id]: _removed, ...rest } = day;
        next[date] = rest;
      }
      return next;
    });
  };

  const resetAll = () => {
    resetMedications();
    resetLog();
    notify("All data cleared from this device.");
  };

  const pageContent = useMemo(() => {
    switch (page) {
      case "today":
        return (
          <TodayView
            medications={medications}
            isTaken={isTaken}
            onToggle={toggleIntake}
          />
        );
      case "medications":
        return (
          <MedicationsView
            medications={medications}
            onSave={saveMedication}
            onDelete={deleteMedication}
          />
        );
      case "overview":
        return <OverviewView medications={medications} log={log} />;
    }
  }, [page, medications, log, today]);

  return (
    <div className="mc-app cui-theme--ocean" data-cui-mode="light">
      <header className="mc-header">
        <p className="mc-header__brand">Medication Companion</p>
        <nav aria-label="Main navigation">
          <ul className="mc-nav">
            {NAV.map((item) => (
              <li key={item.id}>
                <Button
                  variant={page === item.id ? "primary" : "outline"}
                  size="small"
                  aria-current={page === item.id ? "page" : undefined}
                  onClick={() => setPage(item.id)}
                >
                  {item.label}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mc-main" id="main">
        {pageContent}
      </main>

      <footer className="mc-footer">
        <p>
          All data stays on your device. This app is a self-management aid
          and does not replace medical advice.
        </p>
        <button type="button" className="mc-link" onClick={resetAll}>
          Clear all data
        </button>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <MedicationCompanion />
    </ToastProvider>
  );
}
