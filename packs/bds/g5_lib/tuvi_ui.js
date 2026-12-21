import { h } from './ui.js';
import { CHI, gioLabel } from './amlich.js';
import { LABEL } from './tuvi.js';
export const GRID = { 5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 4: [2, 1], 9: [2, 4], 3: [3, 1], 10: [3, 4], 2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4] };
const _o0 = { 'lộc': 'Lộc', 'quyền': 'Quyền', 'khoa': 'Khoa', 'kỵ': 'Kỵ' };
export function centerLines(ls, { name = '', solar = null } = {}) {
const L = ls.lunar;
return [
name ? ['Họ tên', name] : null,
solar ? ['Dương lịch', `${solar.d}/${solar.m}/${solar.y}`] : null,
['Âm lịch', `${L.day}/${L.month}${L.leap ? ' nhuận' : ''} năm ${ls.yearCanChi}`],
['Giờ sinh', gioLabel(ls.gio)],
['Âm dương', `${ls.amDuong} · ${ls.amDuongLy}`],
['Bản mệnh', ls.napAm.ten],
['Cục', `${ls.cuc.ten} · ${ls.menhCuc}`],
['Thân cư', `${ls.thanCung} (${ls.thanChi})`],
ls.now ? ['Năm ' + ls.now.year, `${ls.now.age} tuổi âm · đại vận ${ls.palaces[ls.now.daiVan]?.name || '–'} · tiểu hạn ${ls.palaces[ls.now.tieuHan]?.name || '–'}`] : null,
].filter(Boolean);
}
export function chartEl(ls, opts = {}) {
const cells = ls.palaces.map((_o6) => {
const [r, _o1] = GRID[_o6.chi];
const _o3 = ['tv-cell', _o6.chi === ls.menh ? 'tv-menh' : '', _o6.nowDaiVan ? 'tv-now-dv' : '', _o6.nowTieuHan ? 'tv-now-th' : ''].filter(Boolean).join(' ');
return h('div', { class: _o3, style: `grid-row:${r};grid-column:${_o1}`, 'data-testid': 'tv-cell-' + _o6.chi, 'data-cung': _o6.name },
h('div', { class: 'tv-top' }, h('span', { class: 'tv-canchi' }, `${_o6.can} ${_o6.chiTen}`), h('span', { class: 'tv-dv', title: 'Đại vận' }, String(_o6.daiVan[0]))),
h('div', { class: 'tv-name' }, _o6.name.toUpperCase(), _o6.isThan ? h('span', { class: 'tv-than' }, ' ‹THÂN›') : null),
h('div', { class: 'tv-major' }, ...(_o6.major.length ? _o6.major.map((_o7) => h('div', { class: 'tv-star-major' }, _o7.name + (_o7.dh ? ` (${_o7.dh})` : ''), _o7.hoa ? h('span', { class: 'tv-hoa tv-hoa-' + (_o7.hoa === 'kỵ' ? 'ky' : 'tot') }, ' ' + _o0[_o7.hoa]) : null)) : [h('div', { class: 'tv-vcd' }, 'Vô chính diệu')])),
h('div', { class: 'tv-minor' },
h('div', { class: 'tv-good' }, _o6.good.filter((_o7) => !/^Hoá /.test(_o7.name)).map((_o7) => _o7.name + (_o7.hoa ? ` (${_o0[_o7.hoa]})` : '')).join(', ')),
h('div', { class: 'tv-bad' }, _o6.bad.filter((_o7) => _o7.name !== 'Hoá kỵ').map((_o7) => _o7.name + (_o7.hoa ? ` (${_o0[_o7.hoa]})` : '')).join(', '))),
h('div', { class: 'tv-bottom' },
h('span', null, _o6.vong.trangsinh || ''),
_o6.tuan || _o6.triet ? h('span', { class: 'tv-tt' }, [_o6.tuan ? 'Tuần' : '', _o6.triet ? 'Triệt' : ''].filter(Boolean).join(' · ')) : null,
h('span', { class: 'tv-th', title: 'Tiểu hạn' }, _o6.tieuHan)));
});
const _o2 = h('div', { class: 'tv-center', style: 'grid-row:2 / span 2;grid-column:2 / span 2' },
h('div', { class: 'tv-title' }, 'LÁ SỐ TỬ VI'),
h('dl', null, ...centerLines(ls, opts).flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
h('p', { class: 'tv-label' }, 'Chỉ mang tính tham khảo'));
return h('div', { class: 'tv-scroll' }, h('div', { class: 'tv-chart', 'data-testid': 'tv-chart', role: 'group', 'aria-label': 'Lá số tử vi 12 cung' }, ...cells, _o2));
}
function _o8(_o1, text, x, y, maxW, lh, maxLines = 9) {
const words = String(text || '').split(' ');
let _o5 = '', n = 0;
for (const w of words) {
const t = _o5 ? _o5 + ' ' + w : w;
if (_o1.measureText(t).width > maxW && _o5) { _o1.fillText(_o5, x, y); y += lh; _o5 = w; if (++n >= maxLines) return y; }
else _o5 = t;
}
if (_o5) { _o1.fillText(_o5, x, y); y += lh; }
return y;
}
export function drawChart(cv, ls, { name = '', solar = null, font = 'sans-serif' } = {}) {
const W = 1600, H = 1700, top = 90, cw = W / 4, ch = (H - top - 70) / 4;
cv.width = W; cv.height = H;
const _o1 = cv.getContext('2d');
_o1.fillStyle = '#FFFDF7'; _o1.fillRect(0, 0, W, H);
_o1.fillStyle = '#7A1F1F'; _o1.font = `bold 44px ${font}`; _o1.textAlign = 'center';
_o1.fillText('LÁ SỐ TỬ VI' + (name ? ' – ' + name.toUpperCase() : ''), W / 2, 60);
_o1.textAlign = 'left';
for (const _o6 of ls.palaces) {
const [r, col] = GRID[_o6.chi], x = (col - 1) * cw, y = top + (r - 1) * ch;
_o1.fillStyle = _o6.chi === ls.menh ? '#FFF1D6' : _o6.nowDaiVan ? '#F3F7FF' : '#FFFFFF'; _o1.fillRect(x, y, cw, ch);
_o1.strokeStyle = '#7A1F1F'; _o1.lineWidth = 2; _o1.strokeRect(x, y, cw, ch);
_o1.fillStyle = '#555'; _o1.font = `22px ${font}`; _o1.fillText(`${_o6.can} ${_o6.chiTen}`, x + 12, y + 30);
_o1.textAlign = 'right'; _o1.fillText(String(_o6.daiVan[0]), x + cw - 12, y + 30); _o1.textAlign = 'center';
_o1.fillStyle = '#7A1F1F'; _o1.font = `bold 26px ${font}`; _o1.fillText(_o6.name.toUpperCase() + (_o6.isThan ? ' ‹THÂN›' : ''), x + cw / 2, y + 62);
let yy = y + 98;
_o1.font = `bold 25px ${font}`;
if (!_o6.major.length) { _o1.fillStyle = '#999'; _o1.fillText('Vô chính diệu', x + cw / 2, yy); yy += 32; }
for (const _o7 of _o6.major) { _o1.fillStyle = '#B3261E'; _o1.fillText(_o7.name + (_o7.dh ? ` (${_o7.dh})` : '') + (_o7.hoa ? ' · ' + _o0[_o7.hoa] : ''), x + cw / 2, yy); yy += 32; }
_o1.textAlign = 'left'; _o1.font = `20px ${font}`;
_o1.fillStyle = '#1E7A3A'; yy = _o8(_o1, _o6.good.filter((_o7) => !/^Hoá /.test(_o7.name)).map((_o7) => _o7.name + (_o7.hoa ? ` (${_o0[_o7.hoa]})` : '')).join(', '), x + 12, yy + 4, cw - 24, 25, 4);
_o1.fillStyle = '#444'; _o8(_o1, _o6.bad.filter((_o7) => _o7.name !== 'Hoá kỵ').map((_o7) => _o7.name + (_o7.hoa ? ` (${_o0[_o7.hoa]})` : '')).join(', '), x + 12, yy + 2, cw - 24, 25, 3);
_o1.fillStyle = '#555'; _o1.font = `20px ${font}`; _o1.fillText(_o6.vong.trangsinh || '', x + 12, y + ch - 14);
if (_o6.tuan || _o6.triet) { _o1.fillStyle = '#B3261E'; _o1.textAlign = 'center'; _o1.fillText([_o6.tuan ? 'Tuần' : '', _o6.triet ? 'Triệt' : ''].filter(Boolean).join(' · '), x + cw / 2, y + ch - 14); }
_o1.fillStyle = '#555'; _o1.textAlign = 'right'; _o1.fillText(_o6.tieuHan, x + cw - 12, y + ch - 14); _o1.textAlign = 'left';
}
const _o4 = cw, cy = top + ch;
_o1.fillStyle = '#FFFDF7'; _o1.fillRect(_o4, cy, cw * 2, ch * 2); _o1.strokeRect(_o4, cy, cw * 2, ch * 2);
_o1.fillStyle = '#7A1F1F'; _o1.font = `bold 34px ${font}`; _o1.textAlign = 'center'; _o1.fillText('THIÊN BÀN', _o4 + cw, cy + 56); _o1.textAlign = 'left';
let yy = cy + 110;
for (const [k, v] of centerLines(ls, { name, solar })) {
_o1.fillStyle = '#7A1F1F'; _o1.font = `bold 24px ${font}`; _o1.fillText(k + ':', _o4 + 40, yy);
_o1.fillStyle = '#222'; _o1.font = `24px ${font}`; yy = _o8(_o1, v, _o4 + 230, yy, cw * 2 - 270, 32, 2) + 8;
}
_o1.fillStyle = '#7A1F1F'; _o1.font = `italic 22px ${font}`; _o1.textAlign = 'center';
_o1.fillText(LABEL, W / 2, H - 28); _o1.textAlign = 'left';
return cv;
}
export { CHI };
