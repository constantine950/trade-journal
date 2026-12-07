"use client";

import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/client";
import type { User } from "@/types/user";

export function UserMenu() {
  const me = useApi<{ user: User }>("/api/auth/me");

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {
      /* even if this fails, go to the login page */
    }
    // Full page load, so nothing from this session is left in the browser's memory.
    window.location.assign("/login");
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
