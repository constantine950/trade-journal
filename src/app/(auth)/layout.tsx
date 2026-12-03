import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-rule bg-panel">
        <div className="mx-auto max-w-6xl px-4 py-3.5">
          <Link href="/" className="text-base font-semibold text-ink">
            Trade Journal
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-sm flex-1 px-4 py-12">
        {children}
      </main>
    </div>
  );
}
