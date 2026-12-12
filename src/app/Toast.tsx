import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

interface ToastContextValue {
  notify: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => undefined,
});

export const useToast = () => useContext(ToastContext);

/**
 * Screen-reader-friendly toast notifications:
 * rendered into an aria-live="polite" region so that
 * confirmations are announced without moving focus.
 * (App-level component: not part of the core-ui library.)
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const notify = useCallback((msg: string) => {
    window.clearTimeout(timer.current);
    setMessage(msg);
    timer.current = window.setTimeout(() => setMessage(null), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="mc-toast" role="status" aria-live="polite">
        {message}
      </div>
    </ToastContext.Provider>
  );
}
