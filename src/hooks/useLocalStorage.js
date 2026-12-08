import { useEffect, useState } from 'react';

/**
 * Custom React Hook: useLocalStorage
 *
 * Synchronizes a React state variable with browser localStorage so user
 * preferences and saved items persist across page refreshes and browser tabs.
 *
 * @param {string} key - The localStorage key name.
 * @param {any} initialValue - Default value (or initializer function) used when no stored value exists.
 * @returns {[any, Function]} A stateful value and a setter function, matching useState.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    const fallback =
      typeof initialValue === 'function' ? initialValue() : initialValue;

    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }

    try {
      const rawItem = window.localStorage.getItem(key);
      if (rawItem === null) {
        return fallback;
      }
      return JSON.parse(rawItem);
    } catch {
      return fallback;
    }
  });

  // Persist updates to localStorage whenever the key or value changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }, [key, storedValue]);

  // Keep state synchronized if another browser tab updates the same key
  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    function handleStorageChange(event) {
      if (event.key !== key) {
        return;
      }

      if (event.newValue === null) {
        const fallback =
          typeof initialValue === 'function' ? initialValue() : initialValue;
        setStoredValue(fallback);
        return;
      }

      try {
        setStoredValue(JSON.parse(event.newValue));
      } catch {
        // Ignore malformed cross-tab data
      }
    }

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  return [storedValue, setStoredValue];
}

export default useLocalStorage;
