import { greetWord } from '../../../core/greet.60b99ed569.js';
import * as consent from './consent.js';
export const DAY = 86400000;
export function strip(_o1t) {
if (_o1t === null || _o1t === undefined) return '';
return String(_o1t)
.normalize('NFD').replace(/[̀-ͯ]/g, '')
.replace(/đ/g, 'd').replace(/Đ/g, 'D')
.toLowerCase().replace(/\s+/g, ' ').trim();
}
export function parseData(_os) {
if (!_os) return {};
if (typeof _os === 'object') return _os;
try { const v = JSON.parse(_os); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
function parseNum(_o1t) {
_o1t = String(_o1t).trim();
if (/^\d{1,3}([.,]\d{3})+$/.test(_o1t)) return Number(_o1t.replace(/[.,]/g, ''));
const v = Number(_o1t.replace(',', '.'));
return Number.isFinite(v) ? v : NaN;
}
export function parseMoney(input) {
if (input === null || input === undefined || input === '') return null;
if (typeof input === 'number') {
if (!Number.isFinite(input) || input <= 0) return null;
if (input >= 1e5) return Math.round(input);
input = String(input);
}
let _o1t = strip(input).replace(/vnd|dong/g, '').replace(/(\d)\s*d\b/g, '$1')
.replace(/\s*(\/\s*(thang|th)|(mot|moi|1)\s*thang)\s*$/, '').replace(/\s+/g, ' ').trim();
if (!_o1t) return null;
const _oa = '(\\d+(?:[.,]\\d+)*)';
let m = _o1t.match(new RegExp('^' + _oa + '\\s*(?:ty|ti)\\s*(\\d+)?\\s*(tr|trieu|m)?$'));
if (m) {
const a = parseNum(m[1]);
if (!Number.isFinite(a)) return null;
let v = a * 1e9;
if (m[2]) v += m[3] ? Number(m[2]) * 1e6 : Number((m[2] + '000').slice(0, 3)) * 1e6;
return Math.round(v);
}
m = _o1t.match(new RegExp('^' + _oa + '\\s*(tr|trieu|m)$'));
if (m) { const a = parseNum(m[1]); return Number.isFinite(a) ? Math.round(a * 1e6) : null; }
m = _o1t.match(new RegExp('^' + _oa + '\\s*(k|nghin|ngan)$'));
if (m) { const a = parseNum(m[1]); return Number.isFinite(a) ? Math.round(a * 1e3) : null; }
m = _o1t.match(new RegExp('^' + _oa + '$'));
if (m) {
const a = parseNum(m[1]);
if (!Number.isFinite(a) || a <= 0) return null;
if (a >= 1e5) return Math.round(a);
if (a < 100) return Math.round(a * 1e9);
return Math.round(a * 1e6);
}
return null;
}
export function moneyFallback(n) {
n = Number(n) || 0;
if (Math.abs(n) >= 1e9) return (Math.round(n / 1e7) / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ';
return Math.round(n / 1e6).toLocaleString('vi-VN') + ' triệu';
}
export function normPhone(_o1k) {
let _os = String(_o1k || '').replace(/\D/g, '');
if (_os.startsWith('84') && _os.length >= 11) _os = '0' + _os.slice(2);
if (_os.length === 9 && !_os.startsWith('0')) _os = '0' + _os;
return _os;
}
export function validPhone(_o1k) { return /^0[35789]\d{8}$/.test(normPhone(_o1k)) || /^02\d{9}$/.test(normPhone(_o1k)); }
const _o7 = /^(?:anh|chị|chi|em|cô|chú|bác|ông|bà|cháu)$/i;
const _ob = 'anh|chị|chi|em|tôi|toi|mình|minh|tớ|cháu|cô|chú|bác';
const _o9 = new Set(['cho', 'hỏi', 'giá', 'căn', 'cần', 'mua', 'bán', 'thuê', 'muốn', 'xem', 'nhà', 'dự', 'án', 'mình', 'tôi', 'số', 'sđt', 'sdt', 'zalo',
'gọi', 'liên', 'hệ', 'ơi', 'ạ', 'là', 'tên', 'của', 'và', 'với', 'được', 'không', 'có', 'bao', 'nhiêu', 'tầm', 'khoảng', 'về', 'ở', 'tại', 'hộ', 'đất', 'nền',
'khách', 'chào', 'dạ', 'vâng', 'nhé', 'nè', 'đây', 'shop', 'bạn', 'admin', 'em', 'anh', 'chị', 'đang', 'đã', 'sẽ']);
const _o8 = new Set(['số', 'sđt', 'sdt', 'zalo', 'tên', 'là', 'cần', 'hỏi', 'mua', 'bán', 'thuê', 'muốn', 'xem', 'cho', 'giá', 'căn']);
const _o1g = (_o26) => { const _o1a = _o26.toLocaleLowerCase('vi'); return _o8.has(_o1a) || (!_o15(_o26) && _o9.has(_o1a)); };
const _o3 = new RegExp('^(?:(?:xin\\s+)?ch[aà]o(?:\\s+(?:em|anh|chị|chi|bạn|shop|ad|admin|cả\\s+nhà|mọi\\s+người))?|(?:em|anh|chị|chi|mình|tôi)\\s+ch[aà]o\\s+(?:em|anh|chị|chi|bạn|shop|cả\\s+nhà)|d[aạ]|vâng|alo|hi|hello|ơi|ạ|nhé)(?:\\s+(?:ạ|ơi|nhé|nha))?(?=[\\s,.;:!?]|$)[\\s,.;:!?–\\-]*', 'i');
const _oc = /(?:\s+|^)(?:ạ|nhé|nha|nè|đây|ơi|à|nhá)$/i;
const _o2 = /(?:s[đd]t|s[oố](?:\s*(?:[đd]i[eệ]n\s*tho[aạ]i|[đd]t|em|anh|chị|chi|mình|tôi|của\s+\S+))?|[đd]t|phone|zalo|li[eê]n\s*h[eệ]|g[oọ]i)\s*[:：]?\s*$/i;
const _o25 = (_o26) => _o26.charAt(0).toLocaleUpperCase('vi') + _o26.slice(1).toLocaleLowerCase('vi');
const _o17 = (_o26) => /^\p{L}+$/u.test(_o26);
const _o15 = (_o26) => /^\p{Lu}/u.test(_o26);
function _ol(seg) {
let x = String(seg || '').replace(/\s+/g, ' ').trim();
for (let i = 0; i < 4 && _o3.test(x); i++) x = x.replace(_o3, '').trim();
for (let i = 0; i < 3; i++) x = x.replace(_o2, '').replace(_oc, '').replace(/[\s:：\-–—,.;|/(]+$/, '').trim();
return x.replace(/^[\s:：\-–—,.;|/]+/, '').trim();
}
const _or = (x) => x.split(/\s+(?:c[aầ]n|h[oỏ]i|mu[oố]n|quan\s*t[aâ]m|mua|thu[eê]|b[aá]n|xem|[đd][aã]|đang|dang|nè|đây|ạ)(?:\s|$)/i)[0].trim();
function _o14(x, kin) {
const words = [];
for (const _o26 of _ol(x).split(' ')) { if (!_o17(_o26) || _o1g(_o26)) break; words.push(_o26); if (words.length === 4) break; }
if (!words.length) return '';
const nm = words.map(_o25).join(' ');
return words.length === 1 && /^(?:anh|chị|chi)$/i.test(kin || '') ? _o25(kin.replace(/^chi$/i, 'chị')) + ' ' + nm : nm;
}
function _o1o(x) {
const _o26 = _or(_ol(x)).split(' ').filter(Boolean);
if (!_o26.length || _o26.length > 5 || !_o26.every(_o17)) return '';
if (_o7.test(_o26[0])) {
const rest = _o26.slice(1, 5);
return rest.length && rest.every((r) => _o15(r) && !_o1g(r)) ? [_o26[0], ...rest].join(' ') : '';
}
if (_o26.length > 4 || _o26.some(_o1g)) return '';
if (_o26.every(_o15)) return _o26.join(' ');
return _o26.length >= 2 ? _o26.map(_o25).join(' ') : '';
}
const _o6 = new RegExp('(?:^|[\\s,.;:!?])(?:(' + _ob + ')\\s+(?:t[eê]n\\s+(?:l[aà]\\s+)?|l[aà]\\s+)|(?:(' + _ob + ')\\s+)?t[eê]n(?:\\s+l[aà]|\\s*[:：])?\\s+)([^\\n,.;!?\\d]+)', 'iu');
export function leadName(text, phoneAt = -1) {
const _o1r = String(text || '');
const label = _o1r.match(/(?:^|\n)\s*(?:h[oọ]\s*(?:v[aà]\s*)?t[eê]n|t[eê]n(?:\s*kh[aá]ch)?|name)\s*[:：\-]\s*([^\n]+)/i);
if (label) { const n = _o14(label[1].split(/[,.;!?\d]|\s(?:s[đd]t|zalo)\b/i)[0]); if (n) return n; }
const before = phoneAt >= 0 ? _o1r.slice(0, phoneAt) : _o1r;
for (const _o1w of [before, _o1r]) {
const m = _o1w.match(_o6);
if (m) { const n = _o14(m[3], m[1] || m[2]); if (n) return n; }
}
const _o1v = before.split(/\n/).pop().split(/[,.;!?]/).map(_ol).filter(Boolean);
let n = _o1v.length ? _o1o(_o1v[_o1v.length - 1]) : '';
if (!n && phoneAt >= 0 && !_o1v.length) {
const _og = _o1r.slice(phoneAt).replace(/^[\s+\d.\-]+/, '').replace(/^[\s:：\-–—,.;|/]+/, '').split(/[\n,.;!?]/)[0];
n = _o1o(_og);
}
return n.slice(0, 80);
}
export function parseLeadText(text) {
const _o1r = String(text || '').replace(/\r/g, '').trim();
if (!_o1r) return null;
const m = _o1r.match(/(?:\+?84|0)(?:[\s.\-]?\d){9,10}/);
const phone = m ? normPhone(m[0]) : '';
if (!phone || !validPhone(phone)) return null;
const name = leadName(_o1r, m.index);
const _oi = strip(_o1r).match(/(\d+(?:[.,]\d+)?)\s*(ty|ti|trieu|tr)\b(?:\s*(\d{1,3})\b)?/);
const budget = _oi ? parseMoney(_oi[1] + ' ' + _oi[2] + (_oi[3] && /^t[yi]$/.test(_oi[2]) ? ' ' + _oi[3] : '')) || 0 : 0;
const _o24 = _o1r.match(/\b([1-5])\s*(?:PN|pn|N|n|phòng ngủ|phong ngu)\b(\+?)/);
return { name, phone, budget, unit_type: _o24 ? _o24[1] + 'N' + _o24[2] : (/\bstudio\b/i.test(_o1r) ? 'Studio' : ''), note: _o1r.slice(0, 1000) };
}
export function findDuplicatePhone(list, phone, exceptId) {
const _o1k = normPhone(phone);
if (!_o1k) return null;
return activeCustomers(list).find(c => c.id !== exceptId &&
(normPhone(c.phone) === _o1k || normPhone(c.zalo) === _o1k)) || null;
}
export function parseYmd(_o1t) {
if (typeof _o1t === 'number') return _o1t;
const m = String(_o1t || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
if (m) return new Date(+m[1], +m[2] - 1, +m[3]).getTime();
const _o1d = String(_o1t || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
if (_o1d) return new Date(+_o1d[3], +_o1d[2] - 1, +_o1d[1]).getTime();
return NaN;
}
const _o1l = n => String(n).padStart(2, '0');
export function ymd(_o1e) { const _os = new Date(_o1e); return _os.getFullYear() + '-' + _o1l(_os.getMonth() + 1) + '-' + _o1l(_os.getDate()); }
export function ymdVN(_o1e) { return new Date(Number(_o1e) + 7 * 3600e3).toISOString().slice(0, 10); }
export function dmy(_o1e) { const _os = new Date(_o1e); return _o1l(_os.getDate()) + '/' + _o1l(_os.getMonth() + 1) + '/' + _os.getFullYear(); }
export function hm(_o1e) { const _os = new Date(_o1e); return _o1l(_os.getHours()) + ':' + _o1l(_os.getMinutes()); }
export function dayRange(now) {
const _os = new Date(now); _os.setHours(0, 0, 0, 0);
const a = _os.getTime();
const e = new Date(a); e.setDate(e.getDate() + 1);
return [a, e.getTime() - 1];
}
export function addDays(_o1e, n) { const _os = new Date(_o1e); _os.setDate(_os.getDate() + n); return _os.getTime(); }
export function addMonths(_o1e, n) {
const _os = new Date(_o1e); const _ou = _os.getDate();
_os.setDate(1); _os.setMonth(_os.getMonth() + n);
const _o1b = new Date(_os.getFullYear(), _os.getMonth() + 1, 0).getDate();
_os.setDate(Math.min(_ou, _o1b));
return _os.getTime();
}
export function nextBirthday(bday, now) {
const m = String(bday || '').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
if (!m) return null;
const [start] = dayRange(now);
const _o29 = new Date(now).getFullYear();
let t = new Date(_o29, +m[2] - 1, +m[3]).getTime();
if (t < start) t = new Date(_o29 + 1, +m[2] - 1, +m[3]).getTime();
return t;
}
export function greeting(hour) { return greetWord(hour); }
export const DEFAULT_STATUSES = {
mua: ['Mới', 'Đã liên hệ', 'Đang chăm sóc', 'Hẹn xem nhà', 'Đang đàm phán', 'Đã đặt cọc', 'Đã mua', 'Tạm dừng', 'Không tiềm năng'],
thue: ['Mới', 'Đã liên hệ', 'Đang chăm sóc', 'Hẹn xem nhà', 'Đã thuê', 'Tạm dừng', 'Không tiềm năng'],
ban: ['Mới', 'Đã liên hệ', 'Đã xác minh', 'Đang chào bán', 'Có khách hỏi', 'Đã bán', 'Dừng bán'],
chothue: ['Mới', 'Đã liên hệ', 'Đã xác minh', 'Đang chào thuê', 'Có khách xem', 'Đã cho thuê', 'Dừng cho thuê'],
};
export function needGroup(need) {
const _o1t = strip(need).replace(/\s/g, '');
return _o1t === 'chothue' ? 'chothue' : _o1t === 'thue' ? 'thue' : _o1t === 'ban' ? 'ban' : 'mua';
}
export function statusList(logic, need) {
try {
const _o1x = logic && logic.status;
if (_o1x && _o1x.lists && typeof _o1x.group === 'function') {
const _o1a = _o1x.lists[_o1x.group(need || '')];
if (Array.isArray(_o1a) && _o1a.length) return _o1a;
}
} catch { }
return DEFAULT_STATUSES[needGroup(need)];
}
export function allStatuses(logic) {
const set = new Set();
for (const n of NEEDS) statusList(logic, n).forEach(x => set.add(x));
return [...set];
}
export const NEEDS = ['mua', 'thuê', 'bán', 'cho thuê'];
export function statusTone(_o1x) {
const _o1t = strip(_o1x);
if (!_o1t || /\bmoi\b|^new/.test(_o1t)) return 'info';
if (/khong nghe/.test(_o1t)) return 'warn';
if (/ngung|huy|mat khach|lost|khong|tam dung|dung ban|dung cho thue|sai so|so ao|^trung$/.test(_o1t)) return 'muted';
if (/da mua|coc|da ban|da thue|da cho thue|ban giao|ky hd|won|^chot$/.test(_o1t)) return 'success';
return 'warn';
}
export function isPostSale(c) { const _o1t = strip(c && c.status); return /da mua|coc|ban giao|^chot$/.test(_o1t); }
function _o16(_o1x) { const _o1t = strip(_o1x); return !_o1t || /\bmoi\b|^new\b/.test(_o1t); }
export function patchData(c, patch = {}) {
const _os = { ...parseData(c && c.data) };
for (const [_o19, v] of Object.entries(patch || {})) {
if (v === null || v === undefined) delete _os[_o19]; else _os[_o19] = v;
}
return JSON.stringify(_os);
}
export function tagList(tags) {
return String(tags || '').normalize('NFC').split(/\s*[,;]\s*/).map(_o1t => _o1t.trim()).filter(Boolean);
}
const _o5 = /(^|\s)(nóng|hot)(\s|$)/i;
export function isHotTag(tag) { return _o5.test(String(tag || '').normalize('NFC')); }
export function hasHotTag(tags) { return tagList(tags).some(isHotTag); }
export const HEAT_LEVELS = [
{ id: 'hot', label: 'Nóng', hint: 'Rất quan tâm – ưu tiên gọi sớm' },
{ id: 'normal', label: 'Bình thường', hint: 'Đang tìm hiểu – chăm sóc đều' },
{ id: 'cold', label: 'Lạnh', hint: 'Chưa có nhu cầu gấp – chăm sóc nhẹ, không gọi dồn' },
];
export const HEAT_IDS = HEAT_LEVELS.map(x => x.id);
export const HEAT_TIERS = { hot: 70, warm: 40 };
export const HOT_TAG = 'nóng';
export function heatLabel(id) { const x = HEAT_LEVELS.find(_o1a => _o1a.id === id); return x ? x.label : ''; }
export function heatTiers(cfg) {
const t = (cfg && cfg.tiers) || cfg || {};
const hot = Number.isFinite(Number(t.hot)) && t.hot !== '' && t.hot !== null ? Number(t.hot) : HEAT_TIERS.hot;
const warm = Number.isFinite(Number(t.warm)) && t.warm !== '' && t.warm !== null ? Math.min(Number(t.warm), hot) : HEAT_TIERS.warm;
return { hot, warm };
}
export const NEW_LEAD_DAYS = 3;
export const NEW_LEAD_LABEL = 'Mới – gọi ngay';
export function isFreshLead(c, now = Date.now()) { const t = Number(c && c.created_at) || 0; return t > 0 && t >= now - NEW_LEAD_DAYS * 86400000; }
export function heatOf(c, { tiers, now = Date.now() } = {}) {
const _os = parseData(c && c.data);
const _o1j = (id, source, extra = {}) => ({ id, label: heatLabel(id), source, ...extra });
const _oz = (extra = {}) => ({ id: 'normal', label: NEW_LEAD_LABEL, source: 'new', ...extra });
if (HEAT_IDS.includes(_os.heat)) return _o1j(_os.heat, 'manual');
const _o1c = _os.pool && typeof _os.pool === 'object' ? _os.pool.level : '';
if (_o1c === 'hot' || _o1c === 'warm' || _o1c === 'cold') return _o1j(_o1c === 'warm' ? 'normal' : _o1c, 'lead');
if (hasHotTag(c && c.tags)) return _o1j('hot', 'tag');
const _o1t = Number(c && c.score) || 0;
if (_o1t > 0) {
const t = heatTiers(tiers);
if (_o1t < t.warm && isFreshLead(c, now)) return _oz({ score: _o1t });
return _o1j(_o1t >= t.hot ? 'hot' : _o1t >= t.warm ? 'normal' : 'cold', 'score', { score: _o1t });
}
return isFreshLead(c, now) ? _oz() : _o1j('normal', 'none');
}
export function heatTitle(h) {
if (!h) return '';
const _o28 = h.source === 'manual' ? 'anh/chị đã chọn'
: h.source === 'lead' ? 'theo Mức độ của lead công ty cấp'
: h.source === 'new' ? 'khách mới để lại thông tin, chưa có tín hiệu nào khác – gọi sớm để hỏi nhu cầu'
: h.source === 'tag' ? 'theo nhãn "nóng"'
: h.source === 'score' ? 'app tự tính theo hành vi (' + h.score + ' điểm)'
: 'chưa đánh giá';
return 'Mức quan tâm: ' + h.label + ' – ' + _o28;
}
export function heatPatch(c, level, now = Date.now()) {
const _o1c = HEAT_IDS.includes(level) ? level : null;
const data = patchData(c, { heat: _o1c, heat_at: _o1c ? now : null });
const tags = tagList(c && c.tags).filter(t => !isHotTag(t));
if (_o1c === 'hot') tags.push(HOT_TAG);
return { data, tags: tags.join(', ') };
}
export const DISC = [
{ id: 'D', name: 'Dominance', label: 'Quyết đoán', desc: 'Thích kết quả, nhanh gọn, tự quyết',
tip: 'Nói thẳng kết quả và con số chính, đưa 2–3 lựa chọn rõ ràng để khách tự quyết; ngắn gọn, đúng giờ.' },
{ id: 'I', name: 'Influence', label: 'Hướng người', desc: 'Cởi mở, nhiều cảm xúc, thích giao lưu',
tip: 'Kể câu chuyện, hình ảnh cuộc sống, tiện ích và cộng đồng cư dân; trò chuyện thân thiện, mời đi xem thực tế.' },
{ id: 'S', name: 'Steadiness', label: 'Ổn định', desc: 'Thận trọng, cần an tâm, hay hỏi ý gia đình',
tip: 'Nhấn an toàn pháp lý, tiến độ, uy tín chủ đầu tư; không hối thúc, để khách có thời gian bàn với gia đình.' },
{ id: 'C', name: 'Compliance', label: 'Chi tiết', desc: 'Kỹ lưỡng, cần số liệu, logic',
tip: 'Gửi số liệu, bảng tính, so sánh có nguồn; trả lời chính xác bằng văn bản, không nói chung chung.' },
];
export const DISC_IDS = DISC.map(x => x.id);
export const DISC_NOTE = 'Tính cách D-I-S-C do anh/chị tự nhận xét khi trao đổi, chỉ để chọn cách trình bày hợp ý khách – không dùng để gây áp lực hay thao túng. Chỉ ghi khi khách đã đồng ý lưu thông tin.';
export function discOf(c) {
const id = String(parseData(c && c.data).disc || '').trim().toUpperCase();
return DISC.find(x => x.id === id) || null;
}
export function discShort(x) { return x ? x.id + ' – ' + x.label : 'Chưa rõ'; }
export function discPatch(c, id) {
const v = String(id || '').trim().toUpperCase();
return patchData(c, { disc: DISC_IDS.includes(v) ? v : null });
}
export function canProfile(c) { return consent.gate(c, 'profile').ok; }
export function activeCustomers(list) {
return (list || []).filter(c => !Number(c.deleted) && (!c.kind || c.kind === 'customer'));
}
const _o4 = new WeakMap();
function _o13(c) {
let _o1t = _o4.get(c);
if (_o1t === undefined) { _o1t = strip([c.name, c.project, c.project_name, c.note, c.unit_type, c.tags, c.email].join(' ')); _o4.set(c, _o1t); }
return _o1t;
}
export function filterCustomers(list, f = {}) {
const q = strip(f.q);
const _o1q = String(f.q || '').replace(/\D/g, '');
const words = q ? q.split(' ') : [];
return activeCustomers(list).filter(c => {
if (f.status && c.status !== f.status) return false;
if (f.need && strip(c.need) !== strip(f.need)) return false;
if (f.project && c.project !== f.project) return false;
if (f.source && c.source !== f.source && !(f.source === 'webhook' && String(c.source || '').startsWith('webhook:'))) return false;
if (f.heat && heatOf(c, { tiers: f.tiers }).id !== f.heat) return false;
if (f.disc && (f.disc === 'none' ? !!discOf(c) : (discOf(c) || {}).id !== f.disc)) return false;
if (f.consent === 'unclear' && !consent.needsExplicit(c)) return false;
if (f.consent === 'withdrawn' && !consent.stateOf(c).withdrawn) return false;
if (words.length) {
const _o12 = _o13(c);
const _o1n = _o1q.length >= 3 && (normPhone(c.phone).includes(_o1q) || String(c.phone || '').includes(_o1q));
if (!_o1n && !words.every(_o26 => _o12.includes(_o26))) return false;
}
return true;
});
}
export function nextDueByCustomer(reminders) {
const m = new Map();
for (const r of reminders || []) {
if (Number(r.done) || Number(r.deleted) || !r.object_id) continue;
const _op = m.get(r.object_id);
if (_op === undefined || r.due_at < _op) m.set(r.object_id, r.due_at);
}
return m;
}
export function sortCustomers(list, mode = 'newest', { reminders } = {}) {
const _oh = (list || []).slice();
const _on = c => Number(c.created_at || c.updated_at || 0);
if (mode === 'call') {
const due = nextDueByCustomer(reminders);
_oh.sort((a, _oi) => {
const _ot = due.has(a.id) ? due.get(a.id) : Infinity;
const _ov = due.has(_oi.id) ? due.get(_oi.id) : Infinity;
if (_ot !== _ov) return _ot - _ov;
return _on(_oi) - _on(a);
});
} else if (mode === 'name') {
_oh.sort((a, _oi) => strip(a.name).localeCompare(strip(_oi.name)));
} else {
_oh.sort((a, _oi) => _on(_oi) - _on(a));
}
return _oh;
}
export function eventsOf(events, id) {
return (events || []).filter(e => e.object_id === id && !Number(e.deleted)).sort((a, _oi) => (_oi.at || 0) - (a.at || 0));
}
export function lastContact(events, id) {
const e = eventsOf(events, id).find(x => x.type === 'call' || x.type === 'zalo' || x.type === 'meeting');
return e ? e.at : null;
}
export function lastContactMap(events) {
const m = new Map();
for (const x of events || []) {
if (Number(x.deleted) || !(x.type === 'call' || x.type === 'zalo' || x.type === 'meeting')) continue;
const _op = m.get(x.object_id);
if (!_op || (x.at || 0) > (_op.at || 0)) m.set(x.object_id, x);
}
return { get: (id) => { const e = m.get(id); return e ? e.at : null; } };
}
export const TEMPLATES = [
{ id: 'welcome_landing', title: 'Chào khách mới (từ landing)', text:
'Dạ em chào anh/chị {ten}, em là {ten_toi}, chuyên viên tư vấn dự án {du_an}. Em vừa nhận được thông tin anh/chị quan tâm đến dự án. Anh/chị tiện nghe máy lúc nào để em gửi thông tin chi tiết, bảng giá và chính sách mới nhất ạ? Mọi thắc mắc anh/chị có thể liên hệ em qua số {sdt_toi}. Em cảm ơn anh/chị!' },
{ id: 'project_info', title: 'Gửi thông tin dự án', text:
'Dạ em gửi anh/chị {ten} thông tin dự án {du_an} – loại căn {loai_can} như anh/chị quan tâm. Mức giá tham khảo từ {so_tien}, chính sách thanh toán cập nhật theo tháng. Anh/chị xem qua, có điểm nào cần làm rõ em giải đáp ngay ạ. Em {ten_toi} – {sdt_toi}.' },
{ id: 'viewing_reminder', title: 'Nhắc lịch xem nhà', text:
'Dạ em chào anh/chị {ten}, em {ten_toi} xin nhắc lịch xem căn {loai_can} tại dự án {du_an} vào {ngay}. Em sẽ có mặt đón anh/chị tại nhà mẫu. Nếu anh/chị cần đổi giờ, anh/chị nhắn em để em sắp xếp lại ạ. Em cảm ơn anh/chị!' },
{ id: 'birthday', title: 'Chúc mừng sinh nhật', text:
'Nhân dịp sinh nhật, em {ten_toi} kính chúc anh/chị {ten} tuổi mới thật nhiều sức khoẻ, bình an và hạnh phúc bên gia đình. Cảm ơn anh/chị đã luôn tin tưởng em trong thời gian qua ạ!' },
{ id: 'payment_reminder', title: 'Nhắc đóng tiền đợt', text:
'Dạ em chào anh/chị {ten}, em {ten_toi} xin thông tin đến anh/chị: đợt thanh toán sắp tới của căn hộ tại dự án {du_an} là {so_tien}, hạn ngày {ngay}. Anh/chị cần em hỗ trợ thông tin tài khoản hoặc thủ tục, anh/chị cứ nhắn em ạ. Em cảm ơn anh/chị!' },
{ id: 'handover', title: 'Chúc mừng nhận nhà', text:
'Em {ten_toi} xin chúc mừng anh/chị {ten} đã nhận bàn giao căn hộ tại dự án {du_an}! Chúc gia đình mình an cư vui vẻ, vạn sự hanh thông. Trong quá trình sử dụng, anh/chị cần hỗ trợ gì về thủ tục hay dịch vụ, em luôn sẵn sàng ạ.' },
{ id: 'referral', title: 'Hỏi giới thiệu', text:
'Dạ em chào anh/chị {ten}, em {ten_toi} đây ạ. Cảm ơn anh/chị đã đồng hành cùng em tại dự án {du_an}. Nếu người thân hay bạn bè của anh/chị đang tìm nhà, anh/chị giới thiệu giúp em nhé, em hứa sẽ tư vấn tận tâm như đã làm với anh/chị. Em cảm ơn anh/chị nhiều!' },
{ id: 'periodic_care', title: 'Chăm sóc định kỳ', text:
'Dạ em chào anh/chị {ten}, lâu rồi em {ten_toi} chưa hỏi thăm anh/chị. Dạo này gia đình mình vẫn khoẻ chứ ạ? Thị trường khu vực {du_an} vừa có vài cập nhật mới, anh/chị muốn em gửi thông tin tham khảo không ạ? Em cảm ơn anh/chị!' },
{ id: 'after_viewing', title: 'Cảm ơn sau buổi xem nhà', text:
'Dạ em cảm ơn anh/chị {ten} đã dành thời gian đi xem căn {loai_can} tại dự án {du_an} hôm nay. Em gửi kèm thông tin để anh/chị tham khảo thêm cùng gia đình. Anh/chị cần so sánh phương án thanh toán, em làm bảng tính chi tiết ngay ạ.' },
{ id: 'new_policy', title: 'Cập nhật chính sách mới', text:
'Dạ em chào anh/chị {ten}, dự án {du_an} vừa cập nhật chính sách bán hàng áp dụng từ ngày {ngay}. Em tóm tắt các điểm chính để anh/chị tham khảo, anh/chị tiện lúc nào em gọi trao đổi kỹ hơn ạ. Em {ten_toi} – {sdt_toi}.' },
];
export function fillTemplate(text, vars = {}, opts = {}) {
const money = opts.money || moneyFallback;
let _o1j = String(text || '').replace(/\{(\w+)\}/g, (_, _o19) => {
let v = vars[_o19];
if (v === null || v === undefined || v === '') return '';
if (_o19 === 'so_tien' && typeof v === 'number') v = money(v);
return String(v);
});
_o1j = _o1j.split('\n').map(_o1a => _o1a.replace(/ {2,}/g, ' ').replace(/ +([.,!?;:])/g, '$1').trim()).join('\n');
return _o1j.trim();
}
export function givenName(full) {
const _o1m = String(full || '').replace(/[(（][^)）]*[)）]/g, ' ').trim().split(/\s+/);
return _o1m[_o1m.length - 1] || '';
}
export function projectName(projects, idOrName) {
if (!idOrName) return '';
const list = Array.isArray(projects) ? projects : Object.values(projects || {});
const _o1k = list.find(x => x && (x.id === idOrName || x.name === idOrName));
return _o1k ? (_o1k.name || _o1k.id) : String(idOrName);
}
export function templateVars(customer = {}, me = {}, data = {}, extra = {}) {
return {
ten: givenName(customer.name),
du_an: projectName(data.projects, customer.project),
loai_can: customer.unit_type || '',
so_tien: customer.budget ? Number(customer.budget) : '',
ngay: '',
ten_toi: me.name || '',
sdt_toi: me.phone || '',
...extra,
};
}
export const TEMPLATE_VARS = [
{ key: 'ten', label: 'Tên khách' }, { key: 'du_an', label: 'Dự án' }, { key: 'loai_can', label: 'Loại căn' },
{ key: 'so_tien', label: 'Số tiền' }, { key: 'ngay', label: 'Ngày' }, { key: 'ten_toi', label: 'Tên của anh/chị' }, { key: 'sdt_toi', label: 'SĐT của anh/chị' },
];
export function normTemplateCfg(cfg) {
const c = cfg && typeof cfg === 'object' ? cfg : {};
return { overrides: c.overrides && typeof c.overrides === 'object' ? c.overrides : {}, custom: Array.isArray(c.custom) ? c.custom : [], hidden: Array.isArray(c.hidden) ? c.hidden : [] };
}
export function mergeTemplates(defaults, cfg, skillList = []) {
const c = normTemplateCfg(cfg);
const _oj = defaults.filter(t => !c.hidden.includes(t.id)).map(t => {
const _o1i = c.overrides[t.id];
return _o1i ? { ...t, title: _o1i.title || t.title, text: _o1i.text || t.text, edited: true } : { ...t };
});
const custom = c.custom.filter(t => t && t.text && !c.hidden.includes(t.id)).map(t => ({ ...t, custom: true }));
return _oj.concat(custom, skillList);
}
export function saveTemplateEdit(cfg, t, { title, text }, newId) {
const c = normTemplateCfg(cfg);
title = String(title || '').trim(); text = String(text || '').trim();
if (!text) throw new Error('Nội dung mẫu đang trống');
if (t && !t.custom && !t.skill) return { ...c, overrides: { ...c.overrides, [t.id]: { title: title || t.title, text } } };
if (t && t.custom) return { ...c, custom: c.custom.map(x => x.id === t.id ? { ...x, title: title || x.title, text } : x) };
return { ...c, custom: c.custom.concat([{ id: newId || ('my_' + Date.now().toString(36)), title: title || 'Mẫu của tôi', text }]) };
}
export function resetTemplate(cfg, id) { const c = normTemplateCfg(cfg); const _o1i = { ...c.overrides }; delete _o1i[id]; return { ...c, overrides: _o1i }; }
export function removeTemplate(cfg, id) { const c = normTemplateCfg(cfg); return { ...c, custom: c.custom.filter(x => x.id !== id) }; }
export function unknownVars(text) {
const ok = new Set(TEMPLATE_VARS.map(v => v.key));
return [...new Set((String(text || '').match(/\{(\w+)\}/g) || []).map(m => m.slice(1, -1)).filter(_o19 => !ok.has(_o19)))];
}
export function fromPrice(project, unitType) {
if (!project || !Array.isArray(project.price) || !project.price[0]) return 0;
const types = Array.isArray(project.types) ? project.types : [];
const t = types.find(x => x && x.n === unitType && Array.isArray(x.a)) || types.find(x => x && Array.isArray(x.a));
if (!t) return 0;
return Math.round(t.a[0] * project.price[0] * 1e6 / 1e7) * 1e7;
}
export function skillTemplates(skills) {
const _oh = Array.isArray(skills) ? skills : (skills && typeof skills === 'object' ? Object.values(skills) : []);
const _o1j = [];
_oh.forEach((_o1t, i) => {
if (!_o1t || _o1t.kind !== 'templates' || _o1t.enabled === false) return;
const body = parseData(_o1t.data);
const items = _o1t.items || _o1t.templates || body.items || body.templates || [];
items.forEach((t, _o18) => {
if (typeof t === 'string') t = { text: t };
const text = t && (t.text || t.body || t.content);
if (!text) return;
_o1j.push({ id: t.id || ('skill_' + i + '_' + _o18), title: t.title || t.name || ('Mẫu ' + (_o18 + 1)), text, skill: _o1t.name || _o1t.id || 'Mẫu cài thêm' });
});
});
return _o1j;
}
export function isNewLead(c, events, contacted) {
if (!c || Number(c.deleted) || c.source !== 'landing') return false;
if (parseData(c.data).handled) return false;
if (!_o16(c.status)) return false;
if (contacted) return !contacted.has(c.id);
return !(events || []).some(e => e.object_id === c.id && !Number(e.deleted) && (e.type === 'call' || e.type === 'zalo'));
}
function _of(_o1s) { return (_o1s || []).filter(r => !Number(r.done) && !Number(r.deleted)); }
const _ok = (a, _oi) => (a.due_at || 0) - (_oi.due_at || 0);
export function reminderBuckets(reminders, now) {
const [a, _oi] = dayRange(now);
const act = _of(reminders).sort(_ok);
return {
overdue: act.filter(r => r.due_at < a),
today: act.filter(r => r.due_at >= a && r.due_at <= _oi),
upcoming: act.filter(r => r.due_at > _oi),
};
}
export function snooze(r, days, now) {
return { ...r, due_at: Math.max(Number(r.due_at) || 0, now) + days * DAY, notified_at: 0, updated_at: now };
}
function _oq(now) { const _os = new Date(now); return _os.getFullYear() + '-' + _o1l(_os.getMonth() + 1); }
export function stalePolicies(policies, now) {
const _op = _oq(now);
const latest = new Map();
for (const _o1k of policies || []) {
if (Number(_o1k.deleted) || _o1k.status !== 'active') continue;
const _o19 = _o1k.project_id || _o1k.id;
const _o1p = latest.get(_o19);
if (!_o1p || String(_o1k.month || '') > String(_o1p.month || '')) latest.set(_o19, _o1k);
}
return [...latest.values()].filter(_o1k => String(_o1k.month || '') < _op);
}
const _o1 = ['followup', 'custom', 'birthday', 'referral', 'handover'];
export function buildBrief({ customers, events, reminders, policies, now, logic }) {
const _oo = activeCustomers(customers);
const [a, _oi] = dayRange(now);
const act = _of(consent.visibleReminders(reminders, _oo)).filter(r => r.kind !== 'policy_stale').sort(_ok);
const _ox = new Map(), contacted = new Set();
for (const e of events || []) {
if (Number(e.deleted)) continue;
let _o1a = _ox.get(e.object_id); if (!_o1a) _ox.set(e.object_id, _o1a = []); _o1a.push(e);
if (e.type === 'call' || e.type === 'zalo') contacted.add(e.object_id);
}
const _o22 = new Set();
for (const e of events || []) if (!Number(e.deleted) && Number(e.at) >= a) _o22.add(e.object_id);
const _oy = id => (_ox.get(id) || []).slice().sort((x, _o29) => (_o29.at || 0) - (x.at || 0));
const newLeads = _oo.filter(c => isNewLead(c, events, contacted)).sort((x, _o29) => (_o29.created_at || 0) - (x.created_at || 0));
const dueToday = act.filter(r => _o1.includes(r.kind || 'followup') && r.due_at >= a && r.due_at <= _oi);
const _o11 = logic && logic.remind && logic.remind.followupDue;
if (typeof _o11 === 'function') {
const _om = new Set(dueToday.map(r => r.object_id).concat(newLeads.map(c => c.id)));
for (const c of _oo) {
if (_om.has(c.id) || _o22.has(c.id) || !consent.gate(c, 'contact').ok) continue;
let due = false;
try { due = _o11(c, _oy(c.id), now); } catch { due = false; }
if (due) dueToday.push({ id: 'fu_' + c.id, object_id: c.id, kind: 'followup', title: 'Đến hạn gọi chăm sóc', due_at: a, virtual: true });
}
}
return {
newLeads,
dueToday,
overdue: act.filter(r => r.due_at < a),
paymentsSoon: act.filter(r => r.kind === 'payment' && r.due_at >= a && r.due_at <= _oi + 7 * DAY),
meetingsToday: act.filter(r => r.kind === 'meeting' && r.due_at >= a && r.due_at <= _oi),
stalePolicies: [],
};
}
export function normalizePlan(plan) {
plan = plan || {};
const _o1r = plan.steps || plan.schedule || plan.installments || plan.milestones || [];
const steps = _o1r.map((_o1t, i) => {
let pct = _o1t.pct ?? _o1t.percent ?? _o1t.percentage;
if (pct === undefined && _o1t.ratio !== undefined) pct = _o1t.ratio <= 1 ? _o1t.ratio * 100 : _o1t.ratio;
return {
label: _o1t.label || _o1t.name || _o1t.title || ('Đợt ' + (i + 1)),
pct: Number(pct) || 0,
days: Number(_o1t.days ?? _o1t.after_days ?? _o1t.offset_days ?? 0) || 0,
months: Number(_o1t.months ?? _o1t.after_months ?? _o1t.month_offset ?? (typeof _o1t.mo === 'number' ? _o1t.mo : 0)) || 0,
date: _o1t.date || _o1t.due_date || '',
};
});
return { id: plan.id || '', name: plan.name || plan.title || 'Phương án', steps };
}
function toRow(it, i, total, before, _o1y) {
let date = it.date || it.dueDate || it.due || it.due_date || '';
const _o1e = it.due_at ?? it.at;
if (!date && _o1e) date = ymd(_o1e);
if (!date && it.dueYM) {
const [_o29, m] = String(it.dueYM).split('-').map(Number);
const _o1b = new Date(_o29, m, 0).getDate();
date = _o29 + '-' + _o1l(m) + '-' + _o1l(Math.min(_o1y || 1, _o1b));
}
if (date && !/^\d{4}-\d{2}-\d{2}/.test(date)) { const t = parseYmd(date); date = Number.isFinite(t) ? ymd(t) : ''; }
const pct = Number(it.pct ?? it.percent ?? 0);
const amount = Number(it.amount ?? it.money ?? it.value) || (pct ? Math.round(total * pct / 100) : 0);
return {
installment: Number(it.installment || it.no || it.index) || i + 1,
label: it.label || it.name || it.title || ('Đợt ' + (i + 1)),
date, amount: Math.round(amount),
before: Number(it.remind_before_days ?? it.before ?? before),
};
}
export function buildPaymentRows({ total, plan, start, before = 3, logic, project }) {
total = Number(total) || 0;
const _o20 = start || ymd(Date.now());
const _o1z = parseYmd(_o20);
const _o1y = new Date(_o1z).getDate();
const _o1u = logic && logic.pay && logic.pay.schedule;
if (typeof _o1u === 'function') {
const _o23 = [
() => _o1u(project, plan, total, _o20),
() => _o1u({ total, price_total: total, plan, start: _o20, start_at: _o1z, project }),
];
for (const t of _o23) {
try {
const r = t();
let items = Array.isArray(r) ? r : (r && (r.rows || r.items || r.schedule));
if (!Array.isArray(items) || !items.length) continue;
items = items.filter(x => !x.bank);
const _o10 = logic.remind && logic.remind.fromSchedule;
if (typeof _o10 === 'function') {
try {
const _o1s = _o10({ customerId: '_', schedule: items, beforeDays: before });
if (Array.isArray(_o1s) && _o1s.length === items.length && _o1s.every(x => x.due_at)) {
return _o1s.map((x, i) => ({
installment: Number(x.installment) || i + 1,
label: items[i].name || items[i].label || ('Đợt ' + (i + 1)),
date: (/^\d{4}-\d{2}-\d{2}$/.test(items[i].dueDate || '') ? items[i].dueDate : ymdVN(x.due_at)),
amount: Math.round(Number(x.amount) || 0),
before: Number(x.remind_before_days ?? before),
}));
}
} catch { }
}
return items.map((it, i) => toRow(it, i, total, before, _o1y));
} catch { }
}
}
const _o1h = normalizePlan(plan);
const steps = _o1h.steps.length ? _o1h.steps : [{ label: 'Thanh toán', pct: 100, days: 0, months: 0 }];
const _o21 = steps.reduce((_o1t, x) => _o1t + x.pct, 0);
let _oe = 0;
return steps.map((_o1t, i) => {
let amount = Math.round(total * _o1t.pct / 100);
if (i === steps.length - 1 && Math.abs(_o21 - 100) < 0.01) amount = total - _oe;
_oe += amount;
const _o1e = _o1t.date ? parseYmd(_o1t.date) : addMonths(addDays(_o1z, _o1t.days), _o1t.months);
return { installment: i + 1, label: _o1t.label, date: ymd(_o1e), amount, before };
});
}
export function sumRows(rows) { return (rows || []).reduce((_o1t, r) => _o1t + (Number(r.amount) || 0), 0); }
let _od = 0;
export function fallbackId() { return Date.now().toString(36) + (++_od).toString(36) + Math.random().toString(36).slice(2, 8); }
const _o0 = 9 * 3600e3;
export function careReminders({ object_id, name = '', rows = [], handover, birthday, referral, now = Date.now(), newId = fallbackId, project = '' }) {
const _o27 = name ? ' – ' + name : '';
const _oj = (kind, title, due_at, extra = {}, dataExtra = {}) => ({
id: newId(), object_id, kind, title, due_at, remind_before_days: 0, amount: 0, installment: 0,
done: 0, notified_at: 0, data: JSON.stringify({ source: 'care', project, ...dataExtra }),
updated_at: now, deleted: 0, ...extra,
});
const _o1j = [];
for (const r of rows) {
const t = parseYmd(r.date);
if (!Number.isFinite(t)) continue;
_o1j.push(_oj('payment', (r.label || ('Đợt ' + r.installment)) + _o27, t + _o0, {
amount: Number(r.amount) || 0, installment: Number(r.installment) || 0, remind_before_days: Number(r.before) || 0,
}));
}
if (handover && Number.isFinite(parseYmd(handover))) _o1j.push(_oj('handover', 'Bàn giao nhà' + _o27, parseYmd(handover) + _o0, { remind_before_days: 7 }));
const _o1f = nextBirthday(birthday, now);
if (_o1f) _o1j.push(_oj('birthday', 'Sinh nhật' + _o27, _o1f + _o0, { remind_before_days: 1 }, { yearly: 1 }));
if (referral && Number.isFinite(parseYmd(referral))) _o1j.push(_oj('referral', 'Hỏi giới thiệu' + _o27, parseYmd(referral) + _o0));
return _o1j;
}
export function anonymize(c, now = Date.now()) {
return {
...c, name: 'Đã xoá', phone: '', zalo: '', email: '', note: '', tags: '', birthday: '', lead_ref: '',
budget: 0, score: 0, consent: 0, data: JSON.stringify({ erased: 1, erased_at: now }), deleted: 1, updated_at: now,
};
}
function _ow(_os) { const _o1x = parseData(_os.data).status || _os.status; return !_o1x || _o1x === 'pending'; }
export function inboxItems({ customers, events, policies, jobs, ideas, settingsDrafts }) {
const _o1j = [];
for (const c of activeCustomers(customers)) if (isNewLead(c, events)) _o1j.push({ kind: 'lead', ref: c, title: c.name || 'Khách mới', sub: c.phone || '' });
for (const e of events || []) if (e.type === 'zalo_draft' && !Number(e.deleted) && _ow(e)) _o1j.push({ kind: 'zalo', ref: e, title: 'Nháp tin Zalo', sub: String(e.text || '').slice(0, 80) });
for (const _os of settingsDrafts || []) if (_os && !Number(_os.deleted) && _ow(_os)) _o1j.push({ kind: 'zalo', ref: _os, title: 'Nháp tin Zalo', sub: String(_os.text || '').slice(0, 80), fromSettings: true });
for (const _o1k of policies || []) if (!Number(_o1k.deleted) && _o1k.status === 'draft') _o1j.push({ kind: 'policy', ref: _o1k, title: 'Chính sách chờ duyệt', sub: (_o1k.project_id || '') + (_o1k.month ? ' · ' + _o1k.month : '') });
for (const _o18 of jobs || []) if (!Number(_o18.deleted) && _o18.status === 'waiting_approval') _o1j.push({ kind: 'job', ref: _o18, title: _o18.title || 'Việc chờ duyệt', sub: _o18.type || '' });
for (const i of ideas || []) if (!Number(i.deleted) && i.status === 'new') _o1j.push({ kind: 'idea', ref: i, title: i.title || 'Ý tưởng', sub: i.summary ? String(i.summary).slice(0, 80) : (i.source || '') });
return _o1j;
}
