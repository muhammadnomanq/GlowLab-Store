"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { BarChart, money } from "@/components/ui";

const TABS = ["Sales", "Products", "Customers", "AI"];

export default function Reports() {
  const [tab, setTab] = useState("Sales");
  const [group, setGroup] = useState("month");
  const [sales, setSales] = useState(null);
  const [prod, setProd] = useState(null);
  const [cust, setCust] = useState(null);
  const [ai, setAi] = useState(null);

  useEffect(() => {
    if (tab === "Sales") api.repSales(group).then((r) => setSales(r.dist));
    if (tab === "Products") api.repProducts().then((r) => setProd(r.dist));
    if (tab === "Customers") api.repCustomers().then((r) => setCust(r.dist));
    if (tab === "AI") api.repAi().then((r) => setAi(r.dist));
  }, [tab, group]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold mb-5">Reports</h1>

      <div className="flex gap-2 mb-5">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
              tab === t
                ? "bg-brand text-white border-brand"
                : "bg-surface border-edge"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Sales" && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="font-bold">Sales over time</div>
            <select
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              className="!w-auto !py-1.5 !text-sm"
            >
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
              <option value="year">Yearly</option>
            </select>
          </div>
          <BarChart
            data={(sales?.data || []).map((d) => ({
              label: String(d.period).slice(-5),
              value: d.total
            }))}
          />
          <div className="text-sm text-soft mt-3">
            Total: {money((sales?.data || []).reduce((s, d) => s + d.total, 0))}
          </div>
        </div>
      )}

      {tab === "Products" && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <div className="font-bold mb-3">Top sellers</div>
            <ul className="space-y-2 text-sm">
              {(prod?.topSellers || []).map((p, i) => (
                <li key={i} className="flex justify-between">
                  <span className="truncate pr-3">
                    {i + 1}. {p.title}
                  </span>
                  <span className="font-semibold">{p.sold}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <div className="font-bold mb-3">Low inventory (≤ 10)</div>
            {(prod?.lowInventory || []).length === 0 ? (
              <p className="text-soft text-sm">All well stocked.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {prod.lowInventory.map((p, i) => (
                  <li key={i} className="flex justify-between">
                    <span className="truncate pr-3">{p.title}</span>
                    <span className="text-danger font-semibold">
                      {p.inventory}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === "Customers" && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card p-5">
            <div className="text-xs uppercase text-soft font-bold">
              Registered
            </div>
            <div className="text-3xl font-extrabold mt-2">
              {cust?.totalCustomers ?? "—"}
            </div>
          </div>
          <div className="card p-5">
            <div className="text-xs uppercase text-soft font-bold">
              Repeat customers
            </div>
            <div className="text-3xl font-extrabold mt-2">
              {cust?.repeatCustomers ?? "—"}
            </div>
          </div>
          <div className="card p-5 lg:col-span-3">
            <div className="font-bold mb-3">Top customers by lifetime value</div>
            <table className="w-full">
              <thead>
                <tr>
                  <th className="th">Customer</th>
                  <th className="th">Orders</th>
                  <th className="th">LTV</th>
                </tr>
              </thead>
              <tbody>
                {(cust?.topByLtv || []).map((c, i) => (
                  <tr key={i}>
                    <td className="td">{c.customer}</td>
                    <td className="td">{c.orders}</td>
                    <td className="td">{money(c.ltv)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "AI" && (
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="card p-5">
            <div className="text-xs uppercase text-soft font-bold">
              Total interactions
            </div>
            <div className="text-3xl font-extrabold mt-2">
              {ai?.totalInteractions ?? "—"}
            </div>
          </div>
          <div className="card p-5 lg:col-span-2">
            <div className="font-bold mb-2">By type</div>
            <div className="flex gap-3 text-sm">
              {Object.entries(ai?.byType || {}).map(([k, v]) => (
                <span key={k} className="px-3 py-1.5 rounded-lg bg-canvas">
                  {k}: <strong>{v}</strong>
                </span>
              ))}
            </div>
          </div>
          <div className="card p-5 lg:col-span-3">
            <div className="font-bold mb-3">Recent prompts</div>
            <ul className="space-y-2 text-sm">
              {(ai?.recentPrompts || []).map((p, i) => (
                <li key={i} className="flex justify-between gap-4">
                  <span className="truncate">
                    <span className="text-soft">[{p.aiType}]</span>{" "}
                    {p.userMessage}
                  </span>
                  <span className="text-soft text-xs whitespace-nowrap">
                    {String(p.timestamp).slice(0, 16).replace("T", " ")}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
