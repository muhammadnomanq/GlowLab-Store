"use client";

export function StatusPill({ status }) {
  const map = {
    pending:   ["#FEF3C7", "#B45309"],
    confirmed: ["#DBEAFE", "#1D4ED8"],
    packed:    ["#E0E7FF", "#4338CA"],
    shipped:   ["#CCFBF1", "#0F766E"],
    delivered: ["#DCFCE7", "#15803D"],
    cancelled: ["#FEE2E2", "#B91C1C"]
  };
  const [bg, fg] = map[status] || ["#EEE", "#555"];
  return (
    <span className="pill" style={{ background: bg, color: fg }}>
      {status}
    </span>
  );
}

export function Stat({ label, value, sub }) {
  return (
    <div className="card p-5">
      <div className="text-xs font-semibold uppercase tracking-wide text-soft">
        {label}
      </div>
      <div className="text-2xl font-extrabold mt-2">{value}</div>
      {sub && <div className="text-xs text-soft mt-1">{sub}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`card bg-surface w-full ${wide ? "max-w-3xl" : "max-w-xl"} my-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-edge">
          <h3 className="font-bold text-lg">{title}</h3>
          <button onClick={onClose} className="text-soft text-xl leading-none">
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// Lightweight dependency-free SVG bar chart
export function BarChart({ data, height = 220 }) {
  if (!data || data.length === 0)
    return <div className="text-soft text-sm py-10 text-center">No data yet.</div>;
  const max = Math.max(...data.map((d) => d.value), 1);
  const w = 760;
  const pad = 36;
  const bw = (w - pad * 2) / data.length;
  return (
    <svg
      viewBox={`0 0 ${w} ${height}`}
      className="w-full"
      preserveAspectRatio="none"
    >
      <line
        x1={pad}
        y1={height - 26}
        x2={w - pad}
        y2={height - 26}
        stroke="#E4E5E9"
      />
      {data.map((d, i) => {
        const bh = ((d.value / max) * (height - 60)) | 0;
        const x = pad + i * bw + bw * 0.18;
        const bwid = bw * 0.64;
        return (
          <g key={i}>
            <rect
              x={x}
              y={height - 26 - bh}
              width={bwid}
              height={bh}
              rx="4"
              fill="#3B2233"
            />
            <text
              x={x + bwid / 2}
              y={height - 10}
              fontSize="10"
              fill="#6B7280"
              textAnchor="middle"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function money(n) {
  return "PKR " + Number(n || 0).toLocaleString("en-PK");
}
