"use client";

import Link from "next/link";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, ErrorNote } from "@/components/ui/Card";
import { Field, inputClass } from "@/components/ui/Input";
import { api } from "@/lib/client";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8)
      return setError("Password must be at least 8 characters");
    setBusy(true);
    try {
      await api("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      // Full page load, so the journal is fetched fresh now that you're logged in.
      window.location.assign("/trades");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold text-ink">
        Create your journal
      </h1>
      <form onSubmit={submit}>
        <Card className="space-y-4 p-5">
          <Field label="Name">
            <input
              className={inputClass}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Email">
            <input
              className={inputClass}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field
            label="Password"
            hint="At least 8 characters. There's no password reset yet, so keep it safe."
          >
            <input
              className={inputClass}
              type={show ? "text" : "password"}
              autoComplete="new-password"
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
            disabled={busy || !name || !email || !password}
            className="w-full"
          >
            {busy ? "Creating..." : "Create account"}
          </Button>
        </Card>
      </form>
      <p className="mt-4 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
