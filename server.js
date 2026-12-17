// WarungLink backend — Pi Platform API handshake.
// Run: PI_API_KEY=<Server API Key from Pi Developer Web Console> node server.js
// The Server API Key must NEVER be shipped in frontend code.
const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const PI_API = 'https://api.minepi.com/v2';
const KEY = process.env.PI_API_KEY;
if (!KEY) console.warn('PI_API_KEY not set — payment approval/completion will fail until configured.');

async function pi(path, options = {}) {
  const res = await fetch(PI_API + path, {
    ...options,
    headers: { Authorization: 'Key ' + KEY, 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('Pi Platform API ' + res.status + ': ' + JSON.stringify(body));
  return body;
}

// Verify the Pioneer who signed in with Pi Authentication.
app.post('/api/verify', async (req, res) => {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const me = await fetch(PI_API + '/me', { headers: { Authorization: 'Bearer ' + token } });
    if (!me.ok) return res.status(401).json({ error: 'invalid Pi access token' });
    const user = await me.json();
    res.json({ uid: user.uid, username: user.username });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

// Phase 2: approve the payment after checking it matches the invoice.
app.post('/api/payments/approve', async (req, res) => {
  try {
    const { paymentId, invoiceId } = req.body;
    const payment = await pi('/payments/' + paymentId);
    if (invoiceId && payment.metadata && payment.metadata.invoiceId !== invoiceId)
      return res.status(400).json({ error: 'invoice mismatch' });
    await pi('/payments/' + paymentId + '/approve', { method: 'POST' });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

// Phase 3: complete after the transaction is on-chain.
app.post('/api/payments/complete', async (req, res) => {
  try {
    const { paymentId, txid } = req.body;
    await pi('/payments/' + paymentId + '/complete', {
      method: 'POST', body: JSON.stringify({ txid })
    });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: String(e.message || e) }); }
});

app.listen(process.env.PORT || 3000, () => console.log('WarungLink backend on :' + (process.env.PORT || 3000)));
