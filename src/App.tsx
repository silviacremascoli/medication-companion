import { useEffect, useMemo, useState } from "react";
import { Button, Modal, Typography } from "core-ui-library/react";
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
  const [headerHidden, setHeaderHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMode = () => {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    notify(next === "dark" ? "Dark mode on." : "Light mode on.");
  };

  // The mode toggle is a two-state switch; Button forwards extra props to the
  // underlying <button>, but its public type doesn't include role/aria-* yet
  const switchProps: Pick<
    React.HTMLAttributes<HTMLButtonElement>,
    "role" | "aria-checked"
  > = {
    role: "switch",
    "aria-checked": mode === "dark",
  };

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 0 || y < lastY) {
        setHeaderHidden(false);
      } else if (y > lastY) {
        setHeaderHidden(true);
      }
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <div className="mc-app cui-flex cui-flex-col cui-text-text cui-max-w-750 cui-mx-auto cui-pb-24">
      <a
        href="#main"
        className="mc-skip-link cui-px-16 cui-py-8 cui-rounded-md cui-text-inverse cui-font-strong cui-no-underline"
      >
        Skip to main content
      </a>
      <header
        className={`mc-header cui-flex cui-flex-row cui-flex-nowrap cui-flex-wrap-sm cui-items-center cui-justify-between cui-gap-8 cui-gap-sm-12 cui-p-16 cui-px-sm-24 cui-border-b cui-border-light${
          headerHidden ? " mc-header--hidden" : ""
        }`}
      >
        <Typography
          className="mc-header__brand cui-flex cui-items-center cui-gap-10 cui-m-0 cui-min-w-0 cui-text-primary-text cui-text-lg cui-text-sm-xl"
          variant="h6"
          weight="strong"
        >
          Medication Companion
        </Typography>
        <div className="mc-header__inline cui-hidden cui-flex-sm cui-flex cui-flex-wrap cui-items-center cui-justify-center cui-gap-8">
          <nav aria-label="Main navigation">
            <ul className="mc-nav cui-list-none cui-flex cui-flex-wrap cui-gap-4 cui-m-0 cui-p-4 cui-pr-0 cui-rounded-full">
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
          <div className="mc-mode-divider cui-flex cui-items-center cui-border-l cui-border-light cui-pl-12 cui-ml-4">
            <Button
              variant="outline"
              size="small"
              className="cui-text-nowrap"
              iconLeft="circle-half-stroke"
              ariaLabel={mode === "dark" ? "Light mode" : "Dark mode"}
              onClick={toggleMode}
              {...switchProps}
            >
              {mode === "dark" ? "Light mode" : "Dark mode"}
            </Button>
          </div>
        </div>
        <Button
          variant="outline"
          size="small"
          className="mc-header__menu-button cui-hidden-sm cui-text-nowrap"
          iconLeft="bars"
          ariaLabel="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          Menu
        </Button>
      </header>

      <Modal
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        title="Menu"
        className="mc-menu-modal cui-w-full cui-max-w-none cui-h-full cui-m-0 cui-rounded-none"
        overlayClassName="mc-menu-overlay cui-p-0"
      >
        <div className="cui-flex cui-flex-col cui-gap-16">
          <nav aria-label="Main navigation">
            <ul className="mc-nav cui-list-none cui-flex cui-flex-col cui-gap-8 cui-m-0 cui-p-0">
              {NAV.map((item) => (
                <li key={item.id}>
                  <Button
                    variant={page === item.id ? "primary" : "outline"}
                    fullWidth
                    aria-current={page === item.id ? "page" : undefined}
                    onClick={() => {
                      setPage(item.id);
                      setMenuOpen(false);
                    }}
                  >
                    {item.label}
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="cui-border-t cui-border-light cui-pt-16">
            <Button
              variant="outline"
              fullWidth
              iconLeft="circle-half-stroke"
              ariaLabel={mode === "dark" ? "Light mode" : "Dark mode"}
              onClick={() => {
                toggleMode();
                setMenuOpen(false);
              }}
              {...switchProps}
            >
              {mode === "dark" ? "Light mode" : "Dark mode"}
            </Button>
          </div>
        </div>
      </Modal>

      <main
        className="mc-main cui-mt-6 cui-pt-24 cui-px-24"
        id="main"
        tabIndex={-1}
      >
        {pageContent}
      </main>

      <footer className="cui-mt-48 cui-pt-16 cui-px-24 cui-border-t cui-border-light">
        <Typography variant="body2" color="text-light" className="cui-text-center">
          All data stays on your device. This app is a self-management aid
          and does not replace medical advice.
        </Typography>
        <Typography
          variant="body2"
          color="text-light"
          className="cui-mt-8 cui-text-center"
        >
          Developed by Silvia Cremascoli and open-sourced on{" "}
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
