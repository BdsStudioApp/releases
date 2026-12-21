import { findForbidden } from './video.js';
const _o2 = /(\+?84|0)(\s?[.-]?\d){8,10}\b/g;
const _o0 = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
export const redact = _oa => String(_oa ?? '').replace(_o0, '[email ẩn]').replace(_o2, '[sđt ẩn]');
const _o3 = [/cam kết (lợi nhuận|lãi|tăng giá|sinh lời)/i, /lợi nhuận\s*\d+\s*%/i, /chắc chắn (lãi|lời|tăng)/i, /bảo đảm (lợi nhuận|tăng giá)/i, /không lo lỗ/i, /(tốt|rẻ) nhất (thị trường|hà nội)/i];
const _o1 = /(hoàn thành|thông xe|khánh thành|vận hành|đưa vào sử dụng|đi vào hoạt động|khởi công)/i;
const _o4 = { 'xây xựng': 'xây dựng', 'sử lý': 'xử lý', 'chuẩn đoán': 'chẩn đoán', 'vô hình chung': 'vô hình trung', 'sát nhập': 'sáp nhập', 'giành dụm': 'dành dụm', 'tham quang': 'tham quan', 'cở sở': 'cơ sở' };
export function localReview(text) {
const t = String(text || '').normalize('NFC');
const _o7 = t.toLowerCase();
const _o6 = [];
for (const _ob of findForbidden(t)) _o6.push({ type: 'tu_cam', text: _ob, fix: 'Bỏ cụm "' + _ob + '"' });
for (const _o9 of _o3) { const _o8 = t.match(_o9); if (_o8) _o6.push({ type: 'luat', text: _o8[0], fix: 'Không hứa lợi nhuận/cam kết – Luật Kinh doanh BĐS 2023, Luật Quảng cáo' }); }
for (const _oa of t.split(/(?<=[.!?\n])/)) {
if (_o1.test(_oa) && /(20[2-4]\d|năm tới|sắp)/i.test(_oa) && !/dự kiến|kế hoạch|theo quy hoạch|đề xuất|đã\s+(hoàn thành|thông xe|khánh thành|khởi công)/i.test(_oa)) {
_o6.push({ type: 'du_kien', text: _oa.trim().slice(0, 120), fix: 'Thêm "dự kiến" (chưa hoàn thành thì không viết như đã xong)' });
}
}
const _o5 = /\d+([.,]\d+)?\s*(tỷ|triệu|%|km|phút|m2|m²|ha)/i.test(t);
if (_o5 && !/nguồn|theo\s+(quyết định|báo|sở|bộ|ubnd|thông báo)/i.test(_o7)) _o6.push({ type: 'so_lieu', text: 'Có số liệu nhưng không ghi nguồn', fix: 'Thêm dòng "Nguồn: …" cho mọi con số' });
for (const [bad, good] of Object.entries(_o4)) if (_o7.includes(bad)) _o6.push({ type: 'chinh_ta', text: bad, fix: good });
return _o6;
}
export function extractJson(text) {
const _oa = String(text ?? '').replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');
try { return JSON.parse(_oa); } catch { }
const _o8 = _oa.match(/[[{][\s\S]*[\]}]/);
if (_o8) { try { return JSON.parse(_o8[0]); } catch { } }
return null;
}
