export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const GIO = CHI.map((c, i) => ({ i, chi: c, from: (23 + i * 2) % 24, to: (1 + i * 2) % 24 }));
export const gioLabel = (i) => { const _od = GIO[i]; return _od ? `${_od.chi} (${_od.from}h–${_od.to}h)` : ''; };
export const TZ = 7;
const _o2 = Math.floor;
const PI = Math.PI;
export function jdFromDate(dd, mm, yy) {
const _o6 = _o2((14 - mm) / 12), y = yy + 4800 - _o6, m = mm + 12 * _o6 - 3;
let jd = dd + _o2((153 * m + 2) / 5) + 365 * y + _o2(y / 4) - _o2(y / 100) + _o2(y / 400) - 32045;
if (jd < 2299161) jd = dd + _o2((153 * m + 2) / 5) + 365 * y + _o2(y / 4) - 32083;
return jd;
}
export function jdToDate(jd) {
let _o8, c;
if (jd > 2299160) { const _o6 = jd + 32044; _o8 = _o2((4 * _o6 + 3) / 146097); c = _o6 - _o2((_o8 * 146097) / 4); }
else { _o8 = 0; c = jd + 32082; }
const d = _o2((4 * c + 3) / 1461), e = c - _o2((1461 * d) / 4), m = _o2((5 * e + 2) / 153);
return [e - _o2((153 * m + 2) / 5) + 1, m + 3 - 12 * _o2(m / 10), _o8 * 100 + d - 4800 + _o2(m / 10)];
}
function _oo(_oi) {
const T = _oi / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
let _o3 = 2415020.75933 + 29.53058868 * _oi + 0.0001178 * T2 - 0.000000155 * T3;
_o3 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
const M = 359.2242 + 29.10535608 * _oi - 0.0000333 * T2 - 0.00000347 * T3;
const _o5 = 306.0253 + 385.81691806 * _oi + 0.0107306 * T2 + 0.00001236 * T3;
const F = 21.2964 + 390.67050646 * _oi - 0.0016528 * T2 - 0.00000239 * T3;
let _o0 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
_o0 = _o0 - 0.4068 * Math.sin(_o5 * dr) + 0.0161 * Math.sin(dr * 2 * _o5);
_o0 -= 0.0004 * Math.sin(dr * 3 * _o5);
_o0 = _o0 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + _o5));
_o0 = _o0 - 0.0074 * Math.sin(dr * (M - _o5)) + 0.0004 * Math.sin(dr * (2 * F + M));
_o0 = _o0 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + _o5));
_o0 = _o0 + 0.0010 * Math.sin(dr * (2 * F - _o5)) + 0.0005 * Math.sin(dr * (2 * _o5 + M));
const _oa = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
return _o3 + _o0 - _oa;
}
function _os(jdn) {
const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
const _o4 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
let _o1 = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
_o1 += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
let L = (_o4 + _o1) * dr;
L -= PI * 2 * _o2(L / (PI * 2));
return L;
}
const _oh = (_o9, tz) => _o2(_os(_o9 - 0.5 - tz / 24) / PI * 6);
const _og = (_oi, tz) => _o2(_oo(_oi) + 0.5 + tz / 24);
function _of(yy, tz) {
const _oq = jdFromDate(31, 12, yy) - 2415021;
const _oi = _o2(_oq / 29.530588853);
let _op = _og(_oi, tz);
if (_oh(_op, tz) >= 9) _op = _og(_oi - 1, tz);
return _op;
}
function _oe(_o7, tz) {
const _oi = _o2((_o7 - 2415021.076998695) / 29.530588853 + 0.5);
let _oj, i = 1, arc = _oh(_og(_oi + i, tz), tz);
do { _oj = arc; i++; arc = _oh(_og(_oi + i, tz), tz); } while (arc !== _oj && i < 14);
return i - 1;
}
export function solarToLunar(dd, mm, yy, tz = TZ) {
const _o9 = jdFromDate(dd, mm, yy);
const _oi = _o2((_o9 - 2415021.076998695) / 29.530588853);
let _on = _og(_oi + 1, tz);
if (_on > _o9) _on = _og(_oi, tz);
let _o7 = _of(yy, tz), b11 = _o7, lunarYear;
if (_o7 >= _on) { lunarYear = yy; _o7 = _of(yy - 1, tz); }
else { lunarYear = yy + 1; b11 = _of(yy + 1, tz); }
const _ol = _o9 - _on + 1;
const _ob = _o2((_on - _o7) / 29);
let leap = false, lunarMonth = _ob + 11;
if (b11 - _o7 > 365) {
const _ok = _oe(_o7, tz);
if (_ob >= _ok) { lunarMonth = _ob + 10; if (_ob === _ok) leap = true; }
}
if (lunarMonth > 12) lunarMonth -= 12;
if (lunarMonth >= 11 && _ob < 4) lunarYear -= 1;
return { day: _ol, month: lunarMonth, year: lunarYear, leap };
}
const _om = (_o6, n) => ((_o6 % n) + n) % n;
export const canOfYear = (y) => _om(y + 6, 10);
export const chiOfYear = (y) => _om(y + 8, 12);
export const canChiYear = (y) => `${CAN[canOfYear(y)]} ${CHI[chiOfYear(y)]}`;
export const canChiMonth = (m, y) => `${CAN[_om(y * 12 + m + 3, 10)]} ${CHI[_om(m + 1, 12)]}`;
export const canChiDay = (jd) => `${CAN[_om(jd + 9, 10)]} ${CHI[_om(jd + 1, 12)]}`;
export const canChiHour = (jd, gio) => `${CAN[_om(_om(jd + 9, 10) * 2 + gio, 10)]} ${CHI[gio]}`;
export function validSolar(d, m, y) {
d = Number(d); m = Number(m); y = Number(y);
if (![d, m, y].every(Number.isInteger) || y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1) return null;
const _oc = [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
return d <= _oc ? { d, m, y } : null;
}
export function lunarInfo(d, m, y, gio = null) {
const _or = validSolar(d, m, y);
if (!_or) return null;
const L = solarToLunar(_or.d, _or.m, _or.y);
const jd = jdFromDate(_or.d, _or.m, _or.y);
const _od = Number.isInteger(gio) && gio >= 0 && gio < 12 ? gio : null;
return {
solar: _or, ...L, jd,
yearCanChi: canChiYear(L.year), monthCanChi: canChiMonth(L.month, L.year), dayCanChi: canChiDay(jd),
hour: _od, hourCanChi: _od == null ? '' : canChiHour(jd, _od),
text: `ngày ${L.day} tháng ${L.month}${L.leap ? ' (nhuận)' : ''} năm ${canChiYear(L.year)}`,
};
}
