"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function AiLogs() {
  const [logs, setLogs] = useState([]);
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.aiLogs(type).then((r) => {
      setLogs((r.dist && r.dist.logs) || []);
      setLoading(false);
    });
  }, [type]);

  return (
    <div>
      <h1 className="text-2xl font-extrabold mb-5">AI activity logs</h1>

      <div className="flex gap-2 mb-4">
        {["", "chatbot", "skin-analyzer"].map((t) => (
          <button
            key={t || "all"}
            onClick={() => setType(t)}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              type === t
                ? "bg-brand text-white border-brand"
                : "bg-surface border-edge"
            }`}
          >
            {t || "All"}
          </button>
        ))}
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr>
              <th className="th">Type</th>
              <th className="th">User message</th>
              <th className="th">AI response</th>
              <th className="th">Recommended</th>
              <th className="th">When</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="td text-soft" colSpan={5}>
                  Loading…
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td className="td text-soft" colSpan={5}>
                  No logs yet — interactions appear here once customers use the
                  chatbot or analyzer.
                </td>
              </tr>
            ) : (
              logs.map((l) => (
                <tr key={l.id}>
                  <td className="td">
                    <span className="pill" style={{ background: "#F3E8EE", color: "#A23A55" }}>
                      {l.aiType}
                    </span>
                  </td>
                  <td className="td max-w-[240px] truncate">
                    {l.userMessage}
                  </td>
                  <td className="td max-w-[240px] truncate text-soft">
                    {l.aiResponse}
                  </td>
                  <td className="td">{(l.recommendedProducts || []).length}</td>
                  <td className="td text-xs text-soft whitespace-nowrap">
                    {String(l.timestamp).slice(0, 16).replace("T", " ")}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
