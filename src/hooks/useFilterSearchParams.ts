"use client";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback, useMemo } from "react";

/**
 * Generic hook to bind filter values to URL search params so filters are
 * shareable, bookmarkable, and survive reloads.
 *
 * Usage:
 *   const { values, setValues, clearAll } = useFilterSearchParams({
 *     status: [],            // string[]
 *     search: "",            // string
 *   });
 *   setValues({ status: ['PENDING', 'DELIVERED'] });
 */
export function useFilterSearchParams<T extends Record<string, string | string[] | undefined>>(
  defaults: T
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Read current values from URL
  const values = useMemo(() => {
    const result: Record<string, string | string[] | undefined> = { ...defaults };
    Object.keys(defaults).forEach((key) => {
      const raw = searchParams.get(key);
      if (raw == null) return;
      const def = defaults[key];
      if (Array.isArray(def)) {
        result[key] = raw.split(",").filter(Boolean);
      } else {
        result[key] = raw;
      }
    });
    return result as T;
  }, [searchParams, defaults]);

  const setValues = useCallback((updates: Partial<T>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === undefined || v === null || (Array.isArray(v) && v.length === 0) || v === "") {
        params.delete(k);
      } else if (Array.isArray(v)) {
        params.set(k, v.join(","));
      } else {
        params.set(k, String(v));
      }
    });
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [router, pathname, searchParams]);

  const clearAll = useCallback(() => {
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return { values, setValues, clearAll } as const;
}
