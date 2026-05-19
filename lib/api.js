// lib/api.js — admin client. Token is read from localStorage on every call.
const BASE = process.env.NEXT_PUBLIC_API_BASE;

function token() {
  try { return localStorage.getItem("adminToken") || ""; } catch (e) { return ""; }
}

async function call(action, { params = {}, body = null } = {}) {
  if (!BASE) throw new Error("NEXT_PUBLIC_API_BASE not set (copy .env.local.example).");
  let url = BASE + "?action=" + encodeURIComponent(action);
  Object.keys(params).forEach((k) => {
    if (params[k] !== undefined && params[k] !== null && params[k] !== "")
      url += "&" + k + "=" + encodeURIComponent(params[k]);
  });
  const t = token();
  if (t) url += "&token=" + encodeURIComponent(t);
  const opts = { method: body ? "POST" : "GET" };
  if (body) opts.body = JSON.stringify({ action, token: t, ...body });
  const res = await fetch(url, opts);
  return res.json(); // { statusCode, statusMessage, dist }
}

export const api = {
  login: (email, password) => call("admin.login", { body: { email, password } }),

  dashboard:    () => call("reports.dashboard"),
  repSales:  (group) => call("reports.sales", { params: { group } }),
  repProducts:  () => call("reports.products"),
  repCustomers: () => call("reports.customers"),
  repAi:        () => call("reports.ai"),

  products: () => call("products.list", { params: { includeDrafts: 1, limit: 200 } }),
  productCreate: (b) => call("products.create", { body: b }),
  productUpdate: (b) => call("products.update", { body: b }),
  productDelete: (id) => call("products.delete", { body: { id } }),

  orders: (status) => call("orders.list", { params: { status, limit: 200 } }),
  orderGet: (id) => call("orders.get", { params: { id } }),
  orderStatus: (orderId, status, trackingNumber) =>
    call("orders.updateStatus", { body: { orderId, status, trackingNumber } }),

  aiLogs: (aiType) => call("ai.logs", { params: { aiType, limit: 200 } }),

  settings: () => call("settings.get"),
  settingSet: (key, value) => call("settings.set", { body: { key, value } }),

  pxCities:        () => call("postex.cities"),
  pxPickups:       () => call("postex.pickupAddresses"),
  pxOrderTypes:    () => call("postex.orderTypes"),
  pxStatuses:      () => call("postex.orderStatuses"),
  pxCreatePickup:  (b) => call("postex.createPickupAddress", { body: b }),
  pxBook: (orderId, pickupAddressCode) =>
    call("postex.createOrder", { body: { orderId, pickupAddressCode } }),
  pxBulkBook: (orderIds, pickupAddressCode) =>
    call("postex.bulkBook", { body: { orderIds, pickupAddressCode } }),
  pxTrack: (trackingNumber) => call("postex.track", { body: { trackingNumber } }),
  pxLoadSheet: (trackingNumbers, pickupAddress) =>
    call("postex.loadSheet", { body: { trackingNumbers, pickupAddress } }),
  pxAirwayBill: (trackingNumbers) =>
    call("postex.airwayBill", { body: { trackingNumbers } }),
  pxCancel: (trackingNumber) => call("postex.cancel", { body: { trackingNumber } }),
  pxPayment: (trackingNumber) => call("postex.paymentStatus", { body: { trackingNumber } }),
  pxListOrders: (orderStatusID, fromDate, toDate) =>
    call("postex.listOrders", { body: { orderStatusID, fromDate, toDate } })
};

export default api;
