import { review as careReview } from './cty_care.js';
import { extractJson, redact } from './ad_review.js';
import { withRulesJson } from '../../../shared/ai_rules.js';
import { maskCode } from './landing_goals.js';
import { ROOM_TEMPLATES } from './cty_rooms.js';
import { live, parse, fold, projectList, activePolicies, planLines, unitsOf, rangesFor, bookingAllowedOf, projectFacts, skillText, numberIssues, infoOf, dedupeIssues } from './cty_room_marketing.js';
const DAY = 86400000;
const _o2 = ROOM_TEMPLATES.find(r => r.id === 'landing');
export const ROOM = Object.freeze({ id: _o2.id, name: _o2.name, staff: _o2.staff.map(s => ({ ...s })), maxLevel: 'B' });
export const ACTION = 'landing_draft';
export const OPP_TYPE = 'landing_new';
export const OPP_LABEL = Object.freeze({ landing_new: 'Dự án mới chưa có landing' });
export const LANDING_DEFAULTS = Object.freeze({ dailyCap: 3 });
export const PAGE_KEY_PREFIX = 'landing.page.';
export const BUILDER_ROUTE = '#/customers/landing_builder';
export const builderHref = pageId => BUILDER_ROUTE + (pageId ? '?id=' + encodeURIComponent(pageId) : '');
export const DRAFT_SHAPE = Object.freeze({
hero: { eyebrow: '', heading: '', sub: '', cta: '' },
intro: { text: '' },
usps: { items: [] },
location: { text: '', items: [] },
price: { note: '' },
policy: { note: '' },
form: { heading: '', sub: '', button: '' },
seo: { title: '', description: '' },
});
export const REQUIRED = Object.freeze(['hero.heading', 'hero.cta', 'form.heading', 'form.button', 'seo.title']);
export const LIMITS = Object.freeze({ usps: 6, item: 160, text: 1200, short: 160 });
export const NEED_LABEL = Object.freeze({
loc: 'Vị trí dự án', dev: 'Chủ đầu tư', price: 'Đơn giá tham khảo (Bảng hàng)', types: 'Loại căn và diện tích', policy: 'Chính sách bán hàng đã duyệt',
handover: 'Thời gian bàn giao dự kiến', legal: 'Pháp lý', amenities: 'Tiện ích', scale: 'Quy mô', photos: 'Ảnh dự án tự chụp',
});
export function landingPages({ landings = null, settings = null } = {}) {
const _o9 = [];
for (const _o4 of landings || []) if (_o4 && typeof _o4 === 'object') _o9.push(_o4);
for (const [k, v] of Object.entries(settings || {})) if (k.startsWith(PAGE_KEY_PREFIX) && v) { const _o4 = parse(v); if (_o4 && (_o4.id || _o4.project_id || _o4.projects)) _o9.push(_o4); }
return _o9;
}
export function projectsWithLanding(pages) {
const s = new Set();
for (const _o4 of pages || []) {
if (!_o4 || Number(_o4.deleted)) continue;
if (_o4.project_id) s.add(String(_o4.project_id));
for (const id of Array.isArray(_o4.projects) ? _o4.projects : []) s.add(String(id));
}
return s;
}
const _oe = _oa => !!(_oa && Array.isArray(_oa.price) && _oa.price[0] > 0);
export function missingOf(_oa, { policies = 0, units = 0 } = {}) {
const _o7 = [];
if (!_oa.loc) _o7.push('loc');
if (!_oa.dev) _o7.push('dev');
if (!_oe(_oa)) _o7.push('price');
if (!(_oa.types || []).some(t => !t.ask && Array.isArray(t.a))) _o7.push('types');
if (!policies) _o7.push('policy');
if (!_oa.handover) _o7.push('handover');
if (!_oa.legal) _o7.push('legal');
if (!_oa.amenities) _o7.push('amenities');
if (!_oa.scale) _o7.push('scale');
_o7.push('photos');
return _o7;
}
export const templateFor = _oa => (_oe(_oa) ? 'lead60' : 'prelaunch');
export function scan(data = {}, { now = Date.now(), cfg = {}, seen = new Set() } = {}) {
const _o4 = { ...LANDING_DEFAULTS, ...cfg };
const has = projectsWithLanding(landingPages(data));
const objects = [...(data.units || []), ...(data.objects || [])];
const _o9 = [];
for (const _oa of projectList(data.projects)) {
if (_oa.status === 'done' || has.has(String(_oa.id)) || !_oa.loc) continue;
const _od = activePolicies(data.policies, _oa.id);
const units = unitsOf(objects, _oa);
if (!_od.length && !units.length) continue;
const key = OPP_TYPE + '|' + _oa.id;
if (seen.has(key)) continue;
const missing = missingOf(_oa, { policies: _od.length, units: units.length });
const score = _od.length * 2 + Math.min(units.length, 5) + (_oe(_oa) ? 3 : 0) + (10 - missing.length);
_o9.push({
type: OPP_TYPE, label: OPP_LABEL[OPP_TYPE], key, project_id: _oa.id, score, now, project: _oa.name,
project_info: { id: _oa.id, name: _oa.name, dev: _oa.dev || '', loc: _oa.loc || '', status: _oa.status || '', handover: _oa.handover || '', legal: _oa.legal || '',
amenities: String(_oa.amenities || '').slice(0, 600), scale: String(_oa.scale || '').slice(0, 300), price: _oa.price || null, types: (_oa.types || []).slice(0, 12), updated_at: _oa.updated_at || 0 },
policies: _od.slice(0, 3).map(_ol => ({ id: _ol.id, month: _ol.month || '', effective_from: _ol.effective_from || '', lines: planLines(_ol) })),
units: units.slice(0, 5).map(u => { const d = parse(u.data); return { code: maskCode(u.name), area: d.area ?? '', beds: d.beds ?? '', facing: String(d.facing || '').slice(0, 40) }; }),
unit_count: units.length, missing, template: templateFor(_oa),
ranges: rangesFor(_oa, data.policies || []), booking_allowed: bookingAllowedOf(_oa),
reason: 'Dự án ' + _oa.name + ' chưa có landing – có ' + [_od.length ? _od.length + ' chính sách đang áp dụng' : '', units.length ? units.length + ' căn đang bán' : ''].filter(Boolean).join(', ') +
(missing.length ? '; cần bổ sung: ' + missing.map(k => NEED_LABEL[k]).join(', ') : ''),
});
}
_o9.sort((a, b) => b.score - a.score);
return _o9.slice(0, _o4.dailyCap);
}
export function oppFacts(opp) {
const _oa = infoOf(opp) || {};
const f = [...projectFacts(_oa)];
if (_oa.scale) f.push('Quy mô: ' + _oa.scale);
if (_oa.amenities) f.push('Tiện ích: ' + _oa.amenities);
const _oj = (_oa.types || []).filter(t => t && t.n);
if (_oj.length) f.push('Loại căn (Nguồn: Bảng hàng trong app): ' + _oj.map(t => t.n + (Array.isArray(t.a) && !t.ask ? ' ' + t.a[0] + '–' + t.a[1] + ' m²' : ' (liên hệ)')).join('; '));
for (const _oc of opp.policies || []) {
f.push('Chính sách đang áp dụng' + (_oc.month ? ' tháng ' + _oc.month.split('-').reverse().join('/') : '') + (_oc.effective_from ? ', hiệu lực ' + _oc.effective_from.split('-').reverse().join('/') : '') + ' (Nguồn: Bảng chính sách trong app):');
for (const _o6 of _oc.lines || []) f.push('- ' + _o6);
}
if (opp.unit_count) f.push('Căn chuyển nhượng đang bán (Nguồn: Lên căn): ' + opp.unit_count + ' căn, ví dụ ' + (opp.units || []).map(u => u.code + (u.area !== '' ? ' ' + u.area + ' m²' : '')).join(', '));
if (!opp.booking_allowed) f.push('Dự án CHƯA khai đủ điều kiện nhận cọc: không viết "đặt cọc", "giữ chỗ", "booking" – nút chỉ "đăng ký nhận thông tin".');
return f.map(redact);
}
export function prompt(opp, ctxData = {}, { staffName = 'Biên tập nội dung', rules = [], fixes = '', skills = [], job = '' } = {}) {
const need = (opp.missing || []).map(k => NEED_LABEL[k] || k);
const _oh = { ...DRAFT_SHAPE, can_bo_sung: need, note: '' };
const sk = skillText(skills);
const _og = [...new Set([...(_o2.rules || []), ...(rules || [])].map(_ol => String(_ol || '').trim()).filter(Boolean))];
return withRulesJson([
`Bạn là nhân viên AI "${redact(staffName)}" của Phòng Landing dự án mới. Soạn NỘI DUNG NHÁP cho Trình tạo landing của một môi giới bất động sản (môi giới tự mở trình tạo, sửa và đăng – app không tự đăng).`,
job ? 'Việc được giao: ' + redact(String(job)).slice(0, 500) : '',
'Trả về ĐÚNG MỘT đối tượng JSON theo mẫu dưới, không chữ ngoài JSON. Tiếng Việt, gọi khách "anh/chị". usps.items tối đa ' + LIMITS.usps + ' dòng, mỗi dòng dưới ' + LIMITS.item + ' ký tự. location.items: mỗi tiện ích một dòng.',
'CHỈ dùng DỮ LIỆU bên dưới. Ô nào dữ liệu không có thì để "" hoặc [] và giữ tên ô đó trong "can_bo_sung" – KHÔNG bịa vị trí, tiện ích, khoảng cách, pháp lý, ngày bàn giao, giá.',
'CẤM: hứa lợi nhuận/tăng giá; giá, chiết khấu, lãi suất ngoài dữ liệu; hạ tầng chưa xong viết như đã xong (ghi "dự kiến"); số điện thoại, email.',
'Luật phòng (bắt buộc):\n- ' + _og.map(redact).join('\n- '),
sk ? 'KỸ NĂNG:\n' + sk : '',
'Mẫu trang gợi ý: ' + (opp.template || 'lead60') + '. Lý do: ' + redact(opp.reason || ''),
'DỮ LIỆU:\n' + oppFacts(opp).join('\n'),
'MẪU JSON:\n' + JSON.stringify(_oh),
fixes ? 'BẢN TRƯỚC BỊ TRẢ LẠI, sửa đúng các lỗi sau:\n' + redact(fixes) : '',
].filter(Boolean).join('\n\n'));
}
const _oi = (v, n) => (v == null || typeof v === 'object' ? '' : String(v).replace(/\s+/g, ' ').trim().slice(0, n));
const arr = (v, n, w) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split(/\n+/) : []).map(_ol => _oi(_ol, w)).filter(Boolean).slice(0, n);
const get = (o, _ob) => _ob.split('.').reduce((_ol, k) => (_ol && typeof _ol === 'object' ? _ol[k] : undefined), o);
export function normalizeDraft(text, opp = {}) {
const _o5 = typeof text === 'object' && text ? text : extractJson(text);
if (!_o5 || typeof _o5 !== 'object' || Array.isArray(_o5)) return null;
const S = k => (_o5[k] && typeof _o5[k] === 'object' && !Array.isArray(_o5[k]) ? _o5[k] : {});
const d = {
hero: { eyebrow: _oi(S('hero').eyebrow, LIMITS.short), heading: _oi(S('hero').heading, LIMITS.short), sub: _oi(S('hero').sub, 400), cta: _oi(S('hero').cta, 60) },
intro: { text: _oi(S('intro').text, LIMITS.text) },
usps: { items: arr(S('usps').items, LIMITS.usps, LIMITS.item) },
location: { text: _oi(S('location').text, 400), items: arr(S('location').items, 12, LIMITS.item) },
price: { note: _oi(S('price').note, 400) },
policy: { note: _oi(S('policy').note, 400) },
form: { heading: _oi(S('form').heading, LIMITS.short), sub: _oi(S('form').sub, 300), button: _oi(S('form').button, 60) },
seo: { title: _oi(S('seo').title, 70), description: _oi(S('seo').description, 160) },
note: _oi(_o5.note, 400),
};
const need = (opp.missing || []).map(k => NEED_LABEL[k] || k);
d.can_bo_sung = [...new Set([...arr(_o5.can_bo_sung, 20, 120), ...need])];
return d;
}
const _o3 = d => [d.hero.eyebrow, d.hero.heading, d.hero.sub, d.hero.cta, d.intro.text, ...d.usps.items, d.location.text, ...d.location.items,
d.price.note, d.policy.note, d.form.heading, d.form.sub, d.form.button, d.seo.title, d.seo.description].filter(Boolean).join('\n');
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const _o1 = /(sổ hồng|sổ đỏ|so hong|pháp lý (hoàn chỉnh|đầy đủ|minh bạch|sạch)|đã có giấy phép)/i;
const _o0 = /bàn giao[^.\n]{0,40}(20\d\d|quý\s*[1-4IV]+)/i;
export function review(text, opts = {}) {
const opp = opts.opp || {};
const ranges = opts.ranges || opp.ranges || [];
const bookingAllowed = opts.bookingAllowed != null ? !!opts.bookingAllowed : !!opp.booking_allowed;
const _of = extractJson(text);
if (!_of || typeof _of !== 'object' || Array.isArray(_of)) return { pass: false, issues: [{ type: 'json', text: String(text || '').slice(0, 80), fix: 'Trả về đúng MỘT đối tượng JSON theo mẫu, không chữ ngoài JSON' }], draft: null };
const d = normalizeDraft(_of, opp);
const issues = [];
for (const _ob of REQUIRED) if (!get(d, _ob)) issues.push({ type: 'thieu_truong', text: _ob, fix: 'Điền ô "' + _ob + '" (chỉ từ dữ liệu app)' });
const t = _o3(d);
if (t) for (const _ol of careReview(t, { ranges, bookingAllowed, tolerance: opts.tolerance, numbers: false }).issues) if (_ol.type !== 'dai' && _ol.type !== 'trong') issues.push(_ol);
if (EMAIL_RE.test(t)) issues.push({ type: 'lo_email', text: 'Có email trong nội dung', fix: 'Bỏ email' });
if (t && opp.type) issues.push(...numberIssues(t, { ranges, facts: oppFacts(opp).join('\n'), tolerance: opts.tolerance }));
const _o8 = new Set(opp.missing || []);
if (_o8.has('loc') && d.location.text) issues.push({ type: 'bia', text: d.location.text.slice(0, 80), fix: 'App chưa có vị trí – để trống location.text, ghi vào can_bo_sung' });
if (_o8.has('amenities') && d.location.items.length) issues.push({ type: 'bia', text: d.location.items.join('; ').slice(0, 80), fix: 'App chưa có tiện ích – để trống location.items, ghi vào can_bo_sung' });
if (_o8.has('legal') && _o1.test(t)) issues.push({ type: 'bia', text: (t.match(_o1) || [''])[0], fix: 'App chưa có pháp lý – bỏ câu về pháp lý, ghi vào can_bo_sung' });
if (_o8.has('handover') && _o0.test(t)) issues.push({ type: 'bia', text: (t.match(_o0) || [''])[0], fix: 'App chưa có ngày bàn giao – bỏ, ghi vào can_bo_sung' });
return { pass: !issues.length, issues: dedupeIssues(issues), draft: d };
}
export function applyDraft(cfg, draft) {
if (!cfg || !cfg.s || !draft) return cfg;
const s = { ...cfg.s };
const set = (sec, field, v) => { const _ok = Array.isArray(v) ? v.join('\n') : v; if (_ok) s[sec] = { ...(s[sec] || {}), [field]: _ok }; };
for (const [sec, fields] of Object.entries(DRAFT_SHAPE)) if (sec !== 'seo') for (const f of Object.keys(fields)) set(sec, f, draft[sec] && draft[sec][f]);
const seo = { ...(cfg.seo || {}) };
if (draft.seo && draft.seo.title) seo.title = draft.seo.title;
if (draft.seo && draft.seo.description) seo.description = draft.seo.description;
return { ...cfg, s, seo, name: (draft.seo && draft.seo.title) || cfg.name, samples: [], cty_need: (draft.can_bo_sung || []).slice(0, 20) };
}
export default { ROOM, ACTION, scan, prompt, review, normalizeDraft, applyDraft };
