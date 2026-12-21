import { g5, h, selftestWith, FONT, wrapText } from '../g5_lib/ui.js';
import * as F from '../g5_lib/fengshui.js';
import * as AL from '../g5_lib/amlich.js';
import * as TV from '../g5_lib/tuvi.js';
import { chartEl, drawChart } from '../g5_lib/tuvi_ui.js';
import * as HN from '../g5_lib/huongnha.js';
const _o2 = 'http://www.w3.org/2000/svg';
const _o18 = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(_o2, tag); for (const [k, _o1g] of Object.entries(attrs)) e.setAttribute(k, _o1g); kids.forEach((k) => k && e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k)); return e; };
const _o1 = [['cửa chính', 'Cửa chính căn hộ / nhà'], ['ban công', 'Ban công / cửa sổ lớn'], ['cửa toà nhà', 'Cửa sảnh toà nhà']];
export function roseSvg() {
const g = _o18('g', { id: 'rose' });
g.appendChild(_o18('circle', { cx: 100, cy: 100, r: 97, fill: 'rgba(15,30,51,.55)', stroke: '#C9A24A', 'stroke-width': 2 }));
g.appendChild(_o18('circle', { cx: 100, cy: 100, r: 70, fill: 'none', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1 }));
for (let i = 0; i < 24; i++) {
const _o3 = i * 15 - 7.5, rad = (_o3 - 90) * Math.PI / 180;
g.appendChild(_o18('line', { x1: 100 + 70 * Math.cos(rad), y1: 100 + 70 * Math.sin(rad), x2: 100 + 97 * Math.cos(rad), y2: 100 + 97 * Math.sin(rad), stroke: 'rgba(255,255,255,.3)', 'stroke-width': 1 }));
const _o19 = (i * 15 - 90) * Math.PI / 180;
g.appendChild(_o18('text', { x: 100 + 84 * Math.cos(_o19), y: 100 + 84 * Math.sin(_o19) + 3, 'font-size': 7, fill: '#F7F3EA', 'text-anchor': 'middle', transform: `rotate(${i * 15} ${100 + 84 * Math.cos(_o19)} ${100 + 84 * Math.sin(_o19)})` }, F.SON24[(i + 1) % 24]));
}
F.DIR_ORDER.forEach((d, i) => {
const _o19 = (i * 45 - 90) * Math.PI / 180;
g.appendChild(_o18('text', { x: 100 + 56 * Math.cos(_o19), y: 100 + 56 * Math.sin(_o19) + 4, 'font-size': d.length === 1 ? 13 : 9, 'font-weight': 700, fill: d === 'N' ? '#E6C77A' : '#fff', 'text-anchor': 'middle' }, F.DIRS[d].vi.split(' ').map((w) => w[0]).join('')));
});
const svg = _o18('svg', { viewBox: '0 0 200 200', role: 'img', 'aria-label': 'La bàn 24 sơn' }, g,
_o18('path', { d: 'M100 6 L94 24 L106 24 Z', fill: '#E74C3C' }),
_o18('line', { x1: 100, y1: 24, x2: 100, y2: 100, stroke: '#E74C3C', 'stroke-width': 2 }),
_o18('circle', { cx: 100, cy: 100, r: 4, fill: '#E74C3C' }));
return { svg, rose: g };
}
export async function mount(el, ctx) {
const G = g5(ctx), K = G.K;
const _o15 = { heading: null, facing: null, ref: 'cửa chính', day: '', month: '', year: '', hour: '', gender: 'male', aiText: '', name: '', kind: 'chungcu', declination: 0, readings: [], listening: false };
const _o12 = h('div', { class: 'g5', 'data-testid': 'g5-phongthuy' });
el.replaceChildren(_o12);
const { svg, rose } = roseSvg();
const _oc = h('div', { class: 'g5-compass', 'data-testid': 'pt-compass' }, svg);
const degOut = h('p', { class: 'g5-deg', 'data-testid': 'pt-deg', 'aria-live': 'polite' }, '—');
const sensorMsg = h('div', { 'data-testid': 'pt-sensor-msg' });
const _ov = G.input({ type: 'number', min: 0, max: 359.9, step: 0.5, inputmode: 'decimal', placeholder: 'vd 135', 'data-testid': 'pt-manual' });
const _od = G.select([['', '— chọn —'], ...F.DIR_ORDER.map((d) => [F.DIRS[d].deg, F.DIRS[d].vi])], '', { 'data-testid': 'pt-dir8', onchange: (e) => { if (e.target.value !== '') { _ov.value = e.target.value; _o13(Number(e.target.value), 'tay'); } } });
_ov.addEventListener('change', () => { const _o1g = G.num(_ov.value, NaN); if (Number.isFinite(_o1g)) _o13(((_o1g % 360) + 360) % 360, 'tay'); });
const _o10 = G.select(_o1, _o15.ref, { 'data-testid': 'pt-ref', onchange: (e) => { _o15.ref = e.target.value; if (_o15.facing != null) _o13(_o15.facing, _o15.how || 'tay'); else _oi(); } });
const declIn = G.input({ type: 'number', step: 0.1, value: 0, 'data-testid': 'pt-decl', onchange: (e) => { _o15.declination = G.num(e.target.value, 0); } });
const _oj = h('div', { 'data-testid': 'pt-facing' });
const lockOut = h('div', { 'data-testid': 'pt-lock-out', 'aria-live': 'polite' });
const lockBtn = K.button('Giữ hướng này', () => _os(), { testid: 'pt-lock', icon: 'lock' });
const _o1f = K.button('Bỏ giữ – đo lại', () => _o1e(), { testid: 'pt-unlock', icon: 'refresh' });
const _o14 = (_o6, on) => { _o6.hidden = !on; _o6.style.display = on ? '' : 'none'; };
_o14(_o1f, false);
const dayIn = G.input({ type: 'number', inputmode: 'numeric', min: 1, max: 31, placeholder: 'Ngày', 'aria-label': 'Ngày sinh (dương lịch)', class: 'pt-dmy-d', 'data-testid': 'pt-day', oninput: (e) => { _o15.day = e.target.value; _oi(); } });
const monthIn = G.input({ type: 'number', inputmode: 'numeric', min: 1, max: 12, placeholder: 'Tháng', 'aria-label': 'Tháng sinh (dương lịch)', class: 'pt-dmy-m', 'data-testid': 'pt-month', oninput: (e) => { _o15.month = e.target.value; _oi(); } });
const _o1h = G.input({ type: 'number', inputmode: 'numeric', min: 1900, max: 2100, placeholder: 'Năm', 'aria-label': 'Năm sinh (dương lịch)', class: 'pt-dmy-y', 'data-testid': 'pt-year', oninput: (e) => { _o15.year = e.target.value; _oi(); } });
const dmy = h('div', { class: 'pt-dmy' }, dayIn, h('span', { 'aria-hidden': 'true' }, '/'), monthIn, h('span', { 'aria-hidden': 'true' }, '/'), _o1h);
const _on = G.select([['', 'Không rõ giờ'], ...AL.GIO.map((g) => [String(g.i), AL.gioLabel(g.i)])], '', { 'aria-label': 'Giờ sinh', 'data-testid': 'pt-hour', onchange: (e) => { _o15.hour = e.target.value; _oi(); } });
const _ot = h('p', { class: 'g5-small pt-lunar', 'data-testid': 'pt-lunar', 'aria-live': 'polite' });
const _ok = G.select([['male', 'Nam'], ['female', 'Nữ']], 'male', { 'data-testid': 'pt-gender', onchange: (e) => { _o15.gender = e.target.value; _oi(); } });
const _ox = G.input({ placeholder: 'Tên khách (không bắt buộc)', 'data-testid': 'pt-name', oninput: (e) => { _o15.name = e.target.value; _of(); _og(); _oe(); } });
const _o11 = h('div', { 'data-testid': 'pt-result', 'aria-live': 'polite' });
const tvBody = h('div', { 'data-testid': 'tv-body' });
const _o1c = h('canvas', { width: 1600, height: 1700, hidden: true });
const _o1b = h('div', { 'data-testid': 'tv-ai-out', 'aria-live': 'polite' });
const tvActions = h('div', { class: 'g5-row', hidden: true },
K.button('Tải ảnh lá số', () => { const ls = _or(); if (!ls) return; drawChart(_o1c, ls, { name: _o15.name, solar: _o7().lunar?.solar, font: FONT }); G.savePng(_o1c, 'la-so-tu-vi-' + G.slug(_o15.name || 'khach')); }, { testid: 'tv-png', icon: 'download' }),
K.button('✨ Luận giải bằng AI', () => _o5(), { ai: 'g5_tuvi', testid: 'tv-ai' }));
const tvCard = K.card({ title: '3. Lá số tử vi', testid: 'tv-card', body: [G.note(TV.LABEL, 'info'), tvBody, tvActions, _o1b] });
const hnBody = h('div', { 'data-testid': 'hn-body' });
const _om = h('div', { 'data-testid': 'hn-ai-out', 'aria-live': 'polite' });
const hnActions = h('div', { class: 'g5-row', hidden: true },
K.button('Chép lời luận giải', async () => { const _o3 = _o4(); if (!_o3) return; await K.copy(_o3.adv.text); K.toast('Đã chép lời luận giải.', 'success'); }, { testid: 'hn-copy', icon: 'copy' }),
K.button('✨ Luận giải chi tiết bằng AI', () => hnAi(), { ai: 'g5_huongnha', testid: 'hn-ai' }));
const _oq = G.select(HN.KINDS, _o15.kind, { 'aria-label': 'Loại nhà', 'data-testid': 'hn-kind', onchange: (e) => { _o15.kind = e.target.value; _oe(); } });
const hnCard = K.card({ title: '4. Luận giải hướng nhà', testid: 'hn-card', body: [h('div', { class: 'g5-row' }, G.field('Loại nhà', _oq)), hnBody, hnActions, _om] });
const _oa = h('canvas', { class: 'g5-canvas', width: 1080, height: 1350, 'data-testid': 'pt-card', 'aria-label': 'Phiếu phong thuỷ – ảnh minh hoạ' });
const custSel = G.select([['', '— chọn khách —']], '', { 'aria-label': 'Khách để ghi phiếu', 'data-testid': 'pt-customer' });
_o12.append(
G.head('La bàn phong thuỷ', 'Đo hướng bằng cảm biến điện thoại, xem hợp tuổi theo Bát trạch, xuất phiếu. Kết quả chỉ để tham khảo.', 'pt-head'),
G.note(F.LABEL, 'info'),
h('div', { class: 'g5-grid' },
K.card({ title: '1. Đo hướng', body: [_oc, degOut,
h('div', { class: 'g5-row' }, K.button('Bật la bàn', () => _o16(), { kind: 'primary', testid: 'pt-sensor', icon: 'pulse' }),
lockBtn, _o1f),
lockOut, sensorMsg,
G.note('Cách đo: đứng ở ' + 'mốc đã chọn, mặt nhìn ra ngoài, để điện thoại nằm ngang, đỉnh máy chỉ thẳng ra ngoài. Tránh xa cửa sắt, tủ lạnh, loa. Đo 3 lần ở 3 chỗ, lấy số giữa.', 'info'),
h('div', { class: 'g5-form' },
G.field('Mốc hướng', _o10),
G.field('Độ lệch từ (°)', declIn, 'Ở Việt Nam rất nhỏ – để 0 nếu không rõ.'),
G.field('Nhập độ bằng tay', _ov), G.field('Hoặc chọn hướng', _od)),
_oj] }),
K.card({ title: '2. Người xem', body: [h('div', { class: 'g5-form' },
h('div', { class: 'g5-full' }, G.field('Ngày sinh (dương lịch)', dmy), _ot), G.field('Giờ sinh', _on), G.field('Giới tính', _ok),
h('div', { class: 'g5-full' }, G.field('Tên khách', _ox))), _o11] })),
tvCard, hnCard,
K.card({ title: '5. Phiếu phong thuỷ (ảnh minh hoạ)', body: [_oa,
h('div', { class: 'g5-row' }, K.button('Tải ảnh PNG', () => G.savePng(_oa, 'phieu-phong-thuy-' + G.slug(_o15.name || 'khach')), { testid: 'pt-png', icon: 'download' }), K.button('Tải PDF', () => G.savePdf(_oa, 'phieu-phong-thuy-' + G.slug(_o15.name || 'khach'), 'Phieu phong thuy'), { testid: 'pt-pdf', icon: 'download' })),
h('div', { class: 'g5-row' }, custSel, K.button('Ghi vào hồ sơ khách', () => _o1a(), { testid: 'pt-to-customer', icon: 'user' }))] }),
G.note('Nguồn quy tắc: bảng 8 hướng theo phái Bát trạch (sách "Bát trạch minh kính"); cung mệnh theo cách tính Cửu cung phi tinh thông dụng. Kết quả chỉ để tham khảo.', 'info'),
);
(async () => {
const cs = (await K.list('objects')).filter((o) => !o.kind || o.kind === 'customer').slice(0, 300);
custSel.replaceChildren(h('option', { value: '' }, cs.length ? '— chọn khách —' : '— chưa có khách nào trong app —'), ...cs.map((_o9) => h('option', { value: _o9.id }, _o9.name || _o9.phone || _o9.id)));
})();
function _o13(deg, how) {
_o15.facing = Math.round(deg * 10) / 10; _o15.how = how;
const _oo = F.house(_o15.facing);
_oj.replaceChildren(G.note(`Hướng ${_o15.ref}: ${_o15.facing}° – ${_oo.facingVi} (sơn ${_oo.son}), toạ ${_oo.sittingVi} → ${_oo.gua} trạch, ${_oo.groupVi}. Đo bằng ${how}.` + (_oo.border ? ' Hướng nằm sát ranh giới 2 hướng – nên đo lại vài lần.' : ''), _oo.border ? 'warn' : 'success'));
_oi();
}
function _os() {
if (_o15.heading == null) {
if (!_o15.listening) { _o16(); lockOut.replaceChildren(G.note('Đang bật la bàn – để máy nằm ngang, đỉnh máy chỉ ra ngoài, chờ 2 giây rồi bấm "Giữ hướng này" lần nữa.', 'info', 'pt-lock-wait')); }
else lockOut.replaceChildren(G.note('Chưa đọc được số đo từ la bàn – xoay máy hình số 8 rồi thử lại, hoặc nhập độ bằng tay bên dưới.', 'warn', 'pt-lock-wait'));
return;
}
_o15.locked = true;
const deg = Math.round(_o15.heading * 10) / 10;
_ov.value = String(deg);
_o14(lockBtn, false); _o14(_o1f, true);
sensorMsg.replaceChildren();
lockOut.replaceChildren(G.note(`Đã giữ: ${deg}° – hướng ${F.DIRS[F.dirOf(deg)].vi} (sơn ${F.sonOf(deg)}). La bàn đã dừng; bấm "Bỏ giữ – đo lại" để đo lần khác.`, 'success', 'pt-locked'));
degOut.textContent = `Đã giữ ${Math.round(deg)}° · ${F.DIRS[F.dirOf(deg)].vi} · ${F.sonOf(deg)}`;
_o13(deg, 'la bàn');
}
function _o1e() {
_o15.locked = false; _o15.readings = []; _o15.heading = null;
_o14(lockBtn, true); _o14(_o1f, false);
lockOut.replaceChildren();
degOut.textContent = '—';
if (!_o15.listening) _o16();
}
function _oz(e) {
if (_o15.locked) return;
const angle = (screen.orientation && Number(screen.orientation.angle)) || Number(window.orientation) || 0;
const r = F.headingFrom(e, { screenAngle: angle, declination: _o15.declination });
if (!r) return;
_o15.readings.push(r.heading); if (_o15.readings.length > 8) _o15.readings.shift();
_o15.heading = F.smoothAngles(_o15.readings);
rose.setAttribute('transform', `rotate(${-_o15.heading} 100 100)`);
degOut.textContent = `${Math.round(_o15.heading)}° · ${F.DIRS[F.dirOf(_o15.heading)].vi} · ${F.sonOf(_o15.heading)}`;
}
async function _o16() {
if (_o15.listening) return;
try {
const _o0 = window.DeviceOrientationEvent;
if (!_o0) throw new Error('none');
if (typeof _o0.requestPermission === 'function') { const p = await _o0.requestPermission(); if (p !== 'granted') throw new Error('denied'); }
const evt = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
window.addEventListener(evt, _oz);
_o15.listening = true; _o15.evt = evt;
sensorMsg.replaceChildren(G.note('Đang đọc la bàn… xoay điện thoại thành hình số 8 vài lần nếu số nhảy.', 'info'));
setTimeout(() => { if (_o15.heading == null && _o12.isConnected) sensorMsg.replaceChildren(G.note('Máy này không gửi hướng la bàn cho trình duyệt (thường gặp trên máy tính). Nhập độ hoặc chọn hướng bằng tay bên dưới.', 'warn', 'pt-no-sensor')); }, 2500);
} catch (e) {
sensorMsg.replaceChildren(G.note(e.message === 'denied' ? 'Chưa được cho phép dùng cảm biến hướng. Nhập độ bằng tay bên dưới.' : 'Trình duyệt không có cảm biến hướng. Nhập độ bằng tay bên dưới.', 'warn', 'pt-no-sensor'));
}
}
function _o7() {
const y = Math.round(G.num(_o15.year, NaN));
const _ol = String(_o15.day || '').trim() !== '' || String(_o15.month || '').trim() !== '';
if (!Number.isFinite(y) || y < 1900 || y > 2100) return { year: null, bad: String(_o15.year || '').trim() !== '' || _ol };
if (!_ol) return { year: y, lunar: null, partial: true };
const L = AL.lunarInfo(G.num(_o15.day, NaN), G.num(_o15.month, NaN), y);
return L ? { year: L.year, lunar: L } : { year: null, bad: true, badDate: true };
}
function _o1i() { return _o7().year; }
function _or() {
const _o6 = _o7();
if (!_o6.lunar || _o15.hour === '') return null;
const t = new Date(), nowL = AL.solarToLunar(t.getDate(), t.getMonth() + 1, t.getFullYear());
return TV.lapLaSo({ lunar: _o6.lunar, gio: Number(_o15.hour), gender: _o15.gender, nowYear: nowL.year });
}
function _og() {
const _o6 = _o7(), ls = _or();
const _op = [_o15.day, _o15.month, _o15.year, _o15.hour, _o15.gender].join('/');
if (_o15.aiKey !== _op) _o15.aiText = '';
_o14(tvActions, !!ls);
if (!ls) {
_o1b.replaceChildren();
tvBody.replaceChildren(h('p', { class: 'bds-muted', 'data-testid': 'tv-need' }, !_o6.lunar ? 'Nhập đủ ngày/tháng/năm sinh dương lịch ở mục 2 để lập lá số.' : 'Chọn giờ sinh ở mục 2 để lập lá số (không rõ giờ thì chưa lập được – cung Mệnh tính theo giờ sinh).'));
return;
}
tvBody.replaceChildren(
h('p', { class: 'g5-small', 'data-testid': 'tv-sum' }, h('b', null, `Mệnh tại ${ls.menhChi}`), ` · Thân cư ${ls.thanCung} · ${ls.cuc.ten} · Bản mệnh ${ls.napAm.ten} · ${ls.amDuong}`),
chartEl(ls, { name: _o15.name, solar: _o6.lunar.solar }),
...ls.notes.map((n) => G.note(n, 'info')),
h('p', { class: 'bds-muted g5-small' }, 'Ô nền vàng: cung Mệnh. Ô viền xanh: đại vận đang đi; chữ nền xanh: tiểu hạn năm nay. Số góc trên: tuổi bắt đầu đại vận; chữ góc dưới: năm tiểu hạn. Bấm "Tải ảnh lá số" để có ảnh rõ nét gửi khách.'));
if (_o15.aiText) _o1b.replaceChildren(h('div', { class: 'g5-note g5-note-info tv-ai', 'data-testid': 'tv-ai-text' }, _o15.aiText));
else _o1b.replaceChildren();
}
function _o4() {
const y = _o1i();
if (!y || _o15.facing == null) return null;
const m = F.match({ year: y, gender: _o15.gender, facingDeg: _o15.facing, ref: _o15.ref });
if (!m) return null;
const ls = _or();
const _ow = TV.napAm(AL.canOfYear(y), AL.chiOfYear(y));
return { m, ls, adv: HN.advise(m, { name: _o15.name.trim(), napAm: { ten: _ow[0], hanh: _ow[1] }, cuc: ls ? ls.cuc : null, kind: _o15.kind }) };
}
function _oe() {
const _o3 = _o4();
const _op = [_o15.day, _o15.month, _o15.year, _o15.hour, _o15.gender, _o15.facing, _o15.ref, _o15.kind].join('/');
if (_o15.hnKey !== _op) _o15.hnAi = '';
_o14(hnActions, !!_o3);
if (!_o3) {
hnBody.replaceChildren(h('p', { class: 'bds-muted', 'data-testid': 'hn-need' }, _o15.facing == null ? 'Bấm "Giữ hướng này" (hoặc nhập độ) ở mục 1 và nhập ngày sinh ở mục 2 để xem luận giải hướng nhà.' : 'Nhập ngày sinh ở mục 2 để xem luận giải hướng nhà.'));
_om.replaceChildren(); return;
}
const { adv } = _o3;
hnBody.replaceChildren(
h('p', { class: 'hn-title hn-' + adv.verdict, 'data-testid': 'hn-title', dataset: { verdict: adv.verdict } }, adv.title),
...adv.intro.map((t) => h('p', null, t)),
h('p', null, h('b', null, adv.kind === 'nhadat' ? 'Gợi ý bố trí cho nhà đất:' : 'Gợi ý bố trí cho căn hộ (không cần sửa kết cấu):')),
h('ul', { class: 'hn-list', 'data-testid': 'hn-remedies' }, ...adv.remedies.map((t) => h('li', null, t))),
h('p', { class: 'hn-close' }, adv.closing),
_o3.ls ? null : h('p', { class: 'bds-muted g5-small' }, 'Chọn giờ sinh ở mục 2 để thêm Cục từ lá số tử vi vào luận giải.'));
_om.replaceChildren(_o15.hnAi ? h('div', { class: 'g5-note g5-note-info tv-ai', 'data-testid': 'hn-ai-text' }, _o15.hnAi) : '');
}
async function hnAi() {
const _o3 = _o4(); if (!_o3) return;
if (!G.aiReady()) return K.toast('Chưa nối AI – vào Cài đặt › Kết nối để nối Gemini.', 'warn');
const _op = [_o15.day, _o15.month, _o15.year, _o15.hour, _o15.gender, _o15.facing, _o15.ref, _o15.kind].join('/');
_om.replaceChildren(h('p', { class: 'bds-muted' }, 'AI đang luận giải…'));
try { const t = (await G.ai(HN.aiPrompt(_o3.m, _o3.adv, { laSoText: _o3.ls ? TV.summary(_o3.ls, { name: _o15.name }) : '' }), { feature: 'g5_huongnha' })).trim(); _o15.hnAi = t; _o15.hnKey = _op; _oe(); }
catch (e) { _om.replaceChildren(); if (!K.isAiCancel(e)) K.toast('AI chưa trả lời được: ' + (e.message || ''), 'warn'); }
}
async function _o5() {
const ls = _or(); if (!ls) return;
if (!G.aiReady()) return K.toast('Chưa nối AI – vào Cài đặt › Kết nối để nối Gemini.', 'warn');
_o1b.replaceChildren(h('p', { class: 'bds-muted' }, 'AI đang luận giải…'));
const _op = [_o15.day, _o15.month, _o15.year, _o15.hour, _o15.gender].join('/');
try { const t = (await G.ai(TV.aiPrompt(ls, { name: _o15.name }), { feature: 'g5_tuvi' })).trim(); _o15.aiText = t; _o15.aiKey = _op; _og(); }
catch (e) { _o1b.replaceChildren(); if (!K.isAiCancel(e)) K.toast('AI chưa trả lời được: ' + (e.message || ''), 'warn'); }
}
function _oh() {
const _o6 = _o7();
if (_o6.lunar) _ot.replaceChildren('Âm lịch: ', h('b', null, _o6.lunar.text), _o6.lunar.year !== _o6.lunar.solar.y ? ` (sinh trước Tết – tính tuổi năm ${_o6.lunar.year})` : '');
else if (_o6.partial) _ot.textContent = 'Nhập đủ ngày và tháng để app đổi sang âm lịch (sinh tháng 1–2 dương lịch có thể thuộc năm âm trước).';
else _ot.textContent = '';
}
function _oi() {
_oh(); _og(); _oe();
const _o6 = _o7(), y = _o6.year;
const p = y ? F.person({ year: y, gender: _o15.gender }) : null;
if (!p) {
_o11.replaceChildren(_o6.bad ? G.note(_o6.badDate ? 'Ngày sinh không có thật – soát lại ngày/tháng (vd tháng 2 chỉ có 28 hoặc 29 ngày).' : 'Năm sinh cần nằm trong khoảng 1900–2100.', 'warn', 'pt-year-bad') : h('p', { class: 'bds-muted' }, 'Nhập ngày sinh dương lịch để xem cung mệnh và hướng hợp.'));
_of(); return;
}
const m = _o15.facing != null ? F.match({ year: y, gender: _o15.gender, facingDeg: _o15.facing, ref: _o15.ref }) : null;
_o11.replaceChildren(
h('p', null, h('b', { 'data-testid': 'pt-gua' }, `Năm ${p.canchi} (${y} âm lịch) – ${_o15.gender === 'female' ? 'Nữ' : 'Nam'}: cung ${p.gua} (${p.element}), ${p.groupVi}`)),
h('div', { class: 'g5-dirs' }, ...[...p.good, ...p.bad].map((d) => h('div', { class: 'g5-dir ' + (d.good ? 'good' : 'bad') }, h('b', null, d.dirVi), h('div', null, d.starVi), h('div', { class: 'bds-muted g5-small' }, d.note)))),
m ? h('p', { class: 'g5-verdict', 'data-testid': 'pt-verdict', dataset: { verdict: m.verdict } }, (m.verdict === 'hop' ? '✓ ' : '◐ ') + m.text) : h('p', { class: 'bds-muted' }, 'Đo hoặc nhập hướng ở mục 1 để xem hợp hay không.'),
h('ul', { class: 'g5-small' }, ...F.tipsFor(p).map((t) => h('li', null, t))),
h('p', { class: 'bds-muted g5-small' }, 'Tham khảo – không thay cho tư vấn thiết kế, kết cấu, pháp lý.'));
_of();
}
function _of() {
const _o9 = _oa.getContext('2d'), W = 1080, H = 1350;
_o9.fillStyle = '#0F1E33'; _o9.fillRect(0, 0, W, H);
_o9.fillStyle = '#C9A24A'; _o9.fillRect(0, 0, W, 10);
_o9.fillStyle = '#E6C77A'; _o9.font = `600 28px ${FONT}`; _o9.fillText('PHIẾU PHONG THUỶ · THAM KHẢO', 60, 80);
_o9.fillStyle = '#F7F3EA'; _o9.font = `bold 56px ${FONT}`; _o9.fillText(_o15.name || 'Khách hàng', 60, 150);
const y = _o1i(), p = y ? F.person({ year: y, gender: _o15.gender }) : null;
let yy = 210;
_o9.font = `30px ${FONT}`;
if (!p) { _o9.fillText('Nhập ngày sinh để tạo phiếu.', 60, yy); }
else {
const _o8 = _o7().lunar;
if (_o8) { _o9.fillStyle = '#D9D4C7'; _o9.font = `26px ${FONT}`; _o9.fillText(`Sinh ${_o8.solar.d}/${_o8.solar.m}/${_o8.solar.y} dương lịch · Âm lịch ${_o8.text}`, 60, yy); yy += 44; _o9.fillStyle = '#F7F3EA'; _o9.font = `30px ${FONT}`; }
_o9.fillText(`Năm ${p.canchi} (${y}) · ${_o15.gender === 'female' ? 'Nữ' : 'Nam'} · Cung ${p.gua} – ${p.element}`, 60, yy); yy += 44;
_o9.fillStyle = '#E6C77A'; _o9.fillText(p.groupVi, 60, yy); yy += 60;
const _ob = (list, x, title, color) => {
let _ou = yy; _o9.fillStyle = color; _o9.font = `bold 32px ${FONT}`; _o9.fillText(title, x, _ou); _ou += 48;
_o9.font = `28px ${FONT}`;
list.forEach((d) => { _o9.fillStyle = '#F7F3EA'; _o9.fillText(`${d.dirVi}`, x, _ou); _o9.fillStyle = '#A2ACBC'; _o9.fillText(d.starVi, x + 220, _ou); _ou += 44; });
return _ou;
};
const _o3 = _ob(p.good, 60, 'Hướng tốt', '#7BD3A0'), _o6 = _ob(p.bad, 560, 'Hướng xấu', '#F08A80');
yy = Math.max(_o3, _o6) + 30;
if (_o15.facing != null) {
const m = F.match({ year: y, gender: _o15.gender, facingDeg: _o15.facing, ref: _o15.ref });
_o9.fillStyle = m.verdict === 'hop' ? '#7BD3A0' : m.verdict === 'tamduoc' ? '#E6C77A' : '#F08A80';
_o9.font = `bold 32px ${FONT}`; _o9.fillText(`Căn hướng ${m.house.facingVi} (${_o15.facing}° – ${_o15.ref})`, 60, yy); yy += 46;
_o9.font = `28px ${FONT}`; _o9.fillStyle = '#F7F3EA'; yy = wrapText(_o9, m.text, 60, yy, W - 120, 38) + 10;
}
_o9.font = `26px ${FONT}`; _o9.fillStyle = '#D9D4C7';
F.tipsFor(p).forEach((t) => { yy = wrapText(_o9, '• ' + t, 60, yy, W - 120, 36); });
}
_o9.fillStyle = '#C9A24A'; _o9.fillRect(0, H - 120, W, 2);
_o9.fillStyle = '#E6C77A'; _o9.font = `bold 30px ${FONT}`; _o9.fillText(F.IMG_LABEL, 60, H - 70);
_o9.fillStyle = '#A2ACBC'; _o9.font = `22px ${FONT}`; _o9.fillText('Theo phong thuỷ Bát trạch – không phải căn cứ kỹ thuật, pháp lý hay cam kết.', 60, H - 34);
}
async function _o1a() {
const id = custSel.value;
if (!id) return K.toast('Chọn khách trước.', 'warn');
const y = _o1i(); const p = y ? F.person({ year: y, gender: _o15.gender }) : null;
if (!p) return K.toast('Nhập ngày sinh trước.', 'warn');
const _o8 = _o7().lunar;
const m = _o15.facing != null ? F.match({ year: y, gender: _o15.gender, facingDeg: _o15.facing, ref: _o15.ref }) : null;
const text = `Phong thuỷ (tham khảo): ${_o8 ? `sinh ${_o8.solar.d}/${_o8.solar.m}/${_o8.solar.y} (âm lịch ${_o8.text}), ` : ''}${p.canchi} ${y}, cung ${p.gua}, ${p.groupVi}. Hướng tốt: ${p.good.map((d) => d.dirVi).join(', ')}.` + (m ? ` Căn hướng ${m.house.facingVi} ${_o15.facing}° (${_o15.ref}): ${m.starVi} – ${m.verdict === 'hop' ? 'hợp' : m.verdict === 'tamduoc' ? 'tạm được' : 'chưa hợp'}.` : '');
const ls = _or();
const _o1d = ls ? ` Lá số tử vi (tham khảo): giờ ${AL.CHI[ls.gio]}, Mệnh tại ${ls.menhChi} (${ls.palaces[ls.menh].major.map((s) => s.name).join(', ') || 'vô chính diệu'}), Thân cư ${ls.thanCung}, ${ls.cuc.ten}, bản mệnh ${ls.napAm.ten}.` : '';
await K.logEvent(id, 'note', text + _o1d, { g5: 'phongthuy', year: y, solar: _o8 ? _o8.solar : null, lunar: _o8 ? { day: _o8.day, month: _o8.month, year: _o8.year, leap: _o8.leap } : null, gender: _o15.gender, facing: _o15.facing });
K.toast('Đã ghi vào hồ sơ khách.', 'success');
}
const _o17 = () => { if (_o15.listening) window.removeEventListener(_o15.evt, _oz); };
const _oy = new MutationObserver(() => { if (!_o12.isConnected) { _o17(); _oy.disconnect(); } });
_oy.observe(document.body, { childList: true, subtree: true });
_oi();
return _o12;
}
export default {
manifest: {
id: 'g5_phongthuy', title: 'La bàn phong thuỷ', icon: '🧭', screen: 'sales', order: 520, version: '0.1.0', status: 'ready',
desc: 'Thử nghiệm · hợp tuổi Bát trạch, phiếu tham khảo',
help: 'Đo hướng căn bằng cảm biến điện thoại (không có thì nhập tay), xem hợp tuổi theo Bát trạch và xuất phiếu phong thuỷ (ảnh minh hoạ, tham khảo).',
},
mount,
async selftest(ctx) { return selftestWith(ctx, () => F.kua(1984, 'male') === 7 && F.kua(1984, 'female') === 8 && F.dirOf(359) === 'N' && AL.solarToLunar(6, 2, 1989).year === 1989 && AL.solarToLunar(5, 2, 1989).year === 1988); },
};
