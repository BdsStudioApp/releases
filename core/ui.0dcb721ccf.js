import { t } from './i18n.4050481e70.js';
import { friendlyError } from './friendly_error.30e735908a.js';
import { helpDocLink, helpPageForKey } from './help_links.2d1b2d6d34.js';
const _o4 = 'http://www.w3.org/2000/svg';
export function h(tag, attrs, ...children) {
const el = document.createElement(tag);
if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
children.unshift(attrs); attrs = null;
}
if (attrs) _oa(el, attrs);
_o9(el, children);
return el;
}
function _oa(el, attrs) {
for (const [k, _o26] of Object.entries(attrs)) {
if (_o26 == null || _o26 === false) continue;
if (k === 'class' || k === 'className') el.className = Array.isArray(_o26) ? _o26.filter(Boolean).join(' ') : _o26;
else if (k === 'style') {
if (typeof _o26 === 'string') el.style.cssText = _o26;
else for (const [sk, sv] of Object.entries(_o26)) {
if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv;
}
} else if (k === 'dataset') Object.assign(el.dataset, _o26);
else if (k.startsWith('on') && typeof _o26 === 'function') el.addEventListener(k.slice(2).toLowerCase(), _o26);
else if (k === 'text') el.textContent = _o26;
else if (k in el && typeof _o26 !== 'string' && k !== 'list') { try { el[k] = _o26; } catch { el.setAttribute(k, _o26); } }
else if (_o26 === true) el.setAttribute(k, '');
else el.setAttribute(k, String(_o26));
}
}
function _o9(el, children) {
for (const c of children.flat(Infinity)) {
if (c == null || c === false || c === true) continue;
el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
}
}
export function dropEmpty(list) { return list.filter((c) => c != null && c !== false); }
export function installDomGuard(_o1j = typeof globalThis !== 'undefined' ? globalThis : null) {
if (!_o1j) return false;
for (const name of ['Element', 'DocumentFragment', 'Document']) {
const C = _o1j[name];
if (!C || !C.prototype) continue;
for (const m of ['append', 'prepend', 'replaceChildren']) {
const _o18 = C.prototype[m];
if (typeof _o18 !== 'function' || _o18.__dropsEmpty) continue;
const _o29 = function (...kids) { return _o18.apply(this, dropEmpty(kids)); };
_o29.__dropsEmpty = true;
try { Object.defineProperty(C.prototype, m, { value: _o29, writable: true, configurable: true }); } catch { }
}
}
return true;
}
installDomGuard();
export function clear(el) { while (el && el.firstChild) el.removeChild(el.firstChild); return el; }
export function mountTo(el, ...children) { clear(el); _o9(el, children); return el; }
const _o3 = {
home: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
customers: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.2a3.5 3.5 0 0 1 0 6.6M18 14.3c1.8.8 3 2.6 3 4.7',
sales: 'M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1Zm2.5 5h5m-5 4h5m-5 4h3',
content: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h9A1.5 1.5 0 0 1 16 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 4 17.5zM16 10l4-2.5v9L16 14',
inbox: 'M4 13.5 6.5 5h11l2.5 8.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm0 0h4.5l1 2h5l1-2H20',
settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3c0-.5 0-1-.1-1.4l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2.4-1.4L14 2.5h-4l-.4 2.6a7 7 0 0 0-2.5 1.4l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2.9l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2.5 1.4l.4 2.6h4l.4-2.6a7 7 0 0 0 2.4-1.4l2.4 1 2-3.4-2-1.6c.1-.5.1-1 .1-1.5Z',
lock: 'M7 10V7.5a5 5 0 0 1 10 0V10M6 10h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Zm6 4v2.5',
key: 'M8 15a4 4 0 1 1 3.9-4.9H21v3h-2v2.5h-3V13h-4.1A4 4 0 0 1 8 15Zm-1-4.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
back: 'M15 5l-7 7 7 7',
next: 'M9 5l7 7-7 7',
up: 'M12 19V5M5 12l7-7 7 7',
more: 'M5 12h.01M12 12h.01M19 12h.01',
down: 'M12 5v14M5 12l7 7 7-7',
close: 'M6 6l12 12M18 6 6 18',
check: 'M5 12.5l4.5 4.5L19 7.5',
x: 'M7 7l10 10M17 7 7 17',
help: 'M9.5 9.2a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.3-2.5 4M12 17.5v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0-13v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4',
refresh: 'M20 11a8 8 0 0 0-14.7-4M4 5v4h4M4 13a8 8 0 0 0 14.7 4M20 19v-4h-4',
sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c0-3.9 3.1-7 7-7s7 3.1 7 7',
shield: 'M12 3l7 3v6c0 4.4-3 7.8-7 9-4-1.2-7-4.6-7-9V6z',
link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
chip: 'M8 8h8v8H8zM9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3',
wallet: 'M4 7a2 2 0 0 1 2-2h11v4M4 7v10a2 2 0 0 0 2 2h13V9H6a2 2 0 0 1-2-2Zm12 6.5h1',
disk: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3Zm0 0v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
puzzle: 'M9 4h3a1.5 1.5 0 0 1 3 0h3v4a1.5 1.5 0 0 1 0 3v4h-4a1.5 1.5 0 0 0-3 0H7v-4a1.5 1.5 0 0 1 0-3V4z',
pulse: 'M3 12h4l2.5-6 5 12L17 12h4',
tag: 'M4 4h7l9 9-7 7-9-9zM8.5 8.5h.01',
log: 'M6 4h12v16H6zM9 8h6M9 12h6M9 16h4',
layout: 'M4 5h16v14H4zM4 10h16M10 10v9',
logout: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10',
plus: 'M12 5v14M5 12h14',
minus: 'M5 12h14',
clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4.5l3 2',
copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
download: 'M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14',
external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
print: 'M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z',
send: 'M4 12 20 4l-5 16-3-7-8-1Zm8 1 8-9',
undo: 'M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3',
cloud: 'M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.6 1.6A3.2 3.2 0 0 0 7 18.5Z',
monitor: 'M4 5h16v11H4zM9 20h6M12 16v4',
bulb: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2v.5h5V16c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z',
wrench: 'M14.5 6.5a4.5 4.5 0 0 0 5.6 5.6l-8.4 8.4a2.1 2.1 0 0 1-3-3l8.4-8.4a4.5 4.5 0 0 1 5.6-5.6l-3 3 .6 2.4 2.4.6',
film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 8h4M4 12h4M4 16h4M16 8h4M16 12h4M16 16h4',
calculator: 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm2 3.5h8v3.5H8zM8.5 14h.01M12 14h.01M15.5 14h.01M8.5 17.5h.01M12 17.5h.01M15.5 17.5h.01',
heart: 'M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z',
megaphone: 'M3.5 10.5 17 6v12l-13.5-4.5zM7.5 14.8l.9 3.6a1.5 1.5 0 0 0 2.9-.7l-.6-2.3M17 9.5a2.5 2.5 0 0 1 0 5',
building: 'M3.5 21h17M6 21V4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v17M15 9h3a1 1 0 0 1 1 1v11M9 7h3M9 11h3M9 15h3',
cap: 'M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.6V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.4M21.5 9.5V15',
chat: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z',
phone: 'M6.6 3.5h2.7l1.4 4.2-2 1.3a11 11 0 0 0 6.3 6.3l1.3-2 4.2 1.4v2.7a1.6 1.6 0 0 1-1.8 1.6A16.5 16.5 0 0 1 5 5.3a1.6 1.6 0 0 1 1.6-1.8Z',
eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
eyeOff: 'M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.6 7.5A16.5 16.5 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2',
plug: 'M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 0 1-11 0zM12 16.5V21',
filter: 'M4 5h16l-6 7.5V19l-4 1.5v-8z',
edit: 'M4 20h4L18.6 9.4a2.1 2.1 0 0 0-3-3L5 17v3ZM13.5 7.5l3 3'
};
export function icon(name, size = 22, cls = '') {
const _o1n = document.createElementNS(_o4, 'svg');
_o1n.setAttribute('viewBox', '0 0 24 24');
_o1n.setAttribute('width', size); _o1n.setAttribute('height', size);
_o1n.setAttribute('fill', 'none'); _o1n.setAttribute('stroke', 'currentColor');
_o1n.setAttribute('stroke-width', '1.7'); _o1n.setAttribute('stroke-linecap', 'round');
_o1n.setAttribute('stroke-linejoin', 'round'); _o1n.setAttribute('aria-hidden', 'true');
_o1n.setAttribute('class', ('ico ' + cls).trim());
const _o1b = document.createElementNS(_o4, 'path');
_o1b.setAttribute('d', _o3[name] || _o3.sparkle);
_o1n.appendChild(_o1b);
return _o1n;
}
export const iconNames = Object.keys(_o3);
export function glyph(_o26, size = 24) {
if (_o26 && _o3[_o26]) return icon(_o26, size);
return h('span', { class: 'emoji', 'aria-hidden': 'true' }, _o26 || '✦');
}
const _o0 = [
[/^(huỷ|hủy|đóng|để sau|bỏ qua|quên)/i, 'close'],
[/^(lưu|xong|đồng ý|xác nhận|áp dụng|ok\b)/i, 'check'],
[/^tải (về|xuống|bộ|file|tệp|mẫu)|^tải \S+\.(gs|zip|csv|pdf|json|xlsx)\b/i, 'download'],
[/^gửi/i, 'send'],
[/^(đồng bộ|làm mới|tải lại|cập nhật|kiểm tra lại|thử lại)/i, 'refresh'],
[/^(sao chép|chép)/i, 'copy'],
[/^(thêm|tạo)/i, 'plus'],
[/^(kiểm)/i, 'pulse'],
[/^(xem|mở)/i, 'next'],
[/^(sửa|ghi chú)/i, 'edit'],
[/^(lập lịch|đặt lịch|hẹn )/i, 'clock'],
[/^(đã xử lý|duyệt)/i, 'check'],
[/^bỏ(\s|$)/i, 'close'],
[/^xuất/i, 'download']
];
export function autoIcon(label, cls) {
const _o1k = String(label || '').trim();
if (!_o1k || /chip/.test(String(cls || '')) || /^(\p{Extended_Pictographic}|[✓✔✖✕✗←→↻⟳＋+⚙↩])/u.test(_o1k)) return undefined;
for (const [re, name] of _o0) if (re.test(_o1k)) return name;
return undefined;
}
export function button(label, onClick, opts = {}) {
const { kind = 'secondary', type = 'button', title, disabled, small, block, id, cls, testid } = opts;
const _os = opts.icon === false ? undefined : opts.icon || (typeof label === 'string' ? autoIcon(label, cls) : undefined);
const _ob = h('button', {
type, id, title, disabled, 'data-testid': testid,
class: ['btn', 'btn-' + kind, small && 'btn-sm', block && 'btn-block', !label && 'btn-icon', cls]
});
if (_os) _ob.appendChild(typeof _os === 'string' && _o3[_os] ? icon(_os, small ? 18 : 20) : glyph(_os, 18));
if (label) _ob.appendChild(h('span', null, label));
if (!label && title) _ob.setAttribute('aria-label', title);
if (onClick) _ob.addEventListener('click', async (e) => {
if (_ob.dataset.busy) return;
const _o1g = onClick(e);
if (_o1g && typeof _o1g.then === 'function') {
_ob.dataset.busy = '1'; _ob.classList.add('is-busy');
try { await _o1g; } catch (err) { _o1h(err); } finally { delete _ob.dataset.busy; _ob.classList.remove('is-busy'); }
}
});
return _ob;
}
function _o1h(err) {
const _om = friendlyError(err, { online: typeof navigator !== 'undefined' ? navigator.onLine : undefined });
toast(_om.message || t('err.generic'), 'error', _om.detail ? 6000 : 3200, { detail: _om.detail });
try { window.dispatchEvent(new CustomEvent('bds:error', { detail: { level: 'warn', where: 'ui.button', message: String(err && err.message || err), detail: err && err.stack } })); } catch { }
}
export function badge(text, tone = 'neutral') { return h('span', { class: 'badge badge-' + tone }, text); }
export function empty(text, _os = 'sparkle') {
return h('div', { class: 'empty' }, h('div', { class: 'empty-ico' }, icon(_os, 28)), h('p', null, text || t('common.empty')));
}
export function progress(pct, label) {
const _o1b = Math.max(0, Math.min(100, Number(pct) || 0));
return h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': _o1b, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': label || (_o1b + '%') },
h('div', { class: 'progress-bar', style: { width: _o1b + '%' } }));
}
export function spinner() { return h('span', { class: 'spinner', 'aria-hidden': 'true' }); }
export function money(n) {
const L = typeof window !== 'undefined' && window.BDSLogic;
if (L && L.fmt && typeof L.fmt.money === 'function') { try { return L.fmt.money(n); } catch { } }
const _o26 = Number(n) || 0;
if (Math.abs(_o26) >= 1e9) return (_o26 / 1e9).toFixed(2).replace('.', ',') + ' tỷ';
return Math.round(_o26 / 1e6).toLocaleString('vi-VN') + ' triệu';
}
export function num(n, _oh = 0) { return (Number(n) || 0).toLocaleString('vi-VN', { maximumFractionDigits: _oh, minimumFractionDigits: _oh }); }
export function date(ms, withTime = false) {
if (!ms) return '';
const _oh = new Date(Number(ms));
const _o1b = (x) => String(x).padStart(2, '0');
const _o1k = _o1b(_oh.getDate()) + '/' + _o1b(_oh.getMonth() + 1) + '/' + _oh.getFullYear();
return withTime ? _o1k + ' ' + _o1b(_oh.getHours()) + ':' + _o1b(_oh.getMinutes()) : _o1k;
}
const _o5 = 3;
const isPhone = () => { try { return typeof matchMedia === 'function' && matchMedia('(max-width: 639px)').matches; } catch { return false; } };
const _o12 = () => modalStack.length > 0 || (typeof document !== 'undefined' && !!document.querySelector('.modal-back.in'));
let _o1u = false;
function _o1t() {
let el = document.getElementById('toasts');
if (!el) { el = h('div', { id: 'toasts', class: 'toasts', 'aria-live': 'polite', role: 'status' }); document.body.appendChild(el); }
if (!_o1u) { _o1u = true; try { window.addEventListener('hashchange', () => clearToasts({ olderThan: 600 })); } catch { } }
return el;
}
function _oi(el) { clearTimeout(el._tt); el.classList.remove('in'); el.remove(); }
function _o1z(host) {
const max = (isPhone() || _o12()) ? 1 : _o5;
while (host.children.length > max) _oi(host.firstChild);
}
export function clearToasts({ olderThan = 0 } = {}) {
const host = typeof document !== 'undefined' && document.getElementById('toasts');
if (!host) return;
const now = Date.now();
for (const el of [...host.children]) if (now - (Number(el.dataset.at) || 0) >= olderThan) _oi(el);
}
export function toast(text, kind = 'info', ms = 3200, opts = {}) {
if (kind === 'success') kind = 'ok';
if (kind === 'danger') kind = 'error';
const host = _o1t();
const key = kind + '|' + String(text);
for (const _o15 of [...host.children]) if (_o15.dataset.key === key) _oi(_o15);
const _ot = { ok: 'check', error: 'x', warn: 'help', info: 'sparkle' }[kind] || 'sparkle';
const detail = opts && opts.detail ? h('details', { class: 'toast-detail small', 'data-testid': 'toast-detail' }, h('summary', null, 'Chi tiết kỹ thuật'), h('code', null, String(opts.detail))) : null;
const el = h('div', { class: 'toast toast-' + kind, dataset: { key, at: String(Date.now()) } }, icon(_ot, 18), detail ? h('span', null, h('span', null, text), detail) : h('span', null, text));
host.appendChild(el);
_o1z(host);
el.addEventListener('click', (e) => { if (!(e.target && e.target.closest && e.target.closest('details'))) _oi(el); });
requestAnimationFrame(() => el.classList.add('in'));
el._tt = setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 260); }, ms);
return el;
}
function _o1p() {
if (typeof document === 'undefined') return;
const _o16 = modalStack.length > 0;
document.documentElement.classList.toggle('modal-open', _o16);
const host = document.getElementById('toasts');
if (_o16 && host) _o1z(host);
}
let modalStack = [];
const _o2 = 'textarea, input:not([type]), input[type=text], input[type=tel], input[type=email], input[type=number], input[type=url], input[type=date], input[type=datetime-local]';
function _o1x(_o1j) {
const _o22 = new Set();
_o1j.addEventListener('focusin', (e) => { const el = e.target; if (el && el.matches && el.matches(_o2) && el._v0 === undefined) el._v0 = el.value; }, true);
_o1j.addEventListener('input', (e) => { const el = e.target; if (el && el.matches && el.matches(_o2) && !el.closest('[data-nodirty]')) _o22.add(el); }, true);
return () => {
for (const el of _o22) {
if (!el.isConnected) { _o22.delete(el); continue; }
if (el._v0 === undefined || String(el.value) !== String(el._v0)) return true;
}
return false;
};
}
let _oy = null;
export function confirmLeave() {
if (_oy) return _oy.then(() => false);
_oy = modal({ title: t('modal.leave.title'), body: h('p', { class: 'lead' }, t('modal.leave.text')), cls: 'modal-leave',
actions: [{ label: t('modal.leave.stay'), kind: 'primary', value: false, icon: 'edit' }, { label: t('modal.leave.ok'), kind: 'danger', value: true, icon: 'close', id: 'leave-ok' }] })
.done.then((_o26) => _o26 === true).finally(() => { _oy = null; });
return _oy;
}
export function modal({ title, body, actions, onClose, wide, dismissible = true, cls } = {}) {
const _o1f = document.activeElement;
let _o1i; const done = new Promise((_o1g) => { _o1i = _o1g; });
const close = (value) => {
if (!back.isConnected) return;
back.classList.remove('in');
modalStack = modalStack.filter((m) => m !== _o8);
_o1p();
setTimeout(() => back.remove(), 200);
_o11(_o8);
document.removeEventListener('keydown', onKey, true);
try { onClose && onClose(value); } catch { }
_o1i(value);
if (_o1f && _o1f.focus) try { _o1f.focus(); } catch { }
};
const foot = h('div', { class: 'modal-foot' });
for (const _o6 of actions || []) {
foot.appendChild(button(_o6.label, async (e) => {
const _o1g = _o6.onClick ? await _o6.onClick(close, e) : undefined;
if (_o1g !== false && _o6.close !== false) close(_o6.value !== undefined ? _o6.value : _o1g);
}, { kind: _o6.kind || 'secondary', icon: actionIcon(_o6), id: _o6.id }));
}
const head = h('div', { class: 'modal-head' },
h('h2', { class: 'modal-title', id: 'mt' + Date.now() }, title || ''),
dismissible ? button('', () => close(undefined), { kind: 'ghost', icon: 'close', title: t('common.close'), cls: 'modal-x' }) : null);
const box = h('div', { class: ['modal', wide && 'modal-wide', cls], role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '' },
head, h('div', { class: 'modal-body' }, body), (actions && actions.length) ? foot : null);
const back = h('div', { class: 'modal-back' }, box);
const _ou = dismissible ? _o1x(box) : () => false;
const _o1c = () => { if (!_ou()) return close(undefined); confirmLeave().then((yes) => { if (yes) close(undefined); }); };
if (dismissible) back.addEventListener('mousedown', (e) => { if (e.target === back) _o1c(); });
const onKey = (e) => {
if (modalStack[modalStack.length - 1] !== _o8) return;
if (e.key === 'Escape' && dismissible) { e.stopPropagation(); close(undefined); }
if (e.key === 'Tab') _o1y(box, e);
};
document.addEventListener('keydown', onKey, true);
document.body.appendChild(back);
requestAnimationFrame(() => {
back.classList.add('in');
if (box.contains(document.activeElement)) return;
const _om = box.querySelector('input,textarea,select') || box.querySelector('.modal-foot .btn-primary') || box.querySelector('button');
if (_om) try { _om.focus({ preventScroll: true }); } catch { }
});
const _o8 = { el: box, close, done };
modalStack.push(_o8);
_o1p();
if (dismissible && !isWide()) {
_o8.histId = ++_o10;
try { history.pushState({ bdsModal: _o8.histId }, ''); _o8.pushed = true; } catch { _o8.pushed = false; }
_o8.onPop = () => {
_o8.pushed = false;
if (!_ou()) return close(undefined);
try { history.pushState({ bdsModal: _o8.histId }, ''); _o8.pushed = true; } catch { _o8.pushed = false; }
_o1c();
};
_ol(box, head, () => _o1c());
}
return _o8;
}
let _o10 = 0;
function _o11(_o8) {
if (!_o8 || !_o8.pushed) return;
_o8.pushed = false;
const _o20 = (n) => {
try {
const _o1m = history.state;
if (_o1m && _o1m.bdsModal === _o8.histId) { _o1a++; history.back(); return; }
if (_o1m && Number(_o1m.bdsModal) > _o8.histId && _o1a > 0 && n < 40) setTimeout(() => _o20(n + 1), 25);
} catch { }
};
setTimeout(() => _o20(0), 0);
}
function _ol(box, handle, onClose) {
let _o2b = null, _oj = 0;
handle.addEventListener('touchstart', (e) => { _o2b = e.touches[0].clientY; _oj = 0; }, { passive: true });
handle.addEventListener('touchmove', (e) => {
if (_o2b == null) return;
_oj = Math.max(0, e.touches[0].clientY - _o2b);
box.style.transition = 'none'; box.style.transform = 'translateY(' + _oj + 'px)';
}, { passive: true });
handle.addEventListener('touchend', () => { box.style.transition = ''; box.style.transform = ''; if (_o2b != null && _oj > 90) onClose(); _o2b = null; });
}
const _o1 = /^(huỷ|hủy|đóng|để sau|thôi|bỏ qua|không|quay lại)/i;
export function actionIcon(_o6) {
if (!_o6 || _o6.icon === false) return undefined;
if (_o6.icon) return _o6.icon;
const label = String(_o6.label || '').trim();
if (!label || /^(\p{Extended_Pictographic}|[✓✔✖✕✗←→↻⟳＋+⚙↩])/u.test(label)) return undefined;
return _o6.value === false || _o1.test(label) ? 'close' : (autoIcon(label) || 'check');
}
function _o1y(box, e) {
const _om = [...box.querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent !== null);
if (!_om.length) return;
const _op = _om[0], last = _om[_om.length - 1];
if (e.shiftKey && document.activeElement === _op) { e.preventDefault(); last.focus(); }
else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); _op.focus(); }
}
export function confirm(text, { ok = t('common.ok'), kind = 'primary', title } = {}) {
return modal({
title: title || t('common.help'), body: h('p', { class: 'lead' }, text),
actions: [{ label: t('common.cancel'), kind: 'ghost', value: false }, { label: ok, kind, value: true, id: 'confirm-ok' }]
}).done.then((_o26) => _o26 === true);
}
export function helpText(key) {
const _o1k = t('help.' + key);
return _o1k === 'help.' + key ? '' : _o1k;
}
export function paragraphs(text) {
return h('div', { class: 'prose' }, String(text || '').split(/\n+/).map((line) => h('p', null, line)));
}
export function help(key, title) {
const _ob = h('button', { type: 'button', class: 'help-btn', 'aria-label': t('common.help'), title: t('common.help'), dataset: { help: key } }, icon('help', 18));
_ob.addEventListener('click', (e) => {
e.stopPropagation(); e.preventDefault();
modal({ title: title || t('common.help'), body: h('div', null, paragraphs(helpText(key) || t('common.empty')), helpDocLink(h, helpPageForKey(key))), actions: [{ label: t('common.close'), kind: 'primary' }] });
});
return _ob;
}
export function card({ title, subtitle, icon: _os, actions, body, detail, tone, cls, id, open } = {}) {
const el = h('section', { class: ['card', tone && 'card-' + tone, cls], id });
if (title || actions) {
el.appendChild(h('header', { class: 'card-head' },
_os ? h('div', { class: 'card-ico' }, glyph(_os, 20)) : null,
h('div', { class: 'card-titles' },
title ? h('h3', { class: 'card-title' }, title) : null,
subtitle ? h('p', { class: 'card-sub' }, subtitle) : null),
actions ? h('div', { class: 'card-actions' }, actions) : null));
}
if (body != null) el.appendChild(h('div', { class: 'card-body' }, body));
if (detail != null) {
const _oh = h('div', { class: ['card-detail', open && 'open'] }, detail);
const more = h('button', { type: 'button', class: 'card-more', 'aria-expanded': open ? 'true' : 'false' }, open ? t('common.less') : t('common.more'));
more.addEventListener('click', () => {
const _o13 = _oh.classList.toggle('open');
more.textContent = _o13 ? t('common.less') : t('common.more');
more.setAttribute('aria-expanded', _o13 ? 'true' : 'false');
});
el.appendChild(_oh); el.appendChild(more);
}
return el;
}
export function list(items, renderRow, { empty: emptyText, onClick, cls } = {}) {
if (!items || !items.length) return empty(emptyText);
const _o24 = h('ul', { class: ['list', cls] });
items.forEach((it, i) => {
const content = renderRow ? renderRow(it, i) : String(it);
const _oz = h('li', { class: ['row', onClick && 'row-click'] }, content);
if (onClick) {
_oz.tabIndex = 0; _oz.setAttribute('role', 'button');
_oz.addEventListener('click', () => onClick(it, i, _oz));
_oz.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(it, i, _oz); } });
}
_o24.appendChild(_oz);
});
return _o24;
}
export function kv(pairs) {
return h('dl', { class: 'kv' }, pairs.filter(Boolean).map(([k, _o26]) => [h('dt', null, k), h('dd', null, _o26 == null || _o26 === '' ? '—' : _o26)]));
}
let _on = 0;
export function field({ label, type = 'text', value, options, help: helpKey, name, placeholder, onInput, onChange, required, min, max, step, rows, accept, autocomplete, inputmode, hint, id, disabled, reveal } = {}) {
const _oo = id || 'f' + (++_on);
let control;
if (type === 'textarea') {
control = h('textarea', { id: _oo, name, placeholder, rows: rows || 4, required, disabled });
control.value = value ?? '';
} else if (type === 'select') {
control = h('select', { id: _oo, name, required, disabled },
(options || []).map((_o13) => {
const _o19 = typeof _o13 === 'object' ? _o13.value : _o13;
const _o14 = typeof _o13 === 'object' ? _o13.label : _o13;
return h('option', { value: _o19, selected: String(_o19) === String(value) }, _o14);
}));
} else if (type === 'checkbox' || type === 'toggle') {
control = h('input', { id: _oo, name, type: 'checkbox', class: 'switch', role: 'switch', checked: !!value, disabled });
} else {
control = h('input', { id: _oo, name, type, placeholder, required, min, max, step, accept, autocomplete, inputmode, disabled });
if (value != null && type !== 'file') control.value = value;
}
if (onInput) control.addEventListener('input', (e) => onInput(_oq(), e));
if (onChange) control.addEventListener('change', (e) => onChange(_oq(), e));
function _oq() {
if (control.type === 'checkbox') return control.checked;
if (control.type === 'number' || control.type === 'range') return control.value === '' ? null : Number(control.value);
if (control.type === 'file') return control.files;
return control.value;
}
const _ov = type === 'checkbox' || type === 'toggle';
const lab = label ? h('label', { for: _oo, class: 'field-label' }, label, helpKey ? help(helpKey, label) : null) : null;
const eye = type === 'password' && reveal !== false ? _o1d(control) : null;
const _o28 = h('div', { class: ['field', _ov && 'field-toggle', 'field-' + type] },
lab, eye ? h('div', { class: 'pw-wrap' }, control, eye) : control,
hint ? h('p', { class: 'field-hint' }, hint) : null);
_o28.input = control;
_o28.getValue = _oq;
_o28.setValue = (_o26) => {
if (control.type === 'checkbox') control.checked = !!_o26; else control.value = _o26 ?? '';
if (type === 'password') { if (eye && !control.value) eye.hide(); control.dispatchEvent(new Event('input')); }
};
return _o28;
}
function _o1d(input) {
const _of = input.id || '';
const _o21 = h('span', { class: 'pw-eye-txt' }, 'Hiện');
const _od = h('button', { type: 'button', class: 'pw-eye', 'aria-pressed': 'false', 'aria-label': 'Hiện mật khẩu', title: 'Hiện mật khẩu', 'aria-controls': _of || null,
'data-testid': (_of || 'pw') + '-eye' }, icon('eye', 18), _o21);
const set = (show) => {
input.type = show ? 'text' : 'password';
_od.setAttribute('aria-pressed', show ? 'true' : 'false');
const _ox = show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu';
_od.setAttribute('aria-label', _ox); _od.title = _ox;
_o21.textContent = show ? 'Ẩn' : 'Hiện';
_od.replaceChildren(icon(show ? 'eyeOff' : 'eye', 18), _o21);
};
_od.addEventListener('mousedown', (e) => e.preventDefault());
_od.addEventListener('click', () => {
const _o1e = input.selectionStart;
set(input.type === 'password');
if (document.activeElement === input && _o1e != null) { try { input.setSelectionRange(_o1e, _o1e); } catch { } }
});
_od.hide = () => set(false);
return _od;
}
export function passwordPair(f1, f2, { placeholder = 'Gõ lại đúng mật khẩu vừa tạo' } = {}) {
const _o6 = f1.input, _ob = f2.input;
if (placeholder && !_ob.placeholder) _ob.placeholder = placeholder;
const _of = _ob.id || '';
const line = h('p', { class: 'pw-match', 'aria-live': 'polite', 'data-testid': (_of || 'pw2') + '-match', id: _of ? _of + '-match' : null });
if (_of) _ob.setAttribute('aria-describedby', _of + '-match');
const after = f2.querySelector('.pw-wrap') || _ob;
after.after(line);
let _o1w = false;
const state = () => {
const x = _o6.value, y = _ob.value;
if (!y) return '';
if (x === y) return 'ok';
if (!_o1w && x.startsWith(y)) return '';
return 'bad';
};
const _o25 = () => {
const _o1m = state();
f2.classList.toggle('is-bad', _o1m === 'bad'); f2.classList.toggle('is-ok', _o1m === 'ok');
if (_o1m === 'bad') _ob.setAttribute('aria-invalid', 'true'); else _ob.removeAttribute('aria-invalid');
line.dataset.state = _o1m;
line.textContent = _o1m === 'ok' ? '✓ Khớp với mật khẩu trên' : _o1m === 'bad' ? 'Chưa khớp với mật khẩu trên – bấm "Hiện" ở 2 ô để so' : '';
};
_o6.addEventListener('input', _o25);
_ob.addEventListener('input', () => { if (!_ob.value) _o1w = false; _o25(); });
_ob.addEventListener('blur', () => { if (_ob.value) { _o1w = true; _o25(); } });
_o6.addEventListener('blur', () => { if (_ob.value) { _o1w = true; _o25(); } });
return {
line,
ok: () => _o6.value === _ob.value,
focusBad: () => { _o1w = true; _o25(); try { _ob.focus({ preventScroll: false }); } catch { } },
refresh: _o25
};
}
export function segmented(options, value, onChange, { label, name } = {}) {
const _o28 = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': label || '', dataset: { name: name || '' } });
const set = (_o26) => {
value = _o26;
for (const _ob of _o28.children) {
const _o16 = _ob.dataset.value === String(_o26);
_ob.classList.toggle('on', _o16); _ob.setAttribute('aria-checked', _o16 ? 'true' : 'false');
}
};
for (const _o13 of options) {
const _o19 = typeof _o13 === 'object' ? _o13.value : _o13;
const _ob = h('button', { type: 'button', role: 'radio', class: 'seg-btn', dataset: { value: String(_o19) } },
typeof _o13 === 'object' && _o13.icon ? glyph(_o13.icon, 16) : null, typeof _o13 === 'object' && _o13.icon ? ' ' : null, typeof _o13 === 'object' ? _o13.label : _o13);
_ob.addEventListener('click', () => { if (String(value) !== String(_o19)) { set(_o19); onChange && onChange(_o19); } });
_o28.appendChild(_ob);
}
set(value);
_o28.setValue = set;
return _o28;
}
export async function copy(text, { silent } = {}) {
let ok = false;
try { await navigator.clipboard.writeText(String(text)); ok = true; } catch {
try {
const _o1q = h('textarea', { class: 'sr-only' }); _o1q.value = String(text);
document.body.appendChild(_o1q); _o1q.select(); ok = document.execCommand('copy'); _o1q.remove();
} catch { ok = false; }
}
if (!silent) toast(ok ? t('common.copied') : t('err.generic'), ok ? 'ok' : 'warn');
return ok;
}
let _og = null;
let _o1a = 0, ownPop = false;
if (typeof window !== 'undefined' && window.addEventListener) {
window.addEventListener('popstate', () => {
ownPop = _o1a > 0; if (ownPop) { _o1a--; return; }
const _o1v = [...modalStack].reverse().find((m) => m.pushed);
if (_o1v && _o1v.el.isConnected) { ownPop = true; _o1v.onPop(); }
});
const _o27 = window.visualViewport;
if (_o27 && document.documentElement) {
const _o1j = document.documentElement;
const _o1o = () => {
if (Math.abs(_o27.scale - 1) > 0.01) return;
const _ow = Math.max(0, window.innerHeight - _o27.height - _o27.offsetTop);
const open = _ow > 80, was = _o1j.classList.contains('kb-open');
_o1j.classList.toggle('kb-open', open);
const _o7 = document.activeElement;
if (open && !was && _o7 && /^(INPUT|TEXTAREA|SELECT)$/.test(_o7.tagName)) requestAnimationFrame(() => { try { _o7.scrollIntoView({ block: 'center' }); } catch { } });
_o1j.style.setProperty('--vvh', Math.round(_o27.height) + 'px');
_o1j.style.setProperty('--vvt', Math.round(_o27.offsetTop) + 'px');
};
_o27.addEventListener('resize', _o1o); _o27.addEventListener('scroll', _o1o);
}
}
export const isWide = () => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px)').matches;
export function sheet(arg1, arg2) {
const _o13 = (arg1 && typeof arg1 === 'object' && !(arg1 instanceof Node)) ? arg1 : { title: arg1, body: arg2 };
const { title, body, actions, onClose } = _o13;
if (_og) _og.close(true);
const wide = isWide();
const host = wide ? document.getElementById('detail') : document.body;
let _oe = false, pushed = false;
const _oc = h('div', { class: 'sheet-body' }, body);
const backBtn = button('', () => _o1c(), { kind: 'ghost', icon: wide ? 'close' : 'back', title: t('common.back'), cls: 'sheet-back' });
const el = h('aside', { class: ['sheet', wide ? 'sheet-col' : 'sheet-page'], role: wide ? 'complementary' : 'dialog', 'aria-label': title || '' },
h('header', { class: 'sheet-head' }, backBtn, h('h2', { class: 'sheet-title' }, title || ''), actions ? h('div', { class: 'sheet-actions' }, actions) : null),
_oc);
function close(replacing) {
if (_oe) return; _oe = true;
el.classList.remove('in');
const _o1j = document.getElementById('app');
if (wide && _o1j && !replacing) _o1j.classList.remove('has-sheet');
setTimeout(() => el.remove(), replacing ? 0 : 240);
if (pushed && !replacing) _o1l(0);
window.removeEventListener('popstate', onPop);
document.removeEventListener('keydown', _o17);
if (_og === _o8) _og = null;
try { onClose && onClose(); } catch { }
}
const _o23 = _o1x(el);
const _ou = wide ? () => false : _o23;
function _o1c() { if (!_ou()) return close(); confirmLeave().then((yes) => { if (yes && !_oe) close(); }); }
function onPop() {
if (ownPop) return;
if (_oe) return;
pushed = false;
if (!_ou()) return close();
try { history.pushState({ bdsSheet: 1 }, ''); pushed = true; } catch { }
_o1c();
}
function _o17(e) {
if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
const _o1s = e.target, typing = !!_o1s && _o1s.nodeType === 1 && (_o1s.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(_o1s.tagName));
if (!typing || el.contains(_o1s)) close();
}
document.addEventListener('keydown', _o17);
if (wide && host) {
clear(host); host.appendChild(el);
document.getElementById('app')?.classList.add('has-sheet');
} else {
document.body.appendChild(el);
try { history.pushState({ bdsSheet: 1 }, ''); pushed = true; } catch { }
window.addEventListener('popstate', onPop);
_ok(el, () => _o1c());
}
requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
const _o8 = { el, body: _oc, close: () => close(), setBody: (...c) => mountTo(_oc, ...c), dirty: () => !_oe && el.isConnected && _o23() };
_og = _o8;
return _o8;
}
export function closeSheet() { if (_og) _og.close(); }
export function sheetDirty() { try { return !!(_og && _og.dirty && _og.dirty()); } catch { return false; } }
function _o1l(n) {
try {
const _o1m = history.state;
if (_o1m && _o1m.bdsSheet) { _o1a++; history.back(); return; }
if (_o1m && _o1m.bdsModal && n < 40) setTimeout(() => _o1l(n + 1), 25);
} catch { }
}
export function afterSheetBack(fn) {
if (!(_o1a > 0) || typeof window === 'undefined') return fn();
let done = false;
const _or = () => { if (done) return; done = true; window.removeEventListener('popstate', _or); setTimeout(fn, 0); };
window.addEventListener('popstate', _or);
setTimeout(_or, 400);
}
function _ok(el, onClose) {
let _o2a = null, _o2b = 0, dx = 0, horiz = null;
el.addEventListener('touchstart', (e) => {
const _o1r = e.touches[0]; _o2a = _o1r.clientX; _o2b = _o1r.clientY; dx = 0; horiz = null;
}, { passive: true });
el.addEventListener('touchmove', (e) => {
if (_o2a == null) return;
const _o1r = e.touches[0]; dx = _o1r.clientX - _o2a; const _oj = _o1r.clientY - _o2b;
if (horiz == null && (Math.abs(dx) > 8 || Math.abs(_oj) > 8)) horiz = Math.abs(dx) > Math.abs(_oj) * 1.3 && dx > 0;
if (horiz) { el.style.transition = 'none'; el.style.transform = 'translateX(' + Math.max(0, dx) + 'px)'; }
}, { passive: true });
el.addEventListener('touchend', () => {
el.style.transition = ''; el.style.transform = '';
if (horiz && dx > 90) onClose();
_o2a = null;
});
}
export function section(title, ...children) {
return h('div', { class: 'section' }, title ? h('h4', { class: 'section-title' }, title) : null, ...children);
}
export function table(rows, cols) {
return h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
h('thead', null, h('tr', null, cols.map((c) => h('th', { class: c.num ? 'num' : '' }, c.label)))),
h('tbody', null, rows.map((_o1g) => h('tr', null, cols.map((c) => h('td', { class: c.num ? 'num' : '' }, c.render ? c.render(_o1g) : _o1g[c.key])))))));
}
export function status(ok, text) {
return h('span', { class: ['st', ok === true ? 'st-ok' : ok === false ? 'st-bad' : 'st-wait'] },
ok === true ? '✓' : ok === false ? '✗' : '…', text ? h('span', null, ' ' + text) : null);
}
export function getDensity() { return document.body.dataset.density || 'compact'; }
export const ui = {
h, clear, mountTo, icon, glyph, button, badge, empty, progress, spinner, money, num, date, toast, clearToasts, modal, confirm,
help, helpText, paragraphs, card, list, kv, field, passwordPair, segmented, copy, sheet, closeSheet, sheetDirty, confirmLeave, isWide, section, table, status, getDensity
};
export default ui;
export { friendlyError, errorText } from './friendly_error.30e735908a.js';
