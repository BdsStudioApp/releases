import * as Care from './cty_care.js';
import { qualifyQuestions } from './cty_office.js';
import { stageOf } from '../g2_lib/core.js';
import * as crm from './crm.js';
import { redact } from './ad_review.js';
import { withRules } from '../../../shared/ai_rules.js';
const DAY = 86400000, HOUR = 3600000;
export const ROOM = Object.freeze({
id: 'leads', name: 'Phòng Kinh doanh', maxLevel: 'B',
staff: Object.freeze([{ id: 'reception', name: 'Lễ tân lead' }, { id: 'finance', name: 'Chuyên viên tài chính' }, { id: 'control', name: 'Kiểm soát' }]),
});
export const ACTION = Object.freeze({ lead_qualify: 'send_zalo_manual', loan_plan: 'note_internal' });
export const OPP_LABEL = Object.freeze({ lead_qualify: 'Lead mới còn thiếu thông tin', loan_plan: 'Có báo giá, chưa có phương án vay' });
export const OPP_PRIORITY = Object.freeze({ lead_qualify: 1, loan_plan: 2 });
export const LEADS_DEFAULTS = Object.freeze({ leadDays: 14, qualifyGapHours: 20, maxQuestions: 2, dailyCap: 20 });
export const QUALIFY_IDS = Object.freeze(['budget', 'purpose', 'project', 'timeline']);
export const NOTE_MAX = 1500;
const live = r => r && !Number(r.deleted);
const parse = s => { if (s && typeof s === 'object') return s; try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };
const fold = s => crm.strip(String(s || ''));
const isCustomer = o => live(o) && (!o.kind || o.kind === 'customer');
const _oq = _o6 => !isCustomer(_o6) || Number(parse(_o6.data).erased) === 1 || Care.isExitLead(_o6) || Care.awaitingAck(_o6);
const _ob = _o6 => /\d/.test(String((_o6 && _o6.budget) ?? '')) && !(Number(_o6.budget) <= 0 && /^\s*[\d.,]+\s*$/.test(String(_o6.budget)));
export const missingQualify = _o6 => qualifyQuestions(_o6).filter(q => QUALIFY_IDS.includes(q.id) && !(q.id === 'budget' && _ob(_o6)));
export function hasLoanPlan(_o6) {
const _o8 = parse(_o6 && _o6.data);
return !!(_o8.loan_plan || _o8.loan || _o8.no_loan || (_o8.g2 && typeof _o8.g2 === 'object' && _o8.g2.loan_plan));
}
export const isQuoteStage = _o6 => stageOf(_o6 && _o6.status) === 5 || /\bbao gia\b/.test(fold(_o6 && _o6.status));
const _oc = _o6 => /thue/.test(fold(_o6 && _o6.need));
const _on = (projects, key) => (projects || []).find(_oj => live(_oj) && key && (_oj.id === key || fold(_oj.name) === fold(key))) || null;
export function loanFacts({ customer = {}, projects = [], policies = [], banks = [] } = {}) {
const _om = _on(projects, customer.project);
const _ok = _om ? _om.id : customer.project;
const plans = [];
for (const _ol of policies || []) {
if (!live(_ol) || _ol.status !== 'active' || !(_ol.project_id === _ok || (_om && fold(_ol.project_id) === fold(_om.name)))) continue;
let list = _ol.plans; if (typeof list === 'string') { try { list = JSON.parse(list); } catch { list = []; } }
for (const _oj of Array.isArray(list) ? list : []) {
const loan = Number(_oj && _oj.loan) || 0;
if (!_oj || (!loan && !_oj.htls)) continue;
plans.push({ name: String(_oj.name || 'Phương án'), loan_pct: loan ? Math.round((loan > 1 ? loan : loan * 100) * 10) / 10 : null,
htls: _oj.htls === 'HANDOVER' || _oj.htls === 'H' ? 'đến bàn giao' : Number(_oj.htls) ? Number(_oj.htls) + ' tháng' : '', policy_id: _ol.id });
}
}
const rates = (Array.isArray(banks) ? banks : []).filter(b => b && b.bank && (num(b.promo_rate) != null || num(b.floating_rate) != null)).slice(0, 6)
.map(b => ({ bank: String(b.bank), promo_rate: num(b.promo_rate), promo_months: num(b.promo_months), floating_rate: num(b.floating_rate),
updated: String(b.updated || ''), source: String(b.source_name || b.source_url || '') }));
return { project: _om ? _om.name || _om.id : String(customer.project || ''), plans, rates };
}
function num(_os) { if (_os === null || _os === undefined || _os === '') return null; const n = Number(String(_os).replace(',', '.')); return Number.isFinite(n) ? n : null; }
export function allowedPercents(_oa = {}) {
const s = new Set();
for (const _oj of _oa.plans || []) { if (_oj.loan_pct != null) s.add(_oj.loan_pct); if (_oj.htls) s.add(0); }
for (const r of _oa.rates || []) for (const k of ['promo_rate', 'floating_rate']) if (r[k] != null) s.add(r[k]);
return [...s];
}
export function scan(data = {}, { now = Date.now(), cfg = {}, seen = new Set() } = {}) {
const _o6 = { ...LEADS_DEFAULTS, ...cfg };
const { customers = [], events = [], quotes = [] } = data;
const _oi = [];
const push = (type, cust, extra) => {
const key = [type, cust.id, extra.k || ''].join('|');
if (seen.has(key)) return;
const { k, ...rest } = extra;
_oi.push({ type, label: OPP_LABEL[type], key, customer_id: cust.id, owner: cust.owner || '', name: cust.name || '', action: ACTION[type], ...rest });
};
const _oe = {};
for (const q of quotes) {
if (!live(q) || !q.object_id) continue;
const at = Number(q.created_at) || Number(q.updated_at) || 0;
if (!_oe[q.object_id] || at >= _oe[q.object_id].at) _oe[q.object_id] = { id: q.id, at };
}
for (const cust of customers) {
if (_oq(cust)) continue;
const _or = stageOf(cust.status);
if (_or === 0 || _or === 6) continue;
const _o7 = Number(cust.created_at) || 0;
const _od = Care.lastContact(events, cust);
if (_or <= 2 && _od && _o7 && now - _o7 <= _o6.leadDays * DAY && now - _od >= _o6.qualifyGapHours * HOUR) {
const _og = missingQualify(cust);
if (_og.length) {
const _o5 = _og.slice(0, _o6.maxQuestions);
push('lead_qualify', cust, { k: _og.map(_of => _of.id).join(','), staff: 'reception', missing: _og.map(_of => _of.id), questions: _o5.map(_of => _of.q),
reason: 'Lead mới, hồ sơ còn thiếu: ' + _og.map(_of => MISSING_LABEL[_of.id]).join(', ') });
}
}
const q = _oe[cust.id];
if (q && isQuoteStage(cust) && !hasLoanPlan(cust) && !_oc(cust)) {
push('loan_plan', cust, { k: q.id, staff: 'finance', quote_id: q.id, project: cust.project || '',
reason: 'Đã có báo giá' + (cust.project ? ' ' + cust.project : '') + ', hồ sơ chưa có phương án vay' });
}
}
_oi.sort((a, b) => OPP_PRIORITY[a.type] - OPP_PRIORITY[b.type]);
return _oi.slice(0, _o6.dailyCap);
}
export const MISSING_LABEL = Object.freeze({ budget: 'vốn', purpose: 'mục đích ở/đầu tư', project: 'dự án/loại căn', timeline: 'thời điểm' });
const _op = skills => (skills || []).length ? 'CÁCH LÀM (kỹ năng của phòng):\n' + skills.map(s => s.body || s).join('\n\n') : '';
const _oo = rules => (rules || []).length ? 'Luật chủ dặn (bắt buộc):\n- ' + rules.join('\n- ') : '';
export const prompt = (opp, ctx = {}, opts = {}) => (opp && opp.type === 'loan_plan' ? financePrompt(opp, ctx, opts) : receptionPrompt(opp, ctx, opts));
export function receptionPrompt(opp, ctx = {}, { staffName = 'Lễ tân lead', rules = [], fixes = '', skills = [], job = '' } = {}) {
const cust = ctx.customer || {};
const _oa = [
'Tên gọi: ' + (cust.name || 'anh/chị'),
cust.project ? 'Dự án quan tâm: ' + cust.project : '',
cust.unit_type ? 'Loại căn: ' + cust.unit_type : '',
'Hồ sơ còn thiếu: ' + (opp.missing || []).map(_of => MISSING_LABEL[_of] || _of).join(', '),
'Câu hỏi gợi ý (chọn tối đa 2, giữ ý, viết tự nhiên):\n- ' + (opp.questions || []).join('\n- '),
].filter(Boolean).map(redact).join('\n');
return withRules([
`Bạn là nhân viên AI "${staffName}" của một môi giới bất động sản. Soạn MỘT tin nhắn Zalo nháp ngắn để môi giới tự đọc lại rồi gửi khách vừa liên hệ.`,
job ? 'Việc được giao: ' + redact(String(job)).slice(0, 500) : '',
'Mục đích: hỏi thêm 1–2 câu để hiểu nhu cầu (không hỏi dồn). Tiếng Việt, xưng "em", gọi "anh/chị"; tối đa 4 câu, dưới 400 ký tự; không markdown; chào bằng tên; tối đa 2 dấu hỏi.',
'CẤM: nêu giá, chiết khấu, lãi suất; hứa lợi nhuận / tăng giá; mời "đặt cọc", "giữ chỗ", "booking"; ghi số điện thoại; đoán khách nóng hay lạnh.',
_oo(rules), _op(skills),
'DỮ LIỆU:\n' + _oa,
fixes ? 'BẢN TRƯỚC BỊ TRẢ LẠI, sửa đúng các lỗi sau:\n' + fixes : '',
'Chỉ trả về nội dung tin nhắn.',
].filter(Boolean).join('\n\n'));
}
export function financePrompt(opp, ctx = {}, { staffName = 'Chuyên viên tài chính', rules = [], fixes = '', skills = [], job = '' } = {}) {
const cust = ctx.customer || {};
const _o9 = loanFacts({ customer: cust, projects: ctx.projects, policies: ctx.policies, banks: ctx.banks });
const plans = _o9.plans.length ? _o9.plans.map(_oj => `- ${_oj.name}: ${_oj.loan_pct != null ? 'vay tối đa ' + _oj.loan_pct + '% giá căn' : 'chưa ghi tỷ lệ vay'}${_oj.htls ? ', hỗ trợ lãi 0% ' + _oj.htls : ''} (nguồn: chính sách dự án đang áp dụng trong app)`).join('\n')
: '- Chưa có chính sách vay của dự án trong app';
const rates = _o9.rates.length ? _o9.rates.map(r => `- ${r.bank}: ${r.promo_rate != null ? 'ưu đãi ' + r.promo_rate + '%/năm' + (r.promo_months != null ? ' × ' + r.promo_months + ' tháng' : '') : ''}${r.floating_rate != null ? (r.promo_rate != null ? ', ' : '') + 'thả nổi dự kiến ' + r.floating_rate + '%/năm' : ''} (bảng lãi của app${r.updated ? ', cập nhật ' + r.updated : ''}${r.source ? ', nguồn ' + r.source : ''})`).join('\n')
: '- Chưa có bảng lãi ngân hàng trong app';
const _oa = [
'Khách: ' + (cust.name || 'khách'), cust.project ? 'Dự án: ' + cust.project : '', cust.unit_type ? 'Loại căn: ' + cust.unit_type : '',
cust.status ? 'Giai đoạn: ' + cust.status : '', Number(cust.budget) > 0 ? 'Vốn khách ghi: ' + cust.budget : '',
'Lý do: ' + opp.reason,
].filter(Boolean).map(redact).join('\n');
return withRules([
`Bạn là nhân viên AI "${staffName}" của một môi giới bất động sản. Viết GHI CHÚ NỘI BỘ cho môi giới (KHÔNG phải tin gửi khách) để chuẩn bị phương án vay cho khách đã có báo giá.`,
job ? 'Việc được giao: ' + redact(String(job)).slice(0, 500) : '',
'Gồm 3 phần, mỗi dòng bắt đầu bằng "- ": "Giấy tờ cần chuẩn bị" (CCCD, xác nhận tình trạng hôn nhân, chứng minh thu nhập, hợp đồng mua bán/thoả thuận…), "Cần hỏi khách" (vốn tự có, thu nhập hằng tháng, muốn vay bao nhiêu % và bao nhiêu năm, khoản vay đang có), "Số liệu vay".',
'Phần "Số liệu vay": CHỈ chép đúng các con số trong DỮ LIỆU VAY bên dưới, kèm nguồn như đã ghi; thiếu số nào thì viết "anh/chị điền giúp (hỏi ngân hàng/chủ đầu tư)". TUYỆT ĐỐI không tự đưa lãi suất, số tiền trả góp, giá căn.',
'Không markdown đậm/nghiêng; dưới ' + NOTE_MAX + ' ký tự; không ghi số điện thoại, số CCCD; không hứa "chắc chắn được duyệt vay".',
_oo(rules), _op(skills),
'DỮ LIỆU KHÁCH:\n' + _oa,
'DỮ LIỆU VAY (trong app):\nChính sách ' + (_o9.project || 'dự án') + ':\n' + plans + '\nBảng lãi ngân hàng:\n' + rates,
fixes ? 'BẢN TRƯỚC BỊ TRẢ LẠI, sửa đúng các lỗi sau:\n' + fixes : '',
'Chỉ trả về nội dung ghi chú.',
].filter(Boolean).join('\n\n'));
}
const _o3 = /(\+?84|0)(\s?[.-]?\d){8,10}\b/;
const _o0 = /\b\d{12}\b/;
const _o2 = /(\d+(?:[.,]\d+)?)\s*%/g;
const _o1 = /(\d+(?:[.,]\d+)?)\s*(tỷ|ty|triệu|trieu|tr\b)/gi;
const _o4 = /(chắc chắn (được )?duyệt|cam kết (được )?(duyệt|vay)|100% (được )?duyệt|đảm bảo (được )?vay)/i;
export function review(text, opts = {}) {
const opp = opts.opp || {};
if (opp.type === 'loan_plan') return noteReview(text, opts);
const r = Care.review(text, { ranges: opts.ranges || [] });
const issues = [...r.issues];
const t = String(text || '');
if ((t.match(/\?/g) || []).length > LEADS_DEFAULTS.maxQuestions) issues.push({ type: 'hoi_don', text: (t.match(/\?/g) || []).length + ' câu hỏi', fix: 'Chỉ hỏi tối đa 2 câu' });
if (_o2.test(t)) issues.push({ type: 'lai_suat', text: (t.match(/\d+(?:[.,]\d+)?\s*%/) || [''])[0], fix: 'Tin hỏi nhu cầu không nêu lãi suất/chiết khấu' });
_o2.lastIndex = 0;
return { pass: !issues.length, issues };
}
export function noteReview(text, opts = {}) {
const t = String(text || '').trim();
if (!t) return { pass: false, issues: [{ type: 'trong', text: '', fix: 'Ghi chú trống' }] };
const issues = [];
if (_o3.test(t)) issues.push({ type: 'lo_sdt', text: 'Có số điện thoại trong ghi chú', fix: 'Bỏ số điện thoại' });
if (_o0.test(t)) issues.push({ type: 'lo_cccd', text: 'Có dãy 12 số (CCCD?)', fix: 'Bỏ số giấy tờ' });
const _of = t.match(_o4); if (_of) issues.push({ type: 'hua_duyet', text: _of[0], fix: 'Không hứa được duyệt vay – ngân hàng quyết định' });
if (t.length > NOTE_MAX) issues.push({ type: 'dai', text: t.length + ' ký tự', fix: 'Rút gọn dưới ' + NOTE_MAX + ' ký tự' });
const ctx = opts.ctx || {};
const _oh = allowedPercents(loanFacts({ customer: ctx.customer || {}, projects: ctx.projects, policies: ctx.policies, banks: ctx.banks }));
for (const _ot of t.matchAll(_o2)) {
const _os = Number(_ot[1].replace(',', '.'));
if (!_oh.some(a => Math.abs(a - _os) < 0.051)) issues.push({ type: 'lai_khong_nguon', text: _ot[0], fix: 'Số % không có trong bảng lãi/chính sách của app – bỏ, để "anh/chị điền giúp"' });
}
const money = [...t.matchAll(_o1)].map(_ot => _ot[0]);
if (money.length) issues.push({ type: 'gia_khong_nguon', text: money.join(', '), fix: 'Không tự nêu số tiền/giá – xem phiếu báo giá, để sale tự điền' });
return { pass: !issues.length, issues };
}
