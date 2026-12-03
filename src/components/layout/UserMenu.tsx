"use client";

import { useRouter } from "next/navigation";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/client";
import type { User } from "@/types/user";

export function UserMenu() {
  const router = useRouter();
  const me = useApi<{ user: User }>("/api/auth/me");

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      /* even if this fails, go to the login page */
    }
    router.push("/login");
  }

  if (!me.data) return null;

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="hidden text-muted sm:inline">{me.data.user.name}</span>
      <button
        type="button"
        onClick={logout}
        className="font-medium text-ink underline"
      >
        Log out
      </button>
    </div>
  );
}
