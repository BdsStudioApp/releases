import * as crm from './crm.js';
import { stageOf, coldBucket } from '../g2_lib/core.js';
import { localReview, redact } from './ad_review.js';
import { withRules } from '../../../shared/ai_rules.js';
const DAY = 86400000, MIN = 60000;
export const CARE_DEFAULTS = Object.freeze({ newLeadMinutes: 15, hotStaleDays: 3, paymentAheadDays: 7, policyFreshDays: 3, dailyCap: 20 });
export const OPP_LABEL = Object.freeze({
new_uncontacted: 'Lead mới chưa liên hệ', hot_stale: 'Khách nóng quá 3 ngày chưa gọi', cold: 'Khách im lặng lâu',
payment_soon: 'Sắp tới đợt đóng tiền', policy_new: 'Chính sách mới khớp dự án khách quan tâm',
});
export const OPP_PRIORITY = Object.freeze({ new_uncontacted: 1, hot_stale: 2, payment_soon: 3, policy_new: 4, cold: 5 });
export const MAX_FIX = 2;
export const MSG_MAX = 700;
const live = _on => _on && !Number(_on.deleted);
const isCustomer = o => live(o) && (!o.kind || o.kind === 'customer');
const parse = s => { if (s && typeof s === 'object') return s; try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };
const erased = _o9 => Number(parse(_o9.data).erased) === 1;
export const agoText = ms => { const _og = Math.max(0, Math.round(ms / MIN)); return _og < 60 ? _og + ' phút trước' : _og < 1440 ? Math.floor(_og / 60) + ' giờ trước' : Math.floor(_og / 1440) + ' ngày trước'; };
const fold = s => crm.strip ? crm.strip(String(s || '')) : String(s || '').toLowerCase();
export const POOL_EXIT_STAGES = Object.freeze({ khong_nhu_cau: 'Không nhu cầu', sai_so: 'Sai số / Số ảo', trung: 'Trùng' });
const _o2 = new Set(Object.values(POOL_EXIT_STAGES).map(fold));
export const poolOf = _o9 => { const p = parse(_o9 && _o9.data).pool; return p && typeof p === 'object' && p.pid ? p : null; };
export function isExitLead(_o9) {
if (!_o9) return false;
if (_o2.has(fold(_o9.status))) return true;
const p = poolOf(_o9);
return !!(p && Object.prototype.hasOwnProperty.call(POOL_EXIT_STAGES, String(p.stage || '')));
}
export function awaitingAck(_o9) { const p = poolOf(_o9); return !!(p && Number(p.ask) > 0 && !Number(p.ack)); }
export const POOL_NEW_LABEL = 'Mới nhận';
export const CONTACT_TYPES = Object.freeze(['call', 'zalo', 'meeting', 'g2_news', 'g2_zoa_out']);
export function isContactEvent(e) {
if (!live(e)) return false;
if (CONTACT_TYPES.includes(e.type)) return true;
if (e.type !== 'status') return false;
const _ob = parse(e.data);
return Number(_ob.pool) === 1 && String(_ob.to || '') !== POOL_NEW_LABEL;
}
export function lastContact(events, cust) {
let _of = 0;
const id = cust && cust.id;
for (const e of events || []) if (e && e.object_id === id && isContactEvent(e) && (Number(e.at) || 0) > _of) _of = Number(e.at) || 0;
const p = poolOf(cust);
return Math.max(_of, (p && Number(p.last_contact_at)) || 0);
}
const _op = _o9 => !isCustomer(_o9) || erased(_o9) || isExitLead(_o9) || awaitingAck(_o9);
export function scan({ customers = [], events = [], reminders = [], policies = [], projects = [], now = Date.now(), cfg = {}, seen = new Set(), tiers } = {}) {
const _o9 = { ...CARE_DEFAULTS, ...cfg };
const _oj = [];
const push = (type, cust, extra = {}) => {
const key = [type, cust.id, extra.k || ''].join('|');
if (seen.has(key)) return;
_oj.push({ type, label: OPP_LABEL[type], key, customer_id: cust.id, owner: cust.owner || '', name: cust.name || '', ...extra });
};
const _om = id => { const p = projects.find(_or => _or && (_or.id === id || _or.name === id)); return p ? p.name || p.id : String(id || ''); };
for (const cust of customers) {
if (_op(cust)) continue;
const _oq = stageOf(cust.status);
if (_oq === 0 || _oq === 6) continue;
const _oa = Number(cust.created_at) || 0;
const _of = lastContact(events, cust);
if (!_of && _oa && now - _oa >= _o9.newLeadMinutes * MIN && now - _oa <= 3 * DAY) {
push('new_uncontacted', cust, { reason: 'Để lại thông tin ' + agoText(now - _oa) + ', chưa có lần gọi/nhắn nào', k: '' });
continue;
}
const _oe = crm.heatOf(cust, { tiers, now });
if (_oe.id === 'hot' && now - Math.max(_of, _oa) > _o9.hotStaleDays * DAY) {
push('hot_stale', cust, { reason: 'Khách Nóng, ' + Math.floor((now - Math.max(_of, _oa)) / DAY) + ' ngày chưa liên hệ', k: String(Math.floor(now / DAY)) });
}
const _oo = Math.floor((now - Math.max(_of, _oa)) / DAY);
const _o7 = coldBucket(_oo);
if (_o7 && _oe.id !== 'hot') push('cold', cust, { reason: 'Im lặng ' + _oo + ' ngày (mốc ' + _o7 + ' ngày)', k: String(_o7), bucket: _o7 });
if (cust.project) {
const _ol = policies.filter(p => live(p) && p.status === 'active' && (p.project_id === cust.project || fold(_om(p.project_id)) === fold(cust.project)))
.find(p => { const at = Number(p.approved_at) || Date.parse(p.effective_from || '') || 0; return at && now - at <= _o9.policyFreshDays * DAY && at > _of; });
if (_ol) push('policy_new', cust, { reason: 'Chính sách mới của ' + _om(_ol.project_id) + ' vừa áp dụng', k: _ol.id, policy_id: _ol.id });
}
}
for (const _on of reminders) {
if (!live(_on) || _on.kind !== 'payment' || Number(_on.done)) continue;
const _oc = Number(_on.due_at) || 0;
if (_oc < now || _oc > now + _o9.paymentAheadDays * DAY) continue;
const cust = customers.find(_or => _or && _or.id === _on.object_id);
if (!cust || _op(cust)) continue;
push('payment_soon', cust, { reason: (_on.title || 'Đợt đóng tiền') + ' – hạn ' + new Date(_oc).toISOString().slice(0, 10), k: _on.id, reminder_id: _on.id });
}
_oj.sort((a, _o7) => OPP_PRIORITY[a.type] - OPP_PRIORITY[_o7.type]);
return _oj.slice(0, _o9.dailyCap);
}
export function carePrompt(opp, cust = {}, { staffName = 'Chăm sóc khách', rules = [], fixes = '', skills = [], job = '' } = {}) {
const facts = [
'Tên gọi: ' + (cust.name || 'anh/chị'),
cust.project ? 'Dự án quan tâm: ' + cust.project : '',
cust.unit_type ? 'Loại căn: ' + cust.unit_type : '',
cust.status ? 'Giai đoạn: ' + cust.status : '',
'Lý do liên hệ hôm nay: ' + opp.reason,
].filter(Boolean).map(redact).join('\n');
return withRules([
`Bạn là nhân viên AI "${staffName}" của một môi giới bất động sản. Soạn MỘT tin nhắn Zalo nháp để môi giới tự đọc lại rồi gửi khách.`,
job ? 'Việc được giao: ' + redact(String(job)).slice(0, 500) : '',
'Yêu cầu: tiếng Việt, xưng "em", gọi "anh/chị"; tối đa 5 câu, dưới ' + MSG_MAX + ' ký tự; không markdown; mở đầu chào bằng tên; nêu đúng lý do liên hệ; kết bằng một câu hỏi mở.',
'CẤM: hứa lợi nhuận / tăng giá; nêu con số giá, chiết khấu, lãi suất không có trong dữ liệu; nói quy hoạch chưa xong như đã xong; mời "đặt cọc", "giữ chỗ", "booking"; ghi số điện thoại.',
rules.length ? 'Luật chủ dặn (bắt buộc):\n- ' + rules.join('\n- ') : '',
(skills || []).length ? 'CÁCH LÀM (kỹ năng của nhân viên):\n' + skills.map(k => redact(String((k && k.body) || k)).slice(0, 4000)).join('\n\n') : '',
'DỮ LIỆU:\n' + facts,
fixes ? 'BẢN TRƯỚC BỊ TRẢ LẠI, sửa đúng các lỗi sau:\n' + fixes : '',
'Chỉ trả về nội dung tin nhắn.',
].filter(Boolean).join('\n\n'));
}
const _o5 = /(\+?84|0)(\s?[.-]?\d){8,10}\b/;
const _o1 = /\b\d{12}\b/;
const _o0 = /(đặt cọc|dat coc|giữ chỗ|giu cho|booking|giữ suất|giu suat)/i;
const _o6 = /(\d+(?:[.,]\d+)?)\s*(tỷ|ty|triệu\s*\/\s*m2|triệu\s*\/\s*m²|tr\/m2|tr\/m²)/gi;
const _o4 = /(\d+(?:[.,]\d+)?)\s*%/g;
const _o3 = /(\d+(?:[.,]\d+)?)\s*(triệu|tr)(?![\p{L}])(?!\s*\/\s*m)/giu;
const _ok = s => [...String(s || '').matchAll(_o4)].map(_og => Number(_og[1].replace(',', '.')));
export function numberIssues(text, { ranges = [], facts = '', tolerance = 0.03 } = {}) {
const t = String(text || ''), issues = [];
const ok = _ok(facts);
const _o8 = [...new Set([...t.matchAll(_o4)].filter(_og => !ok.some(a => Math.abs(a - Number(_og[1].replace(',', '.'))) < 0.051)).map(_og => _og[0].replace(/\s+/g, '')))];
if (_o8.length) issues.push({ type: 'so_khong_nguon', text: _o8.join(', '), fix: 'Số % không có trong dữ liệu app (chính sách/bảng hàng) – bỏ hoặc sửa đúng' });
for (const _og of t.matchAll(_o3)) {
const v = Number(_og[1].replace(',', '.')) / 1000;
if (!ranges.length) { issues.push({ type: 'gia_khong_nguon', text: _og[0], fix: 'Không có bảng hàng/chính sách để đối chiếu – bỏ con số giá' }); continue; }
const _od = ranges.some(_on => { const [lo, hi] = _on.total || []; return lo != null && hi != null && v >= lo * (1 - tolerance) && v <= hi * (1 + tolerance); });
if (!_od) issues.push({ type: 'gia_lech', text: _og[0], fix: 'Giá không khớp bảng hàng đang áp dụng – sửa đúng khoảng hoặc bỏ' });
}
return issues;
}
export function review(text, { ranges = [], bookingAllowed = false, tolerance = 0.03, facts = '', numbers = true } = {}) {
const t = String(text || '').trim();
const issues = [];
if (!t) return { pass: false, issues: [{ type: 'trong', text: '', fix: 'Tin trống' }] };
for (const _or of localReview(t)) if (_or.type !== 'so_lieu') issues.push(_or);
if (_o5.test(t)) issues.push({ type: 'lo_sdt', text: 'Có số điện thoại trong tin', fix: 'Bỏ số điện thoại' });
if (_o1.test(t)) issues.push({ type: 'lo_cccd', text: 'Có dãy 12 số (CCCD?)', fix: 'Bỏ số giấy tờ' });
if (!bookingAllowed && _o0.test(t)) issues.push({ type: 'booking', text: (t.match(_o0) || [''])[0], fix: 'Dự án chưa đủ điều kiện nhận cọc – chỉ mời đăng ký nhận thông tin' });
if (t.length > MSG_MAX) issues.push({ type: 'dai', text: t.length + ' ký tự', fix: 'Rút gọn dưới ' + MSG_MAX + ' ký tự' });
const _oi = [...t.matchAll(_o6)].map(_og => ({ v: Number(_og[1].replace(',', '.')), unit: /tỷ|ty/i.test(_og[2]) ? 'total' : 'unit', raw: _og[0] }));
if (_oi.length) {
if (!ranges.length) issues.push({ type: 'gia_khong_nguon', text: _oi.map(_oh => _oh.raw).join(', '), fix: 'Không có bảng hàng/chính sách để đối chiếu – bỏ con số giá' });
else for (const _oh of _oi) {
const ok = ranges.some(_on => { const [lo, hi] = _on[_oh.unit] || []; return lo != null && hi != null && _oh.v >= lo * (1 - tolerance) && _oh.v <= hi * (1 + tolerance); });
if (!ok) issues.push({ type: 'gia_lech', text: _oh.raw, fix: 'Giá không khớp bảng hàng đang áp dụng – sửa đúng khoảng hoặc bỏ' });
}
}
if (numbers) issues.push(...numberIssues(t, { ranges, facts, tolerance }));
return { pass: !issues.length, issues };
}
export const fixesText = issues => (issues || []).map(i => '- ' + (i.text ? '"' + i.text + '": ' : '') + i.fix).join('\n');
export async function draftWithReview(opp, cust, ai, opts = {}) {
let fixes = '', _of = { pass: false, issues: [] }, text = '', cost = 0;
for (let round = 0; round <= MAX_FIX; round++) {
const _on = await ai(carePrompt(opp, cust, { ...opts, fixes }));
cost += Number(_on && _on.cost_usd) || 0;
if (!_on || _on.ok === false || !String(_on.text || '').trim()) return { status: 'error', text, issues: [{ type: 'ai', text: (_on && _on.error) || 'AI không trả lời', fix: 'Thử lại sau' }], rounds: round, cost_usd: cost };
text = String(_on.text).trim();
_of = review(text, { ...opts, facts: [opts.facts, opp && opp.reason].filter(Boolean).join('\n') });
if (_of.pass) return { status: 'ready', text, issues: [], rounds: round, cost_usd: cost };
fixes = fixesText(_of.issues);
}
return { status: 'needs_owner', text, issues: _of.issues, rounds: MAX_FIX, cost_usd: cost };
}
