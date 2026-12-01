"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false while the server renders, true in the browser. The trade form needs
// this because "now" and your timezone only exist in the browser.
export function useIsClient() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
