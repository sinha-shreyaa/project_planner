// Purpose: useState that saves to LocalStorage and reads back safely (handles missing or corrupt data).
import { useEffect, useState } from 'react';

// Reads a value from LocalStorage. Missing, corrupted or invalid data falls back safely.
function readValue(key, initialValue, validate) {
  const fallback = typeof initialValue === 'function' ? initialValue() : initialValue;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    const checked = validate ? validate(parsed) : parsed;
    return checked ?? fallback;
  } catch (error) {
    console.warn(`TaskFlow: could not read "${key}" from LocalStorage.`, error);
    return fallback;
  }
}

/**
 * Works like useState, but the value is saved to LocalStorage on every change.
 * `validate(parsed)` should return a clean value, or null/undefined if the stored data is invalid.
 */
export default function useLocalStorage(key, initialValue, validate) {
  const [value, setValue] = useState(() => readValue(key, initialValue, validate));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Storage can be full or blocked (private mode) – the app keeps working in memory.
      console.warn(`TaskFlow: could not save "${key}" to LocalStorage.`, error);
    }
  }, [key, value]);

  return [value, setValue];
}
