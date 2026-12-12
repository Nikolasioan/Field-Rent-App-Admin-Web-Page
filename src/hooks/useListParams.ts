import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";

import type { Query } from "@/api/client";

/**
 * List filters and the page number, kept in the address bar so a filtered list can be shared,
 * bookmarked and restored with the back button. Changing a filter goes back to the first page.
 */
export function useListParams<K extends string>(keys: readonly K[], pageSize = 25) {
  const [params, setParams] = useSearchParams();

  const values = useMemo(() => {
    const result = {} as Record<K, string>;
    for (const key of keys) result[key] = params.get(key) ?? "";
    return result;
    // keys is a constant list per page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const page = Math.max(1, Number(params.get("page")) || 1);

  const set = useCallback(
    (key: K, value: string) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (value) next.set(key, value);
          else next.delete(key);
          next.delete("page");
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  /** Change several filters at once (a date range), as one history entry. */
  const setMany = useCallback(
    (changes: Partial<Record<K, string>>) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(changes) as [K, string][]) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          next.delete("page");
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  const setPage = useCallback(
    (value: number) =>
      setParams((current) => {
        const next = new URLSearchParams(current);
        if (value > 1) next.set("page", String(value));
        else next.delete("page");
        return next;
      }),
    [setParams],
  );

  const clear = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams]);

  const active = keys.some((key) => key !== "sort" && values[key] !== "");
  const query: Query = { ...values, page, page_size: pageSize };

  return { values, page, pageSize, set, setMany, setPage, clear, active, query };
}
