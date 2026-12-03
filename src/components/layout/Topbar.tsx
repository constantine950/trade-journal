"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserMenu } from "./UserMenu";

const LINKS = [
  { href: "/trades", label: "Trades" },
  { href: "/trades/new", label: "New trade" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  if (href === "/trades") {
    return (
      pathname === "/trades" ||
      (pathname.startsWith("/trades/") && pathname !== "/trades/new")
    );
  }
  return pathname === href || pathname.startsWith(href + "/");
}

// The header itself. It takes the path as a prop, so it can also be drawn
// before the real path is known (pathname = null: no tab highlighted).
export function TopbarView({ pathname }: { pathname: string | null }) {
  return (
    <header className="border-b border-rule bg-panel">
      <div className="mx-auto flex max-w-6xl items-stretch gap-6 px-4">
        <Link
          href="/trades"
          className="flex items-center py-3.5 text-base font-semibold text-ink"
        >
          Trade Journal
        </Link>
        <nav className="-mb-px flex min-w-0 overflow-x-auto">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center whitespace-nowrap border-b-2 px-3 text-sm font-medium ${
                isActive(pathname, l.href)
                  ? "border-ink text-ink"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

// This is the part that reads the URL, so it has to live inside <Suspense>.
export function Topbar() {
  return <TopbarView pathname={usePathname()} />;
}
