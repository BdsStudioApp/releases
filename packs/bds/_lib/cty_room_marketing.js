import * as crm from './crm.js';
import { review as careReview } from './cty_care.js';
import { localReview, redact } from './ad_review.js';
import { withRules } from '../../../shared/ai_rules.js';
import { normProject, isSampleProject } from './sales.js';
import { maskCode } from './landing_goals.js';
import { ROOM_TEMPLATES, SKILLS_V1 } from './cty_rooms.js';
const DAY = 86400000;
const _o4 = ROOM_TEMPLATES.find(_oo => _oo.id === 'marketing');
export const ROOM = Object.freeze({ id: _o4.id, name: _o4.name, staff: _o4.staff.map(s => ({ ...s })), maxLevel: 'B' });
export const ACTION = 'copy_post';
export const MKT_DEFAULTS = Object.freeze({ policyDays: 7, priceDays: 7, unitDays: 3, newsDays: 7, dailyCap: 5 });
export const OPP_LABEL = Object.freeze({
policy_post: 'Bài đăng: chính sách bán hàng mới', price_post: 'Bài đăng: bảng giá vừa cập nhật',
unit_post: 'Bài đăng: căn mới lên', news_post: 'Bài đăng: tin dự án có nguồn',
});
export const OPP_PRIORITY = Object.freeze({ policy_post: 1, price_post: 2, unit_post: 3, news_post: 4 });
export const POST_MAX = 2200;
export const HASHTAG_MAX = 5;
export const TIKTOK_LINES = 3;
export const MARK_POST = '[BÀI ĐĂNG]';
export const MARK_TIKTOK = '[TIKTOK]';
export const live = _oo => _oo && !Number(_oo.deleted);
export const parse = s => { if (s && typeof s === 'object') return s; try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };
export const fold = s => crm.strip(String(s || ''));
const _ok = _og => String(_og).padStart(2, '0');
export const dmy = ms => { const _o9 = new Date(Number(ms) + 7 * 3600000); return _ok(_o9.getUTCDate()) + '/' + _ok(_o9.getUTCMonth() + 1) + '/' + _o9.getUTCFullYear(); };
const num = (v, _o9 = 1) => { const _og = Math.round(Number(v) * 10 ** _o9) / 10 ** _o9; return String(_og).replace('.', ','); };
const _o8 = (s, _og) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, _og);
export const safeUrl = _ot => { const s = String(_ot || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(s) && s.length <= 1000 ? s : ''; };
export function projectOf(_oj) {
if (!_oj) return null;
const _og = _oj.data !== undefined ? normProject({ id: _oj.id }, _oj) : normProject(_oj);
_og.updated_at = Number(_oj.updated_at) || 0;
return _og;
}
export const projectList = projects => (projects || []).filter(live).map(projectOf).filter(_oj => _oj && _oj.id && _oj.name && !isSampleProject(_oj));
export const policyAt = _oj => Number(_oj.approved_at) || Math.max(Date.parse(_oj.effective_from || '') || 0, Number(_oj.updated_at) || 0);
export const activePolicies = (policies, pid) => (policies || []).filter(_oj => live(_oj) && _oj.status === 'active' && String(_oj.project_id) === String(pid));
export const plansOf = _om => { const v = _om && _om.plans; if (Array.isArray(v)) return v; try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch { return []; } };
export const UNIT_KIND = 'unit_listing';
export const isLiveUnit = _ot => live(_ot) && _ot.kind === UNIT_KIND && !parse(_ot.data).archived;
export const unitsOf = (objects, _oj) => (objects || []).filter(_ot => isLiveUnit(_ot) && _ot.status === 'selling' && _oj && fold(_ot.project) && (fold(_ot.project) === fold(_oj.name) || fold(_ot.project) === fold(_oj.id)));
export function unitPriceTy(s) {
const t = fold(s).replace(/\s+/g, ' ');
if (/\/\s*m(2|²|\b)/.test(t)) return null;
const _o6 = t.match(/\b(\d{1,3}(?:[.,]\d{3}){2,})\b/);
if (_o6) { const v = Number(_o6[1].replace(/[.,]/g, '')); return v >= 1e8 ? v / 1e9 : null; }
const _of = t.match(/(\d+(?:[.,]\d+)?)\s*(ty|trieu|tr)?\b(?:\s*(\d{1,3})\b)?/);
if (!_of) return null;
const v = Number(_of[1].replace(',', '.'));
if (!(v > 0)) return null;
if (_of[2] === 'ty') return _of[3] && !/[.,]/.test(_of[1]) ? v + Number(_of[3]) / 10 ** _of[3].length : v;
if (_of[2] === 'trieu' || _of[2] === 'tr') return v / 1000;
return v >= 1e8 ? v / 1e9 : v < 1000 ? v : null;
}
export function rangesFor(_oj, policies = []) {
if (!_oj || !Array.isArray(_oj.price) || !(_oj.price[0] > 0)) return [];
const fs = activePolicies(policies, _oj.id).flatMap(plansOf).map(_ou => Number(_ou && _ou.factor)).filter(_ou => _ou > 0 && _ou <= 1.2);
const _oc = fs.length ? Math.min(...fs) : 1, fmax = fs.length ? Math.max(1, ...fs) : 1;
const _oo = { name: _oj.name, unit: [_oj.price[0], _oj.price[1]] };
const ts = (_oj.types || []).filter(t => !t.ask && Array.isArray(t.a));
if (ts.length) _oo.total = [Math.min(...ts.map(t => t.a[0])) * _oj.price[0] * _oc / 1000, Math.max(...ts.map(t => t.a[1])) * _oj.price[1] * fmax / 1000];
return [_oo];
}
export const bookingAllowedOf = _oj => !!(_oj && (_oj.booking_allowed === true || _oj.booking_ok === true));
export function planLines(_om) {
return plansOf(_om).slice(0, 6).map(pl => {
const _oa = Number(pl && pl.factor), loan = Number(pl && pl.loan);
const htls = pl && pl.htls;
return [_o8(pl && pl.name, 80) || 'Phương án', _oa > 0 && _oa < 1 ? 'chiết khấu ' + num((1 - _oa) * 100) + '%' : '',
loan > 0 ? 'vay tối đa ' + num(loan > 1 ? loan : loan * 100, 0) + '%' : '',
htls === 'HANDOVER' || htls === 'H' ? 'hỗ trợ lãi 0% đến bàn giao' : Number(htls) > 0 ? 'hỗ trợ lãi 0% ' + Number(htls) + ' tháng' : ''].filter(Boolean).join(', ');
}).filter(Boolean);
}
export function projectFacts(_oj) {
if (!_oj) return [];
return [
'Dự án: ' + _oj.name, _oj.dev ? 'Chủ đầu tư: ' + _oj.dev : '', _oj.loc ? 'Vị trí: ' + _oj.loc : '',
_oj.handover ? 'Bàn giao: dự kiến ' + String(_oj.handover).split('-').reverse().join('/') + ' (chưa hoàn thành – luôn ghi "dự kiến")' : '',
Array.isArray(_oj.price) && _oj.price[0] > 0 ? 'Đơn giá tham khảo: ' + num(_oj.price[0]) + '–' + num(_oj.price[1]) + ' triệu/m² (Nguồn: Bảng hàng trong app' + (_oj.updated_at ? ', cập nhật ' + dmy(_oj.updated_at) : '') + ')' : 'Giá: chưa có trong app – KHÔNG nêu giá',
_oj.legal ? 'Pháp lý: ' + _o8(_oj.legal, 200) : '',
].filter(Boolean);
}
export function storedNews({ ideas = [], news = null, settings = null } = {}) {
const _oi = [];
for (const _od of ideas || []) {
if (!live(_od) || _od.status === 'rejected') continue;
const url = safeUrl(_od.url);
if (!url || !_od.title) continue;
const _o9 = parse(_od.data);
_oi.push({ title: _o8(_od.title, 200), summary: _o8(_od.summary, 400), source: _o8(_od.source, 80), url, at: Number(_o9.published) || Number(_od.updated_at) || 0 });
}
let rec = news != null ? news : settings && settings['fresh.news'];
if (typeof rec === 'string') { try { rec = JSON.parse(rec); } catch { rec = null; } }
const items = Array.isArray(rec) ? rec : rec && Array.isArray(rec.items) ? rec.items : [];
for (const _ou of items) {
const url = safeUrl(_ou && (_ou.source_url || _ou.url || _ou.link));
if (!url || !_ou.title) continue;
_oi.push({ title: _o8(_ou.title, 200), summary: _o8(_ou.summary, 400), source: _o8(_ou.source_name || _ou.source, 80), url, at: Date.parse(_ou.date || _ou.published || '') || Number(_ou.published) || 0 });
}
return _oi;
}
export function scan(data = {}, { now = Date.now(), cfg = {}, _op = new Set() } = {}) {
const _o7 = { ...MKT_DEFAULTS, ...cfg };
const projects = projectList(data.projects);
const policies = data.policies || [];
const objects = [...(data.units || []), ...(data.objects || [])];
const _oi = [];
const push = (type, k, extra) => {
const key = [type, k].join('|');
if (_op.has(key) || _oi.some(o => o.key === key)) return;
_oi.push({ type, label: OPP_LABEL[type], key, ...extra });
};
const byId = new Map(projects.map(_oj => [String(_oj.id), _oj]));
const _oq = _oj => ({ id: _oj.id, name: _oj.name, dev: _oj.dev || '', loc: _oj.loc || '', status: _oj.status || '', handover: _oj.handover || '', legal: _oj.legal || '', price: _oj.price || null, types: _oj.types || [], updated_at: _oj.updated_at || 0, booking_allowed: bookingAllowedOf(_oj) });
const common = _oj => ({ project_id: _oj.id, project: _oj.name, project_info: _oq(_oj), ranges: rangesFor(_oj, policies), booking_allowed: bookingAllowedOf(_oj) });
for (const _om of policies) {
if (!live(_om) || _om.status !== 'active') continue;
const _oj = byId.get(String(_om.project_id));
const at = policyAt(_om);
if (!_oj || !at || at > now + DAY || now - at > _o7.policyDays * DAY) continue;
push('policy_post', _om.id + '|' + at, { ...common(_oj), policy_id: _om.id, at,
policy: { id: _om.id, month: _om.month || '', effective_from: _om.effective_from || '', lines: planLines(_om), note: _o8(redact(_om.note), 300), at },
reason: 'Chính sách ' + _oj.name + (_om.month ? ' tháng ' + _om.month.split('-').reverse().join('/') : '') + ' vừa duyệt/cập nhật ' + dmy(at) });
}
for (const _oj of projects) {
if (!_oj.updated_at || now - _oj.updated_at > _o7.priceDays * DAY || !(Array.isArray(_oj.price) && _oj.price[0] > 0)) continue;
push('price_post', _oj.id + '|' + _oj.updated_at, { ...common(_oj), at: _oj.updated_at, reason: 'Bảng giá ' + _oj.name + ' cập nhật ' + dmy(_oj.updated_at) });
}
for (const _ot of objects) {
if (!isLiveUnit(_ot) || _ot.status !== 'selling') continue;
const at = Number(_ot.created_at) || 0;
if (!at || now - at > _o7.unitDays * DAY) continue;
const _oj = projects.find(_ou => fold(_ot.project) && (fold(_ot.project) === fold(_ou.name) || fold(_ot.project) === fold(_ou.id)));
const _o9 = parse(_ot.data);
const _on = unitPriceTy(_o9.price);
const unit = { id: _ot.id, code: maskCode(_ot.name), project: _o8(_ot.project, 120), area: _o9.area ?? '', beds: _o9.beds ?? '', facing: _o8(_o9.facing, 40), floor: _o8(_o9.floor, 20), price: _o8(redact(_o9.price), 40), price_ty: _on };
const base = _oj ? common(_oj) : { project_id: '', project: unit.project, project_info: { name: unit.project }, ranges: [], booking_allowed: false };
const ranges = [...base.ranges, ...(_on ? [{ name: 'Căn ' + unit.code, total: [_on, _on] }] : [])];
push('unit_post', _ot.id, { ...base, ranges, unit_id: _ot.id, unit, at, reason: 'Căn ' + unit.code + (unit.project ? ' – ' + unit.project : '') + ' vừa lên ' + dmy(at) });
}
const news = storedNews(data);
for (const _og of news) {
if (!_og.at || now - _og.at > _o7.newsDays * DAY) continue;
const text = ' ' + fold(_og.title + ' ' + _og.summary) + ' ';
const _oj = projects.find(_ou => fold(_ou.name).length >= 4 && text.includes(' ' + fold(_ou.name) + ' '));
if (!_oj) continue;
push('news_post', _og.url, { ...common(_oj), news: _og, at: _og.at, reason: 'Tin "' + _o8(_og.title, 80) + '" (' + (_og.source || _og.url) + ') nhắc tới ' + _oj.name });
}
_oi.sort((a, b) => OPP_PRIORITY[a.type] - OPP_PRIORITY[b.type] || (b.at || 0) - (a.at || 0));
return _oi.slice(0, _o7.dailyCap);
}
export function skillText(skills) {
const list = (skills && skills.length ? skills : _o4.skills).map(s => (typeof s === 'string' ? SKILLS_V1.find(_ou => _ou.id === s) : s)).filter(s => s && s.body);
return list.map(s => redact(String(s.body)).slice(0, 4000)).join('\n\n');
}
export const infoOf = opp => (opp && opp.project_info && typeof opp.project_info === 'object' ? opp.project_info
: opp && opp.project && typeof opp.project === 'object' ? opp.project : null);
export function oppFacts(opp) {
const pi = infoOf(opp);
const _oa = [...projectFacts(pi && pi.name ? pi : null)];
if (opp.type === 'policy_post' && opp.policy) {
const P = opp.policy;
_oa.push('Chính sách đã duyệt' + (P.month ? ' tháng ' + P.month.split('-').reverse().join('/') : '') + (P.effective_from ? ', hiệu lực từ ' + P.effective_from.split('-').reverse().join('/') : '') + ' (Nguồn: Bảng chính sách trong app, duyệt ' + dmy(P.at) + ')');
for (const _oe of P.lines || []) _oa.push('- Phương án: ' + _oe);
if (P.note) _oa.push('Ghi chú chính sách: ' + P.note);
}
if (opp.type === 'unit_post' && opp.unit) {
const _ot = opp.unit;
_oa.push('Căn chuyển nhượng (Nguồn: Lên căn trong app): mã ' + _ot.code + (_ot.project ? ', dự án ' + _ot.project : '') + (_ot.area !== '' ? ', diện tích ' + _ot.area + ' m²' : '') + (_ot.beds !== '' ? ', ' + _ot.beds + ' phòng ngủ' : '') +
(_ot.floor ? ', tầng ' + _ot.floor : '') + (_ot.facing ? ', hướng ' + _ot.facing : '') + (_ot.price ? ', giá chào ' + _ot.price : ', giá: chưa có – KHÔNG nêu giá'));
}
if (opp.type === 'news_post' && opp.news) {
const _og = opp.news;
_oa.push('Tin đã lưu: "' + _og.title + '"' + (_og.summary ? ' – ' + _og.summary : ''), 'Nguồn tin: ' + (_og.source ? _og.source + ' – ' : '') + _og.url + (_og.at ? ' (' + dmy(_og.at) + ')' : ''));
}
if (!opp.booking_allowed) _oa.push('Dự án CHƯA khai đủ điều kiện nhận cọc: không viết "đặt cọc", "giữ chỗ", "booking" – chỉ mời "đăng ký nhận thông tin".');
return _oa.map(redact);
}
export function prompt(opp, ctxData = {}, { staffName = 'Biên kịch', rules = [], fixes = '', skills = [], job = '' } = {}) {
const sk = skillText(skills);
return withRules([
`Bạn là nhân viên AI "${redact(staffName)}" của Phòng Marketing, làm cho một môi giới bất động sản. Soạn bài nháp để môi giới tự đọc lại, tự chép và tự đăng (app không tự đăng).`,
job ? 'Việc được giao: ' + redact(String(job)).slice(0, 500) : '',
'Viết đúng 2 phần, giữ nguyên nhãn:',
MARK_POST + '\nMột bài Facebook/Zalo tiếng Việt, gọi người đọc là "anh/chị", 80–220 chữ, không markdown. Cuối bài có dòng "Nguồn: …" ghi nguồn cho MỌI con số (bảng hàng/chính sách trong app, hoặc link tin). Tối đa ' + HASHTAG_MAX + ' hashtag ở dòng cuối.',
MARK_TIKTOK + '\nĐúng ' + TIKTOK_LINES + ' dòng ngắn làm chú thích video TikTok, không hashtag thừa.',
'CẤM: hứa lợi nhuận, "chắc chắn tăng giá", cam kết sinh lời; nêu giá/chiết khấu/lãi suất/khoảng cách không có trong DỮ LIỆU; viết hạ tầng/quy hoạch chưa xong như đã xong (phải "dự kiến"); ' +
(opp.booking_allowed ? '' : 'mời "đặt cọc", "giữ chỗ", "booking"; ') + 'ghi số điện thoại, email, tên chủ nhà hay thông tin khách hàng (môi giới tự thêm cách liên hệ).',
sk ? 'KỸ NĂNG CỦA PHÒNG:\n' + sk : '',
rules.length ? 'Luật chủ dặn (bắt buộc):\n- ' + rules.map(redact).join('\n- ') : '',
'Lý do đăng hôm nay: ' + redact(opp.reason || ''),
'DỮ LIỆU (chỉ dùng thông tin này):\n' + oppFacts(opp).join('\n'),
fixes ? 'BẢN TRƯỚC BỊ TRẢ LẠI, sửa đúng các lỗi sau:\n' + redact(fixes) : '',
'Chỉ trả về 2 phần trên.',
].filter(Boolean).join('\n\n'));
}
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const _o1 = /\d+([.,]\d+)?\s*(tỷ|triệu|%|km|phút|m2|m²|ha|tầng|căn|năm)/i;
const _o3 = /(^|\n)[^\p{L}\p{N}\n]{0,6}nguồn\s*:\s*\S/iu;
const _o2 = /(\d+(?:[.,]\d+)?)\s*%/g;
const _o0 = /(\d+(?:[.,]\d+)?)\s*(triệu|tr)(?![\p{L}])(?!\s*\/\s*m)/giu;
const _ol = s => [...String(s || '').matchAll(_o2)].map(_of => Number(_of[1].replace(',', '.')));
export function numberIssues(text, { ranges = [], facts = '', tolerance = 0.03 } = {}) {
const t = String(text || ''), issues = [];
const _oh = _ol(facts);
const _o5 = [...new Set([...t.matchAll(_o2)].filter(_of => !_oh.some(a => Math.abs(a - Number(_of[1].replace(',', '.'))) < 0.051)).map(_of => _of[0].replace(/\s+/g, '')))];
if (_o5.length) issues.push({ type: 'so_khong_nguon', text: _o5.join(', '), fix: 'Số % không có trong dữ liệu app (chính sách/bảng hàng/tin) – bỏ hoặc sửa đúng' });
for (const _of of t.matchAll(_o0)) {
const v = Number(_of[1].replace(',', '.')) / 1000;
if (!ranges.length) { issues.push({ type: 'gia_khong_nguon', text: _of[0], fix: 'Không có bảng hàng/chính sách để đối chiếu – bỏ con số giá' }); continue; }
const _ob = ranges.some(_oo => { const [lo, hi] = _oo.total || []; return lo != null && hi != null && v >= lo * (1 - tolerance) && v <= hi * (1 + tolerance); });
if (!_ob) issues.push({ type: 'gia_lech', text: _of[0], fix: 'Giá không khớp bảng hàng đang áp dụng – sửa đúng khoảng hoặc bỏ' });
}
return issues;
}
export function dedupeIssues(issues) {
const _op = new Set();
return (issues || []).filter(_od => { const k = fold(_od && _od.text).trim(); if (k && _op.has(k)) return false; if (k) _op.add(k); return true; });
}
export function splitPost(text) {
const t = String(text || '');
const _od = t.indexOf(MARK_TIKTOK);
const post = (_od >= 0 ? t.slice(0, _od) : t).replace(MARK_POST, '').trim();
const tiktok = _od >= 0 ? t.slice(_od + MARK_TIKTOK.length).trim() : '';
return { post, tiktok, tiktokLines: tiktok.split('\n').map(s => s.trim()).filter(Boolean) };
}
export function review(text, opts = {}) {
const opp = opts.opp || {};
const ranges = opts.ranges || opp.ranges || [];
const bookingAllowed = opts.bookingAllowed != null ? !!opts.bookingAllowed : !!opp.booking_allowed;
const t = String(text || '').trim();
if (!t) return { pass: false, issues: [{ type: 'trong', text: '', fix: 'Bài trống' }] };
const issues = careReview(t, { ranges, bookingAllowed, tolerance: opts.tolerance, numbers: false }).issues.filter(_ou => _ou.type !== 'dai' && _ou.type !== 'trong');
if (t.length > POST_MAX) issues.push({ type: 'dai', text: t.length + ' ký tự', fix: 'Rút gọn dưới ' + POST_MAX + ' ký tự' });
const loc = localReview(t).find(_ou => _ou.type === 'so_lieu');
if (loc || (_o1.test(t) && !_o3.test(t))) issues.push({ type: 'so_lieu', text: 'Có số liệu nhưng không ghi nguồn', fix: 'Thêm dòng "Nguồn: …" (bảng hàng/chính sách trong app hoặc link tin) cho mọi con số' });
if (EMAIL_RE.test(t)) issues.push({ type: 'lo_email', text: 'Có email trong bài', fix: 'Bỏ email' });
if (opp.type) issues.push(...numberIssues(t, { ranges, facts: oppFacts(opp).join('\n'), tolerance: opts.tolerance }));
const _os = t.match(/#[\p{L}\p{N}_]+/gu) || [];
if (_os.length > HASHTAG_MAX) issues.push({ type: 'hashtag', text: _os.length + ' hashtag', fix: 'Tối đa ' + HASHTAG_MAX + ' hashtag' });
const _or = splitPost(t);
if (!_or.tiktok) issues.push({ type: 'thieu_tiktok', text: '', fix: 'Thêm phần ' + MARK_TIKTOK + ' gồm ' + TIKTOK_LINES + ' dòng chú thích' });
else if (_or.tiktokLines.length > TIKTOK_LINES) issues.push({ type: 'tiktok_dai', text: _or.tiktokLines.length + ' dòng', fix: 'Phần TikTok đúng ' + TIKTOK_LINES + ' dòng' });
if (!_or.post) issues.push({ type: 'thieu_bai', text: '', fix: 'Thêm phần ' + MARK_POST });
return { pass: !issues.length, issues: dedupeIssues(issues) };
}
export default { ROOM, ACTION, scan, prompt, review };
