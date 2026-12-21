import { norm, tokens, topicKey, canonUrl, isTrusted, classify, CATEGORIES } from './ideas.js';
import { AREAS, projectsIn } from './market.js';
import { readNews, hostOf } from './freshnews.js';
import { findForbidden } from './video.js';
import { withRulesJson } from '../../../shared/ai_rules.js';
export { norm };
const _o1 = 3600e3, D = 24 * _o1;
export const SOURCE = 'hot_topic';
export const MAX_TOPICS = 3;
export const SKIP_DAYS = 14;
export const MIN_SCORE = 25;
export const UNVERIFIED = 'cần kiểm chứng';
export const INPUT_MAX = 1500;
const _o2 = ['quy_hoach', 'ha_tang', 'chinh_sach', 'lai_suat'];
const _o3 = ['sale', 'soon'];
const pd = _ot => { if (_ot && typeof _ot === 'object') return _ot; try { return JSON.parse(_ot || '{}') || {}; } catch { return {}; } };
const live = r => r && !Number(r.deleted);
const _oj = _ot => /^https?:\/\/[^\s]+$/i.test(String(_ot || '').trim());
const _od = (_ot, n) => String(_ot == null ? '' : _ot).replace(/\s+/g, ' ').trim().slice(0, n);
const has = (n, kw) => (' ' + n + ' ').includes(' ' + kw + ' ');
export function collectNews({ ideas = [], fresh = null, feedItems = [], now = Date.now(), days = 7 } = {}) {
const _ox = now - days * D;
const _on = [];
const add = (_o12) => {
const title = _od(_o12.title, 200);
if (!title) return;
const published = Math.min(Number(_o12.published) || 0, now);
if (published < _ox) return;
const url = _oj(_o12.url) ? String(_o12.url).trim() : '';
_on.push({ title, summary: _od(_o12.summary, 400), url, source: _od(_o12.source, 80) || hostOf(url), published, idea_id: _o12.idea_id || '' });
};
for (const _oh of ideas || []) {
if (!live(_oh) || _oh.status === 'rejected' || _oh.source === SOURCE || _oh.source === 'market') continue;
const d = pd(_oh.data);
add({ title: _oh.title, summary: _oh.summary, url: _oh.url, source: _oh.source, published: Number(d.published) || Number(_oh.updated_at) || 0, idea_id: _oh.id });
}
const _oq = readNews(fresh);
if (_oq) for (const n of _oq.items) {
add({ title: n.title, summary: n.summary, url: n.source_url, source: n.source_name, published: (n.date && Date.parse(n.date + 'T12:00:00+07:00')) || _oq.meta.at });
}
for (const _ok of feedItems || []) if (_ok) add({ title: _ok.title, summary: _ok.summary, url: _ok.link || _ok.url, source: _ok.source, published: _ok.published });
return _on.sort((a, _o5) => _o5.published - a.published);
}
export function interestStats(customers = [], projects = [], { now = Date.now(), days = 7 } = {}) {
const _ox = now - days * D;
const m = new Map();
for (const c of customers || []) {
if (!live(c) || (c.kind && c.kind !== 'customer') || !c.project) continue;
if (Math.max(Number(c.created_at) || 0, Number(c.updated_at) || 0) < _ox) continue;
m.set(c.project, (m.get(c.project) || 0) + 1);
}
return [...m.entries()].map(([id, count]) => ({ project_id: id, project: ((projects || []).find(_oo => _oo.id === id) || {}).name || id, count }))
.sort((a, _o5) => _o5.count - a.count);
}
export function sellingContext(projects = []) {
const _op = (projects || []).filter(_oo => _oo && _oo.name && (!_oo.status || _o3.includes(_oo.status)));
const list = _op.map(_oo => ({ id: _oo.id, name: _oo.name, n: norm(_oo.name) }));
const areas = AREAS.map(a => ({ id: a.id, label: a.label, kw: a.kw, project_ids: projectsIn(a, _op).map(_oo => _oo.id) })).filter(a => a.project_ids.length);
return { projects: list, areas };
}
function _ow(a, _o5) {
const A = tokens(a); const B = new Set(tokens(_o5));
if (!A.length || !B.size) return { overlap: 0, coef: 0 };
const overlap = A.filter(w => B.has(w)).length;
return { overlap, coef: overlap / Math.min(A.length, B.size) };
}
const _ou = (a, _o5) => { const _ot = _ow(a, _o5); return _ot.overlap >= 3 && _ot.coef >= 0.6; };
export function clusterNews(items = []) {
const _on = [];
for (const _ok of [...(items || [])].sort((a, _o5) => _o5.published - a.published)) {
const _oc = canonUrl(_ok.url);
let c = _on.find(_o12 => (_oc && _o12.canons.includes(_oc)) || _o12.titles.some(t => _ou(_ok.title, t)));
if (!c) {
c = { key: topicKey(_ok.title), title: _ok.title, summary: '', url: '', published: 0, sources: [], canons: [], titles: [], summaries: [], idea_ids: [] };
_on.push(c);
}
c.titles.push(_ok.title);
if (_ok.summary) { c.summaries.push(_ok.summary); if (!c.summary) c.summary = _ok.summary; }
c.published = Math.max(c.published, _ok.published);
if (_ok.idea_id && !c.idea_ids.includes(_ok.idea_id)) c.idea_ids.push(_ok.idea_id);
if (_oc && !c.canons.includes(_oc)) {
c.canons.push(_oc);
c.sources.push({ url: _ok.url, name: _ok.source || hostOf(_ok.url), host: hostOf(_ok.url), trusted: isTrusted(_ok.url) });
if (!c.url) c.url = _ok.url;
}
}
return _on;
}
export function scoreTopic(topic, { selling = { projects: [], areas: [] }, interest = [], now = Date.now() } = {}) {
const n = norm([...topic.titles || [topic.title], ...(topic.summaries || [topic.summary || ''])].join(' '));
const parts = [];
const projHit = selling.projects.filter(_oo => _oo.n && has(n, _oo.n));
const areaHit = projHit.length ? [] : selling.areas.filter(a => a.kw.some(k => has(n, k)));
if (projHit.length) parts.push({ label: 'Dự án đang bán', points: 25, why: 'Nhắc tới ' + projHit.slice(0, 2).map(_oo => _oo.name).join(', ') + ' (đang bán)' });
else if (areaHit.length) parts.push({ label: 'Khu vực đang bán', points: 15, why: 'Khu vực đang bán: ' + areaHit[0].label });
const ids = new Set([...projHit.map(_oo => _oo.id), ...areaHit.flatMap(a => a.project_ids)]);
const _oi = (interest || []).filter(_o12 => ids.has(_o12.project_id) && _o12.count > 0);
const _oa = _oi.reduce((_ot, _o12) => _ot + _o12.count, 0);
if (_oa) parts.push({ label: 'Khách quan tâm', points: Math.min(15, 5 * _oa), why: `${_oa} khách quan tâm ${_oi.slice(0, 2).map(_o12 => _o12.project).join(', ')} (7 ngày)` });
const _o8 = classify(n).category;
const _o9 = _o8 ? CATEGORIES[_o8].label.toLowerCase() : '';
if (_o2.includes(_o8)) parts.push({ label: 'Tác động giá', points: 20, why: `Tin ${_o9} – có thể tác động giá` });
else if (_o8) parts.push({ label: 'Chủ đề BĐS', points: 10, why: 'Tin ' + _o9 });
const _o4 = now - (Number(topic.published) || 0);
parts.push(_o4 <= D ? { label: 'Độ mới', points: 20, why: 'Tin trong 24 giờ' } : _o4 <= 3 * D ? { label: 'Độ mới', points: 12, why: 'Tin 3 ngày gần đây' } : { label: 'Độ mới', points: 5, why: 'Tin trong tuần' });
const _og = new Set((topic.sources || []).map(_ot => _ot.host).filter(Boolean)).size;
if (_og >= 2) parts.push({ label: 'Nhiều nguồn', points: Math.min(15, (_og - 1) * 8), why: _og + ' nguồn cùng đưa' });
const verified = (topic.sources || []).some(_ot => _ot.trusted) || _og >= 2;
const relevant = parts.some(_oo => ['Dự án đang bán', 'Khu vực đang bán', 'Khách quan tâm', 'Tác động giá', 'Chủ đề BĐS'].includes(_oo.label));
const _o11 = () => parts.reduce((_ot, _oo) => _ot + _oo.points, 0);
if (!verified) parts.push({ label: 'Cần kiểm chứng', points: -15, why: (topic.sources || []).length ? 'Chỉ một nguồn chưa rõ uy tín' : 'Chưa có link nguồn' });
const _o6 = findForbidden((topic.titles || [topic.title]).join(' '));
if (_o6.length) parts.push({ label: 'Từ giật tít', points: -Math.min(20, Math.max(0, _o11())), why: 'Tiêu đề có từ nên tránh: ' + _o6.join(', ') });
const score = Math.max(0, _o11());
return {
score, parts, relevant, category: _o8, verified, needs_check: !verified,
can_make: verified && (topic.sources || []).some(_ot => _oj(_ot.url)),
label: verified ? '' : UNVERIFIED,
why: parts.filter(_oo => _oo.points > 0).map(_oo => _oo.why).join(' · '),
};
}
export function memoryFrom(ideas = []) {
const _on = [];
for (const _oh of ideas || []) {
if (!live(_oh)) continue;
const d = pd(_oh.data);
const hot = d.hot && typeof d.hot === 'object' ? d.hot : null;
const _oe = Number(hot && hot.done_at) || (_oh.status === 'done' ? Number(_oh.updated_at) || 1 : 0);
const _oy = Number(hot && hot.skipped_at) || 0;
if (!_oe && !_oy) continue;
const urls = [...new Set([...(hot && Array.isArray(hot.urls) ? hot.urls : []), canonUrl(_oh.url)].filter(Boolean))];
_on.push({ title: (hot && hot.title) || _oh.title || '', urls, done_at: _oe, skipped_at: _oy });
}
return _on;
}
export function suppressed(topic, memory = [], { now = Date.now(), days = SKIP_DAYS } = {}) {
const canons = topic.canons || (topic.sources || []).map(_ot => canonUrl(_ot.url)).filter(Boolean);
const titles = topic.titles || [topic.title];
let _or = '';
for (const m of memory || []) {
const _of = m.urls.some(u => canons.includes(u)) || (m.title && titles.some(t => _ou(t, m.title)));
if (!_of) continue;
if (m.done_at) return 'done';
if (m.skipped_at && now - m.skipped_at < days * D) _or = 'skipped';
}
return _or;
}
export function markRows(topic, action, { ideas = [], now = Date.now() } = {}) {
const at = action === 'done' ? 'done_at' : 'skipped_at';
const hot = { key: topic.key || topicKey(topic.title), title: topic.title, urls: (topic.canons || []).slice(0, 10), [at]: now };
const _os = (topic.idea_ids || []).map(id => (ideas || []).find(_oh => _oh && _oh.id === id)).filter(live).map(r => {
const d = pd(r.data);
return { ...r, status: action === 'done' ? 'done' : r.status, data: JSON.stringify({ ...d, hot: { ...(d.hot || {}), ...hot } }) };
});
if (_os.length) return _os;
return [{ title: _od(topic.title, 160), url: topic.url || '', source: SOURCE, summary: _od(topic.summary, 400), status: action === 'done' ? 'done' : 'rejected',
score: Number(topic.score) || 0,
data: JSON.stringify({ from: SOURCE, published: topic.published || null, source_name: (topic.sources[0] || {}).name || '',
sources: (topic.sources || []).slice(0, 10).map(_ot => ({ url: _ot.url, name: _ot.name })), hot }) }];
}
export function pickTopics({ ideas = [], fresh = null, feedItems = [], projects = [], customers = [], now = Date.now(), max = MAX_TOPICS } = {}) {
const _ob = { selling: sellingContext(projects), interest: interestStats(customers, projects, { now }), now };
const mem = memoryFrom(ideas);
return clusterNews(collectNews({ ideas, fresh, feedItems, now }))
.filter(c => !suppressed(c, mem, { now }))
.map(c => ({ ...c, ...scoreTopic(c, _ob) }))
.filter(t => t.relevant && t.score >= MIN_SCORE)
.sort((a, _o5) => Number(a.needs_check) - Number(_o5.needs_check) || _o5.score - a.score || _o5.published - a.published)
.slice(0, max);
}
export function videoInput(topic, { angle = '' } = {}) {
const _o10 = (topic.sources || []).filter(_ot => _oj(_ot.url));
const L = [];
if (_o10[0]) L.push(_o10[0].url);
L.push('Chủ đề: ' + _od(topic.title, 200));
if (_o10.length > 1) L.push('Nguồn khác: ' + _o10.slice(1, 4).map(_ot => _ot.url).join(' , '));
if (angle) L.push('Góc kể: ' + _od(angle, 240));
L.push('Yêu cầu: video giải thích tin này cho người mua nhà. Chỉ dùng số liệu có trong nguồn, ghi rõ nguồn; số chưa có nguồn thì bỏ, không đưa vào video. Giữ nguyên chữ "đề xuất/dự kiến/dự thảo" nếu nguồn ghi vậy. Không hứa tăng giá.');
return L.join('\n').slice(0, INPUT_MAX);
}
export function videoHash(topic, opts) {
return 'content/ideas?' + new URLSearchParams({ tab: 'video', from: 'hot', input: videoInput(topic, opts) }).toString();
}
const _o0 = {
ha_tang: ['đi lại thay đổi thế nào?', 'Chỉ công trình trên bản đồ, khu nào được kết nối, mốc tiến độ theo đúng nguồn.'],
quy_hoach: ['quy hoạch mới nói gì?', 'Đọc văn bản gốc: ranh giới, chức năng khu đất, đang ở bước đề xuất hay đã duyệt.'],
chinh_sach: ['người mua nhà cần biết gì?', 'Ai bị ảnh hưởng, áp dụng từ khi nào, khác trước ra sao – theo đúng văn bản.'],
lai_suat: ['vay mua nhà thay đổi gì?', 'Mức lãi suất theo nguồn ngân hàng, áp dụng cho ai – không khuyên vay.'],
};
export function defaultAngle(topic) {
const [q, a] = _o0[topic.category] || ['tin này ảnh hưởng gì tới người mua nhà?', 'Tóm tắt tin, nêu nguồn, nói rõ điều đã chắc và điều còn chờ.'];
const _ov = _od(topic.title, 60).replace(/[\s,.;:–-]+$/, '');
return { title: _ov + ': ' + q, angle: a };
}
export function anglePrompt(topic, { interest = [] } = {}) {
const L = [
'Gợi ý 3 góc kể + tiêu đề video dọc (TikTok/Reels, 60–90 giây) cho kênh BĐS từ tin dưới đây.',
'Luật: chỉ dùng số liệu có trong tin/nguồn; không bịa số; giữ nguyên chữ "đề xuất/dự kiến/dự thảo"; không hứa tăng giá, không khuyên đầu tư/vay; tiêu đề ≤ 70 ký tự, không giật tít.',
'', 'Tin: ' + topic.title,
];
for (const _ot of (topic.summaries || [topic.summary]).filter(Boolean).slice(0, 3)) L.push('Tóm tắt: ' + _ot);
for (const _ot of (topic.sources || []).slice(0, 4)) L.push(`Nguồn: ${_ot.name} – ${_ot.url}`);
if (topic.why) L.push('Vì sao đáng làm: ' + topic.why);
const _oi = (interest || []).filter(_o12 => _o12.count > 0).slice(0, 5);
if (_oi.length) L.push('Khách đang quan tâm (chỉ số đếm, 7 ngày): ' + _oi.map(_o12 => `${_o12.project}: ${_o12.count} khách`).join('; '));
L.push('', 'Trả về DUY NHẤT JSON: {"angles":[{"title":"tiêu đề ≤ 70 ký tự","angle":"góc kể 1–2 câu"}]}');
return withRulesJson(L.join('\n'));
}
const _om = _ot => (String(_ot || '').match(/\d+(?:[.,]\d+)*/g) || []).map(_o12 => _o12.replace(/[.,]$/, ''));
export function parseAngles(text, topic = {}) {
const _ot = String(text ?? '').trim();
const m = _ot.match(/```(?:json)?\s*([\s\S]*?)```/i);
let j = null;
const _o7 = [m ? m[1] : _ot];
for (const [o, c] of [['{', '}'], ['[', ']']]) { const _oh = _ot.indexOf(o), k = _ot.lastIndexOf(c); if (_oh >= 0 && k > _oh) _o7.push(_ot.slice(_oh, k + 1)); }
for (const _o5 of _o7) { try { j = JSON.parse(_o5); break; } catch { } }
const list = Array.isArray(j) ? j : (j && Array.isArray(j.angles) ? j.angles : []);
const _oz = new Set(_om([...(topic.titles || [topic.title]), ...(topic.summaries || [topic.summary])].join(' ')));
const _on = [];
for (const _o12 of list) {
if (!_o12 || typeof _o12 !== 'object') continue;
const title = _od(_o12.title, 90);
if (!title) continue;
let angle = _od(_o12.angle, 300);
const _ol = _om(title + ' ' + angle).some(n => !_oz.has(n));
if (_ol && !angle.includes(UNVERIFIED)) angle = (angle ? angle + ' ' : '') + '(' + UNVERIFIED + ')';
_on.push({ title, angle, needs_check: _ol });
if (_on.length >= 3) break;
}
return _on;
}
export const fmtDay = ms => { const d = new Date(ms); const _oo = n => String(n).padStart(2, '0'); return _oo(d.getDate()) + '/' + _oo(d.getMonth() + 1) + '/' + d.getFullYear(); };
