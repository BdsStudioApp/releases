import { SKILLS_V1, LIMITS, scrub } from './cty_rooms.js';
import { redact } from './ad_review.js';
import { withRules } from '../../../shared/ai_rules.js';
export const SUGGEST_MAX = 10;
export const NO_EDITED_MSG = 'Chưa có tin nào anh/chị sửa – gửi vài tin rồi quay lại';
const BUILTIN = new Map(SKILLS_V1.map(s => [s.id, s]));
const parse = s => { if (s && typeof s === 'object') return s; try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };
const _o4 = error => ({ ok: false, error });
const _o0 = (s, _o7) => scrub(String(s ?? '')).trim().slice(0, _o7);
export const isBuiltin = id => BUILTIN.has(id);
export const builtinOf = id => BUILTIN.get(id) || null;
export function library(custom = []) {
const _o6 = new Map((custom || []).filter(s => s && s.id && s.body).map(s => [s.id, s]));
const _o8 = SKILLS_V1.map(b => {
const c = _o6.get(b.id);
return c ? { ...b, ...c, version: Number(c.version) || 2, custom: true, base: true } : { ...b, custom: false, base: true };
});
for (const c of _o6.values()) if (!BUILTIN.has(c.id)) _o8.push({ ...c, version: Number(c.version) || 1, custom: true, base: false });
return _o8;
}
export function resolve(ids = [], custom = []) {
const _o5 = new Map(library(custom).map(s => [s.id, s]));
return [...new Set(ids || [])].map(id => _o5.get(id)).filter(Boolean);
}
export function upgrade(custom = [], id, { body, name, desc } = {}) {
const _o1 = library(custom).find(s => s.id === id);
if (!_o1) return _o4('Không thấy kỹ năng này');
const text = _o0(body, LIMITS.skillChars + 1);
if (!text) return _o4('Anh/chị nhập nội dung kỹ năng');
if (text.length > LIMITS.skillChars) return _o4('Kỹ năng dài quá – tối đa ' + LIMITS.skillChars + ' ký tự');
const skill = { id, name: _o0(name ?? _o1.name, LIMITS.nameMax) || _o1.name, desc: _o0(desc ?? _o1.desc, 300), body: text, version: (Number(_o1.version) || 1) + 1 };
const list = (custom || []).filter(s => s && s.id !== id).concat(skill);
return { ok: true, list, skill };
}
export function revert(custom = [], id) {
if (!BUILTIN.has(id)) return _o4('Kỹ năng này do anh/chị thêm – không có bản gốc');
if (!(custom || []).some(s => s && s.id === id)) return _o4('Kỹ năng đang là bản gốc');
return { ok: true, list: custom.filter(s => s && s.id !== id) };
}
const _oa = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'ky_nang';
export function add(custom = [], { name, desc, body } = {}) {
const _o7 = _o0(name, LIMITS.nameMax + 1);
if (!_o7) return _o4('Anh/chị nhập tên kỹ năng');
if (_o7.length > LIMITS.nameMax) return _o4('Tên dài quá – tối đa ' + LIMITS.nameMax + ' ký tự');
const text = _o0(body, LIMITS.skillChars + 1);
if (!text) return _o4('Anh/chị nhập nội dung kỹ năng');
if (text.length > LIMITS.skillChars) return _o4('Kỹ năng dài quá – tối đa ' + LIMITS.skillChars + ' ký tự');
if ((custom || []).length >= LIMITS.skills) return _o4('Tối đa ' + LIMITS.skills + ' kỹ năng riêng mỗi phòng');
const _ob = new Set([...BUILTIN.keys(), ...(custom || []).map(s => s.id)]);
const base = 'tu_' + _oa(_o7);
let id = base, i = 2;
while (_ob.has(id)) id = base.slice(0, 36) + '_' + (i++);
const skill = { id, name: _o7, desc: _o0(desc, 300), body: text, version: 1 };
return { ok: true, list: [...(custom || []), skill], skill };
}
export function editedDrafts(proposals = [], roomId, { limit = SUGGEST_MAX } = {}) {
const _o8 = [];
for (const _o9 of proposals || []) {
if (!_o9 || Number(_o9.deleted) || _o9.kind !== 'cty_proposal' || _o9.status !== 'done') continue;
const _o2 = parse(_o9.data);
if ((_o2.room || 'care') !== roomId) continue;
const draft = String(_o2.text || '').trim(), sent = String(_o2.final_text ?? '').trim();
if (!sent || sent === draft) continue;
_o8.push({ draft, sent, at: Number(_o2.done_at || _o2.at) || 0, staff: _o2.staff || '' });
}
return _o8.sort((a, b) => b.at - a.at).slice(0, limit);
}
export function skillUpgradePrompt(skill, drafts = []) {
const _o3 = drafts.slice(0, SUGGEST_MAX).map((x, i) => `Ví dụ ${i + 1}\nBẢN NHÁP:\n${redact(x.draft).slice(0, 1200)}\nBẢN ANH/CHỊ GỬI THẬT:\n${redact(x.sent).slice(0, 1200)}`).join('\n\n');
return withRules([
'Bạn giúp một môi giới bất động sản viết lại MỘT kỹ năng (cách làm) cho trợ lý soạn tin nháp. Kỹ năng là cách làm, KHÔNG chứa giá, chiết khấu, lãi suất, tên hay số điện thoại khách.',
'Đọc các cặp "bản nháp" và "bản anh/chị gửi thật" bên dưới: tìm điều người dùng hay sửa (giọng, độ dài, thứ tự ý, câu bị bỏ, câu được thêm) rồi đưa thành bước làm rõ ràng trong kỹ năng.',
'Giữ khung của kỹ năng cũ (tiêu đề "# …", các bước đánh số, dòng "Cấm:" nếu có). Không thêm thông tin không có trong ví dụ hoặc kỹ năng cũ. Dưới ' + LIMITS.skillChars + ' ký tự, tiếng Việt.',
'KỸ NĂNG HIỆN TẠI – ' + redact(skill && skill.name || '') + ':\n' + redact(skill && skill.body || '').slice(0, LIMITS.skillChars),
'CÁC LẦN ANH/CHỊ SỬA:\n' + _o3,
'Chỉ trả về nội dung kỹ năng mới, không giải thích.',
].join('\n\n'));
}
export function parseSuggestion(text) {
let t = String(text ?? '').trim().replace(/^```[a-z]*\s*\n?/i, '').replace(/\n?```\s*$/, '').trim();
return _o0(t, LIMITS.skillChars);
}
