export const GEMINI_PRICE = { model: 'gemini-3.8-flash', in: 0.75, out: 3.75, from: 1798736400000, next: { in: 1.5, out: 7.5 } };
export function localEstimate({ images = 1, chars = 3000, free = true, at = Date.now(), enabled = null } = {}) {
const _o4 = at >= GEMINI_PRICE.from ? GEMINI_PRICE.next : GEMINI_PRICE;
const _o6 = Math.ceil((Math.max(0, Number(chars) || 0) + 4000) / 3) + Math.max(0, Number(images) || 0) * 1600, tout = 6000;
return { provider: 'gemini', model: GEMINI_PRICE.model, free: !!free, enabled, usd: free ? 0 : Math.round((_o6 * _o4.in + tout * _o4.out) / 1e6 * 10000) / 10000, local: true };
}
const _o3 = (x, d) => Number(x || 0).toLocaleString('vi-VN', { maximumFractionDigits: d });
export function costText(e, { what = 'lần đọc này' } = {}) {
if (!e) return 'Đang tính chi phí ước tính…';
if (e.enabled === false) return 'Chưa có khoá Gemini trên máy chủ – dán khoá ở Cài đặt › Kết nối (nhân viên: nhờ Quản trị) rồi mới dùng AI được. Trong lúc chờ, anh/chị nhập tay hoặc làm qua chat Claude/Gemini (miễn phí).';
if (e.provider === 'claude_api') return `${e.switched_from === 'gemini' ? 'Gemini đang hết tiền – app dùng Claude API' : 'Dùng Claude API'} (${e.model || 'Claude'}): mất phí AI ≈ ${_o3(e.usd, 4)} USD cho ${what}` +
(e.budget_cap_usd ? ` – tháng này đã dùng ${_o3(e.budget_spent_usd, 2)}/${_o3(e.budget_cap_usd, 0)} USD ngân sách AI.` : ', cộng vào ngân sách AI tháng.');
if (e.free) return `Chi phí AI ước tính cho ${what}: 0 USD – Gemini (${e.model || 'Gemini'}) đang ở hạn mức miễn phí của khoá. Hết hạn mức miễn phí thì Google tính phí theo bảng giá của Google.`;
return `Mất phí AI: ≈ ${_o3(e.usd, 4)} USD tiền Gemini (${e.model || 'Gemini'}) cho ${what}` +
(e.budget_cap_usd ? ` – tháng này đã dùng ${_o3(e.budget_spent_usd, 2)}/${_o3(e.budget_cap_usd, 0)} USD ngân sách AI.` : ', cộng vào ngân sách AI tháng.') +
(e.local ? ' (Ước tính tại máy theo bảng giá công khai.)' : '');
}
export function pdfPages(bytes) {
const _o7 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
let _o5 = '', count = 0;
const _o0 = 1 << 16, re = /\/Type\s*\/Page(?![a-zA-Z])/g;
for (let _o1 = 0; _o1 < _o7.length; _o1 += _o0) {
_o5 = _o5.slice(-16) + String.fromCharCode.apply(null, _o7.subarray(_o1, _o1 + _o0));
const _o2 = _o5.match(re);
if (_o2) count += _o2.length;
_o5 = _o5.replace(re, '');
}
return count;
}
