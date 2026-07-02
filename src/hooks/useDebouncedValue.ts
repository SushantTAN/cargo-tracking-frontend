"use client";
import { useState, useEffect } from "react";

/**
 * Returns a value that only updates after `delay` ms of input quiescence.
 * Used to debounce typing in search inputs so we don't fire a network
 * request on every keystroke.
 */
export function useDebouncedValue<T>(value: T, delay: number = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
