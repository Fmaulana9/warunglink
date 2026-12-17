// WarungLink invoice core — pure logic, shared by UI and tests.
(function (root) {
  'use strict';
  var CATEGORIES = ['Food stall', 'Coffee shop', 'Freelance service', 'Digital goods', 'Community', 'Other'];

  function clean(s, max) { return String(s == null ? '' : s).trim().slice(0, max || 80); }

  function createInvoice(input, now) {
    now = now || Date.now();
    var amount = Number(input.amount);
    if (!isFinite(amount) || amount <= 0) throw new Error('Amount must be a positive number of Pi');
    if (amount > 100000) throw new Error('Amount too large');
    var title = clean(input.title, 80);
    if (!title) throw new Error('Title is required');
    var seller = clean(input.seller, 40);
    if (!seller) throw new Error('Seller name is required');
    var days = Math.min(90, Math.max(1, parseInt(input.dueDays, 10) || 7));
    return {
      v: 1,
      id: 'WL-' + now.toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 1296).toString(36).toUpperCase(),
      title: title,
      seller: seller,
      category: CATEGORIES.indexOf(input.category) >= 0 ? input.category : 'Other',
      amount: Math.round(amount * 10000000) / 10000000,
      memo: clean(input.memo, 140),
      createdAt: now,
      dueAt: now + days * 86400000,
      status: 'open'
    };
  }

  function encodeInvoice(inv) {
    var json = JSON.stringify(inv);
    var b64 = typeof Buffer !== 'undefined'
      ? Buffer.from(json, 'utf8').toString('base64')
      : btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeInvoice(code) {
    var b64 = String(code).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    var json = typeof Buffer !== 'undefined'
      ? Buffer.from(b64, 'base64').toString('utf8')
      : decodeURIComponent(escape(atob(b64)));
    var inv = JSON.parse(json);
    if (!inv || inv.v !== 1 || !(inv.amount > 0) || !inv.title || !inv.seller) throw new Error('Invalid invoice link');
    return inv;
  }

  function invoiceStatus(inv, now) {
    now = now || Date.now();
    if (inv.status === 'paid') return 'paid';
    if (now > inv.dueAt) return 'expired';
    return 'open';
  }

  function formatPi(amount) {
    return Number(amount).toLocaleString('en-US', { maximumFractionDigits: 7 }) + ' Pi';
  }

  function summarize(invoices, now) {
    var s = { open: 0, paid: 0, expired: 0, openTotal: 0, paidTotal: 0 };
    invoices.forEach(function (inv) {
      var st = invoiceStatus(inv, now);
      s[st]++;
      if (st === 'open') s.openTotal += inv.amount;
      if (st === 'paid') s.paidTotal += inv.amount;
    });
    s.openTotal = Math.round(s.openTotal * 1e7) / 1e7;
    s.paidTotal = Math.round(s.paidTotal * 1e7) / 1e7;
    return s;
  }

  var api = { CATEGORIES: CATEGORIES, createInvoice: createInvoice, encodeInvoice: encodeInvoice,
    decodeInvoice: decodeInvoice, invoiceStatus: invoiceStatus, formatPi: formatPi, summarize: summarize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.WarungLink = api;
})(typeof window !== 'undefined' ? window : globalThis);
