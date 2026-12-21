import { staleProjects, FRESH_DAYS_DEFAULT } from './cty_office.js';
import * as crm from './crm.js';
import { isSampleProject } from './sales.js';
import { redact } from './ad_review.js';
import { withRules } from '../../../shared/ai_rules.js';
const DAY = 86400000;
export const ROOM = Object.freeze({ id: 'source', name: 'Phòng Bảng hàng', maxLevel: 'B', staff: Object.freeze([{ id: 'source', name: 'Theo dõi bảng hàng' }]) });
export const ACTION = 'note_internal';
export const OPP_LABEL = Object.freeze({ stale_policy: 'Bảng giá cũ – cần xin phiếu mới', unit_check: 'Căn cần kiểm lại trạng thái/giá' });
export const OPP_PRIORITY = Object.freeze({ stale_policy: 1, unit_check: 2 });
export const SOURCE_DEFAULTS = Object.freeze({ staleDays: FRESH_DAYS_DEFAULT, holdDays: 7, dailyCap: 20, maxUnits: 10 });
export const NOTE_MAX = 1500;
export const UNIT_KIND = 'unit_listing';
const live = r => r && !Number(r.deleted);
const parse = _oj => { if (_oj && typeof _oj === 'object') return _oj; try { return JSON.parse(_oj || '{}') || {}; } catch { return {}; } };
const fold = _oj => crm.strip(String(_oj || '')).trim();
const ymd = t => new Date(Number(t) + 7 * 3600000).toISOString().slice(0, 10);
const _o7 = _oj => { let h = 5381; for (let _o8 = 0; _o8 < _oj.length; _o8++) h = ((h * 33) ^ _oj.charCodeAt(_o8)) >>> 0; return h.toString(36); };
export const activeUnit = _on => live(_on) && _on.kind === UNIT_KIND && !parse(_on.data).archived;
export function unitIssue(_on, { now = Date.now(), holdDays = SOURCE_DEFAULTS.holdDays } = {}) {
if (!activeUnit(_on)) return '';
const _ol = _on.status || 'selling', d = parse(_on.data);
if (_ol === 'selling' && !String(d.price || '').trim()) return 'no_price';
const at = Number(_on.updated_at) || Number(_on.created_at) || 0;
if (_ol === 'hold' && at && now - at > holdDays * DAY) return 'hold_old';
return '';
}
export const ISSUE_LABEL = Object.freeze({ no_price: 'Đang bán nhưng chưa ghi giá', hold_old: 'Giữ chỗ lâu chưa cập nhật' });
export function scan(data = {}, { now = Date.now(), cfg = {}, seen = new Set() } = {}) {
const _o3 = { ...SOURCE_DEFAULTS, ...cfg };
const { projects = [], policies = [], units = [], customers = [] } = data;
const _of = [];
const push = (type, extra) => { if (!seen.has(extra.key)) _of.push({ type, label: OPP_LABEL[type], action: ACTION, staff: 'source', ...extra }); };
let _oc = null;
if (_o3.scope && _o3.scope !== 'all') {
_oc = new Set();
for (const _oq of customers) if (live(_oq) && _oq.project) _oc.add(fold(_oq.project));
for (const _on of units) if (activeUnit(_on) && _on.project) _oc.add(fold(_on.project));
}
const _o9 = _oi => !_oc || _oc.has(fold(_oi.id)) || _oc.has(fold(_oi.name));
const _oo = new Set();
for (const _oq of customers) if (live(_oq) && _oq.project && !Number(parse(_oq.data).erased)) _oo.add(fold(_oq.project));
for (const _on of units) if (activeUnit(_on) && _on.project) _oo.add(fold(_on.project));
for (const _og of policies) if (live(_og) && _og.project_id) _oo.add(fold(_og.project_id));
const _oa = _oi => _oi.overridden === true || _oi.data !== undefined || _oo.has(fold(_oi.id)) || _oo.has(fold(_oi.name));
const _oh = projects.filter(p => live(p) && p.id && !isSampleProject(p) && p.status !== 'done' && _oa(p));
const byId = Object.fromEntries(_oh.map(p => [p.id, p]));
for (const _oj of staleProjects({ projects: _oh, policies, now, days: _o3.staleDays })) {
const _oi = byId[_oj.id] || { id: _oj.id, name: _oj.name };
if (!_o9(_oi)) continue;
push('stale_policy', { key: ['stale_policy', _oj.id, _oj.at || 'none'].join('|'), project_id: _oj.id, project: _oj.name, dev: _oi.dev || '', age: _oj.age, policy_at: _oj.at || 0,
reason: _oj.at ? 'Bảng giá/chính sách đang áp dụng của ' + _oj.name + ' từ ' + ymd(_oj.at) + ' (' + _oj.age + ' ngày) – quá ' + _o3.staleDays + ' ngày' : _oj.name + ' chưa có chính sách/bảng giá nào đang áp dụng' });
}
const _o6 = new Map();
for (const _on of units) {
const issue = unitIssue(_on, { now, holdDays: _o3.holdDays });
if (!issue) continue;
const _o5 = fold(_on.project) || '';
if (!_o6.has(_o5)) _o6.set(_o5, { project: String(_on.project || '').trim(), items: [] });
_o6.get(_o5).items.push({ id: _on.id, code: String(_on.name || '').trim() || '(chưa có mã)', issue });
}
for (const [_o5, grp] of _o6) {
const items = grp.items.sort((a, b) => String(a.code).localeCompare(String(b.code))).slice(0, _o3.maxUnits);
const _oi = projects.find(p => live(p) && (fold(p.name) === _o5 || fold(p.id) === _o5));
const _ok = items.map(_o8 => _o8.id + ':' + _o8.issue).join(',');
const _od = { no_price: items.filter(_o8 => _o8.issue === 'no_price').length, hold_old: items.filter(_o8 => _o8.issue === 'hold_old').length };
push('unit_check', { key: 'unit_check|' + (_o5 || '_') + '|' + _o7(_ok), project: grp.project || 'Chưa ghi dự án', project_id: _oi ? _oi.id : '', dev: _oi ? _oi.dev || '' : '', units: items,
reason: [_od.no_price ? _od.no_price + ' căn đang bán chưa ghi giá' : '', _od.hold_old ? _od.hold_old + ' căn giữ chỗ quá ' + _o3.holdDays + ' ngày' : ''].filter(Boolean).join(', ') + ' – ' + (grp.project || 'chưa ghi dự án') });
}
_of.sort((a, b) => OPP_PRIORITY[a.type] - OPP_PRIORITY[b.type] || (b.age ?? 1e9) - (a.age ?? 1e9));
return _of.slice(0, _o3.dailyCap);
}
export const prompt = (opp, ctx = {}, opts = {}) => sourcePrompt(opp, ctx, opts);
export function sourcePrompt(opp, ctx = {}, { staffName = 'Theo dõi bảng hàng', rules = [], fixes = '', skills = [], job = '' } = {}) {
const _op = opp.dev ? 'phòng kinh doanh ' + opp.dev : 'chủ đầu tư / đại lý phân phối';
const _o4 = [
'Dự án: ' + (opp.project || ''),
opp.dev ? 'Chủ đầu tư (theo app): ' + opp.dev : 'Chủ đầu tư: chưa ghi trong app',
'Lý do: ' + opp.reason,
opp.units && opp.units.length ? 'Căn cần kiểm:\n' + opp.units.map(_on => '- ' + _on.code + ': ' + ISSUE_LABEL[_on.issue]).join('\n') : '',
].filter(Boolean).map(redact).join('\n');
const _om = opp.type === 'unit_check'
? 'nhờ xác nhận lại trạng thái (còn bán / đã giữ chỗ / đã bán) và giá hiện hành của các căn trong danh sách, xin phiếu tính giá mới nhất nếu có'
: 'xin bảng giá / chính sách bán hàng mới nhất đang áp dụng (kèm ngày hiệu lực, phương án thanh toán, chính sách vay)';
return withRules([
`Bạn là nhân viên AI "${staffName}" giúp một môi giới bất động sản giữ bảng hàng luôn mới. Viết GHI CHÚ NỘI BỘ cho môi giới (không gửi khách).`,
job ? 'Việc được giao: ' + redact(String(job)).slice(0, 500) : '',
'Gồm 2 phần, có tiêu đề đúng như sau:',
`"TIN NHỜ GỬI:" – một tin ngắn, lịch sự (dưới 500 ký tự, xưng "em", gọi "anh/chị") để môi giới tự gửi ${_op}: ${_om}.`,
'"VIỆC CẦN LÀM:" – 3–5 dòng bắt đầu bằng "- " cho môi giới: gửi tin, nhận phiếu, tải phiếu vào app (Thông tin dự án / Lên căn), duyệt chính sách, báo lại khách đang chờ (nếu có).',
'CẤM: nêu bất kỳ con số giá, chiết khấu, lãi suất nào; đoán giá; ghi số điện thoại, email; viết như đã có bảng giá mới.',
(rules || []).length ? 'Luật chủ dặn (bắt buộc):\n- ' + rules.join('\n- ') : '',
(skills || []).length ? 'CÁCH LÀM:\n' + skills.map(_oj => _oj.body || _oj).join('\n\n') : '',
'DỮ LIỆU:\n' + _o4,
fixes ? 'BẢN TRƯỚC BỊ TRẢ LẠI, sửa đúng các lỗi sau:\n' + fixes : '',
'Chỉ trả về nội dung ghi chú.',
].filter(Boolean).join('\n\n'));
}
const _o1 = /(\+?84|0)(\s?[.-]?\d){8,10}\b/;
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const _o2 = /(\d+(?:[.,]\d+)?)\s*(tỷ|ty\b|triệu|trieu|tr\/m|%)/gi;
const _o0 = /(bảng giá mới (đã|vừa) (có|cập nhật)|đã nhận (được )?bảng giá mới)/i;
export function review(text) {
const t = String(text || '').trim();
if (!t) return { pass: false, issues: [{ type: 'trong', text: '', fix: 'Ghi chú trống' }] };
const issues = [];
if (_o1.test(t)) issues.push({ type: 'lo_sdt', text: 'Có số điện thoại', fix: 'Bỏ số điện thoại' });
if (EMAIL_RE.test(t)) issues.push({ type: 'lo_email', text: 'Có email', fix: 'Bỏ email' });
const _oe = [...t.matchAll(_o2)].map(_ob => _ob[0]);
if (_oe.length) issues.push({ type: 'gia_khong_nguon', text: _oe.join(', '), fix: 'Bảng giá đang cũ – không nêu con số giá/chiết khấu/lãi suất' });
const _ob = t.match(_o0); if (_ob) issues.push({ type: 'sai_su_that', text: _ob[0], fix: 'Chưa có bảng giá mới – không viết như đã có' });
if (!/TIN NHỜ GỬI/i.test(t) || !/VIỆC CẦN LÀM/i.test(t)) issues.push({ type: 'thieu_phan', text: '', fix: 'Cần đủ hai phần "TIN NHỜ GỬI:" và "VIỆC CẦN LÀM:"' });
if (t.length > NOTE_MAX) issues.push({ type: 'dai', text: t.length + ' ký tự', fix: 'Rút gọn dưới ' + NOTE_MAX + ' ký tự' });
return { pass: !issues.length, issues };
}
