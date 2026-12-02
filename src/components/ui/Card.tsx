import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-md border border-rule bg-panel ${className}`}>
      {children}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return (
    <p className="whitespace-pre-line rounded-md border border-loss/30 bg-loss/10 p-3 text-sm text-loss">
      {children}
    </p>
  );
}
