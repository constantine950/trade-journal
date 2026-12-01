import { Suspense } from "react";
import { Topbar, TopbarView } from "@/components/layout/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={<TopbarView pathname={null} />}>
        <Topbar />
      </Suspense>
      <main className="mx-auto max-w-6xl p-4">{children}</main>
    </>
  );
}
