"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

// Fetches a URL and keeps the result. Pass null to skip. reload() fetches again.
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{
    path: string | null;
    data?: T;
    error?: string;
  }>({
    path: null,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) return;
    let cancelled = false;
    api<T>(path)
      .then((data) => {
        if (!cancelled) setState({ path, data });
      })
      .catch((e) => {
        if (!cancelled) setState({ path, error: (e as Error).message });
      });
    return () => {
      cancelled = true;
    };
  }, [path, tick]);

  // A result for a different URL (the filters just changed) doesn't count.
  const current = state.path === path ? state : { path };

  return {
    data: current.data,
    error: current.error,
    loading:
      path !== null &&
      current.data === undefined &&
      current.error === undefined,
    reload: () => setTick((t) => t + 1),
  };
}
