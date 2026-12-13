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
      <div
        className="mc-toast cui-rounded-full cui-shadow-lg cui-font-strong cui-bg-text cui-text-background cui-py-12 cui-px-24"
        role="status"
        aria-live="polite"
      >
        {message}
      </div>
    </ToastContext.Provider>
  );
}
