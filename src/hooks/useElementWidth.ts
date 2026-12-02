"use client";

import { useEffect, useRef, useState } from "react";

// Tells you how wide an element is, and updates when it resizes.
// The chart uses it to draw at real pixel size, so its text stays readable on a phone.
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.floor(entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}
