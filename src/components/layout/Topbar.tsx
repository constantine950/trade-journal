"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/trades", label: "Trades" },
  { href: "/trades/new", label: "New trade" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

export function Topbar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/trades") {
      return (
        pathname === "/trades" ||
        (pathname.startsWith("/trades/") && pathname !== "/trades/new")
      );
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <header className="border-b border-rule bg-panel">
      <div className="mx-auto flex max-w-6xl items-stretch gap-8 px-4">
        <Link
          href="/trades"
          className="flex items-center py-3.5 text-base font-semibold text-ink"
        >
          Trade Journal
        </Link>
        <nav className="-mb-px flex overflow-x-auto">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center whitespace-nowrap border-b-2 px-3 text-sm font-medium ${
                isActive(l.href)
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
