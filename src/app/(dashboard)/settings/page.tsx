"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, ErrorNote } from "@/components/ui/Card";
import { Field, inputClass } from "@/components/ui/Input";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/client";
import type { Account } from "@/types/account";

function SettingsForm({
  account,
  onSaved,
}: {
  account: Account;
  onSaved: () => void;
}) {
  const [name, setName] = useState(account.name);
  const [currency, setCurrency] = useState(account.currency);
  const [balance, setBalance] = useState(String(account.startingBalance));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const startingBalance = Number(balance);
    if (
      balance.trim() === "" ||
      Number.isNaN(startingBalance) ||
      startingBalance < 0
    ) {
      return setError("Starting balance must be a number, zero or more");
    }

    setSaving(true);
    try {
      await api("/api/account", {
        method: "PATCH",
        body: JSON.stringify({ name, currency, startingBalance }),
      });
      setSaved(true);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <Card className="max-w-md space-y-4 p-5">
        <Field label="Account name">
          <input
            className={inputClass}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Currency" hint="3-letter code, like USD or NGN">
          <input
            className={inputClass}
            value={currency}
            maxLength={3}
            onChange={(e) => setCurrency(e.target.value)}
          />
        </Field>
        <Field
          label="Starting balance"
          hint="Your balance before the first trade you log. The equity curve and drawdown start from here."
        >
          <input
            className={inputClass}
            inputMode="decimal"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
        </Field>

        {error && <ErrorNote>{error}</ErrorNote>}
        {saved && <p className="text-sm font-medium text-gain">Saved</p>}

        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </Card>
    </form>
  );
}

export default function SettingsPage() {
  const account = useApi<{ account: Account }>("/api/account");

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold text-ink">Settings</h1>
      {account.loading && <p className="text-sm text-muted">Loading...</p>}
      {account.error && <ErrorNote>{account.error}</ErrorNote>}
      {account.data && (
        <SettingsForm
          key={account.data.account.id}
          account={account.data.account}
          onSaved={account.reload}
        />
      )}
    </div>
  );
}
