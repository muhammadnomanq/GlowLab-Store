"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

const KNOWN = [
  ["storeName", "Store name"],
  ["currency", "Currency code"],
  ["shippingFee", "Flat shipping fee (PKR)"],
  ["freeShippingOver", "Free shipping over (PKR)"],
  ["supportPhone", "Support phone"]
];

export default function Settings() {
  const [vals, setVals] = useState({});
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.settings().then((r) => setVals(r.dist || {}));
  }, []);

  async function saveAll() {
    setBusy(true);
    setSaved("");
    for (const [k] of KNOWN) {
      await api.settingSet(k, vals[k] ?? "");
    }
    setBusy(false);
    setSaved("Settings saved.");
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-extrabold mb-5">Settings</h1>
      <div className="card p-6 space-y-4">
        {KNOWN.map(([k, label]) => (
          <div key={k}>
            <label className="text-xs font-semibold text-soft block mb-1">
              {label}
            </label>
            <input
              value={vals[k] ?? ""}
              onChange={(e) => setVals({ ...vals, [k]: e.target.value })}
            />
          </div>
        ))}
        <div className="flex items-center gap-3 pt-2">
          <button onClick={saveAll} disabled={busy} className="btn">
            {busy ? "Saving…" : "Save settings"}
          </button>
          {saved && <span className="text-ok text-sm">{saved}</span>}
        </div>
      </div>
      <p className="text-xs text-soft mt-4">
        These drive the storefront (shipping calculation, currency, store name).
        Changes are live immediately — the store reads them on each visit.
      </p>
    </div>
  );
}
