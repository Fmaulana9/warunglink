const assert = require('assert');
const W = require('../invoice.js');
const now = 1797500000000;
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok', name); };

t('create + encode/decode roundtrip (unicode)', () => {
  const inv = W.createInvoice({ title: 'Kopi susu — 2 gelas', seller: 'Warung Sari', category: 'Coffee shop', amount: 1.5, memo: 'Meja 4', dueDays: 3 }, now);
  const back = W.decodeInvoice(W.encodeInvoice(inv));
  assert.strictEqual(back.title, inv.title); assert.strictEqual(back.amount, 1.5);
  assert.strictEqual(back.dueAt, now + 3 * 86400000);
});
t('rejects bad amount/title/seller', () => {
  assert.throws(() => W.createInvoice({ title: 'x', seller: 'y', amount: 0 }, now));
  assert.throws(() => W.createInvoice({ title: '', seller: 'y', amount: 1 }, now));
  assert.throws(() => W.createInvoice({ title: 'x', seller: '', amount: 1 }, now));
});
t('status open/expired/paid', () => {
  const inv = W.createInvoice({ title: 'x', seller: 'y', amount: 2, dueDays: 1 }, now);
  assert.strictEqual(W.invoiceStatus(inv, now), 'open');
  assert.strictEqual(W.invoiceStatus(inv, now + 2 * 86400000), 'expired');
  inv.status = 'paid'; assert.strictEqual(W.invoiceStatus(inv, now + 9e9), 'paid');
});
t('summarize totals', () => {
  const a = W.createInvoice({ title: 'a', seller: 's', amount: 1.25, dueDays: 5 }, now);
  const b = W.createInvoice({ title: 'b', seller: 's', amount: 2.75, dueDays: 5 }, now); b.status = 'paid';
  const s = W.summarize([a, b], now);
  assert.deepStrictEqual([s.open, s.paid, s.openTotal, s.paidTotal], [1, 1, 1.25, 2.75]);
});
t('invalid link rejected', () => assert.throws(() => W.decodeInvoice('aGVsbG8')));
console.log(n + '/5 tests passed');
