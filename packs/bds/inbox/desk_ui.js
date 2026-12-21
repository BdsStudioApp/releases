import { h } from '../_lib/kit.js';
import * as D from '../_lib/inbox_desk.js';
import * as crm from '../_lib/crm.js';
const _o0 = `
.dsk-box{display:flex;flex-direction:column;gap:8px;min-width:0}
.dsk-box textarea{width:100%;max-width:100%;box-sizing:border-box;min-height:84px}
.dsk-res{display:flex;flex-direction:column;gap:6px;min-width:0}
.dsk-res[hidden]{display:none}
.dsk-line{margin:0;font-size:.9rem;overflow-wrap:anywhere}
.dsk-opts{display:flex;flex-direction:column;gap:8px;min-width:0;margin:6px 0}
.dsk-opt{border:1px solid var(--line-2);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;min-width:0;background:var(--card)}
.dsk-off summary{cursor:pointer;font-weight:600}
.dsk-opt p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
`;
let _o6 = false;
function ensureCss() {
if (_o6 || typeof document === 'undefined') return;
_o6 = true;
try { const _oo = new CSSStyleSheet(); _oo.replaceSync(_o0); document.adoptedStyleSheets = [...document.adoptedStyleSheets, _oo]; return; } catch { }
const _ol = document.createElement('style'); _ol.textContent = _o0; document.head.appendChild(_ol);
}
const _o5 = ctx => { const _ok = ctx.user && ctx.user.role; return !_ok || _ok === 'owner' || _ok === 'manager'; };
export function deskCard(K) {
const ctx = K.ctx;
if (!_o5(ctx)) return null;
ensureCss();
const channel = K.select(D.CHANNELS.map(_o4 => [_o4.id, _o4.label]), 'zalo', { 'data-testid': 'desk-channel', 'aria-label': 'Kênh' });
const ta = h('textarea', { rows: 3, maxlength: String(D.MESSAGE_MAX), placeholder: 'Dán tin nhắn hoặc bình luận của khách…', 'data-testid': 'desk-text', 'aria-label': 'Tin khách' });
const res = h('div', { class: 'dsk-res', 'data-testid': 'desk-result', hidden: true });
const err = h('p', { class: 'bds-error', role: 'alert', 'data-testid': 'desk-err' });
let _op = 0;
let _o7 = null;
let _on = 0;
async function _o2() {
const _of = ++_on;
clearTimeout(_op);
err.textContent = '';
const text = ta.value;
if (!text.trim()) { res.hidden = true; res.innerHTML = ''; _o7 = null; return; }
const _og = await K.list('objects');
if (_of !== _on) return;
const _oj = D.extractContact(text, K.projects());
const existing = _oj.phone ? crm.findDuplicatePhone(_og, _oj.phone) : null;
_o7 = D.buildDeskTask({ message: text, channel: channel.value, projects: K.projects(), existing });
res.hidden = false;
res.innerHTML = '';
const _ob = _o7.intent;
const badge = K.badge(_ob.icon + ' ' + _ob.label, _ob.id === 'spam' ? 'danger' : _ob.id === 'decline' ? 'muted' : 'info');
badge.dataset.testid = 'desk-intent'; badge.dataset.intent = _ob.id;
res.appendChild(h('div', { class: 'bds-row bds-wrap' }, badge,
_ob.secondary.map(k => K.badge(D.INTENTS[k].icon + ' ' + D.INTENTS[k].label, 'muted'))));
const _o4 = _o7.contact;
const _om = [_o4.name && 'tên ' + _o4.name, _o4.phone && 'SĐT ' + K.phone(_o4.phone), _o4.projectName && 'dự án ' + _o4.projectName].filter(Boolean);
if (_om.length) res.appendChild(h('p', { class: 'dsk-line', 'data-testid': 'desk-contact' }, 'Nhận ra: ' + _om.join(' · ') + (existing ? ' – khách đã có: ' + (existing.name || '') : '')));
if (_o7.masked.total) res.appendChild(h('p', { class: 'dsk-line bds-muted', 'data-testid': 'desk-masked' }, `🔒 Đã che ${_o7.masked.total} thông tin riêng (SĐT/CCCD/số TK/email) – AI không thấy.`));
res.appendChild(h('div', { class: 'bds-row bds-wrap', 'data-testid': 'desk-actions' }, _o7.actions.map(_o1 => K.button(_o1.label, () => _o9(_o1.id), { testid: 'desk-act-' + _o1.id }))));
if (_o7.offline && _o7.offline.length) {
res.appendChild(h('details', { class: 'dsk-off', 'data-testid': 'desk-offline' },
h('summary', null, 'Phương án mẫu (không cần AI)' + (_o7.concern ? ' – ' + _o7.concern.label : '')),
h('div', { class: 'dsk-opts' }, _o7.offline.map((o, i) => h('div', { class: 'dsk-opt' }, h('strong', null, o.label), h('p', null, o.text),
h('div', { class: 'bds-row bds-wrap' }, K.button('Chép', async () => { await K.copy(o.text); K.toast('Đã chép – anh/chị tự dán gửi khách', 'success'); }, { testid: 'desk-off-copy-' + i })))))));
}
}
const _oc = () => { clearTimeout(_op); _op = setTimeout(_o2, 250); };
ta.addEventListener('input', _oc);
channel.addEventListener('change', _o2);
async function _o9(actId) {
await _o2();
const _o1 = _o7 && _o7.actions.find(x => x.id === actId);
if (!_o1) return;
if (_o1.id === 'ignore') { ta.value = ''; await _o2(); K.toast('Đã bỏ qua tin rác', 'success'); return; }
if (_o1.id === 'open_customer') return K.openProfile(_o1.customerId);
if (_o1.id === 'new_customer') {
const _oe = await import('../customers/index.js');
return _oe.openForm(ctx, null, { prefill: _o1.prefill, onSaved: () => { K.toast('Đã thêm khách', 'success'); _o2(); } });
}
if (_o1.id === 'appointment') return _oh(_o1.prefill);
if (_o1.id === 'note') return _oi(_o1.prefill);
}
function _oh(p) {
const _o8 = new Date(Date.now() + 86400000); _o8.setHours(9, 0, 0, 0);
const _od = new Date(_o8.getTime() - _o8.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const title = h('input', { type: 'text', value: p.title, maxlength: '120', 'data-testid': 'desk-appt-title' });
const _o3 = h('input', { type: 'datetime-local', value: _od, 'data-testid': 'desk-appt-at' });
const _oe = K.modal({ title: 'Đặt lịch hẹn', testid: 'desk-appt', body: [h('div', { class: 'bds-form' }, K.field('Nội dung', title), K.field('Lúc', _o3)),
h('div', { class: 'bds-row bds-end' }, K.button('Huỷ', () => _oe.close()), K.button('Lưu lịch hẹn', async () => {
const _oa = new Date(_o3.value).getTime();
if (!title.value.trim() || !Number.isFinite(_oa)) { K.toast('Nhập nội dung và giờ hẹn', 'warn'); return; }
await K.put('reminders', { object_id: p.customerId || '', kind: 'meeting', title: title.value.trim(), due_at: _oa, remind_before_days: 0, amount: 0, installment: 0, done: 0, notified_at: 0,
data: JSON.stringify({ source: 'inbox_desk' }) });
if (p.customerId) await K.logEvent(p.customerId, 'meeting', 'Hẹn ' + crm.dmy(_oa) + ' ' + crm.hm(_oa) + ': ' + title.value.trim());
_oe.close(); K.toast('Đã lưu lịch hẹn', 'success');
}, { kind: 'primary', testid: 'desk-appt-save' }))] });
}
function _oi(p) {
const box = h('textarea', { rows: 4, 'data-testid': 'desk-note-text', style: 'width:100%;box-sizing:border-box' }); box.value = p.text;
const _oe = K.modal({ title: p.customerId ? 'Ghi chú vào hồ sơ khách' : 'Ghi chú (nhắc xem lại ngày mai)', testid: 'desk-note', body: [box,
h('div', { class: 'bds-row bds-end' }, K.button('Huỷ', () => _oe.close()), K.button('Lưu ghi chú', async () => {
const text = box.value.trim();
if (!text) return;
if (p.customerId) await K.logEvent(p.customerId, 'note', text);
else {
const _o8 = new Date(Date.now() + 86400000); _o8.setHours(9, 0, 0, 0);
await K.put('reminders', { object_id: '', kind: 'custom', title: 'Xem lại tin khách: ' + text.slice(0, 150), due_at: _o8.getTime(), remind_before_days: 0, amount: 0, installment: 0, done: 0, notified_at: 0,
data: JSON.stringify({ source: 'inbox_desk' }) });
}
_oe.close(); K.toast('Đã lưu ghi chú', 'success');
}, { kind: 'primary', testid: 'desk-note-save' }))] });
}
const box = h('div', { class: 'dsk-box' },
h('div', { class: 'bds-row bds-wrap' }, K.field('Kênh', channel)),
ta, res, err,
h('small', { class: 'bds-muted' }, 'App nhận diện ý định và gợi ý phương án trả lời mẫu – anh/chị chép rồi tự gửi, app không tự gửi cho khách.'));
const card = K.card({ title: 'Dán tin khách', testid: 'desk', body: box });
card.focusDesk = () => { try { card.scrollIntoView({ block: 'start' }); } catch { } ta.focus(); };
return card;
}
