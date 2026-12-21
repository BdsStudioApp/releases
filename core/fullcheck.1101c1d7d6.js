import { cmpVersion, fetchLatest, publicBase, scriptApiCheck } from './updates.30e735908a.js';
import { normalizeServerChecks, summarizeChecks, compactResult, isMissingActionError, MISSING_ACTION_TEXT, REQUIRED_ACTIONS } from './health_logic.30e735908a.js';
import { connHash } from './connections_logic.eb165a16cc.js';
const LAST_KEY = 'bds:fullcheck:last';
export const TG_SETTING = 'syscheck.telegram';
const _o1 = { true: '✅', false: '❌', null: '⚠️' };
export function loadLast(storage = globalThis.localStorage) {
try { const v = JSON.parse(storage.getItem(LAST_KEY) || 'null'); return v && Array.isArray(v.items) ? v : null; } catch { return null; }
}
function _og(v, storage = globalThis.localStorage) { try { storage.setItem(LAST_KEY, JSON.stringify(v)); } catch { } }
const _o5 = (...a) => globalThis.fetch(...a);
const _od = (id, label, ok, detail, fix = '', action = '') => ({ id, label, ok, detail: detail || '', fix: ok === false ? fix : '', url: '', source: 'app', action: ok === false ? action : '' });
export async function clientChecks({ api, store, ai, config = {}, swVersion, fetchFn = _o5, loc = typeof location !== 'undefined' ? location : null } = {}) {
const web = config.APP_VERSION || '';
const _ob = publicBase(loc, config);
const [latest, status] = await Promise.all([
fetchLatest(fetchFn, _ob ? [_ob + 'version.json', 'version.json'] : ['version.json']).catch(() => null),
api.call('status').catch((e) => ({ error: e }))
]);
const out = [];
const latestWeb = latest && latest.web;
out.push(_od('app.web', 'Phiên bản web', latestWeb ? cmpVersion(web, latestWeb) >= 0 : true,
'v' + (web || '?') + (latestWeb ? (cmpVersion(web, latestWeb) < 0 ? ' – đã có v' + latestWeb : ' – mới nhất') : ''),
'Mở Cài đặt › Phiên bản, bấm "Tải lại để dùng bản mới".', 'web-reload'));
const gas = status && !status.error ? status.version : null;
const wantGas = (latest && latest.gas) || web;
const gasOk = gas ? cmpVersion(gas, wantGas) >= 0 : false;
out.push(_od('app.versions', 'Phiên bản web = máy chủ', gasOk, ['Web v' + (web || '?'), 'Máy chủ ' + (gas ? 'v' + gas : 'chưa gọi được')].join(' · '),
'Máy chủ chạy bản cũ – bấm "Cập nhật máy chủ" (app tự thay mã, giữ nguyên đường dẫn).', 'server-update'));
let _oi = null;
try { _oi = swVersion ? await swVersion() : null; } catch { _oi = null; }
const _o8 = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
const _oj = _oi ? String(_oi).replace(/^v/i, '').split(' ')[0] : '';
const swOk = !_o8 ? null : !_oi ? null : /chưa cài/.test(_oi) ? null : cmpVersion(_oj, web) === 0;
out.push(_od('app.sw', 'Bộ nhớ đệm web (mở app khi mạng yếu)', swOk,
!_o8 ? 'Trình duyệt không hỗ trợ – app vẫn chạy khi có mạng' : !_oi ? 'Chưa đọc được' : /chưa cài/.test(_oi) ? 'Chưa cài (lần mở đầu hoặc đang chặn)' : 'Bản ' + _oi,
'Tải lại trang (hoặc đóng hẳn app rồi mở lại) để bộ nhớ đệm lên đúng bản.', 'web-reload'));
try {
await store.list('settings');
const s = store.status();
out.push(_od('app.localdb', 'Dữ liệu trên máy (IndexedDB)', true, s.pending ? s.pending + ' thay đổi chờ gửi' : 'Đọc ghi được'));
} catch (e) {
out.push(_od('app.localdb', 'Dữ liệu trên máy (IndexedDB)', false, (e && e.message) || 'Không mở được', 'Tắt chế độ ẩn danh / cho phép lưu dữ liệu trang, rồi tải lại.', 'web-reload'));
}
try {
const s = await store.syncNow();
out.push(_od('app.sync', 'Đồng bộ với máy chủ', !!s.online && !s.error, !s.online ? 'Ngoại tuyến' : s.error ? s.error : 'Đã đồng bộ · ' + s.pending + ' chờ',
'Kiểm tra mạng; nếu báo máy chủ cũ thì bấm "Cập nhật máy chủ".', 'server-update'));
} catch (e) { out.push(_od('app.sync', 'Đồng bộ với máy chủ', false, (e && (e.userMessage || e.message)) || '', 'Kiểm tra mạng rồi kiểm lại.', '')); }
return { items: out, latest, status, wantGas };
}
export async function serverChecks(api, { telegram = false, client = [], webVersion = '' } = {}) {
try {
const _oc = await api.call('system.check', { telegram: !!telegram, web_version: webVersion, required_actions: REQUIRED_ACTIONS, client: client.map((x) => ({ id: x.id, label: x.label, ok: x.ok, detail: x.detail })) });
const items = normalizeServerChecks(_oc);
return { items, telegram_sent: !!(_oc && (_oc.telegram_sent || _oc.sent)), at: _oc && _oc.at };
} catch (e) {
if (isMissingActionError(e)) return { items: [{ id: 'srv.system', label: 'Máy chủ có “Kiểm tra toàn bộ”', ok: false, detail: MISSING_ACTION_TEXT, fix: 'Bấm "Cập nhật máy chủ" – app tự thay mã máy chủ, đường dẫn giữ nguyên.', url: '', source: 'server', action: 'server-update' }] };
return { items: [{ id: 'srv.system', label: 'Máy chủ trả lời', ok: false, detail: (e && (e.userMessage || e.message)) || 'Không gọi được', fix: 'Kiểm tra mạng và URL máy chủ ở Cài đặt › Kết nối.', url: '', source: 'server', action: 'open-conn' }] };
}
}
export async function runFullCheck(deps = {}) {
const c = await clientChecks(deps);
const s = await serverChecks(deps.api, { telegram: deps.telegram, client: c.items, webVersion: (c.latest && c.latest.gas) || '' });
const items = [...s.items, ...c.items];
const at = Date.now();
const _oc = { ...compactResult(items, at), summary: summarizeChecks(items), telegram_sent: !!s.telegram_sent, auto: !!deps.auto };
_og(_oc);
try { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('bds:fullcheck', { detail: _oc })); } catch { }
return _oc;
}
export function renderFullCheck(body, ctx, app = {}) {
const { ui, settings } = ctx;
const { h, button, field, toast } = ui;
const head = h('p', { class: 'fc-sum', 'data-testid': 'fullcheck-summary', 'aria-live': 'polite' });
const lastEl = h('p', { class: 'muted small', 'data-testid': 'fullcheck-last' });
const _o9 = h('div', { class: 'fc-list', 'data-testid': 'fullcheck-list' });
const tg = field({
label: 'Gửi tóm tắt qua Telegram', type: 'toggle', value: !!(settings && settings.get(TG_SETTING, false)), id: 'fullcheck-telegram',
onChange: async (v) => { if (settings) await settings.set(TG_SETTING, !!v); toast(v ? 'Sẽ gửi tóm tắt qua Telegram sau mỗi lần kiểm' : 'Không gửi Telegram', 'ok'); }
});
const _of = button('Kiểm tra toàn bộ', () => run(), { kind: 'primary', icon: 'pulse', testid: 'fullcheck-run' });
const box = h('div', { class: 'sub-block fullcheck', 'data-testid': 'fullcheck' },
h('h4', { class: 'section-title' }, 'Kiểm tra toàn bộ'),
h('p', { class: 'muted small' }, 'Một lần bấm (khoảng 1 phút): phiên bản web – máy chủ, máy chủ đủ lệnh, Sheet, nhắc việc tự động, đồng bộ thử, Telegram, AI, Drive, landing, email và quyền từng vai trò. Tự chạy lại sau mỗi lần cập nhật.'),
h('div', { class: 'btn-row' }, _of), tg, head, lastEl, _o9);
body.appendChild(box);
const _oa = (e) => { if (box.isConnected) _o6(e.detail); else window.removeEventListener('bds:fullcheck', _oa); };
window.addEventListener('bds:fullcheck', _oa);
_o6(loadLast());
return { run, el: box };
async function run() {
ui.mountTo(head, ui.spinner(), ' Đang kiểm tra…');
const _oc = await app.runFullCheck({ auto: false, telegram: !!(settings && settings.get(TG_SETTING, false)), probeLocal: true });
toast(_oc.summary.text + (_oc.telegram_sent ? ' Đã gửi Telegram.' : ''), _oc.summary.bad ? 'warn' : 'ok', 5000);
return _oc;
}
function _o6(_oc) {
if (!_oc) { head.textContent = 'Chưa chạy lần nào trên máy này.'; lastEl.textContent = ''; ui.clear(_o9); return; }
const _oh = _oc.summary || summarizeChecks(_oc.items);
head.textContent = _oh.text;
head.className = 'fc-sum ' + (_oh.bad ? 'is-bad' : 'is-ok');
lastEl.textContent = 'Lần kiểm gần nhất: ' + ui.date(_oc.at, true) + (_oc.auto ? ' (tự chạy sau cập nhật)' : '') + (_oc.telegram_sent ? ' · đã gửi Telegram' : '');
ui.mountTo(_o9, _oc.items.map(_oe));
}
function _oe(x) {
const _o7 = h('div', { class: 'fc-fix', hidden: true, 'data-testid': 'fc-fixbox-' + x.id });
const fixBtn = x.ok === false ? button('Cách sửa', () => {
if (!_o7.hidden) { _o7.hidden = true; return; }
ui.mountTo(_o7, h('p', { class: 'small' }, x.fix || 'Xem chi tiết lỗi bên trên; vẫn chưa được thì gửi Góp ý kèm ảnh màn hình.'), _o2(x));
_o7.hidden = false;
}, { kind: 'secondary', small: true, testid: 'fc-fix-' + x.id }) : null;
return h('div', { class: 'fc-row', dataset: { check: x.id, ok: x.ok === true ? '1' : x.ok === false ? '0' : '' }, 'data-testid': 'fc-row-' + x.id },
h('span', { class: 'fc-mark', 'aria-hidden': 'true' }, x.skipped ? '⏭' : _o1[String(x.ok)]),
h('span', { class: 'fc-text' }, h('strong', null, x.label), x.skipped ? h('span', { class: 'muted small', 'data-testid': 'fc-skip-' + x.id }, 'Bỏ qua – không bắt buộc' + (x.detail ? ' · ' + x.detail : '')) : x.detail ? h('span', { class: 'muted small' }, x.detail) : null),
fixBtn, _o7);
}
const _o0 = { 'app.vbee': 'vbee', 'srv.system': 'server', 'srv.gemini': 'gemini', 'srv.telegram': 'telegram', 'srv.claude': 'claude' };
function _o2(x) {
const _o3 = [];
if (x.url) _o3.push(h('a', { class: 'btn btn-secondary btn-sm', href: x.url, target: '_blank', rel: 'noopener noreferrer', 'data-testid': 'fc-url-' + x.id }, h('span', null, x.url_label || 'Mở trang')));
let _o4 = null;
if (x.action === 'script-api' && ctx.api) { _o4 = scriptApiCheck(ui, { api: ctx.api, testid: 'fc-api-check', small: true }); _o3.push(_o4.btn); }
if (x.action === 'server-update' && app.selfHeal) _o3.push(button('Cập nhật máy chủ', () => app.selfHeal.updateServer({ auto: false }), { kind: 'primary', small: true, testid: 'fc-act-server' }));
if (x.action === 'web-reload' && app.applyUpdate) _o3.push(button('Tải lại', () => app.applyUpdate(), { kind: 'primary', small: true }));
if (x.action === 'open-conn') _o3.push(h('a', { class: 'btn btn-secondary btn-sm', href: connHash(_o0[x.id]), 'data-testid': 'fc-act-conn' }, h('span', null, 'Mở Kết nối')));
if (x.action === 'open-profile') _o3.push(h('a', { class: 'btn btn-secondary btn-sm', href: '#/settings/profile', 'data-testid': 'fc-act-profile' }, h('span', null, 'Mở Thông tin cá nhân')));
if (x.action === 'open-version') _o3.push(h('a', { class: 'btn btn-secondary btn-sm', href: '#/settings/version' }, h('span', null, 'Mở Phiên bản')));
return _o3.length ? [h('div', { class: 'btn-row' }, _o3), _o4 ? _o4.out : null] : null;
}
}
export default { runFullCheck, clientChecks, serverChecks, renderFullCheck, loadLast, TG_SETTING };
