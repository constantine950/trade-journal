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
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 p-4">
        <Link href="/trades" className="text-lg font-bold">
          Trade Journal
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                isActive(l.href)
                  ? "bg-black text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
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
