import { useEffect, useState } from 'react';

/**
 * Custom React Hook: useDebounce
 *
 * Delays updating the returned value until a specified delay has elapsed
 * since the last time the input value changed. Commonly used to prevent
 * excessive API requests while typing into search fields.
 *
 * @param {any} value - The input value to debounce (e.g. search query string).
 * @param {number} [delay=350] - The delay in milliseconds before updating.
 * @returns {any} The debounced value.
 */
export function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Schedule state update after the delay has passed
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: Cancel the scheduled timer if value changes before the delay ends
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;

