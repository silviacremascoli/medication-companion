import { useCallback, useEffect, useState } from "react";

/**
 * Simple localStorage-backed state with JSON (de)serialisation.
 * All health data stays on the user's device by design.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const storageKey = `medication-companion:v1:${key}`;

  const load = (): T => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  };

  const [value, setValue] = useState<T>(load);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // Storage may be unavailable (private mode); the app still works in-memory.
    }
  }, [storageKey, value]);

  const reset = useCallback(() => setValue(initialValue), [initialValue]);

  return [value, setValue, reset] as const;
}
