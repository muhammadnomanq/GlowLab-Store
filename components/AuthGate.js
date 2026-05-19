"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import api from "@/lib/api";

const NAV = [
  ["Dashboard", "/"],
  ["Products", "/products"],
  ["Orders", "/orders"],
  ["Reports", "/reports"],
  ["AI Logs", "/ai-logs"],
  ["PostEx", "/postex"],
  ["Settings", "/settings"]
];

export default function AuthGate({ children }) {
  const [state, setState] = useState("checking"); // checking | out | in
  const [admin, setAdmin] = useState(null);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const t = (() => {
      try { return localStorage.getItem("adminToken"); } catch (e) { return null; }
    })();
    if (!t) { setState("out"); return; }
    api.dashboard().then((r) => {
      if (r.statusCode === "200") {
        setAdmin(safeAdmin());
        setState("in");
      } else {
        localStorage.removeItem("adminToken");
        setState("out");
      }
    });
  }, []);

  function safeAdmin() {
    try { return JSON.parse(localStorage.getItem("adminInfo") || "null"); }
    catch (e) { return null; }
  }

  async function login() {
    setErr("");
    setBusy(true);
    const r = await api.login(email, pw);
    setBusy(false);
    if (r.statusCode === "200") {
      localStorage.setItem("adminToken", r.dist.token);
      localStorage.setItem("adminInfo", JSON.stringify(r.dist.admin));
      setAdmin(r.dist.admin);
      setState("in");
    } else {
      setErr(r.statusMessage || "Login failed");
    }
  }

  function logout() {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminInfo");
    setState("out");
  }

  if (state === "checking")
    return (
      <div className="min-h-screen grid place-items-center text-soft text-sm">
        Loading admin…
      </div>
    );

  if (state === "out")
    return (
      <div className="min-h-screen grid place-items-center px-5">
        <div className="card p-8 w-full max-w-sm">
          <div className="font-bold text-2xl">
            Glow<span className="text-brand-2">Lab</span> Admin
          </div>
          <p className="text-soft text-sm mt-1 mb-6">
            Sign in to manage the store.
          </p>
          <label className="text-xs font-semibold text-soft">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@store.pk"
            className="mt-1 mb-4"
          />
          <label className="text-xs font-semibold text-soft">Password</label>
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
            placeholder="••••••••"
            className="mt-1 mb-2"
          />
          {err && <p className="text-danger text-sm my-2">{err}</p>}
          <button onClick={login} disabled={busy} className="btn w-full mt-4">
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="text-[11px] text-soft mt-4">
            Default seed: admin@store.pk / Admin@123
          </p>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen flex">
      <aside className="w-[230px] shrink-0 bg-surface border-r border-edge hidden md:flex flex-col">
        <div className="px-5 py-5 font-bold text-xl border-b border-edge">
          Glow<span className="text-brand-2">Lab</span>
          <div className="text-[11px] font-medium text-soft">Admin panel</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(([t, h]) => {
            const active = path === h;
            return (
              <Link
                key={h}
                href={h}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                  active
                    ? "bg-brand text-white"
                    : "text-ink hover:bg-canvas"
                }`}
              >
                {t}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={logout}
          className="m-3 btn-ghost btn text-sm"
        >
          Log out
        </button>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="h-14 bg-surface border-b border-edge flex items-center justify-between px-5">
          <div className="md:hidden font-bold">
            Glow<span className="text-brand-2">Lab</span>
          </div>
          <div className="text-sm text-soft hidden md:block">
            {NAV.find(([, h]) => h === path)?.[0] || "Admin"}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-soft">
              {admin?.email || "admin"}
            </span>
            <span className="pill" style={{ background: "#F3E8EE", color: "#A23A55" }}>
              {admin?.role || "admin"}
            </span>
            <button onClick={logout} className="md:hidden text-sm underline">
              Out
            </button>
          </div>
        </header>
        <div className="p-5 md:p-7 max-w-[1200px]">{children}</div>
      </div>
    </div>
  );
}
