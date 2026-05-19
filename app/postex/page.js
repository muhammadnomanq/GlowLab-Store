"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function PostExPage() {
  const [cities, setCities] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [tab, setTab] = useState("cities");

  // create pickup form
  const [pf, setPf] = useState({
    address: "", addressTypeId: 2, cityName: "",
    contactPersonName: "", phone1: "", phone2: ""
  });
  const [pmsg, setPmsg] = useState("");

  // tools
  const [trackNo, setTrackNo] = useState("");
  const [trackOut, setTrackOut] = useState("");
  const [bulkNos, setBulkNos] = useState("");
  const [toolMsg, setToolMsg] = useState("");

  function arrOf(r) {
    const d = r.dist;
    const a = d && (d.dist || d);
    return Array.isArray(a) ? a : [];
  }

  useEffect(() => {
    api.pxCities().then((r) => setCities(arrOf(r)));
    api.pxPickups().then((r) => setPickups(arrOf(r)));
  }, []);

  async function createPickup() {
    setPmsg("Saving…");
    const r = await api.pxCreatePickup({
      ...pf,
      addressTypeId: Number(pf.addressTypeId)
    });
    setPmsg(r.statusMessage || JSON.stringify(r.dist));
    if (r.statusCode === "200")
      api.pxPickups().then((x) => setPickups(arrOf(x)));
  }

  async function doTrack() {
    setTrackOut("Checking…");
    const r = await api.pxTrack(trackNo.trim());
    setTrackOut(JSON.stringify(r.dist, null, 2));
  }

  async function loadSheet() {
    setToolMsg("Requesting…");
    const nums = bulkNos.split(/[\s,]+/).filter(Boolean);
    const r = await api.pxLoadSheet(nums, "");
    setToolMsg(r.statusMessage + " — " + JSON.stringify(r.dist).slice(0, 300));
  }
  async function airway() {
    setToolMsg("Requesting…");
    const nums = bulkNos.split(/[\s,]+/).filter(Boolean).slice(0, 10);
    const r = await api.pxAirwayBill(nums);
    setToolMsg(r.statusMessage + " — " + JSON.stringify(r.dist).slice(0, 300));
  }
  async function cancel() {
    if (!confirm("Cancel this tracking number at PostEx?")) return;
    const r = await api.pxCancel(trackNo.trim());
    setTrackOut(JSON.stringify(r.dist, null, 2));
  }

  const TABS = [
    ["cities", "Operational cities"],
    ["pickups", "Pickup addresses"],
    ["tools", "Shipment tools"]
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold mb-2">PostEx</h1>
      <p className="text-soft text-sm mb-5">
        Live courier integration (v4.1.9). Requires a valid PostEx token set in
        Phase 1 <code>setSecrets()</code>.
      </p>

      <div className="flex gap-2 mb-5">
        {TABS.map(([k, t]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
              tab === k
                ? "bg-brand text-white border-brand"
                : "bg-surface border-edge"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "cities" && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px]">
            <thead>
              <tr>
                <th className="th">City</th>
                <th className="th">Country</th>
                <th className="th">Pickup</th>
                <th className="th">Delivery</th>
              </tr>
            </thead>
            <tbody>
              {cities.length === 0 ? (
                <tr>
                  <td className="td text-soft" colSpan={4}>
                    No data (token not set or no network).
                  </td>
                </tr>
              ) : (
                cities.map((c, i) => (
                  <tr key={i}>
                    <td className="td">{c.operationalCityName}</td>
                    <td className="td">{c.countryName}</td>
                    <td className="td">{String(c.isPickupCity)}</td>
                    <td className="td">{String(c.isDeliveryCity)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "pickups" && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[420px]">
              <thead>
                <tr>
                  <th className="th">City</th>
                  <th className="th">Address</th>
                  <th className="th">Code</th>
                </tr>
              </thead>
              <tbody>
                {pickups.length === 0 ? (
                  <tr>
                    <td className="td text-soft" colSpan={3}>
                      No pickup addresses.
                    </td>
                  </tr>
                ) : (
                  pickups.map((p, i) => (
                    <tr key={i}>
                      <td className="td">{p.cityName}</td>
                      <td className="td">{p.address}</td>
                      <td className="td text-xs">{p.addressCode}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="card p-5">
            <div className="font-bold mb-3">Create pickup address</div>
            <div className="space-y-3">
              <input
                placeholder="Address"
                value={pf.address}
                onChange={(e) => setPf({ ...pf, address: e.target.value })}
              />
              <input
                placeholder="City"
                value={pf.cityName}
                onChange={(e) => setPf({ ...pf, cityName: e.target.value })}
              />
              <input
                placeholder="Contact person"
                value={pf.contactPersonName}
                onChange={(e) =>
                  setPf({ ...pf, contactPersonName: e.target.value })
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Phone 1"
                  value={pf.phone1}
                  onChange={(e) => setPf({ ...pf, phone1: e.target.value })}
                />
                <input
                  placeholder="Phone 2"
                  value={pf.phone2}
                  onChange={(e) => setPf({ ...pf, phone2: e.target.value })}
                />
              </div>
              <select
                value={pf.addressTypeId}
                onChange={(e) =>
                  setPf({ ...pf, addressTypeId: e.target.value })
                }
              >
                <option value={2}>Pickup</option>
                <option value={1}>Return</option>
              </select>
              <button onClick={createPickup} className="btn w-full">
                Save pickup address
              </button>
              {pmsg && (
                <p className="text-sm p-2 rounded bg-canvas">{pmsg}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === "tools" && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card p-5">
            <div className="font-bold mb-3">Track / Cancel by number</div>
            <input
              placeholder="CX-XXXXXXXXXXX"
              value={trackNo}
              onChange={(e) => setTrackNo(e.target.value)}
            />
            <div className="flex gap-2 mt-3">
              <button onClick={doTrack} className="btn">
                Track
              </button>
              <button onClick={cancel} className="btn btn-ghost">
                Cancel order
              </button>
            </div>
            {trackOut && (
              <pre className="text-xs bg-canvas p-3 rounded mt-3 overflow-x-auto whitespace-pre-wrap">
                {trackOut}
              </pre>
            )}
          </div>

          <div className="card p-5">
            <div className="font-bold mb-3">
              Load sheet / Airway bill (multiple)
            </div>
            <textarea
              rows={4}
              placeholder="Tracking numbers, comma or newline separated"
              value={bulkNos}
              onChange={(e) => setBulkNos(e.target.value)}
            />
            <div className="flex gap-2 mt-3">
              <button onClick={loadSheet} className="btn">
                Generate load sheet
              </button>
              <button onClick={airway} className="btn btn-ghost">
                Airway bill (max 10)
              </button>
            </div>
            {toolMsg && (
              <p className="text-sm p-2 rounded bg-canvas mt-3 break-words">
                {toolMsg}
              </p>
            )}
            <p className="text-xs text-soft mt-3">
              Load sheet & airway bill return PDFs from PostEx; the raw response
              is shown here. For production you'd stream the PDF to a download.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
