# WarungLink — Pi Payment Links & QR Invoices for Local Sellers

**Pi Next Hackathon entry.** WarungLink lets Indonesian food stalls (*warung*),
coffee shops, freelancers and community sellers accept Pi in seconds: create an
invoice, share the payment link or let the customer scan the QR code, and the
customer pays with Pi inside Pi Browser.

- **Live demo:** https://fmaulana9.github.io/warunglink/
- **Privacy policy:** https://fmaulana9.github.io/warunglink/privacy.html

## Why

Millions of Pioneers in Indonesia already hold Pi, but a small seller has no
simple way to ask for a specific amount. WarungLink is the missing checkout:
amount, item, seller and due date travel inside the link itself — no account,
no database, no setup. The seller dashboard tracks open / paid / expired
invoices and totals in Pi.

## How Pi is integrated

- **Pi Authentication only** (`Pi.authenticate(['username','payments'], …)`) —
  no email, password or third-party login, per Mainnet Listing Requirements.
- **Pi payments only** (`Pi.createPayment`) with the full three-phase
  handshake: frontend trigger → backend approve → backend complete through the
  Pi Platform API (`server.js`, Server API Key stays server-side).
- **PiNet-ready flow:** anyone can preview an invoice from a shared link in a
  normal browser; Pi sign-in is only requested at the moment of payment.
- **Sandbox mode** (`Pi.init({version:'2.0', sandbox:true})`) for testing,
  plus a clearly labelled sandbox demo payment for previewing the flow
  outside Pi Browser. No real Pi moves in demo mode.
- Unique branding, no Pi logo/colors misuse, domain does not start with "pi".

## Run it

Static demo: open `index.html` (or the GitHub Pages link above).

Full payment flow:

```bash
npm install
PI_API_KEY=<Server API Key from Pi Developer Web Console> node server.js
```

Then set `CONFIG.apiBase` in `index.html` to the backend URL and register the
app (development URL + production URL) in the Pi Developer Web Console.

## Tests

```bash
node test/invoice.test.js   # 5/5
```

## Honest scope

Hackathon build. Invoice data lives in the link and on the seller's device;
settlement to individual sellers (A2U payout) is the next step after app
registration and backend hosting. Built with AI assistance, human-reviewed.
WarungLink is independent and not affiliated with Pi Network.
