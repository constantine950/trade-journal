"use client";

import { type FormEvent, useState } from "react";
import { useApi } from "@/hooks/useApi";
import { api } from "@/lib/client";
import type { Account } from "@/types/account";

const input = "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2";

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
    <form
      onSubmit={submit}
      className="max-w-md space-y-4 rounded-xl bg-white p-5 shadow"
    >
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Account name</span>
        <input
          className={input}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Currency</span>
        <input
          className={input}
          value={currency}
          maxLength={3}
          onChange={(e) => setCurrency(e.target.value)}
        />
        <span className="mt-1 block text-xs text-neutral-500">
          3-letter code, like USD or NGN
        </span>
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Starting balance</span>
        <input
          className={input}
          inputMode="decimal"
          value={balance}
          onChange={(e) => setBalance(e.target.value)}
        />
        <span className="mt-1 block text-xs text-neutral-500">
          Your balance before the first trade you log. The equity curve and
          drawdown start from here.
        </span>
      </label>

      {error && (
        <p className="whitespace-pre-line rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {saved && <p className="text-sm text-green-700">Saved.</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-black px-5 py-2 font-medium text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </form>
  );
}

export default function SettingsPage() {
  const account = useApi<{ account: Account }>("/api/account");

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      {account.loading && (
        <p className="text-sm text-neutral-500">Loading...</p>
      )}
      {account.error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {account.error}
        </p>
      )}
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
