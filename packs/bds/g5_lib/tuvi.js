import { CAN, CHI, canOfYear, chiOfYear } from './amlich.js';
import { withRules } from '../../../shared/ai_rules.js';
export const LABEL = 'Lá số tử vi chỉ mang tính tham khảo – không phải căn cứ để quyết định mua bán, đầu tư hay vay vốn.';
const _ot = (a, n) => ((a % n) + n) % n;
export const CUNG = ['Mệnh', 'Phụ mẫu', 'Phúc đức', 'Điền trạch', 'Quan lộc', 'Nô bộc', 'Thiên di', 'Tật ách', 'Tài bạch', 'Tử tức', 'Phu thê', 'Huynh đệ'];
export const HANH_CHI = ['Thuỷ', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hoả', 'Hoả', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thuỷ'];
export const CUC = { 'Thuỷ': [2, 'Thuỷ nhị cục'], 'Mộc': [3, 'Mộc tam cục'], 'Kim': [4, 'Kim tứ cục'], 'Thổ': [5, 'Thổ ngũ cục'], 'Hoả': [6, 'Hoả lục cục'] };
export const NAP_AM = [
['Hải trung Kim', 'Kim'], ['Lư trung Hoả', 'Hoả'], ['Đại lâm Mộc', 'Mộc'], ['Lộ bàng Thổ', 'Thổ'], ['Kiếm phong Kim', 'Kim'],
['Sơn đầu Hoả', 'Hoả'], ['Giản hạ Thuỷ', 'Thuỷ'], ['Thành đầu Thổ', 'Thổ'], ['Bạch lạp Kim', 'Kim'], ['Dương liễu Mộc', 'Mộc'],
['Tuyền trung Thuỷ', 'Thuỷ'], ['Ốc thượng Thổ', 'Thổ'], ['Tích lịch Hoả', 'Hoả'], ['Tùng bách Mộc', 'Mộc'], ['Trường lưu Thuỷ', 'Thuỷ'],
['Sa trung Kim', 'Kim'], ['Sơn hạ Hoả', 'Hoả'], ['Bình địa Mộc', 'Mộc'], ['Bích thượng Thổ', 'Thổ'], ['Kim bạch Kim', 'Kim'],
['Phú đăng Hoả', 'Hoả'], ['Thiên hà Thuỷ', 'Thuỷ'], ['Đại trạch Thổ', 'Thổ'], ['Thoa xuyến Kim', 'Kim'], ['Tang đố Mộc', 'Mộc'],
['Đại khê Thuỷ', 'Thuỷ'], ['Sa trung Thổ', 'Thổ'], ['Thiên thượng Hoả', 'Hoả'], ['Thạch lựu Mộc', 'Mộc'], ['Đại hải Thuỷ', 'Thuỷ'],
];
export const napAm = (can, chi) => NAP_AM[_o1(_ot(6 * can - 5 * chi, 60))];
function _o1(n) { return Math.floor(n / 2); }
const _o5 = { 'Kim': 'Thuỷ', 'Thuỷ': 'Mộc', 'Mộc': 'Hoả', 'Hoả': 'Thổ', 'Thổ': 'Kim' };
const _o2 = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thuỷ', 'Thuỷ': 'Hoả', 'Hoả': 'Kim' };
export function menhCuc(menh, cuc) {
if (menh === cuc) return 'Bản mệnh và Cục cùng hành (hoà)';
if (_o5[menh] === cuc) return 'Bản mệnh sinh Cục';
if (_o5[cuc] === menh) return 'Cục sinh Bản mệnh (tốt)';
if (_o2[menh] === cuc) return 'Bản mệnh khắc Cục';
return 'Cục khắc Bản mệnh';
}
export const CHINH_TINH = ['Tử vi', 'Thiên cơ', 'Thái dương', 'Vũ khúc', 'Thiên đồng', 'Liêm trinh', 'Thiên phủ', 'Thái âm', 'Tham lang', 'Cự môn', 'Thiên tướng', 'Thiên lương', 'Thất sát', 'Phá quân'];
export const DAC_HAM = {
'Tử vi': 'BĐMBVMMĐMBVB', 'Liêm trinh': 'VĐVHMHVĐVHMH', 'Thiên đồng': 'VHMĐHĐHHMHHĐ', 'Vũ khúc': 'VMVĐMHVMVĐMH',
'Thái dương': 'HĐVVVMMĐHHHH', 'Thiên cơ': 'ĐĐHMMVĐĐVMMH', 'Thái âm': 'VĐHHHHHĐVMMM', 'Tham lang': 'HMĐHVHHMĐHVH',
'Cự môn': 'VHVMHHVHĐMHĐ', 'Thiên tướng': 'VĐMHVĐVĐMHVĐ', 'Thiên lương': 'VĐVVMHMĐVHMH', 'Thất sát': 'MĐMHHVMĐMHHV',
'Phá quân': 'MVHHĐHMVHHĐH',
};
const _oh = (star, chi) => { const s = DAC_HAM[star]; return s ? [...s][chi] : ''; };
export const TU_HOA = [
['Liêm trinh', 'Phá quân', 'Vũ khúc', 'Thái dương'],
['Thiên cơ', 'Thiên lương', 'Tử vi', 'Thái âm'],
['Thiên đồng', 'Thiên cơ', 'Văn xương', 'Liêm trinh'],
['Thái âm', 'Thiên đồng', 'Thiên cơ', 'Cự môn'],
['Tham lang', 'Thái âm', 'Hữu bật', 'Thiên cơ'],
['Vũ khúc', 'Tham lang', 'Thiên lương', 'Văn khúc'],
['Thái dương', 'Vũ khúc', 'Thái âm', 'Thiên đồng'],
['Cự môn', 'Thái dương', 'Văn khúc', 'Văn xương'],
['Thiên lương', 'Tử vi', 'Thiên phủ', 'Vũ khúc'],
['Phá quân', 'Cự môn', 'Thái âm', 'Tham lang'],
];
export const TU_HOA_NOTE = { 6: 'Năm Canh: có trường phái an Hoá khoa Thiên đồng, Hoá kỵ Thái âm; Thiên khôi – Thiên việt có nơi an ở Ngọ – Dần.', 8: 'Năm Nhâm: có trường phái an Hoá khoa Tả phù thay Thiên phủ.' };
const _o4 = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const _o3 = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [6, 2], [3, 5], [3, 5]];
const _o8 = [7, 4, 5, 2, 3, 9, 11, 9, 10, 6];
const _o7 = [9, 8, 0, 11, 3, 2, 6, 5, 6, 5];
const _o9 = [[8, 9], [6, 7], [4, 5], [2, 3], [0, 1]];
const _o0 = ['Bác sĩ', 'Lực sĩ', 'Thanh long', 'Tiểu hao', 'Tướng quân', 'Tấu thư', 'Phi liêm', 'Hỷ thần', 'Bệnh phù', 'Đại hao', 'Phục binh', 'Quan phủ'];
const _o6 = ['Thái tuế', 'Thiếu dương', 'Tang môn', 'Thiếu âm', 'Quan phù', 'Tử phù', 'Tuế phá', 'Long đức', 'Bạch hổ', 'Phúc đức', 'Điếu khách', 'Trực phù'];
export const TRANG_SINH = ['Tràng sinh', 'Mộc dục', 'Quan đới', 'Lâm quan', 'Đế vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
export const CAT = new Set(['Lộc tồn', 'Tả phù', 'Hữu bật', 'Văn xương', 'Văn khúc', 'Thiên khôi', 'Thiên việt', 'Thiên mã', 'Hoá lộc', 'Hoá quyền', 'Hoá khoa', 'Long trì', 'Phượng các', 'Giải thần', 'Tam thai', 'Bát toạ', 'Ân quang', 'Thiên quý', 'Hồng loan', 'Thiên hỷ', 'Thiên quan', 'Thiên phúc', 'Thiên tài', 'Thiên thọ', 'Nguyệt đức', 'Thiên đức', 'Thiên y']);
export const HUNG = new Set(['Kình dương', 'Đà la', 'Hoả tinh', 'Linh tinh', 'Địa không', 'Địa kiếp', 'Hoá kỵ', 'Thiên hình', 'Thiên khốc', 'Thiên hư', 'Cô thần', 'Quả tú', 'Kiếp sát', 'Thiên không', 'Thiên la', 'Địa võng', 'Thiên thương', 'Thiên sứ']);
const _os = (p) => _ot(2 - p, 12);
export function lapLaSo({ lunar, gio, gender = 'male', nowYear = null } = {}) {
if (!lunar || !Number.isInteger(gio) || gio < 0 || gio > 11) return null;
const _og = lunar.day, m = lunar.month, y = lunar.year;
if (!(_og >= 1 && _og <= 30 && m >= 1 && m <= 12)) return null;
const _ob = canOfYear(y), z = chiOfYear(y), yang = _ob % 2 === 0, male = gender !== 'female';
const dir = (male ? 1 : -1) * (yang ? 1 : -1);
const menh = _ot(2 + (m - 1) - gio, 12), than = _ot(2 + (m - 1) + gio, 12);
const _oc = _ot(_ob * 2 + 2, 10);
const _od = (p) => _ot(_oc + _ot(p - 2, 12), 10);
const _of = napAm(_od(menh), menh)[1];
const [cucSo, cucTen] = CUC[_of];
const _ou = napAm(_ob, z);
const P = Array.from({ length: 12 }, (_, chi) => ({ chi, chiTen: CHI[chi], can: CAN[_od(chi)], hanh: HANH_CHI[chi], name: CUNG[_ot(chi - menh, 12)], isThan: chi === than, major: [], good: [], bad: [], other: [], vong: {}, tuan: false, triet: false }));
const pos = {};
const _ox = (name, p, kind) => { p = _ot(p, 12); pos[name] = p; const s = { name }; if (kind === 'major') s.dh = _oh(name, p); (kind === 'major' ? P[p].major : CAT.has(name) ? P[p].good : HUNG.has(name) ? P[p].bad : P[p].other).push(s); return p; };
let _oy = 1; while (_oy * cucSo < _og) _oy++;
const lech = _oy * cucSo - _og;
const _o17 = _ot(2 + (_oy - 1) + (lech % 2 ? -lech : lech), 12);
const _o14 = _ot(4 - _o17, 12);
[['Tử vi', 0], ['Thiên cơ', -1], ['Thái dương', -3], ['Vũ khúc', -4], ['Thiên đồng', -5], ['Liêm trinh', -8]].forEach(([n, o]) => _ox(n, _o17 + o, 'major'));
[['Thiên phủ', 0], ['Thái âm', 1], ['Tham lang', 2], ['Cự môn', 3], ['Thiên tướng', 4], ['Thiên lương', 5], ['Thất sát', 6], ['Phá quân', 10]].forEach(([n, o]) => _ox(n, _o14 + o, 'major'));
const _op = _o4[_ob];
_ox('Lộc tồn', _op); _ox('Kình dương', _op + 1); _ox('Đà la', _op - 1);
_o0.forEach((n, i) => { P[_ot(_op + dir * i, 12)].vong.bacsi = n; });
_o6.forEach((n, i) => { P[_ot(z + i, 12)].vong.thaitue = n; });
_ox('Thiên không', z + 1); _ox('Nguyệt đức', z + 5); _ox('Thiên đức', z + 9);
const _o15 = { 2: 8, 5: 8, 3: 11, 4: 5, 6: 2 }[cucSo];
TRANG_SINH.forEach((n, i) => { P[_ot(_o15 + dir * i, 12)].vong.trangsinh = n; });
const _o10 = _ox('Tả phù', 4 + (m - 1)); _ox('Hữu bật', _os(_o10));
const _o11 = _ox('Tam thai', _o10 + (_og - 1)); _ox('Bát toạ', _os(_o11));
const _ok = _ox('Thiên hình', 9 + (m - 1)); const _oz = _ox('Thiên riêu', _ok + 4); _ox('Thiên y', _oz);
const _o18 = _ox('Văn khúc', 4 + gio), vx = _ox('Văn xương', _os(_o18));
const _oa = _ox('Ân quang', vx + (_og - 2)); _ox('Thiên quý', _os(_oa));
_ox('Địa kiếp', 11 + gio); _ox('Địa không', 11 - gio);
const _oj = z % 4;
const [hoaStart, linhStart] = [[2, 10], [3, 10], [1, 3], [9, 10]][_oj];
_ox('Hoả tinh', hoaStart + dir * gio); _ox('Linh tinh', linhStart - dir * gio);
const [khoi, viet] = _o3[_ob]; _ox('Thiên khôi', khoi); _ox('Thiên việt', viet);
_ox('Thiên quan', _o8[_ob]); _ox('Thiên phúc', _o7[_ob]);
const _oq = _ox('Thiên mã', [2, 11, 8, 5][_oj]);
_ox('Hoa cái', _oq + 2); _ox('Kiếp sát', _oq + 3); _ox('Đào hoa', _oq + 7);
const _oo = _ox('Long trì', 4 + z); const _ov = _ox('Phượng các', _os(_oo)); _ox('Giải thần', _ov);
_ox('Thiên khốc', 6 - z); _ox('Thiên hư', 6 + z);
const _ol = _ox('Hồng loan', 3 - z); _ox('Thiên hỷ', _ol + 6);
const _oe = [2, 2, 5, 5, 5, 8, 8, 8, 11, 11, 11, 2][z]; _ox('Cô thần', _oe); _ox('Quả tú', _oe - 4);
_ox('Thiên tài', menh + z); _ox('Thiên thọ', than + z);
_ox('Thiên thương', menh + 5); _ox('Thiên sứ', menh + 7);
_ox('Thiên la', 4); _ox('Địa võng', 10);
const _om = ['Hoá lộc', 'Hoá quyền', 'Hoá khoa', 'Hoá kỵ'];
TU_HOA[_ob].forEach((star, i) => {
const p = pos[star];
_ox(_om[i], p);
const s = P[p].major.find((x) => x.name === star) || [...P[p].good, ...P[p].bad, ...P[p].other].find((x) => x.name === star);
if (s) s.hoa = _om[i].replace('Hoá ', '');
});
const _o16 = z + (9 - _ob);
P[_ot(_o16 + 1, 12)].tuan = true; P[_ot(_o16 + 2, 12)].tuan = true;
_o9[_ob % 5].forEach((p) => { P[p].triet = true; });
const _o13 = [10, 7, 4, 1][_oj];
const s = male ? 1 : -1;
P.forEach((x) => {
const _on = dir > 0 ? _ot(x.chi - menh, 12) : _ot(menh - x.chi, 12);
x.daiVan = [cucSo + 10 * _on, cucSo + 10 * _on + 9];
x.tieuHan = CHI[_ot(z + s * (x.chi - _o13), 12)];
});
let now = null;
if (Number.isInteger(nowYear) && nowYear >= y) {
const age = nowYear - y + 1, nz = chiOfYear(nowYear);
const _oi = P.find((x) => age >= x.daiVan[0] && age <= x.daiVan[1]) || null;
const _o12 = P.find((x) => x.tieuHan === CHI[nz]) || null;
now = { year: nowYear, age, daiVan: _oi ? _oi.chi : null, tieuHan: _o12 ? _o12.chi : null };
if (_oi) _oi.nowDaiVan = true;
if (_o12) _o12.nowTieuHan = true;
}
const _or = menh % 2 === 0;
const notes = [];
if (lunar.leap) notes.push(`Sinh tháng ${m} nhuận: lá số an như tháng ${m} (có trường phái tính nửa sau tháng nhuận là tháng sau).`);
if (TU_HOA_NOTE[_ob]) notes.push(TU_HOA_NOTE[_ob]);
if (gio === 0) notes.push('Giờ Tý (23h–1h): app giữ nguyên ngày đã nhập; sinh sau 23h có trường phái tính sang ngày hôm sau.');
return {
lunar: { ...lunar }, gio, gender: male ? 'male' : 'female',
canNam: CAN[_ob], chiNam: CHI[z], yearCanChi: `${CAN[_ob]} ${CHI[z]}`, yang, dir,
amDuong: (yang ? 'Dương ' : 'Âm ') + (male ? 'nam' : 'nữ'),
amDuongLy: yang === _or ? 'Âm dương thuận lý' : 'Âm dương nghịch lý',
menh, than, menhChi: CHI[menh], thanChi: CHI[than], thanCung: P[than].name,
cuc: { so: cucSo, ten: cucTen, hanh: _of },
napAm: { ten: _ou[0], hanh: _ou[1] }, menhCuc: menhCuc(_ou[1], _of),
palaces: P, pos, now, notes,
};
}
export function summary(ls, { name = '' } = {}) {
if (!ls) return '';
const _ow = (p) => `${p.name} (${p.can} ${p.chiTen}${p.isThan ? ', cư Thân' : ''}${p.tuan ? ', Tuần' : ''}${p.triet ? ', Triệt' : ''}; đại vận ${p.daiVan[0]}–${p.daiVan[1]}): ` +
(p.major.length ? p.major.map((s) => s.name + (s.dh ? ` (${s.dh})` : '') + (s.hoa ? ` hoá ${s.hoa}` : '')).join(', ') : 'vô chính diệu') +
(p.good.length ? '; cát tinh: ' + p.good.map((s) => s.name).join(', ') : '') + (p.bad.length ? '; sát/hung: ' + p.bad.map((s) => s.name).join(', ') : '') +
(p.vong.trangsinh ? '; ' + p.vong.trangsinh : '');
const order = [...ls.palaces].sort((a, b) => CUNG.indexOf(a.name) - CUNG.indexOf(b.name));
return [
`Lá số tử vi${name ? ' của ' + name : ''}: ${ls.amDuong}, năm ${ls.yearCanChi}, sinh ngày ${ls.lunar.day} tháng ${ls.lunar.month}${ls.lunar.leap ? ' nhuận' : ''} âm lịch, giờ ${CHI[ls.gio]}.`,
`Bản mệnh ${ls.napAm.ten}; ${ls.cuc.ten}; ${ls.menhCuc}; ${ls.amDuongLy}. Mệnh an tại ${ls.menhChi}, Thân cư ${ls.thanCung} (${ls.thanChi}).`,
ls.now ? `Năm ${ls.now.year} (${ls.now.age} tuổi âm): đại vận ở cung ${ls.palaces[ls.now.daiVan]?.name || '?'}, tiểu hạn ở cung ${ls.palaces[ls.now.tieuHan]?.name || '?'}.` : '',
...order.map(_ow),
].filter(Boolean).join('\n');
}
export function aiPrompt(ls, { name = '' } = {}) {
return withRules(`Bạn là người am hiểu Tử vi đẩu số (trường phái Việt Nam). Dựa trên lá số dưới đây (đã an sao sẵn, không cần tính lại), viết phần luận giải TIẾNG VIỆT, giọng nhẹ nhàng, tích cực, thận trọng cho khách của một chuyên viên tư vấn bất động sản:
1) Tổng quan Mệnh – Thân (tính cách, điểm mạnh) 4–5 câu.
2) Tài bạch, Quan lộc, Điền trạch (tiền bạc, công việc, nhà đất) – mỗi cung 2–3 câu.
3) Vận hạn năm nay (đại vận, tiểu hạn) 3–4 câu, gợi ý thời điểm thuận lợi để an cư/mua nhà.
4) 3 lời khuyên ngắn.
Không phán điều xấu tuyệt đối, không nói về bệnh tật/tuổi thọ/tai nạn, không cam kết. Cuối bài ghi: "Luận giải chỉ mang tính tham khảo."
${summary(ls, { name })}`);
}
