"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Modal, StatusPill, money } from "@/components/ui";

const STATUSES = ["pending","confirmed","packed","shipped","delivered","cancelled"];

export default function Orders() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [sel, setSel] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [pickCode, setPickCode] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [checked, setChecked] = useState({});
  const [bulkPick, setBulkPick] = useState("");
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);

  function load() {
    setLoading(true);
    api.orders(filter).then((r) => {
      setList((r.dist && r.dist.orders) || []);
      setChecked({});
      setLoading(false);
    });
  }
  useEffect(load, [filter]);

  useEffect(() => {
    api.pxPickups().then((r) => {
      const d = r.dist;
      const arr = d && (d.dist || d);
      setPickups(Array.isArray(arr) ? arr : []);
    });
  }, []);

  const bookable = list.filter((o) => !o.trackingNumber && o.status !== "cancelled");
  const selectedIds = Object.keys(checked).filter((k) => checked[k]);
  const allBookableChecked = bookable.length > 0 && bookable.every((o) => checked[o.orderId]);

  function toggle(id) { setChecked((c) => ({ ...c, [id]: !c[id] })); }
  function toggleAll() {
    if (allBookableChecked) setChecked({});
    else { const n = {}; bookable.forEach((o) => (n[o.orderId] = true)); setChecked(n); }
  }

  async function bulkBook() {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    setBulkResult(null);
    const r = await api.pxBulkBook(selectedIds, bulkPick);
    setBulkBusy(false);
    if (r.statusCode === "200") { setBulkResult(r.dist); load(); }
    else setBulkResult({ booked: 0, failed: selectedIds.length, total: selectedIds.length, results: [], error: r.statusMessage || "Bulk booking failed" });
  }

  async function setStatus(s) {
    setBusy("status");
    const r = await api.orderStatus(sel.orderId, s);
    setBusy("");
    if (r.statusCode === "200") { setSel({ ...sel, status: s }); load(); }
    else setNote(r.statusMessage || "Update failed");
  }
  async function book() {
    setBusy("book"); setNote("");
    const r = await api.pxBook(sel.orderId, pickCode);
    setBusy("");
    if (r.statusCode === "200" && r.dist && r.dist.trackingNumber) {
      setNote("Booked. Tracking: " + r.dist.trackingNumber);
      setSel({ ...sel, trackingNumber: r.dist.trackingNumber, status: "confirmed" });
      load();
    } else {
      setNote((r.dist && r.dist.postex && r.dist.postex.statusMessage) || r.statusMessage || "Booking failed (check PostEx token in Phase 1 setSecrets).");
    }
  }
  async function track() {
    setBusy("track");
    const r = await api.pxTrack(sel.trackingNumber);
    setBusy("");
    const px = r.dist || {};
    const status = (px.dist && px.dist.transactionStatus) || px.transactionStatus || px.statusMessage || "See PostEx";
    setNote("PostEx status: " + status);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-3">
        <h1 className="text-2xl font-extrabold">Orders</h1>
        {bookable.length > 0 && <span className="text-sm text-soft">{bookable.length} un-booked</span>}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <Chip on={filter === ""} onClick={() => setFilter("")}>All</Chip>
        {STATUSES.map((s) => (
          <Chip key={s} on={filter === s} onClick={() => setFilter(s)}>{s}</Chip>
        ))}
      </div>

      {selectedIds.length > 0 && (
        <div className="card p-3 mb-4 flex flex-wrap items-center gap-3 sticky top-2 z-30 bg-surface">
          <span className="font-semibold text-sm">{selectedIds.length} selected</span>
          <select value={bulkPick} onChange={(e) => setBulkPick(e.target.value)} className="!w-auto !py-2 !text-sm">
            <option value="">Pickup: default / from token</option>
            {pickups.map((p, i) => (
              <option key={i} value={p.addressCode}>{p.cityName} — {p.address}</option>
            ))}
          </select>
          <button onClick={bulkBook} disabled={bulkBusy} className="btn">
            {bulkBusy ? `Booking ${selectedIds.length}…` : `Book ${selectedIds.length} with PostEx`}
          </button>
          <button onClick={() => setChecked({})} className="btn btn-ghost text-sm">Clear</button>
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[880px]">
          <thead>
            <tr>
              <th className="th w-10">
                <input type="checkbox" className="!w-auto" checked={allBookableChecked} onChange={toggleAll} title="Select all un-booked" />
              </th>
              <th className="th">Order</th>
              <th className="th">Customer</th>
              <th className="th">City</th>
              <th className="th">Total</th>
              <th className="th">Status</th>
              <th className="th">Tracking</th>
              <th className="th">Date</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="td text-soft" colSpan={8}>Loading…</td></tr>
            ) : list.length === 0 ? (
              <tr><td className="td text-soft" colSpan={8}>No orders.</td></tr>
            ) : (
              list.map((o) => {
                const canBook = !o.trackingNumber && o.status !== "cancelled";
                return (
                  <tr key={o.orderId} className="row">
                    <td className="td" onClick={(e) => e.stopPropagation()}>
                      {canBook ? (
                        <input type="checkbox" className="!w-auto" checked={!!checked[o.orderId]} onChange={() => toggle(o.orderId)} />
                      ) : (
                        <span className="text-soft text-xs">—</span>
                      )}
                    </td>
                    <td className="td font-medium" onClick={() => { setSel(o); setNote(""); setPickCode(""); }}>{o.orderRefNumber}</td>
                    <td className="td" onClick={() => setSel(o)}>
                      {o.customerName}
                      <div className="text-xs text-soft">{o.customerPhone}</div>
                    </td>
                    <td className="td" onClick={() => setSel(o)}>{o.cityName}</td>
                    <td className="td" onClick={() => setSel(o)}>{money(o.total)}</td>
                    <td className="td" onClick={() => setSel(o)}><StatusPill status={o.status} /></td>
                    <td className="td text-xs" onClick={() => setSel(o)}>{o.trackingNumber || "—"}</td>
                    <td className="td text-xs text-soft" onClick={() => setSel(o)}>{String(o.createdAt).slice(0, 10)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal open={!!bulkResult} onClose={() => setBulkResult(null)} title="Bulk booking result">
        {bulkResult && (
          <div>
            {bulkResult.error ? (
              <p className="text-danger text-sm">{bulkResult.error}</p>
            ) : (
              <div className="flex gap-4 mb-4">
                <span className="pill" style={{ background: "#DCFCE7", color: "#15803D" }}>Booked: {bulkResult.booked}</span>
                {bulkResult.failed > 0 && (
                  <span className="pill" style={{ background: "#FEE2E2", color: "#B91C1C" }}>Failed: {bulkResult.failed}</span>
                )}
              </div>
            )}
            <div className="max-h-72 overflow-y-auto">
              {(bulkResult.results || []).map((r, i) => (
                <div key={i} className="flex justify-between text-sm py-2 border-b border-edge last:border-0">
                  <span>{r.orderRefNumber || r.orderId}</span>
                  {r.success ? <span className="text-ok">{r.trackingNumber}</span> : <span className="text-danger">failed</span>}
                </div>
              ))}
            </div>
            {bulkResult.failed > 0 && !bulkResult.error && (
              <p className="text-xs text-soft mt-3">Failed ones usually mean a city PostEx doesn't deliver to, or a missing PostEx token. They stay un-booked so you can retry.</p>
            )}
            <div className="flex justify-end mt-5">
              <button onClick={() => setBulkResult(null)} className="btn">Done</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!sel} onClose={() => setSel(null)} title={sel ? "Order " + sel.orderRefNumber : ""} wide>
        {sel && (
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <Section title="Customer">
                <p className="text-sm">{sel.customerName}</p>
                <p className="text-sm text-soft">{sel.customerPhone}</p>
                <p className="text-sm text-soft">{sel.customerEmail}</p>
                <p className="text-sm mt-2">{sel.deliveryAddress}</p>
                <p className="text-sm">{sel.cityName}</p>
                {sel.orderNotes && <p className="text-sm mt-2 italic text-soft">“{sel.orderNotes}”</p>}
              </Section>
              <Section title="Items">
                {sel.items.map((i, k) => (
                  <div key={k} className="flex justify-between text-sm py-1 border-b border-edge last:border-0">
                    <span>{i.title} × {i.qty}</span>
                    <span>{money(i.price * i.qty)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm mt-2"><span className="text-soft">Subtotal</span><span>{money(sel.subtotal)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-soft">Shipping</span><span>{money(sel.shipping)}</span></div>
                <div className="flex justify-between font-bold mt-1"><span>Total</span><span>{money(sel.total)}</span></div>
              </Section>
            </div>
            <div>
              <Section title="Status">
                <div className="flex items-center gap-2 mb-3"><StatusPill status={sel.status} /></div>
                <div className="flex flex-wrap gap-2">
                  {STATUSES.map((s) => (
                    <button key={s} disabled={busy === "status" || s === sel.status} onClick={() => setStatus(s)} className="btn btn-ghost text-xs">{s}</button>
                  ))}
                </div>
              </Section>
              <Section title="PostEx shipment">
                {sel.trackingNumber ? (
                  <div>
                    <p className="text-sm">Tracking: <strong>{sel.trackingNumber}</strong></p>
                    <button onClick={track} disabled={busy === "track"} className="btn btn-ghost text-sm mt-3">{busy === "track" ? "Checking…" : "Track parcel"}</button>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-semibold text-soft block mb-1">Pickup address</label>
                    <select value={pickCode} onChange={(e) => setPickCode(e.target.value)} className="mb-3">
                      <option value="">Default / from token</option>
                      {pickups.map((p, i) => (
                        <option key={i} value={p.addressCode}>{p.cityName} — {p.address}</option>
                      ))}
                    </select>
                    <button onClick={book} disabled={busy === "book"} className="btn w-full">{busy === "book" ? "Booking…" : "Book shipment with PostEx"}</button>
                  </div>
                )}
                {note && <p className="text-sm mt-3 p-2 rounded bg-canvas">{note}</p>}
              </Section>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Chip({ on, children, ...rest }) {
  return (
    <button {...rest} className={`px-3 py-1.5 rounded-lg text-sm border ${on ? "bg-brand text-white border-brand" : "bg-surface border-edge text-ink"}`}>
      {children}
    </button>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <div className="text-xs font-bold uppercase tracking-wide text-soft mb-2">{title}</div>
      <div className="card p-4">{children}</div>
    </div>
  );
}
