# Phase 3 — Admin Panel: run it & deploy it

This is the **separate** Shopify-style admin app (`backend-admin`). It talks to
the same Phase 1 API as the storefront. Nothing here is hardcoded.

## What's inside
- Secure login (uses the `admin.login` endpoint + signed token)
- Dashboard: sales, today, orders, customers, monthly chart, top products
- Product manager: add / edit / delete, inventory, categories, featured, status,
  image URLs (paste Google Drive public links)
- Order manager: filter by status, view detail, change status, and the
  **"Book shipment with PostEx"** button (saves the tracking number back to
  the order), plus live parcel tracking
- Reports: Sales (day/week/month/year chart), Products (top sellers + low
  stock), Customers (LTV + repeat), AI usage
- AI Logs: every chatbot & skin-analyzer interaction
- PostEx tools: operational cities, pickup addresses + create, track/cancel,
  load sheet, airway bill
- Settings: store name, currency, shipping fee, free-shipping threshold

## A. Run locally (5 min)
1. Unzip `backend-admin.zip`, open a terminal inside the folder.
2. Copy `.env.local.example` → `.env.local`, set `NEXT_PUBLIC_API_BASE` to the
   **same Phase 1 `/exec` URL** the storefront uses.
3. `npm install` then `npm run dev`.
4. Open <http://localhost:3001> (it runs on port 3001 so it can run at the
   same time as the storefront on 3000).
5. Log in with the seed admin: `admin@store.pk` / `Admin@123`.

## B. Deploy on Vercel (free)
1. Push the `backend-admin` folder to its **own GitHub repo**.
2. vercel.com → Add New → Project → import it.
3. Add env var `NEXT_PUBLIC_API_BASE` = your `/exec` URL.
4. Deploy. You get a separate admin URL (keep it private — it's `noindex`).

## Notes for your report
- Two separate deployments (store + admin) sharing one Apps Script API and one
  Google Sheet — exactly the architecture in the brief.
- Admin auth is a server-signed HMAC token; every admin endpoint re-verifies it
  in Apps Script (`guard_`), so the panel can't be bypassed by calling the API
  directly without a valid token.
- The PostEx "Book shipment" button calls `postex.createOrder`, which posts the
  order to PostEx v4.1.9 and writes the returned `CX-` tracking number straight
  back into the Orders sheet. If the PostEx token isn't set, it fails gracefully
  with a clear message instead of crashing.
- Charts are hand-built SVG (no chart library) so there are no extra
  dependencies to break on a fresh machine.

## Known honest limitations (good to mention proactively)
- Image upload is by **pasting Google Drive public URLs**, not a drag-and-drop
  uploader. Direct Drive upload needs OAuth/Drive API wiring — a clean "future
  work" point. The storage model (URL in Sheet → store renders dynamically) is
  exactly per the brief.
- Load sheet / airway bill return PDFs from PostEx; the panel shows the raw
  response. Streaming them as file downloads is a small enhancement.

When the admin panel runs and you can log in, reply **"Phase 4"** and I'll wire
the real AI: OpenAI-powered chatbot with product reasoning, and the skin
analyzer with image analysis — both logging to the AI Logs you can already see
here.
