import { useEffect, useMemo, useState } from "react";
import { Button, Typography } from "core-ui-library/react";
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

type ColorMode = "light" | "dark";

function initialMode(): ColorMode {
  try {
    const saved = window.localStorage.getItem("medication-companion:v1:mode");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore and fall through to the OS preference
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function MedicationCompanion() {
  const [page, setPage] = useState<Page>("today");
  const [medications, setMedications, resetMedications] = useLocalStorage<
    Medication[]
  >("medications", []);
  const [log, setLog, resetLog] = useLocalStorage<IntakeLog>("log", {});
  const [mode, setMode] = useLocalStorage<ColorMode>("mode", initialMode());
  const { notify } = useToast();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("cui-theme--ocean");
    root.setAttribute("data-cui-mode", mode);
  }, [mode]);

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
            onResetAll={resetAll}
          />
        );
      case "overview":
        return <OverviewView medications={medications} log={log} />;
    }
  }, [page, medications, log, today]);

  return (
    <div
      className="mc-app cui-max-w-750 cui-mx-auto cui-px-16 cui-pb-24 cui-bg-gradient cui-bg-gradient-to-b"
    >
      <a href="#main" className="mc-skip-link">
        Skip to main content
      </a>
      <header className="mc-header cui-flex cui-flex-col cui-flex-wrap cui-items-center cui-justify-center cui-flex-row-sm cui-justify-between-sm cui-gap-12 cui-border-b cui-border-light">
        <Typography
          className="mc-header__brand cui-flex cui-items-center cui-gap-10 cui-m-0"
          variant="h6"
          weight="strong"
        >
          Medication Companion
        </Typography>
        <div className="cui-flex cui-flex-wrap cui-items-center cui-justify-center cui-gap-8">
          <nav aria-label="Main navigation">
            <ul className="mc-nav cui-flex cui-flex-wrap cui-gap-4 cui-p-4 cui-pr-0 cui-rounded-full">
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
          <div className="cui-flex cui-items-center cui-border-l-0 cui-border-l-sm cui-border-light cui-pl-12 cui-ml-4">
            <Button
              variant="outline"
              size="small"
              className="cui-text-nowrap"
              ariaLabel={
                mode === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              onClick={() => {
                const next = mode === "dark" ? "light" : "dark";
                setMode(next);
                notify(
                  next === "dark" ? "Dark mode on." : "Light mode on."
                );
              }}
            >
              {mode === "dark" ? "Light mode" : "Dark mode"}
            </Button>
          </div>
        </div>
      </header>

      <main className="mc-main cui-pt-24" id="main" tabIndex={-1}>
        {pageContent}
      </main>

      <footer className="cui-mt-48 cui-pt-16 cui-border-t cui-border-light">
        <Typography variant="body2" color="text-light" className="cui-text-center">
          All data stays on your device. This app is a self-management aid
          and does not replace medical advice.
        </Typography>
        <Typography
          variant="body2"
          color="text-light"
          className="cui-mt-8 cui-text-center"
        >
          Coded by Silvia Cremascoli and open-sourced on{" "}
          <a
            href="https://github.com/silviacremascoli/medication-companion"
            target="_blank"
            rel="noreferrer"
            title="GitHub repository of Medication Companion"
            className="cui-underline"
          >
            GitHub
          </a>
          .
        </Typography>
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
