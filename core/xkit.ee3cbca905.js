import { t, has, addWords } from './i18n.4050481e70.js';
export function fold(s) {
return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
.toLowerCase().replace(/\s+/g, ' ').trim();
}
export function addDefaults(dict) {
const add = {};
for (const [k, _o5] of Object.entries(dict || {})) if (!has(k)) add[k] = _o5;
addWords(add);
}
export function words(key) {
if (!has(key)) return [];
return String(t(key)).split('\n').map((s) => s.trim()).filter(Boolean);
}
export function word(key, vars) { return has(key) ? t(key, vars) : ''; }
export function uid(prefix = '') { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
export function ensureCss(href, id) {
if (typeof document === 'undefined' || document.getElementById(id)) return;
const _o2 = document.createElement('link'); _o2.id = id; _o2.rel = 'stylesheet'; _o2.href = href;
document.head.appendChild(_o2);
}
export function download(name, data, mime = 'text/plain;charset=utf-8') {
const _o1 = data instanceof Blob ? data : new Blob([data], { type: mime });
const _o4 = URL.createObjectURL(_o1);
const _o0 = document.createElement('a'); _o0.href = _o4; _o0.download = name; _o0.rel = 'noopener';
document.body.appendChild(_o0); _o0.click(); _o0.remove();
setTimeout(() => URL.revokeObjectURL(_o4), 4000);
}
export function isMissingAction(e) { return !!e && (e.code === 'NOT_FOUND' || e.code === 'BAD_INPUT' || e.code === 'UNKNOWN_ACTION'); }
export const ls = {
get(k, d) { try { const _o5 = localStorage.getItem(k); return _o5 == null ? d : JSON.parse(_o5); } catch { return d; } },
set(k, _o5) { try { if (_o5 == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(_o5)); } catch { } return _o5; }
};
export function dmy(ms) {
const d = new Date(Number(ms)); const _o3 = (x) => String(x).padStart(2, '0');
return _o3(d.getDate()) + '/' + _o3(d.getMonth() + 1);
}
export default { fold, addDefaults, words, word, uid, ensureCss, download, isMissingAction, ls, dmy };
