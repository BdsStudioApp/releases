const DAY = 86400000;
const live = _ob => _ob && !Number(_ob.deleted);
const parse = s => { if (s && typeof s === 'object') return s; try { return JSON.parse(s || '{}') || {}; } catch { return {}; } };
export const RULE_MAX = 300, RULES_MAX = 30;
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
export function mergeRules(current, incoming, { byOwner = false } = {}) {
const cur = (Array.isArray(current) ? current : []).filter(_ob => _ob && norm(_ob.text));
const add = (Array.isArray(incoming) ? incoming : [incoming]).map(x => (typeof x === 'string' ? { text: x } : x)).filter(_ob => _ob && norm(_ob.text));
const _o9 = [...cur];
for (const _ob of add) {
const text = norm(_ob.text).slice(0, RULE_MAX);
if (_o9.some(x => norm(x.text).toLowerCase() === text.toLowerCase())) continue;
_o9.push({ text, owner: !!byOwner, at: _ob.at || Date.now() });
}
if (_o9.length > RULES_MAX) {
const _o5 = _o9.filter(x => !x.owner).sort((a, b) => (a.at || 0) - (b.at || 0));
while (_o9.length > RULES_MAX && _o5.length) _o9.splice(_o9.indexOf(_o5.shift()), 1);
if (_o9.length > RULES_MAX) return { ok: false, rules: cur, error: 'Đã đủ ' + RULES_MAX + ' luật của chủ – xoá bớt trước khi thêm' };
}
return { ok: true, rules: _o9 };
}
export function missingOwnerRules(before, after) {
const _o3 = new Set((after || []).map(_ob => norm(_ob.text).toLowerCase()));
return (before || []).filter(_ob => _ob && _ob.owner && !_o3.has(norm(_ob.text).toLowerCase())).map(_ob => _ob.text);
}
export function guardRulesUpdate(before, after, { byOwner = false } = {}) {
if (byOwner) return { ok: true };
const _o7 = missingOwnerRules(before, after);
return _o7.length ? { ok: false, error: 'Không được bỏ luật chủ dặn: ' + _o7.join(' | ') } : { ok: true };
}
export const QUALIFY = Object.freeze([
{ id: 'budget', has: c => Number(c.budget) > 0, q: 'Anh/chị dự kiến vốn tự có khoảng bao nhiêu, có cần vay ngân hàng không?' },
{ id: 'purpose', has: c => !!(c.need || parse(c.data).purpose), q: 'Anh/chị mua để ở hay đầu tư cho thuê?' },
{ id: 'project', has: c => !!(c.project || c.unit_type), q: 'Anh/chị quan tâm dự án / khu vực nào, cần mấy phòng ngủ?' },
{ id: 'timeline', has: c => !!parse(c.data).timeline, q: 'Khi nào anh/chị cần nhận nhà hoặc dự định xuống tiền?' },
{ id: 'decider', has: c => !!parse(c.data).decider, q: 'Ngoài anh/chị, ai cùng quyết định (vợ/chồng, gia đình)?' },
]);
export function qualifyQuestions(c = {}) { return QUALIFY.filter(x => !x.has(c)).map(x => ({ id: x.id, q: x.q })); }
export const FRESH_DAYS_DEFAULT = 45;
export function staleProjects({ projects = [], policies = [], now = Date.now(), days = FRESH_DAYS_DEFAULT } = {}) {
const _o4 = {};
for (const _oa of policies) {
if (!live(_oa) || _oa.status !== 'active') continue;
const at = Number(_oa.approved_at) || Date.parse(_oa.effective_from || '') || Number(_oa.updated_at) || 0;
const _o2 = _oa.project_id || _oa.id;
if (!_o4[_o2] || at > _o4[_o2]) _o4[_o2] = at;
}
return projects.filter(live).map(pr => {
const at = _o4[pr.id] || _o4[pr.name] || 0;
const age = at ? Math.floor((now - at) / DAY) : null;
return { id: pr.id, name: pr.name || pr.id, at, age, stale: !at || age > days };
}).filter(x => x.stale).sort((a, b) => (b.age ?? 1e9) - (a.age ?? 1e9));
}
export const priceFresh = (at, now = Date.now(), days = FRESH_DAYS_DEFAULT) => !!at && now - at <= days * DAY;
export const isZaloProposal = _oa => (((_oa && (_oa.d || parse(_oa.data)).action)) || 'send_zalo_manual') === 'send_zalo_manual';
export function waitingSplit(_oc = []) { const zalo = _oc.filter(isZaloProposal).length; return { zalo, drafts: _oc.length - zalo }; }
export function waitingLine(_oc = []) {
const { zalo, drafts } = waitingSplit(_oc);
return [zalo ? zalo + ' tin nhắn chờ gửi' : '', drafts ? drafts + ' bản nháp của các phòng' : ''].filter(Boolean).join(' · ');
}
export function directorBrief({ proposals = [], opps = [], stale = [], costToday = 0, costMonth = 0, name = 'anh/chị' } = {}) {
const _oc = proposals.filter(_oa => _oa.status === 'waiting' || _oa.status === 'needs_owner');
const _o1 = _oc.filter(_oa => _oa.status === 'needs_owner').length;
const _o0 = {};
for (const _o8 of opps) _o0[_o8.label] = (_o0[_o8.label] || 0) + 1;
const _o6 = [
'☀️ Công ty AI – việc hôm nay của ' + name,
_oc.length ? '• ' + waitingLine(_oc) + (_o1 ? ` (${_o1} cần sửa)` : '') : '• Không có việc nào chờ anh/chị',
...Object.entries(_o0).map(([_o2, v]) => `• ${_o2}: ${v}`),
stale.length ? `• ${stale.length} dự án cần xin phiếu giá mới: ${stale.slice(0, 3).map(s => s.name).join(', ')}${stale.length > 3 ? '…' : ''}` : '',
`• Chi phí AI: hôm nay ~${costToday.toFixed(3)} USD, tháng này ~${costMonth.toFixed(3)} USD`,
].filter(Boolean);
return _o6.join('\n');
}
