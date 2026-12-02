import { TradeForm } from "@/components/trades/TradeForm";

export default function NewTradePage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-2xl font-semibold text-ink">New trade</h1>
      <TradeForm />
    </div>
  );
}
