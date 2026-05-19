"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Stat, BarChart, money } from "@/components/ui";

export default function Dashboard() {
  const [d, setD] = useState(null);

  useEffect(() => {
    api.dashboard().then((r) => setD(r.dist || null));
  }, []);

  if (!d)
    return <div className="text-soft text-sm">Loading dashboard…</div>;

  const monthly = (d.monthlySales || []).map((m) => ({
    label: m.month.slice(2),
    value: m.total
  }));

  return (
    <div>
      <h1 className="text-2xl font-extrabold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total sales" value={money(d.totalSales)} />
        <Stat label="Today" value={money(d.todaySales)} />
        <Stat label="Total orders" value={d.totalOrders} />
        <Stat label="Customers" value={d.customers} />
        <Stat label="Pending" value={d.pendingOrders} sub="need action" />
        <Stat label="Unfulfilled" value={d.unfulfilledOrders} />
        <Stat label="Delivered" value={d.deliveredOrders} />
        <Stat label="Cancelled" value={d.cancelledOrders} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mt-6">
        <div className="card p-5 lg:col-span-2">
          <div className="font-bold mb-3">Monthly sales</div>
          <BarChart data={monthly} />
        </div>
        <div className="card p-5">
          <div className="font-bold mb-3">Top products</div>
          {(d.topProducts || []).length === 0 ? (
            <p className="text-soft text-sm">No sales yet.</p>
          ) : (
            <ul className="space-y-3">
              {d.topProducts.map((p, i) => (
                <li key={i} className="flex justify-between text-sm">
                  <span className="truncate pr-3">
                    {i + 1}. {p.title}
                  </span>
                  <span className="font-semibold">{p.qty} sold</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card p-5 mt-5">
        <div className="font-bold mb-3">Order status breakdown</div>
        <div className="flex flex-wrap gap-3 text-sm">
          {Object.entries(d.statusBreakdown || {}).map(([k, v]) => (
            <span key={k} className="px-3 py-1.5 rounded-lg bg-canvas">
              {k}: <strong>{v}</strong>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
