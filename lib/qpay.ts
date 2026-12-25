/**
 * QPay (Mongolian payment gateway). FRONTEND DEMO.
 *
 * Nothing here talks to QPay. The payment screen shows a QR code that encodes a
 * demo string, and the bank list below. No money moves.
 *
 * How the real QPay v2 integration works, for when the backend is connected
 * (merchant credentials come from QPay and must stay on the server, never in
 * NEXT_PUBLIC_* variables):
 *   1. Server: POST {QPAY_BASE_URL}/v2/auth/token with Basic auth (username:password)
 *      → access_token.
 *   2. Server: POST /v2/invoice { invoice_code, sender_invoice_no: order number,
 *      invoice_receiver_code, invoice_description, amount, callback_url }
 *      → { invoice_id, qr_text, qr_image (base64 PNG), urls: [{ name, description, logo, link }] }.
 *      `urls` is the live list of bank apps; show those instead of the demo list below.
 *   3. Browser: show qr_image and the bank app links (deeplinks open the bank app on phones).
 *   4. QPay calls callback_url when paid. The server then checks
 *      POST /v2/payment/check { object_type: "INVOICE", object_id: invoice_id }
 *      and only then marks the order paid. Never trust the browser for this.
 */

export type QpayBank = { name: string; short: string };

/**
 * DEMO list. The real list comes from QPay with each invoice. Brand logos are not
 * included on purpose: use the `logo` URLs QPay returns once connected.
 */
export const demoQpayBanks: QpayBank[] = [
  { name: "Хаан банк", short: "ХБ" },
  { name: "Голомт банк", short: "ГБ" },
  { name: "Худалдаа хөгжлийн банк", short: "ХХБ" },
  { name: "Төрийн банк", short: "ТБ" },
  { name: "Хас банк", short: "ХАС" },
  { name: "Капитрон банк", short: "КБ" },
  { name: "Богд банк", short: "ББ" },
  { name: "Тээвэр хөгжлийн банк", short: "ТХБ" },
  { name: "Үндэсний хөрөнгө оруулалтын банк", short: "ҮХОБ" },
  { name: "Чингис хаан банк", short: "ЧХБ" },
  { name: "М банк", short: "М" },
  { name: "Ариг банк", short: "АБ" },
];

/** Demo QR payload. A real invoice returns `qr_text` from QPay instead. */
export function demoQrText(orderNumber: string, amount: number): string {
  return `DEMO-QPAY|${orderNumber}|${amount}|MNT|ЖИНХЭНЭ ТӨЛБӨР БИШ`;
}

/** Minutes a QPay invoice stays open in the demo countdown. */
export const QPAY_INVOICE_MINUTES = 15;
