"use client";
import { useState, useEffect } from "react";

/**
 * Returns `false` during SSR and during the very first client render,
 * then `true` after the first effect has run.
 *
 * This is the canonical fix for hydration mismatches caused by reading
 * client-only values (e.g. `localStorage`, `window`) during render.
 *
 * Usage:
 *   const mounted = useMounted();
 *   const user = mounted ? getStoredUser() : null;
 *
 * Always pair reads of `localStorage` / `window` with this hook so the
 * first server-rendered HTML and the first client-rendered HTML match.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
