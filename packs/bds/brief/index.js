import { kit, h, selftestCommon } from '../_lib/kit.js';
import * as crm from '../_lib/crm.js';
import { missingRequired } from '../../../core/connections_logic.eb165a16cc.js';
import { greeting, vnDayText } from '../../../core/greet.60b99ed569.js';
import { freshButton } from '../_lib/fresh.js';
import * as N from '../_lib/freshnews.js';
import { areaProvince } from '../_lib/market.js';
import { drawHotTopics } from './hot_topics.js';
import * as D from '../_lib/brief_due.js';
function _ok() { try { const id = localStorage.getItem('bds.market.area'); return id ? areaProvince(id) : ''; } catch { return ''; } }
export async function mount(el, ctx) {
const K = kit(ctx);
el.innerHTML = '';
const box = h('div', { class: 'bds-screen bds-brief', 'data-testid': 'brief' });
el.appendChild(box);
let _oj = false;
const _om = h('div', { 'data-testid': 'brief-news-wrap' });
const _od = () => { try { _om.replaceChildren(_on(K, ctx, _od)); } catch { } };
_od();
const _of = h('div', { 'data-testid': 'brief-hot-wrap' });
let _og = false;
const _oc = () => { if (_og) drawHotTopics(_of, K, ctx); };
let _o6 = null;
const demo = !!(ctx.api && ctx.api.mode === 'demo');
if (!demo) {
K.api('connections.status', {}).then(d => {
const miss = missingRequired({ mode: 'gas', serverOk: true, secrets: (d && d.secrets) || {}, last: (d && d.last) || {}, solo: !!ctx.solo });
_o6 = { miss };
if (miss.length && el.isConnected) render();
}).catch(() => { });
}
const _oi = async _o3 => {
if (_oj) return;
_oj = true; _o3.disabled = true; _ow(_o3, 'Đang nhập…');
try {
const r = await K.api('landing.import_now', {});
const n = (r && (r.imported ?? r.count)) || 0;
K.toast(n ? 'Đã nhập ' + n + ' khách mới từ landing' : 'Chưa có khách mới trên landing', n ? 'success' : 'info');
try { if (ctx.store.syncNow) await ctx.store.syncNow(); } catch { }
} catch (e) {
K.toast((e && e.message) || 'Chưa nhập được – kiểm tra kết nối', 'warn');
} finally { _oj = false; _o3.disabled = false; _ow(_o3, 'Nhập khách landing ngay'); render(); }
};
async function render() {
const add = n => { if (n) box.appendChild(n); };
const [customers, events, reminders, policies, me] = await Promise.all([
K.list('objects'), K.list('events'), K.list('reminders'), K.list('policies'), K.me()]);
const now = Date.now();
const _o1 = crm.buildBrief({ customers, events, reminders, policies, now, logic: K.L });
const byId = new Map(crm.activeCustomers(customers).map(c => [c.id, c]));
let syncLine = '';
try { const _ov = ctx.store.status ? await ctx.store.status() : null; if (_ov) syncLine = (_ov.online === false ? 'Đang ngoại tuyến · ' : '') + (_ov.pending ? _ov.pending + ' thay đổi chờ đồng bộ' : 'Đã đồng bộ'); } catch { }
const perms = ctx.user && ctx.user.perms;
const _o5 = (!perms || perms.video !== false) && !(ctx.packs && !ctx.packs.featureOn('brief_video')) && !(ctx.device && ctx.device.mobile);
_og = _o5 && !(ctx.packs && typeof ctx.packs.moduleOn === 'function' && !ctx.packs.moduleOn('ideas')) && !(ctx.device && ctx.device.blocked('ideas'));
box.innerHTML = '';
const _o3 = K.button('Nhập khách landing ngay', () => _oi(_o3), { icon: 'download', testid: 'import-landing' });
box.appendChild(h('div', { class: 'bds-head' },
h('div', null,
h('h2', null, greeting(me.name, now)),
h('small', { class: 'bds-muted' }, vnDayText(now) + (syncLine ? ' · ' + syncLine : ''))),
_o3));
const _ot = _o7(K, demo, _o6);
if (_ot) box.appendChild(_ot);
const _o10 = _o1.newLeads.length + _o1.dueToday.length + _o1.overdue.length + _o1.paymentsSoon.length + _o1.meetingsToday.length;
box.appendChild(h('div', { class: 'bds-stats' },
_oy('Khách mới', _o1.newLeads.length, 'info'), _oy('Cần gọi', _o1.dueToday.length, 'warn'),
_oy('Quá hạn', _o1.overdue.length, 'danger'), _oy('Sắp đóng tiền', _o1.paymentsSoon.length, 'success')));
if (!_o10) box.appendChild(K.empty('Hôm nay chưa có việc gấp. Có thể gọi chăm sóc khách cũ hoặc nhập khách từ landing.'));
const _o9 = (c, sub) => h('div', { class: 'bds-item', 'data-id': c.id },
h('button', { type: 'button', class: 'bds-row-main', onclick: () => K.openProfile(c.id), 'data-testid': 'brief-open-' + c.id },
h('strong', null, c.name || 'Khách'), h('span', { class: 'bds-sub' }, sub)),
h('div', { class: 'bds-acts' }, K.callBtn(c), K.zaloBtn(c, { short: true })));
const remRow = r => {
const c = byId.get(r.object_id);
const sub = [K.date(r.due_at) + (r.kind === 'meeting' ? ' ' + crm.hm(r.due_at) : ''), r.amount ? K.money(r.amount) : '', c && !String(r.title || '').includes(c.name) ? c.name : ''].filter(Boolean).join(' · ');
const _oa = /^ideas21h/.test(String(r.id || '')) && !!(ctx.device && ctx.device.blocked('ideas'));
if (!c) return h('div', { class: 'bds-item', 'data-testid': _oa ? 'brief-rem-desk' : null }, h('div', { class: 'bds-row-main' }, h('strong', null, r.title || 'Việc'), h('span', { class: 'bds-sub' }, [sub, _oa ? 'Mở trên máy tính' : ''].filter(Boolean).join(' · '))),
h('div', { class: 'bds-acts' }, K.button('✓', async () => { await K.put('reminders', { ...r, done: 1 }); render(); }, { title: 'Xong' })));
return h('div', { class: 'bds-item', 'data-id': r.id, 'data-testid': 'brief-rem-' + r.id },
h('button', { type: 'button', class: 'bds-row-main', onclick: () => K.openProfile(c.id) },
h('strong', null, r.title || c.name), h('span', { class: 'bds-sub' }, sub)),
h('div', { class: 'bds-acts' }, K.callBtn(c, { short: true }), K.zaloBtn(c, { short: true }),
r.virtual ? null : K.button('✓', async () => { await K.put('reminders', { ...r, done: 1 }); K.toast('Đã xong', 'success'); render(); }, { title: 'Đánh dấu xong', testid: 'brief-done-' + r.id })));
};
const section = (title, list, rowFn, testid, empty) => (list.length || empty) ? K.card({
title: title + ' (' + list.length + ')', testid,
body: list.length ? h('div', { class: 'bds-list' }, list.slice(0, 30).map(rowFn)) : K.empty(empty),
}) : null;
add(section('Khách mới', _o1.newLeads, c => _o9(c, [K.projectName(c.project), K.phone(c.phone), 'nhận ' + K.date(c.created_at || c.updated_at)].filter(Boolean).join(' · ')), 'brief-new', 'Chưa có khách mới từ landing.'));
const _ob = async (r) => { await D.markDone(K, r); K.toast('Đã xong', 'success'); render(); };
const _oe = (r) => {
const c = byId.get(r.object_id);
const sub = [K.date(r.due_at), c && !String(r.title || '').includes(c.name) ? c.name : ''].filter(Boolean).join(' · ');
return h('div', { class: 'bds-item', 'data-id': r.id, 'data-testid': 'brief-rem-' + r.id },
h('button', { type: 'button', class: 'bds-row-main', onclick: () => (c ? K.openProfile(c.id) : null) }, h('strong', null, r.title || (c && c.name) || 'Việc'), h('span', { class: 'bds-sub' }, sub)),
D.dueActs(K, c, r, _ob));
};
add(D.collapsibleCard(K, { id: 'due', title: 'Cần gọi hôm nay (' + _o1.dueToday.length + ')', testid: 'brief-due',
body: _o1.dueToday.length ? h('div', { class: 'bds-list' }, _o1.dueToday.slice(0, 30).map(_oe)) : K.empty('Không có cuộc gọi đến hạn.') }));
add(section('Quá hạn', _o1.overdue, remRow, 'brief-overdue'));
add(section('Sắp đóng tiền (7 ngày)', _o1.paymentsSoon, remRow, 'brief-payments'));
add(section('Hẹn xem nhà hôm nay', _o1.meetingsToday, remRow, 'brief-meetings'));
box.appendChild(_om);
if (_og) { box.appendChild(_of); _oc(); }
}
await render();
K.on(el, ['objects', 'events', 'reminders', 'policies', 'jobs'], render);
_o11(ctx, K, el, _od);
K.on(el, ['ideas', 'settings'], _oc);
}
function _oo(ctx) {
try { if (ctx.settings && typeof ctx.settings.get === 'function') return ctx.settings.get(N.NEWS_KEY, null); } catch { }
return null;
}
function _on(K, ctx, redraw) {
N.ensureFreshCss();
const _or = N.readNews(_oo(ctx));
const _o4 = N.canUpdateNews(ctx.user);
const _o3 = _o4 ? freshButton(K, ctx, {
topic: 'news', title: 'Cập nhật tin thị trường BĐS mới nhất', testid: 'brief-news-fresh',
prompt: () => N.newsPrompt({ now: Date.now(), province: _ok() }),
render: (parsed) => { const items = N.normalizeNews(parsed); return items.length ? N.newsListView(items, { testid: 'brief-news-preview' }) : null; },
onSave: async (parsed, meta) => {
const r = N.newsRecord(parsed, meta);
if (!r.items.length) throw new Error('AI chưa trả về tin nào đọc được');
await K.setSetting(N.NEWS_KEY, r);
redraw();
},
}) : null;
const srcs = _or && _or.meta.sources.length ? h('details', { class: 'bds-sub', 'data-testid': 'brief-news-sources' },
h('summary', null, 'Các trang AI đã đọc (' + _or.meta.sources.length + ')'),
h('div', { class: 'sl-chips' }, _or.meta.sources.map(_ov => h('a', { class: 'sl-chip' + (_ov.reputable ? ' on' : ''), href: _ov.url, target: '_blank', rel: 'noopener noreferrer' }, (_ov.reputable ? '✓ ' : '') + (_ov.domain || _ov.title || 'nguồn'))))) : null;
return K.card({
title: 'Tin mới cập nhật' + (_or ? ' (' + _or.items.length + ')' : ''), testid: 'brief-news',
body: h('div', { class: 'sl-col' },
_or ? h('small', { class: 'bds-muted', 'data-testid': 'brief-news-stamp' }, _or.meta.stamp) : null,
_or ? N.newsListView(_or.items, { testid: 'brief-news' })
: h('div', { 'data-testid': 'brief-news-empty' }, K.empty(_o4
? 'Chưa có tin. Bấm "Cập nhật thông tin mới nhất qua AI" – AI tìm tin thị trường BĐS mới nhất trên các trang tin uy tín (app báo phí trước).'
: 'Chưa có tin – Quản trị hoặc Quản lý bấm cập nhật thì tin hiện ở đây cho cả nhóm.')),
srcs, _o3),
});
}
function _o11(ctx, K, el, redraw) {
const _ov = ctx.settings;
if (_ov && typeof _ov.on === 'function') {
let _op = null;
try { _op = _ov.on(N.NEWS_KEY, () => { if (!el.isConnected) { try { _op && _op(); } catch { } return; } redraw(); }); } catch { _op = null; }
if (_op) return;
}
K.on(el, ['settings'], redraw);
}
function _o7(K, demo, _o6) {
const open = () => K.nav('#/settings/connection/' + (demo ? 'server' : (_o6 && _o6.miss[0] && _o6.miss[0].id) || ''));
if (demo) {
return h('div', { class: 'bds-conn-note', role: 'note', 'data-testid': 'brief-conn' }, _o8(K),
h('div', { class: 'bds-row-main' }, h('strong', null, 'Đang xem thử – kết nối máy chủ để dùng thật'),
h('span', { class: 'bds-sub' }, 'Dữ liệu mẫu chỉ nằm trên trình duyệt này. Nối máy chủ, khoá Gemini và bot Telegram (Trợ lý cài đặt) để nhận khách thật.')),
K.button('Mở Cài đặt › Kết nối', open, { testid: 'brief-conn-open', kind: 'primary', icon: 'settings' }));
}
if (!_o6 || !_o6.miss.length) return null;
return h('div', { class: 'bds-conn-note', role: 'note', 'data-testid': 'brief-conn' }, _o8(K),
h('div', { class: 'bds-row-main' }, h('strong', null, 'Còn ' + _o6.miss.length + ' kết nối chưa xong'),
h('span', { class: 'bds-sub' }, _o6.miss.map(x => x.name).join(', ') + ' – ' + _ol(_o6.miss) + '.')),
K.button('Mở Cài đặt › Kết nối', open, { testid: 'brief-conn-open', kind: 'primary', icon: 'settings' }));
}
function _o8(K) { const _oh = K.icon('plug', 22); return _oh ? h('span', { class: 'bds-conn-ico', 'aria-hidden': 'true' }, _oh) : null; }
function _ow(_o3, text) { const _ox = _o3.querySelector('svg') && _o3.querySelector('span'); if (_ox) _ox.textContent = text; else _o3.textContent = text; }
function _ol(miss) {
const ids = new Set(miss.map(x => x.id));
const _oq = [];
if (ids.has('server')) _oq.push('chưa lưu và đồng bộ được dữ liệu');
if (ids.has('telegram')) _oq.push('chưa nhận báo khách mới/nhắc việc qua Telegram');
if (ids.has('gemini')) _oq.push('các nút AI chưa dùng được');
return _oq.length ? 'thiếu thì ' + _oq.join(', ') : 'cần nối để dùng đủ chức năng';
}
function _oy(label, n, tone) { return h('div', { class: 'bds-stat bds-tone-' + tone }, h('strong', null, String(n)), h('span', null, label)); }
const _o0 = 3;
export async function summary(el, ctx) {
const K = kit(ctx);
const box = h('section', { class: 'bds-screen bds-home-sum', 'data-testid': 'home-summary' });
el.replaceChildren(box);
async function render() {
const [customers, events, reminders, policies] = await Promise.all([K.list('objects'), K.list('events'), K.list('reminders'), K.list('policies')]);
const now = Date.now();
const _o1 = crm.buildBrief({ customers, events, reminders, policies, now, logic: K.L });
const byId = new Map(crm.activeCustomers(customers).map(c => [c.id, c]));
const parts = [h('div', { class: 'bds-stats', 'data-testid': 'home-sum-stats' },
_oy('Khách mới', _o1.newLeads.length, 'info'), _oy('Cần gọi', _o1.dueToday.length, 'warn'),
_oy('Quá hạn', _o1.overdue.length, 'danger'), _oy('Hẹn hôm nay', _o1.meetingsToday.length, 'success'))];
const _oz = h('div', { class: 'bds-home-todo', 'data-testid': 'home-todo-host', style: 'display:contents' });
parts.push(_oz);
import('./todo_card.js').then((m) => m.todoCard(K, ctx)).then((card) => { _oz.replaceChildren(...(card ? [card] : [])); })
.catch(() => { });
const _ou = (c, title, sub, testid) => h('div', { class: 'bds-item', 'data-testid': testid },
h('button', { type: 'button', class: 'bds-row-main', onclick: () => c ? K.openProfile(c.id) : K.nav('#/home/brief') },
h('strong', null, title), sub ? h('span', { class: 'bds-sub' }, sub) : null),
c ? h('div', { class: 'bds-acts' }, K.callBtn(c, { short: true }), K.zaloBtn(c, { short: true })) : null);
const _os = (r, c) => [K.date(r.due_at) + (r.kind === 'meeting' ? ' ' + crm.hm(r.due_at) : ''), c && !String(r.title || '').includes(c.name) ? c.name : ''].filter(Boolean).join(' · ');
const _o2 = (title, list, mk, testid) => {
if (!list.length) return;
parts.push(K.card({ title: title + ' (' + list.length + ')', testid,
body: h('div', { class: 'bds-list' }, list.slice(0, _o0).map(mk),
list.length > _o0 ? h('small', { class: 'bds-muted' }, 'Còn ' + (list.length - _o0) + ' mục nữa trong Bảng tin đầy đủ') : null) }));
};
_o2('Khách mới', _o1.newLeads, c => _ou(c, c.name || 'Khách', [K.projectName(c.project), K.phone(c.phone)].filter(Boolean).join(' · '), 'home-sum-new-' + c.id), 'home-sum-new');
if (_o1.dueToday.length) {
const _ob = async (r) => { await D.markDone(K, r); K.toast('Đã xong', 'success'); render(); };
const _oe = (r) => { const c = byId.get(r.object_id); return h('div', { class: 'bds-item', 'data-testid': 'home-sum-due-' + r.id },
h('button', { type: 'button', class: 'bds-row-main', onclick: () => c ? K.openProfile(c.id) : K.nav('#/home/brief') }, h('strong', null, r.title || (c && c.name) || 'Việc'), h('span', { class: 'bds-sub' }, _os(r, c))),
D.dueActs(K, c, r, _ob)); };
parts.push(D.collapsibleCard(K, { id: 'due', title: 'Cần gọi hôm nay (' + _o1.dueToday.length + ')', testid: 'home-sum-due',
body: h('div', { class: 'bds-list' }, _o1.dueToday.slice(0, _o0).map(_oe),
_o1.dueToday.length > _o0 ? h('small', { class: 'bds-muted' }, 'Còn ' + (_o1.dueToday.length - _o0) + ' mục nữa trong Bảng tin đầy đủ') : null) }));
}
_o2('Quá hạn', _o1.overdue, r => { const c = byId.get(r.object_id); return _ou(c, r.title || (c && c.name) || 'Việc', _os(r, c), 'home-sum-overdue-' + r.id); }, 'home-sum-overdue');
_o2('Hẹn xem nhà hôm nay', _o1.meetingsToday, r => { const c = byId.get(r.object_id); return _ou(c, r.title || (c && c.name) || 'Hẹn', _os(r, c), 'home-sum-meet-' + r.id); }, 'home-sum-meet');
if (parts.length === 2) parts.push(K.empty('Hôm nay chưa có việc gấp. Có thể gọi chăm sóc khách cũ hoặc thêm khách mới.'));
box.replaceChildren(...parts);
}
await render();
K.on(box, ['objects', 'events', 'reminders', 'policies', 'jobs', 'settings'], render);
}
export default {
manifest: {
id: 'brief', title: 'Bảng tin', icon: '☀️', screen: 'home', order: 10, version: '1.0.0', status: 'ready',
help: 'Khách mới, cuộc gọi đến hạn, việc quá hạn, đợt đóng tiền sắp tới và lịch hẹn hôm nay – một chạm để gọi hoặc nhắn Zalo.',
},
mount,
summary,
async selftest(ctx) {
return selftestCommon(ctx, ['fmt.money', 'remind.followupDue', 'link.tel', 'link.zalo'], div => mount(div, ctx));
},
};
