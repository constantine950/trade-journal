"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, ErrorNote } from "@/components/ui/Card";
import { Field, inputClass } from "@/components/ui/Input";
import { api } from "@/lib/client";

// Where to go after logging in. Only same-site paths are allowed, so a crafted
// link can't send you to another website.
function destination(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//")
    ? next
    : "/trades";
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Already logged in? Skip straight to the journal.
  useEffect(() => {
    api("/api/auth/me")
      .then(() => router.replace(destination()))
      .catch(() => {});
  }, [router]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.replace(destination());
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold text-ink">Log in</h1>
      <form onSubmit={submit}>
        <Card className="space-y-4 p-5">
          <Field label="Email">
            <input
              className={inputClass}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Password">
            <input
              className={inputClass}
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              className="accent-ink"
              checked={show}
              onChange={(e) => setShow(e.target.checked)}
            />
            Show password
          </label>

          {error && <ErrorNote>{error}</ErrorNote>}

          <Button
            type="submit"
            disabled={busy || !email || !password}
            className="w-full"
          >
            {busy ? "Logging in..." : "Log in"}
          </Button>
        </Card>
      </form>
      <p className="mt-4 text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="font-medium text-accent underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
