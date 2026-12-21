export const BUNDLE_FORMAT = 'cty.room.v1';
export const LIMITS = Object.freeze({ bundleChars: 200000, skillChars: 4000, skills: 20, rules: 20, staff: 8, nameMax: 60, jobMax: 500 });
const _o8 = (id, name, desc, body) => ({ id, name, desc, body: body.trim(), version: 1 });
export const SKILLS_V1 = Object.freeze([
_o8('cty_chao_lead_moi', 'Chào lead mới', 'Tin đầu tiên cho khách vừa để lại số: cảm ơn, xác nhận nhu cầu, hẹn gọi', `
# Chào lead mới
1. Chào bằng tên (nếu có), cảm ơn đã để lại thông tin, nói rõ mình là ai.
2. Nhắc lại đúng điều khách quan tâm (dự án / loại căn) – không thêm thông tin ngoài dữ liệu.
3. Hỏi MỘT câu mở để hiểu nhu cầu (mua ở hay đầu tư, vốn dự kiến).
4. Đề nghị khung giờ gọi ngắn 5 phút.
Cấm: giá căn cụ thể, chiết khấu, "đặt cọc/giữ chỗ" khi dự án chưa đủ điều kiện.`),
_o8('cty_de_anh_suy_nghi', 'Xử lý "để anh/chị suy nghĩ"', 'Trả lời khi khách nói để suy nghĩ thêm: tôn trọng, hỏi điều còn băn khoăn, hẹn mốc', `
# "Để anh/chị suy nghĩ thêm"
1. Đồng ý, cảm ơn – không ép.
2. Hỏi khách đang cân nhắc điều gì nhất: tài chính, vị trí, pháp lý hay thời điểm.
3. Đưa đúng một thông tin giúp quyết định (có nguồn), không dồn nhiều.
4. Hẹn một mốc liên hệ lại cụ thể.`),
_o8('cty_gia_cao', 'Xử lý "giá cao quá"', 'So sánh cùng tiêu chí, nói rõ tổng chi phí sở hữu, không hạ giá thay chủ đầu tư', `
# "Giá cao quá"
1. Ghi nhận cảm nhận của khách.
2. So sánh cùng tiêu chí: diện tích thông thuỷ, tiến độ thanh toán, pháp lý, bàn giao, tiện ích.
3. Tách tiền đợt đầu và phần đóng theo tiến độ/vay – khách thường lo đợt đầu.
4. Không tự hứa giảm giá; chiết khấu chỉ theo chính sách đang áp dụng.`),
_o8('cty_cham_khach_nguoi', 'Hỏi thăm khách lâu không liên hệ', 'Tin chăm khách im lặng 30/60/90 ngày: có lý do mới để liên hệ, không làm phiền', `
# Khách lâu không liên hệ
1. Mở đầu bằng một lý do mới, có thật (tiến độ, chính sách mới, tin khu vực có nguồn).
2. Hỏi khách còn quan tâm không – cho phép khách nói "không".
3. Ngắn, tối đa 4 câu. Khách đã từ chối thì không nhắn tiếp.`),
_o8('cty_dot_dong_tien', 'Nhắc đợt đóng tiền', 'Nhắc khách đã mua về đợt thanh toán sắp tới: số đợt, hạn, kênh hỗ trợ', `
# Nhắc đợt đóng tiền
1. Nêu đúng tên đợt và hạn theo lịch trong app – không tự tính số tiền nếu không có dữ liệu.
2. Hỏi khách có cần hỗ trợ giấy tờ / ngân hàng không.
3. Giọng hỗ trợ, không đòi nợ.`),
_o8('cty_chinh_sach_moi', 'Báo chính sách mới', 'Báo khách đang quan tâm về chính sách bán hàng mới đã duyệt, có ngày hiệu lực', `
# Chính sách mới
1. Chỉ báo chính sách ĐÃ DUYỆT trong app, nêu ngày hiệu lực.
2. Nói điểm có lợi cho khách bằng lời thường; điều kiện áp dụng nói rõ.
3. Mời khách nhận bảng tính chi tiết qua Zalo.`),
_o8('cty_quy_hoach_dung_luat', 'Viết về quy hoạch đúng luật', 'Nội dung về hạ tầng/quy hoạch: dự kiến khác đã xong, ghi nguồn văn bản', `
# Quy hoạch, hạ tầng
1. Việc chưa xong luôn ghi "dự kiến", "theo quy hoạch".
2. Mọi con số (km, phút, vốn đầu tư) ghi nguồn: quyết định, cơ quan, báo chính thống.
3. Không suy ra "chắc chắn tăng giá".`),
_o8('cty_hoi_nhu_cau', 'Hỏi nhu cầu cuộc gọi đầu', 'Năm câu hỏi phân loại khách: vốn, mục đích, dự án, thời điểm, người quyết định', `
# Hỏi nhu cầu (cuộc gọi đầu)
Hỏi lần lượt, chỉ hỏi điều hồ sơ còn thiếu:
- Vốn tự có, có vay không? - Mua ở hay đầu tư? - Dự án/khu vực, số phòng ngủ? - Khi nào cần nhà/xuống tiền? - Ai cùng quyết định?
Ghi câu trả lời vào hồ sơ – app tự chấm mức quan tâm, không đoán.`),
]);
const room = (id, name, icon, staff, extra = {}) => ({ id, name, icon, staff, max_level: 'B', cap: 20, rules: [], skills: [], ...extra });
export const ROOM_TEMPLATES = Object.freeze([
room('care', 'Phòng Chăm khách', '🤝', [{ id: 'care', name: 'Chăm sóc khách' }, { id: 'control', name: 'Kiểm soát' }], {
sources: ['hot_stale', 'cold', 'payment_soon', 'policy_new'], skills: ['cty_cham_khach_nguoi', 'cty_dot_dong_tien', 'cty_chinh_sach_moi', 'cty_de_anh_suy_nghi', 'cty_gia_cao'] }),
room('leads', 'Phòng Kinh doanh', '📞', [{ id: 'reception', name: 'Lễ tân lead' }, { id: 'finance', name: 'Chuyên viên tài chính' }, { id: 'control', name: 'Kiểm soát' }], {
sources: ['new_uncontacted'], skills: ['cty_chao_lead_moi', 'cty_hoi_nhu_cau'] }),
room('source', 'Phòng Bảng hàng', '📦', [{ id: 'source', name: 'Theo dõi bảng hàng' }], { sources: ['stale_policy'], max_level: 'B' }),
room('marketing', 'Phòng Marketing', '🎬', [{ id: 'writer', name: 'Biên kịch' }, { id: 'research', name: 'Nghiên cứu' }, { id: 'control', name: 'Kiểm soát' }], {
skills: ['cty_quy_hoach_dung_luat'] }),
room('landing', 'Phòng Landing dự án mới', '🧭', [{ id: 'research', name: 'Nghiên cứu dự án' }, { id: 'writer', name: 'Biên tập nội dung' }, { id: 'control', name: 'Kiểm soát' }], {
max_level: 'B', rules: ['Dự án chưa đủ điều kiện mở bán: chỉ "đăng ký nhận thông tin", không nhận đặt cọc/giữ chỗ', 'Thông tin không có nguồn thì ghi "cần kiểm lại"'] }),
]);
const _o1 = /(AIza[0-9A-Za-z_-]{20,}|sk-[0-9A-Za-z_-]{20,}|\b\d{8,10}:[A-Za-z0-9_-]{30,}\b|eyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}|(password|mật khẩu|token|api[_ ]?key)\s*[:=]\s*\S+)/gi;
const _o0 = /(\+?84|0)(\s?[.-]?\d){8,10}\b/g;
const EMAIL_RE = /[\w.+-]+@[\w-]+\.[\w.-]+/g;
export const scrub = s => String(s ?? '').replace(_o1, '[đã xoá khoá]').replace(EMAIL_RE, '[email ẩn]').replace(_o0, '[sđt ẩn]');
const _o4 = (s, max) => scrub(s).slice(0, max);
function _o9(s) {
const _o6 = { id: String(s.id).replace(/\d{6,}/g, '').slice(0, 40) || 'nv', name: _o4(s.name, LIMITS.nameMax) };
if (s.job) _o6.job = _o4(s.job, LIMITS.jobMax);
if (Array.isArray(s.skills)) _o6.skills = s.skills.filter(x => typeof x === 'string').map(x => x.slice(0, 60)).slice(0, LIMITS.skills);
if (s.cap !== undefined) _o6.cap = Math.max(1, Math.min(100, Math.round(Number(s.cap)) || 20));
return _o6;
}
export function exportRoom(_o7, skills = []) {
const _o3 = {
format: BUNDLE_FORMAT, exported_at: new Date().toISOString().slice(0, 10),
room: { id: _o7.id, name: _o4(_o7.name, LIMITS.nameMax), icon: _o7.icon || '', max_level: _o7.max_level === 'A' ? 'A' : 'B', cap: Math.min(100, Number(_o7.cap) || 20),
sources: (_o7.sources || []).slice(0, 10), staff: (_o7.staff || []).slice(0, LIMITS.staff).map(_o9),
rules: (_o7.rules || []).slice(0, LIMITS.rules).map(x => _o4(typeof x === 'string' ? x : x.text, 300)), skills: (_o7.skills || []).slice(0, LIMITS.skills) },
skills: skills.filter(s => (_o7.skills || []).includes(s.id)).slice(0, LIMITS.skills)
.map(s => ({ id: s.id, name: _o4(s.name, LIMITS.nameMax), desc: _o4(s.desc, 300), body: _o4(s.body, LIMITS.skillChars), version: Number(s.version) || 1 })),
};
return JSON.stringify(_o3);
}
export function importRoom(text, existingIds = []) {
if (typeof text !== 'string' || text.length > LIMITS.bundleChars) return { ok: false, error: 'Tệp quá lớn hoặc không đọc được' };
let b; try { b = JSON.parse(text); } catch { return { ok: false, error: 'Không phải tệp phòng của Công ty AI' }; }
if (!b || b.format !== BUNDLE_FORMAT || !b.room || !b.room.name) return { ok: false, error: 'Sai định dạng (cần ' + BUNDLE_FORMAT + ')' };
let id = String(b.room.id || 'room').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 30) || 'room';
const _o2 = id; let _o5 = 2;
while (existingIds.includes(id)) id = _o2 + '_' + (_o5++);
const _o7 = JSON.parse(exportRoom({ ...b.room, id }, (b.skills || []).filter(s => s && s.id && s.body)));
return { ok: true, room: _o7.room, skills: _o7.skills };
}
