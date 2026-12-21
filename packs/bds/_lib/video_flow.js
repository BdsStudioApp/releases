import { withRules, sourceState, SOURCE_LABEL } from '../../../shared/ai_rules.js';
import { jsonFrom, newsFallback, normalizeNewsPlan, buildWalkPrompt, STATUSES } from './video3.js';
import { sceneSeconds } from './render_plan.js';
export const QUESTION = 'Anh/chị muốn làm video dạng nào?';
export const PAY_LINE = 'Làm video cần dịch vụ AI bên ngoài (Gemini/Flow). Anh/chị tự nạp tiền cho từng dịch vụ theo gói của Google, app không thu thêm.';
export const LINK_GEMINI = 'Chưa nối Gemini – Chủ app vào Cài đặt › Kết nối dán khoá Gemini một lần để AI phân tích, tạo ảnh nhân vật.';
export const NO_NET_TEXT = 'Khoá hiện tại chưa tra được mạng. Anh/chị dán link hoặc tải tài liệu, hoặc tự nhập';
export const NOT_FOUND_TEXT = 'Em chưa tìm được, anh/chị tự nhập giúp em';
export const NO_MAP_TEXT = 'Chưa lấy được bản đồ, anh/chị tải ảnh bản đồ lên hoặc nhập tay';
export const MAP_ASK = 'Đúng khu này chưa?';
export const OLD_SERVER_IMAGE = 'Cần cập nhật máy chủ một lần (Cài đặt › Phiên bản) để Gemini tạo ảnh nhân vật. Trong lúc chờ, anh/chị tải ảnh của mình lên.';
export const KIT_LABEL = 'Thử nghiệm';
export const FLOW_URL = 'https://labs.google/fx/tools/flow';
export const KINDS = [
{ id: 'market', icon: '📈', label: 'Phân tích thị trường',
desc: 'Dán link bài báo → AI phân tích quy hoạch, giá vàng, lãi suất, tín dụng, pháp lý → ý tưởng quay → prompt tổng anh/chị sửa được.' },
{ id: 'map', icon: '🗺️', label: 'Bản đồ quy hoạch, metro',
desc: 'Dán link về khu, tuyến metro, đường mới → AI rút tên địa điểm → bản đồ vẽ từ dữ liệu OpenStreetMap → anh/chị duyệt khu.' },
{ id: 'home', icon: '🏠', label: 'Giới thiệu căn hộ',
desc: 'Nhập thông tin căn + ảnh căn → chọn nhân vật ảo → AI soạn cảnh nhân vật đi dạo trong căn giới thiệu bán (Veo/Flow).' },
];
export const kindById = (id) => KINDS.find((_o12) => _o12.id === id) || null;
const _o6 = { news: 'market', walk: 'home', map: 'map' };
export const kindFromParam = (fn) => (kindById(fn) ? fn : _o6[fn] || '');
export function needGeminiLink(ai) {
if (!ai) return true;
try {
if (typeof ai.availability === 'function') { const _ob = ai.availability() || {}; return _ob.known === false ? false : !_ob.gemini; }
if (typeof ai.connected === 'function') return !ai.connected();
} catch { return false; }
return false;
}
const _ok = (_o1h) => String(_o1h ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const _om = (_o1h, n) => { const _o1u = _ok(_o1h); return _o1u.length > n ? _o1u.slice(0, n - 1).trimEnd() + '…' : _o1u; };
const _oy = (u) => { const _o1h = String(u || '').trim(); try { return new URL(_o1h).protocol === 'https:' ? _o1h.slice(0, 1000) : ''; } catch { return ''; } };
const fold = (_o1h) => String(_o1h ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
const RULES_VIDEO = 'Không khuyên đầu tư, không hứa tăng giá, không giật tít ("x2", "đón sóng", "cơ hội vàng", "mua ngay", "vay ngay"). Tin tài chính chỉ giải thích chính sách: KHÔNG làm ví dụ tính trả góp/tiền lãi, KHÔNG so sánh lãi vay theo tên từng ngân hàng, KHÔNG khuyên vay. Hạ tầng chưa xong ghi "theo quy hoạch" hoặc "dự kiến".';
export const FACTORS = [['quy_hoach', 'Quy hoạch'], ['gia_vang', 'Giá vàng'], ['lai_suat', 'Lãi suất'], ['tin_dung', 'Tín dụng'], ['phap_ly', 'Pháp lý']];
export function buildMarketPrompt({ input = '', numbers = 'link', today = '' } = {}) {
return withRules([
`Phân tích thị trường bất động sản để làm video dọc TikTok/Reels 45–75 giây${today ? ' (hôm nay ' + today + ')' : ''} từ nội dung sau:`,
_ok(input).slice(0, 3000),
'Bước 1: phân tích yếu tố ảnh hưởng BĐS trong nội dung: quy hoạch, giá vàng, lãi suất, tín dụng, pháp lý (yếu tố nào không có trong nguồn thì bỏ, không đoán).',
numbers === 'fresh'
? 'Số liệu: tra Google lấy số MỚI NHẤT cho từng yếu tố, mỗi số kèm link nguồn ("source") và tháng ("month", dạng 11/2026).'
: 'Số liệu: CHỈ dùng số có trong link/nội dung trên, mỗi số kèm link nguồn và tháng. Không đọc được link thì nói rõ, để trống – không lấy số ở nơi khác.',
'Bước 2: 2–4 ý tưởng quay video (tiêu đề ≤ 60 ký tự + góc kể).',
'Bước 3: dàn cảnh 5–8 cảnh: "text" chữ trên hình, "say" lời đọc ≤ 15 chữ (≈ 4 giây). Cảnh cuối là 3 câu kiểm tra thông tin.',
RULES_VIDEO,
'Trả về DUY NHẤT JSON: {"title":"","summary":"","status":"existing|construction|approved|planned|draft",' +
'"factors":[{"id":"quy_hoach|gia_vang|lai_suat|tin_dung|phap_ly","name":"","effect":"","source":"https://…"}],' +
'"ideas":[{"title":"","angle":""}],"facts":[{"label":"","text":"","source":"https://…","month":""}],' +
'"scenes":[{"kind":"hook|stat|compare|timeline|media|checklist","text":"","say":""}],"sources":[{"name":"","url":"https://…"}]}',
].filter(Boolean).join('\n'));
}
function _o18(_or) {
if (!_or) return null;
const label = _om(_or.label, 60), source = _oy(_or.source), by = _or.by === 'sale' ? 'sale' : '';
const text = by || source ? _om(_or.text, 80) : '';
if (!label && !_ok(_or.text)) return null;
return { label: label || _om(_or.text, 60), text, source, month: _om(_or.month, 12), by };
}
export const factLabel = (_or) => SOURCE_LABEL[sourceState({ value: _or && _or.text, source: _or && _or.source, by: _or && _or.by })];
export function parseMarket(text, { input = '' } = {}) {
const _o19 = jsonFrom(text);
if (!_o19 || !Array.isArray(_o19.scenes) || !_o19.scenes.length) {
const fb = newsFallback({ input });
return { ...fb, fn: 'news', factors: [], ideas: [], facts: [], fallback: true };
}
const plan = normalizeNewsPlan(_o19, { input });
const factors = (Array.isArray(_o19.factors) ? _o19.factors : []).map((x) => (x && _ok(x.name) ? { id: FACTORS.some(([_o12]) => _o12 === x.id) ? x.id : '', name: _om(x.name, 40), effect: _om(x.effect, 200), source: _oy(x.source) } : null)).filter(Boolean).slice(0, 8);
const ideas = (Array.isArray(_o19.ideas) ? _o19.ideas : []).map((x) => (x && _ok(x.title) ? { title: _om(x.title, 90), angle: _om(x.angle, 200) } : null)).filter(Boolean).slice(0, 5);
const facts = (Array.isArray(_o19.facts) ? _o19.facts : []).map(_o18).filter(Boolean).slice(0, 12);
return { ...plan, factors, ideas, facts };
}
export function groundingResult(r) {
if (!r || typeof r !== 'object' || !Array.isArray(r.sources)) return { ok: false, reason: 'old_server' };
const sources = r.sources.map((_o1h) => (_o1h && _oy(_o1h.url) ? { name: _om(_o1h.title || _o1h.name || new URL(_o1h.url).hostname, 80), url: _oy(_o1h.url) } : null)).filter(Boolean);
return { ok: true, text: String(r.text || ''), sources };
}
export function groundingError(e) {
if (!e || typeof e !== 'object') return '';
if (e.code === 'NO_GROUNDING') return 'no_grounding';
if (e.missingAction === true || e.code === 'UNKNOWN_ACTION') return 'old_server';
if (e.code === 'BAD_INPUT' && /không được hỗ trợ|not supported|unknown action|grounding/i.test(String(e.serverMessage || e.message || ''))) return 'old_server';
return '';
}
export function buildMapPrompt({ input = '', today = '' } = {}) {
return withRules([
`Đây là yêu cầu làm video giới thiệu một khu vực hoặc tuyến (quy hoạch, metro, đường mới)${today ? ' – hôm nay ' + today : ''}:`,
_ok(input).slice(0, 3000),
firstUrl(input) && slugTopic(firstUrl(input)) ? 'Chủ đề theo tiêu đề trong đường link (không dấu, tự thêm dấu tiếng Việt đúng): ' + slugTopic(firstUrl(input)) + '. Chỉ dùng tên địa điểm nêu trong chủ đề/nội dung này.' : '',
'Rút ra tên địa điểm cụ thể (tên phường/xã, quận/huyện, ga, nút giao, đầu tuyến – cuối tuyến) có trong nguồn để app tra toạ độ trên OpenStreetMap. Tên phải đủ để tìm được (vd "Ga Văn Cao, Hà Nội"). Không có trong nguồn thì không thêm.',
'mode = "route" nếu là một tuyến (metro, đường, cầu) – khi đó "route" là các điểm theo thứ tự trên tuyến; còn lại mode = "area".',
'Tóm tắt 1–2 câu (nguồn, ngày); trạng thái công trình: existing / construction / approved / planned / draft.',
RULES_VIDEO,
'Trả về DUY NHẤT JSON: {"mode":"area|route","title":"","summary":"","status":"","places":["tên địa điểm"],"route":["điểm theo thứ tự"],"source":"https://…"}',
].filter(Boolean).join('\n'));
}
export function splitPlaces(text) {
const _o1l = new Set();
return String(text || '').split(/[;\n]+/).map((x) => _om(x, 80)).filter((x) => { const _o12 = fold(x); if (!x || _o1l.has(_o12)) return false; _o1l.add(_o12); return true; }).slice(0, 12);
}
export function parseMapExtract(text) {
const _o19 = mapRoot(jsonLoose(text) || salvageMap(text));
const list = (_ob) => splitPlaces(placeNames(_ob).join('\n'));
return { mode: _o19.mode === 'route' ? 'route' : 'area', title: _om(_o19.title, 90), summary: _om(_o19.summary, 400), status: STATUSES[_o19.status] ? _o19.status : 'existing',
places: list(_o1e(_o19, _o7)), route: list(_o1e(_o19, _o9)), source: _oy(_o19.source) };
}
export function firstUrl(input) {
const m = String(input || '').match(/https?:\/\/[^\s<>"'`]+/i);
return m ? m[0].replace(/[),.;:!?»”’]+$/, '') : '';
}
export function pastedArticle(input) {
const t = pastedText(input);
if (t.length < 300) return null;
const _ot = t.split(/(?<=[.!?])\s+/)[0] || '';
return { url: firstUrl(input), title: _ot.slice(0, 200), description: '', text: t.slice(0, 20000) };
}
export const pastedText = (input) => _ok(String(input || '').replace(/https?:\/\/[^\s<>"'`]+/gi, ' '));
const _o7 = ['places', 'locations', 'dia_diem', 'diem', 'points', 'landmarks'];
const _o9 = ['route', 'tuyen', 'waypoints', 'route_points', 'path'];
const _o0 = ['areas', 'khu_vuc', 'wards'];
const _o5 = ['name', 'ten', 'place', 'label', 'title', 'dia_diem', 'location', 'address', 'dia_chi', 'point', 'diem'];
const _o1e = (_o19, keys) => { for (const _o12 of keys) { const _o1u = _o19 && _o19[_o12]; if (_o1u != null && _o1u !== '' && !(Array.isArray(_o1u) && !_o1u.length)) return _o1u; } return undefined; };
export function mapRoot(_o19) {
let x = _o19;
for (let i = 0; i < 3 && x && typeof x === 'object'; i++) {
if (Array.isArray(x)) { if (x.length && x.every((y) => typeof y === 'string' || (y && typeof y === 'object' && _o1e(y, _o5) && !_o1e(y, _o7)))) return { places: x }; x = x.find((y) => y && typeof y === 'object') || null; continue; }
if (_o1e(x, _o7) !== undefined || _o1e(x, _o9) !== undefined) return x;
const _o10 = ['data', 'result', 'map', 'video', 'output', 'response', 'json'].map((_o12) => x[_o12]).find((_o1u) => _o1u && typeof _o1u === 'object');
if (!_o10) return x;
x = _o10;
}
return x && typeof x === 'object' && !Array.isArray(x) ? x : {};
}
export function placeNames(_o1u, depth = 0) {
if (_o1u == null || depth > 3) return [];
if (typeof _o1u === 'string' || typeof _o1u === 'number') return String(_o1u).split(/\s*(?:→|⟶|➝|➔|->|=>|–>|—>|\n|;|\s\|\s)\s*/).map((x) => _ok(x.replace(/^\s*(?:[-–•*]|\d{1,2}[.)])\s*/, ''))).filter(Boolean);
if (Array.isArray(_o1u)) return _o1u.flatMap((x) => placeNames(x, depth + 1));
if (typeof _o1u === 'object') {
const n = _o1e(_o1u, _o5);
if (n != null && typeof n !== 'object') { const city = _ok(_o1u.city || _o1u.province || _o1u.tinh || _o1u.thanh_pho || ''); const _o17 = _ok(String(n)); return [city && !fold(_o17).includes(fold(city)) ? _o17 + ', ' + city : _o17]; }
const _oq = [_o1u.from ?? _o1u.start ?? _o1u.diem_dau ?? _o1u.tu, _o1u.via ?? _o1u.waypoints ?? _o1u.qua, _o1u.to ?? _o1u.end ?? _o1u.diem_cuoi ?? _o1u.den];
if (_oq.some((x) => x != null)) return _oq.flatMap((x) => placeNames(x, depth + 1));
return Object.values(_o1u).flatMap((x) => (typeof x === 'string' || Array.isArray(x) ? placeNames(x, depth + 1) : []));
}
return [];
}
export function jsonLoose(text) {
const _o11 = jsonFrom(text); if (_o11) return _o11;
const _o1i = String(text == null ? '' : text);
const _os = _o1i.match(/```(?:json)?\s*([\s\S]*?)(?:```|$)/i);
let _o1h = _os ? _os[1] : _o1i;
const _ob = _o1h.search(/[{[]/); if (_ob < 0) return null;
_o1h = _o1h.slice(_ob).replace(/[“”]/g, '"');
let _o1a = '', inStr = false, esc = false; const _o1q = [];
for (const _oi of _o1h) {
if (inStr) {
if (esc) { esc = false; _o1a += _oi; continue; }
if (_oi === '\\') { esc = true; _o1a += _oi; continue; }
if (_oi === '"') { inStr = false; _o1a += _oi; continue; }
_o1a += _oi === '\n' ? '\\n' : _oi === '\r' ? '' : _oi === '\t' ? ' ' : _oi; continue;
}
if (_oi === '"') { inStr = true; _o1a += _oi; continue; }
if (_oi === '{' || _oi === '[') _o1q.push(_oi === '{' ? '}' : ']');
else if (_oi === '}' || _oi === ']') { _o1q.pop(); _o1a += _oi; if (!_o1q.length) break; continue; }
_o1a += _oi;
}
if (esc) _o1a = _o1a.slice(0, -1);
if (inStr) _o1a += '"';
_o1a = _o1a.replace(/,\s*$/, '').replace(/"\s*:\s*$/, '": null').replace(/,\s*"[^"]*"\s*$/, '');
_o1a += _o1q.reverse().join('');
_o1a = _o1a.replace(/,(\s*[}\]])/g, '$1');
try { const r = JSON.parse(_o1a); return r && typeof r === 'object' ? r : null; } catch { return null; }
}
const _o1 = /(Hà Nội|TP\.? ?HCM|Hồ Chí Minh|Hải Phòng|Đà Nẵng|Cần Thơ|Huế|Bắc Ninh|Hưng Yên|Quảng Ninh|Khánh Hòa|Đồng Nai|Bình Dương|Long An|Vĩnh Phúc|Thái Nguyên|Nghệ An|Thanh Hóa|Lâm Đồng|Ninh Bình)/;
export function addCity(names, hint) {
const h = String(hint || '').normalize('NFC');
let m = h.match(_o1), city = m ? (/HCM|Hồ Chí Minh/.test(m[1]) ? 'TP. Hồ Chí Minh' : m[1]) : '';
if (!city) { const _or = fold(h); const _ou = _oa.find(([_o12]) => _or.includes(_o12)); city = _ou ? _ou[1] : ''; }
if (!city) return names;
return (names || []).map((n) => (/,/.test(n) || _o1.test(n) ? n : n + ', ' + city));
}
export function salvageMap(text) {
const _o1h = String(text == null ? '' : (typeof text === 'object' ? JSON.stringify(text) : text));
const _o19 = {};
const _o1r = (_o12) => { const m = _o1h.match(new RegExp('"' + _o12 + '"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"')); if (!m) return ''; try { return JSON.parse('"' + m[1] + '"'); } catch { return m[1]; } };
const _od = (_o12) => {
const m = _o1h.match(new RegExp('"' + _o12 + '"\\s*:\\s*\\[([^\\]]*)(\\]|$)')); if (!m) return [];
const _o1g = /\{/.test(m[1]) ? /"(?:name|ten|place|label|location|address)"\s*:\s*"((?:[^"\\]|\\.)*)"/g : /"((?:[^"\\]|\\.)*)"/g;
return [...m[1].matchAll(_o1g)].map((x) => { try { return JSON.parse('"' + x[1] + '"'); } catch { return x[1]; } });
};
for (const _o12 of ['mode', 'title', 'summary', 'status', 'source']) { const _o1u = _o1r(_o12); if (_o1u) _o19[_o12] = _o1u; }
for (const _o12 of ['places', 'route']) { const _o1u = _od(_o12); if (_o1u.length) _o19[_o12] = _o1u; else { const t = _o1r(_o12); if (t) _o19[_o12] = t; } }
return _o19;
}
export function slugTopic(url) {
let _o1d = '';
try { _o1d = new URL(String(url || '')).pathname; } catch { return ''; }
const _o1m = decodeURIComponent(_o1d.split('/').filter(Boolean).sort((_ob, _oe) => _oe.length - _ob.length)[0] || '');
return _ok(_o1m.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[-_]?\d{6,}$/, '').replace(/[-_+]+/g, ' ')).slice(0, 200);
}
export function buildPlacesPrompt({ input = '' } = {}) {
const url = firstUrl(input), note = pastedText(input), topic = slugTopic(url);
return withRules([
'Nhiệm vụ DUY NHẤT: liệt kê tên địa điểm tra được trên bản đồ (OpenStreetMap) cho video về khu vực/tuyến dưới đây.',
note ? 'Nội dung anh/chị gõ/dán: ' + note.slice(0, 6000) : '',
topic ? 'Chủ đề (lấy từ đường link ' + url + ', có thể viết không dấu – tự thêm dấu tiếng Việt đúng): ' + topic : '',
'Chỉ lấy nơi CÓ NÊU trong nội dung/chủ đề: phường/xã, quận/huyện, tỉnh/thành, cầu, sông, nút giao, ga, đầu – cuối tuyến. Mỗi tên kèm tỉnh/thành, vd "cầu Nhật Tân, Hà Nội". Tối đa 10 nơi. Là tuyến (đường, metro, cầu) thì mode "route" và route là các điểm theo thứ tự.',
'Trả về DUY NHẤT JSON ngắn: {"mode":"area|route","title":"","places":["…"],"route":["…"]}',
].filter(Boolean).join('\n'));
}
const _o2 = /(Hà Nội|TP\.? ?HCM|TP\.? Hồ Chí Minh|Thành phố Hồ Chí Minh|Hải Phòng|Đà Nẵng|Cần Thơ|Huế|Bắc Ninh|Hưng Yên|Quảng Ninh|Khánh Hòa|Khánh Hoà|Đồng Nai|Bình Dương|Long An|Bà Rịa[ -–]Vũng Tàu|Vĩnh Phúc|Phú Thọ|Thái Nguyên|Nghệ An|Thanh Hóa|Thanh Hoá|Lâm Đồng|Ninh Bình)/;
const _oa = [['ha noi', 'Hà Nội'], ['tp hcm', 'TP. Hồ Chí Minh'], ['ho chi minh', 'TP. Hồ Chí Minh'], ['hai phong', 'Hải Phòng'], ['da nang', 'Đà Nẵng'], ['can tho', 'Cần Thơ'], ['bac ninh', 'Bắc Ninh'], ['hung yen', 'Hưng Yên'], ['quang ninh', 'Quảng Ninh'], ['dong nai', 'Đồng Nai'], ['binh duong', 'Bình Dương'], ['long an', 'Long An']];
const _o4 = /\b(cầu|sông|xã|phường|quận|huyện|thị xã|ga|nút giao|đê|đường|phố|khu đô thị|sân bay|cảng)\s+((?:[A-ZĐÀ-Ỹ][\p{L}\d]*\s?){1,4})/gu;
export function localPlaces({ input = '' } = {}) {
const _og = pastedText(input).normalize('NFC');
const _oj = _og.match(_o2);
const city = _oj ? (/HCM|Hồ Chí Minh/.test(_oj[1]) ? 'TP. Hồ Chí Minh' : _oj[1]) : '';
const _o1a = [];
for (const m of _og.matchAll(_o4)) {
const name = _ok(m[2]).replace(/\s+(và|của|với|đến|tới|thuộc|tại)$/i, '');
if (!name || name.length < 2 || _o2.test(name)) continue;
_o1a.push(_ok(m[1] + ' ' + name) + (city ? ', ' + city : ''));
if (_o1a.length >= 24) break;
}
const list = splitPlaces(_o1a.join('\n')).slice(0, 10);
const _o1o = () => { const _or = ' ' + fold(slugTopic(firstUrl(input))) + ' '; const _ou = _oa.find(([_o12]) => _or.includes(' ' + _o12 + ' ')); return _ou ? _ou[1] : ''; };
if (!list.length && (city || _o1o())) list.push(city || _o1o());
return list;
}
export function mapScenes({ title = '', places = [], mode = 'area', status = 'existing' } = {}) {
const t = _om(title, 80) || (places[0] && places[0].name) || 'Khu vực';
const _o1f = status && status !== 'existing' ? ' (theo quy hoạch)' : '';
const _o1a = [{ kind: 'intro', text: t + _o1f, say: _om(`${t}${_o1f}, cùng xem trên bản đồ.`, 90) }];
places.slice(0, 8).forEach((_o1b, i) => _o1a.push({ kind: 'place', text: _o1b.name, say: mode === 'route' ? (i === 0 ? `Điểm đầu tuyến: ${_o1b.name}.` : `Tiếp theo: ${_o1b.name}.`) : `${_o1b.name}.` }));
_o1a.push({ kind: 'outro', text: 'Theo dõi để cập nhật quy hoạch', say: 'Theo dõi kênh để cập nhật thông tin quy hoạch mới.' });
return _o1a;
}
const _o8 = [['living', 'phòng khách'], ['kitchen', 'bếp'], ['bedroom', 'phòng ngủ'], ['balcony', 'ban công']];
export function buildHomePrompt({ info = '', character = null, photos = 0 } = {}) {
return withRules([
'Soạn video dọc 9:16 giới thiệu BÁN một căn hộ: một nhân vật ảo đi dạo trong căn và nói với người xem. Thông tin căn sale nhập (gộp một ô):',
_ok(info).slice(0, 2000),
photos ? `Có ${photos} ảnh căn kèm theo – chỉ mô tả những gì thấy trong ảnh.` : 'Không có ảnh căn – mô tả chung, không bịa chi tiết nội thất.',
character && _ok(character.lock_en) ? `Nhân vật (giữ đúng ngoại hình): ${_ok(character.lock_en)}` : '',
'Tự phân tích thông tin (diện tích, số phòng, hướng, giá…) và đưa vào lời thoại tiếng Việt; số nào sale không ghi thì KHÔNG thêm.',
'Dàn 3–5 cảnh ≤ 8 giây: mỗi cảnh "say" lời thoại tiếng Việt ≤ 20 chữ và "prompt" câu lệnh tiếng Anh cho Veo/Flow (nhân vật đi dạo, phòng nào, máy quay), cảnh chung không chữ trên hình, không logo.',
'Không hứa tăng giá, không cam kết lợi nhuận.',
'Trả về DUY NHẤT JSON: {"summary":"","scenes":[{"room":"living|kitchen|bedroom|balcony","say":"","prompt":""}]}',
].filter(Boolean).join('\n'));
}
const _o1v = { living: 'living', kitchen: 'kitchen', bedroom: 'bedroom', balcony: 'balcony' };
function _ox(extra, character, room) {
const _of = buildWalkPrompt({ desc: '', action: _o1v[room] || 'living', seconds: 8, character });
return extra ? _of.prompt.replace(/\nSTYLE:/, `\nACTION: ${_ok(extra).slice(0, 500)}.\nSTYLE:`) : _of.prompt;
}
function _ow(info) {
const _o1h = _ok(info);
const _o1e = (_o1g) => { const m = _o1h.match(_o1g); return m ? _ok(m[0]) : ''; };
return { area: _o1e(/\d+(?:[.,]\d+)?\s*m(?:2|²)/i), rooms: _o1e(/\d+\s*(?:PN|phòng ngủ|N\b)/i), price: _o1e(/\d+(?:[.,]\d+)?\s*(?:tỷ|triệu)(?:\s*\d+)?/i), dir: _o1e(/hướng\s+[A-Za-zÀ-ỹ ]{2,20}?(?=[,.;]|$)/i) };
}
export function parseHome(text, { info = '', character = null } = {}) {
const _o19 = jsonFrom(text);
const _o1k = (_o19 && Array.isArray(_o19.scenes) ? _o19.scenes : []).map((x) => (x && _ok(x.say) && _ok(x.prompt) ? { room: _o1v[x.room] ? x.room : 'living', say: _om(x.say, 160), extra: _om(x.prompt, 500) } : null)).filter(Boolean).slice(0, 6);
if (_o1k.length) return { summary: _om(_o19.summary, 300), scenes: _o1k.map((_o1h) => ({ kind: 'room', text: (_o8.find(([_o12]) => _o12 === _o1h.room) || _o8[0])[1], say: _o1h.say, prompt: _ox(_o1h.extra, character, _o1h.room), seconds: 8 })) };
const _oe = _ow(info);
const _ot = ['Chào anh/chị chị, mời xem căn hộ', _oe.rooms, _oe.area].filter(Boolean).join(' ') + '.';
const _o1j = [_ot, _oe.dir ? `Phòng khách sáng, ${_oe.dir}.` : 'Phòng khách rộng, đón nắng tự nhiên.', 'Bếp gọn, tiện nấu nướng.', _oe.price ? `Giá bán ${_oe.price}, liên hệ để xem nhà.` : 'Liên hệ để nhận giá và lịch xem nhà.'];
const rooms = ['living', 'living', 'kitchen', 'balcony'];
return { summary: _om(info, 300), fallback: true, scenes: _o1j.map((say, i) => ({ kind: 'room', text: (_o8.find(([_o12]) => _o12 === rooms[i]) || _o8[0])[1], say, prompt: _ox('', character, rooms[i]), seconds: 8 })) };
}
export function buildCharImagePrompt({ lock_en = '', name = '' } = {}) {
return withRules([
'Create ONE photorealistic portrait image of a fictional person (not a real, famous or existing person) to be used as a consistent presenter in real-estate videos.',
`CHARACTER${name ? ` ("${_ok(name).slice(0, 40)}")` : ''}: ${_ok(lock_en).slice(0, 1200)}`,
'Vertical 9:16, half-body, friendly expression, plain light studio background, soft even lighting, natural skin texture.',
'AVOID: no text, no logos, no watermark, no extra people, no distorted hands or face.',
].join('\n'));
}
export function imageOldServer(e) {
return !!e && typeof e === 'object' && (e.missingAction === true || e.code === 'UNKNOWN_ACTION' || (e.code === 'BAD_INPUT' && /không được hỗ trợ|not supported|unknown action/i.test(String(e.serverMessage || e.message || ''))));
}
export const imageErrorText = (e) => (imageOldServer(e) ? OLD_SERVER_IMAGE : String((e && (e.userMessage || e.message)) || 'Chưa tạo được ảnh – thử lại sau.'));
export function imageDataUrl(r) {
if (!r || !/^image\/(png|jpeg|webp)$/.test(String(r.mime || '')) || typeof r.b64 !== 'string' || !/^[A-Za-z0-9+/=\s]+$/.test(r.b64)) return '';
return 'data:' + r.mime + ';base64,' + r.b64.replace(/\s+/g, '');
}
export function buildMasterPrompt({ kind = 'market', title = '', idea = null, scenes = [], character = null, summary = '' } = {}) {
const _o12 = kindById(kind) || KINDS[0];
return [
`VIDEO: ${_o12.label} – ${_ok(title) || 'chưa có tiêu đề'}`,
'Khung: dọc 9:16 (TikTok/Reels), 30–75 giây, ghép bằng CapCut.',
idea && _ok(idea.title) ? `Ý tưởng: ${_ok(idea.title)}${idea.angle ? ' – ' + _ok(idea.angle) : ''}` : '',
_ok(summary) ? `Tóm tắt: ${_ok(summary)}` : '',
character ? `Nhân vật: ${_ok(character.name) || 'nhân vật ảo'}${_ok(character.lock_en) ? ' – ' + _ok(character.lock_en) : ''}` : 'Nhân vật: không (faceless – giọng đọc + bản đồ/ảnh, không người).',
'Cảnh:',
...scenes.map((_o1h, i) => `${i + 1}. ${_ok(_o1h.text).replace(/\n/g, ' / ')}${_o1h.say ? ' — lời đọc: "' + _ok(_o1h.say) + '"' : ''}`),
'Quy tắc: mọi số có nguồn; không hứa tăng giá; hạ tầng chưa xong ghi "theo quy hoạch"; ảnh/clip AI chỉ cảnh chung, khi đăng bật nhãn nội dung AI của nền tảng.',
].filter(Boolean).join('\n');
}
const _o1c = (n, w = 2) => String(n).padStart(w, '0');
export function srtTime(sec) {
const _o16 = Math.max(0, Math.round(Number(sec || 0) * 1000));
return `${_o1c(Math.floor(_o16 / 3600000))}:${_o1c(Math.floor(_o16 / 60000) % 60)}:${_o1c(Math.floor(_o16 / 1000) % 60)},${_o1c(_o16 % 1000, 3)}`;
}
export function timeline(scenes = []) {
let t = 0;
return scenes.map((_o1h, i) => { const _on = sceneSeconds(_o1h); const x = { i, start: Math.round(t * 1000) / 1000, end: Math.round((t + _on) * 1000) / 1000, seconds: _on }; t += _on; return x; });
}
export function buildSrt(scenes = []) {
const _o1s = timeline(scenes);
let n = 0;
return scenes.map((_o1h, i) => (_ok(_o1h.say) ? `${++n}\n${srtTime(_o1s[i].start)} --> ${srtTime(_o1s[i].end)}\n${_ok(_o1h.say)}\n` : '')).filter(Boolean).join('\n');
}
const csvCell = (_o1u) => '"' + String(_o1u ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' / ') + '"';
export function sceneCsv(scenes = [], { clips = {} } = {}) {
const _o1s = timeline(scenes);
return ['STT,Bắt đầu,Kết thúc,Giây,Chữ trên hình,Lời đọc,Tệp',
...scenes.map((_o1h, i) => [i + 1, csvCell(srtTime(_o1s[i].start)), csvCell(srtTime(_o1s[i].end)), String(_o1s[i].seconds), csvCell(_ok(_o1h.text)), csvCell(_ok(_o1h.say)), csvCell(clips[i] || '')].join(','))].join('\n') + '\n';
}
const _o15 = (_o1u) => String(_o1u ?? '').replace(/\|/g, '/').replace(/\r?\n/g, ' ');
export function sceneMd(scenes = [], { title = '', clips = {} } = {}) {
const _o1s = timeline(scenes);
const _ov = (x) => srtTime(x).slice(0, 8);
return [`# ${_ok(title) || 'Bộ mảnh video'}`, '', `Nhãn: ${KIT_LABEL} – ghép bằng CapCut theo thứ tự dưới.`, '',
'| STT | Thời gian | Chữ trên hình | Lời đọc | Tệp |', '|---|---|---|---|---|',
...scenes.map((_o1h, i) => `| ${i + 1} | ${_ov(_o1s[i].start)} – ${_ov(_o1s[i].end)} | ${_o15(_ok(_o1h.text))} | ${_o15(_ok(_o1h.say))} | ${_o15(clips[i] || '')} |`), ''].join('\n');
}
export const CAPCUT_GUIDE = [
'1. Giải nén bộ mảnh, mở CapCut → Dự án mới → khung 9:16.',
'2. Thêm clip/ảnh (canh_XX.mp4, ban_do.png, nhan_vat.png) theo đúng thứ tự trong thu_tu_canh.csv.',
'3. Thu âm lời đọc theo loi_doc_canh_XX.txt (hoặc dùng giọng đọc của CapCut) và đặt dưới từng cảnh.',
'4. Văn bản → Nhập phụ đề → chọn phu_de.srt; chỉnh cỡ chữ cho dễ đọc trên điện thoại.',
'5. Xem lại, xuất video 1080p; khi đăng bật nhãn "Nội dung do AI tạo" của nền tảng nếu có ảnh/clip AI.',
];
const _op = (_o1h) => new TextEncoder().encode(String(_o1h));
export function kitFiles({ title = '', scenes = [], master = '', sources = [], images = [], clips = [] } = {}) {
const files = [];
const _o1t = new Set();
const add = (name, bytes) => { let n = name, _o12 = 2; while (_o1t.has(n)) n = name.replace(/(\.[^.]+)$/, `_${_o12++}$1`); _o1t.add(n); files.push({ name: n, bytes }); return n; };
const _ol = {};
const _o14 = [];
for (const _oh of clips) {
if (!_oh) continue;
if (_oh.bytes && _oh.bytes.length) _ol[_oh.scene] = add(`canh_${_o1c((_oh.scene || 0) + 1)}${(/\.\w{2,4}$/.exec(_oh.name || '') || ['.mp4'])[0].toLowerCase()}`, _oh.bytes);
else if (_oy(_oh.url)) { _o14.push(`Cảnh ${(_oh.scene || 0) + 1}: ${_oy(_oh.url)}`); _ol[_oh.scene] = _ol[_oh.scene] || 'link_clip.txt'; }
}
for (const _oz of images) if (_oz && _oz.bytes && _oz.bytes.length) add(_oz.name, _oz.bytes);
scenes.forEach((_o1h, i) => add(`loi_doc_canh_${_o1c(i + 1)}.txt`, _op(_ok(_o1h.say) + '\n')));
add('loi_doc_tat_ca.txt', _op(scenes.map((_o1h, i) => `${i + 1}. ${_ok(_o1h.say)}`).join('\n') + '\n'));
add('phu_de.srt', _op(buildSrt(scenes)));
add('thu_tu_canh.csv', _op('﻿' + sceneCsv(scenes, { clips: _ol })));
add('thu_tu_canh.md', _op(sceneMd(scenes, { title, clips: _ol })));
add('HUONG_DAN_CAPCUT.txt', _op(`${_ok(title)} – bộ mảnh (${KIT_LABEL})\n\n${CAPCUT_GUIDE.join('\n')}\n`));
if (_ok(master)) add('prompt_tong.txt', _op(String(master).trim() + '\n'));
if (_o14.length) add('link_clip.txt', _op(_o14.join('\n') + '\n'));
const _o1p = (sources || []).filter((_o1h) => _o1h && _oy(_o1h.url));
if (_o1p.length) add('nguon.txt', _op(_o1p.map((_o1h) => `${_ok(_o1h.name) || 'Nguồn'}: ${_oy(_o1h.url)}`).join('\n') + '\n'));
return files;
}
export function kitName(title) {
const _o1h = fold(title).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 50);
return 'bo_manh_' + (_o1h || 'video') + '.zip';
}
let _o3 = null;
export function crc32(bytes) {
if (!_o3) { _o3 = new Uint32Array(256); for (let n = 0; n < 256; n++) { let _oh = n; for (let _o12 = 0; _o12 < 8; _o12++) _oh = _oh & 1 ? 0xedb88320 ^ (_oh >>> 1) : _oh >>> 1; _o3[n] = _oh >>> 0; } }
let _oh = 0xffffffff;
for (let i = 0; i < bytes.length; i++) _oh = _o3[(_oh ^ bytes[i]) & 0xff] ^ (_oh >>> 8);
return (_oh ^ 0xffffffff) >>> 0;
}
function _oo(_on = new Date()) {
return { time: (_on.getHours() << 11) | (_on.getMinutes() << 5) | (_on.getSeconds() >> 1), date: ((Math.max(1980, _on.getFullYear()) - 1980) << 9) | ((_on.getMonth() + 1) << 5) | _on.getDate() };
}
export function zipStore(files, { date = new Date() } = {}) {
const { time, date: dd } = _oo(date);
const parts = [], central = [];
let off = 0;
for (const _or of files) {
const name = _op(_or.name), data = _or.bytes instanceof Uint8Array ? _or.bytes : _op(_or.bytes || ''), crc = crc32(data);
const _o13 = new DataView(new ArrayBuffer(30));
_o13.setUint32(0, 0x04034b50, true); _o13.setUint16(4, 20, true); _o13.setUint16(6, 0x0800, true); _o13.setUint16(8, 0, true);
_o13.setUint16(10, time, true); _o13.setUint16(12, dd, true); _o13.setUint32(14, crc, true); _o13.setUint32(18, data.length, true); _o13.setUint32(22, data.length, true);
_o13.setUint16(26, name.length, true); _o13.setUint16(28, 0, true);
parts.push(new Uint8Array(_o13.buffer), name, data);
const _oi = new DataView(new ArrayBuffer(46));
_oi.setUint32(0, 0x02014b50, true); _oi.setUint16(4, 20, true); _oi.setUint16(6, 20, true); _oi.setUint16(8, 0x0800, true); _oi.setUint16(10, 0, true);
_oi.setUint16(12, time, true); _oi.setUint16(14, dd, true); _oi.setUint32(16, crc, true); _oi.setUint32(20, data.length, true); _oi.setUint32(24, data.length, true);
_oi.setUint16(28, name.length, true); _oi.setUint32(42, off, true);
central.push(new Uint8Array(_oi.buffer), name);
off += 30 + name.length + data.length;
}
const cdSize = central.reduce((_ob, _oe) => _ob + _oe.length, 0);
const end = new DataView(new ArrayBuffer(22));
end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, off, true);
const _oc = [...parts, ...central, new Uint8Array(end.buffer)];
const _o1a = new Uint8Array(_oc.reduce((_ob, _oe) => _ob + _oe.length, 0));
let _o1b = 0; for (const _ob of _oc) { _o1a.set(_ob, _o1b); _o1b += _ob.length; }
return _o1a;
}
export function unzipStore(zip) {
const _o1u = new DataView(zip.buffer, zip.byteOffset, zip.byteLength), _o1a = [];
let _o1b = 0;
while (_o1b + 30 <= zip.length && _o1u.getUint32(_o1b, true) === 0x04034b50) {
const _o1n = _o1u.getUint32(_o1b + 18, true), nl = _o1u.getUint16(_o1b + 26, true), xl = _o1u.getUint16(_o1b + 28, true);
const name = new TextDecoder().decode(zip.slice(_o1b + 30, _o1b + 30 + nl));
const bytes = zip.slice(_o1b + 30 + nl + xl, _o1b + 30 + nl + xl + _o1n);
if (crc32(bytes) !== _o1u.getUint32(_o1b + 14, true)) throw new Error('CRC sai: ' + name);
_o1a.push({ name, bytes });
_o1b += 30 + nl + xl + _o1n;
}
return _o1a;
}
