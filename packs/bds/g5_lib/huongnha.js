import { withRules } from '../../../shared/ai_rules.js';
export const SOFT = {
hoahai: 'Hoạ hại – mức nhẹ, chủ yếu là chuyện thị phi nhỏ',
lucsat: 'Lục sát – cần chú ý giữ hoà khí trong nhà',
nguquy: 'Ngũ quỷ – nên chú ý quản lý chi tiêu, giấy tờ',
tuyetmenh: 'Tuyệt mệnh – chưa phải hướng đẹp với mệnh này',
};
export const GOOD_MEAN = {
sinhkhi: 'Sinh khí – hướng đẹp nhất, chủ tài lộc, thăng tiến',
thieny: 'Thiên y – chủ sức khoẻ, có quý nhân giúp đỡ',
diennien: 'Diên niên – chủ gia đạo hoà thuận, các mối quan hệ bền vững',
phucvi: 'Phục vị – chủ bình an, cuộc sống vững vàng',
};
export const HANH = {
'Kim': { mau: 'trắng, ghi, bạc; thêm vàng, nâu đất (Thổ sinh Kim)', vat: 'đồ kim loại sáng màu, chuông gió kim loại, đá thạch anh/chị trắng' },
'Mộc': { mau: 'xanh lá; thêm đen, xanh dương (Thuỷ sinh Mộc)', vat: 'cây xanh, đồ gỗ, tranh phong cảnh cây cối' },
'Thuỷ': { mau: 'đen, xanh dương; thêm trắng, ghi (Kim sinh Thuỷ)', vat: 'bể cá nhỏ, tranh sông nước, đồ thuỷ tinh' },
'Hoả': { mau: 'đỏ, hồng, cam, tím; thêm xanh lá (Mộc sinh Hoả)', vat: 'đèn ánh vàng ấm, tranh mặt trời, cây xanh nhỏ' },
'Thổ': { mau: 'vàng, nâu đất, be; thêm đỏ, cam (Hoả sinh Thổ)', vat: 'đá thạch anh/chị vàng, đồ gốm sứ, bình đất nung' },
};
const _o3 = { 'Kim': 'Thuỷ', 'Thuỷ': 'Mộc', 'Mộc': 'Hoả', 'Hoả': 'Thổ', 'Thổ': 'Kim' };
const _o1 = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thuỷ', 'Thuỷ': 'Hoả', 'Hoả': 'Kim' };
const norm = (h) => String(h || '').replace('Thủy', 'Thuỷ').replace('Hỏa', 'Hoả');
export function nhaVoiNguoi(nha, nguoi) {
nha = norm(nha); nguoi = norm(nguoi);
if (nha === nguoi) return `nhà và người cùng hành ${nha} – tương hoà`;
if (_o3[nha] === nguoi) return `hành ${nha} của nhà sinh hành ${nguoi} của người – nhà nâng đỡ người ở`;
if (_o3[nguoi] === nha) return `hành ${nguoi} của người sinh hành ${nha} của nhà – người vun đắp cho nhà`;
if (_o1[nguoi] === nha) return `người hành ${nguoi}, nhà hành ${nha} – người làm chủ được ngôi nhà`;
return `nhà hành ${nha}, người hành ${nguoi} – nên tăng màu, vật phẩm hành ${Object.keys(_o3).find((k) => _o3[k] === nguoi)} để điều hoà`;
}
export const KINDS = [['chungcu', 'Chung cư'], ['nhadat', 'Nhà đất']];
const _o2 = 'Phong thuỷ chỉ là một phần khi chọn nhà – nên cân thêm vị trí, giá, pháp lý, tiện ích.';
export function advise(m, { name = '', napAm = null, cuc = null, kind = 'chungcu' } = {}) {
if (!m) return null;
kind = kind === 'nhadat' ? 'nhadat' : 'chungcu';
const _oa = m.person, hs = m.house, by = Object.fromEntries(_oa.good.map((g) => [g.star, g.dirVi]));
const _o6 = _oa.good.map((g) => g.dirVi).join(', '), badList = _oa.bad.map((b) => b.dirVi).join(', ');
const _o5 = name ? name : 'anh/chị';
const _o8 = `hướng ${hs.facingVi} (${m.ref}, sơn ${hs.son})`;
const _o7 = !!GOOD_MEAN[m.star];
const intro = [];
let title;
if (m.verdict === 'hop') {
title = 'Hướng nhà hợp với ' + _o5;
intro.push(`Tin vui cho ${_o5}: ${_o8} là hướng ${GOOD_MEAN[m.star]}. Nhà ${hs.groupVi} cùng nhóm ${_oa.groupVi} với ${_o5} (cung ${_oa.gua}), nên theo Bát trạch đây là căn hợp hướng.`);
} else if (m.verdict === 'tamduoc') {
title = 'Hướng nhà khá ổn';
intro.push(_o7
? `${_o8} rơi vào hướng ${GOOD_MEAN[m.star]} của ${_o5} – đây là điểm cộng. Chỉ có nhà ${hs.groupVi} khác nhóm ${_oa.groupVi}, nên ưu tiên bố trí những chỗ dùng nhiều theo hướng tốt của ${_o5}.`
: `Nhà ${hs.groupVi} cùng nhóm ${_oa.groupVi} với ${_o5} – đây là điểm cộng. Riêng hướng cửa (${_o8}) chưa trùng hướng tốt (${SOFT[m.star]}), nên ưu tiên bố trí những chỗ dùng nhiều theo hướng tốt của ${_o5}.`);
} else {
title = 'Hướng nhà chưa phải hướng tốt nhất theo tuổi';
intro.push(`Theo Bát trạch, ${_o8} chưa phải hướng tốt nhất với cung ${_oa.gua} của ${_o5} (${SOFT[m.star]}). Điều này khá thường gặp – mỗi hướng nhà chỉ hợp khoảng một nửa số người – và có thể bù một phần bằng cách bố trí trong nhà.`);
}
if (hs.border) intro.push('Lưu ý: số đo nằm sát ranh giới hai hướng – nên đo lại 2–3 lần ở vài chỗ để chắc chắn.');
const _o9 = _oa.element, nhaHanh = { 1: 'Thuỷ', 2: 'Thổ', 3: 'Mộc', 4: 'Mộc', 6: 'Kim', 7: 'Kim', 8: 'Thổ', 9: 'Hoả' }[hs.kua];
intro.push(`Ngũ hành: nhà toạ ${hs.sittingVi} (${hs.gua} – ${nhaHanh}), ${_o5} cung ${_oa.gua} (${_o9}): ${nhaVoiNguoi(nhaHanh, _o9)}.` +
(napAm ? ` Bản mệnh ${napAm.ten}${cuc ? ', ' + cuc.ten : ''}.` : ''));
const hanh = napAm ? norm(napAm.hanh) : norm(_o9);
const _o0 = HANH[hanh];
const mau = _o0 ? `Màu rèm, thảm, gối, tranh hợp ${napAm ? 'bản mệnh ' + napAm.ten : 'hành ' + hanh}: ${_o0.mau}; vật trang trí: ${_o0.vat}.` : null;
const _o4 = 'Nếu trong nhà có người hợp hướng này hơn (vợ/chồng, người trụ cột kinh tế), có thể lấy người đó làm "chủ nhà" theo phong thuỷ.';
let remedies;
if (kind === 'chungcu') {
remedies = [
`Giường ngủ: kê sao cho đầu giường quay về ${by.thieny} (Thiên y) hoặc ${by.diennien} (Diên niên); phòng không kê được thì chọn một trong các hướng tốt: ${_o6}.`,
`Chọn phòng: người trụ cột ngủ ở phòng có cửa sổ hoặc ban công nhìn về hướng tốt (${_o6}) nếu căn có.`,
`Bàn làm việc, bàn học: ngồi quay mặt về ${by.sinhkhi} (Sinh khí) hoặc ${by.phucvi} (Phục vị), lưng tựa tường.`,
`Sofa phòng khách: kê để người ngồi nhìn về một hướng tốt, lưng sofa tựa tường chắc.`,
'Lối vào: giữ sáng và gọn – đèn ánh vàng ấm, thảm chùi chân, kệ giày có cánh, một chậu cây xanh.',
'Bếp: chỉ điều chỉnh nếu thiết kế cho phép (bếp từ rời, đảo bếp) – khi đó để người đứng nấu quay mặt về một hướng tốt; bếp liền tủ thì giữ nguyên, chỉ cần gọn và sáng.',
];
if (mau) remedies.push(mau);
remedies.push(`Khi còn đang chọn căn: trường phái lấy cửa chính căn hộ, trường phái lấy ban công – căn có cửa hoặc ban công nhìn về ${_o6} sẽ dễ ưng hơn với ${_o5}.`);
} else {
remedies = [
`Cửa chính, cổng: nếu đang xây hoặc sửa, có thể chỉnh cửa/cổng lệch về hướng tốt (${_o6}); nhà đã xong thì dùng hiên, bình phong, kệ giày, cây xanh để lối vào sáng và thoáng.`,
`Giường ngủ: đầu giường quay về ${by.thieny} (Thiên y) hoặc ${by.diennien} (Diên niên); phòng ngủ chính đặt ở phần nhà ứng hướng tốt nếu được.`,
`Bàn làm việc: ngồi quay mặt về ${by.sinhkhi} (Sinh khí) hoặc ${by.phucvi} (Phục vị).`,
`Bếp: theo cách "toạ hung hướng cát" – đặt bếp ở phần nhà ứng hướng chưa hợp, người đứng nấu quay mặt về ${by.sinhkhi}, ${by.thieny} hoặc ${by.diennien}.`,
`Cầu thang, WC, kho: đặt ở phần nhà ứng các hướng chưa hợp (${badList}).`,
];
if (mau) remedies.push(mau);
}
if (m.verdict !== 'hop') remedies.push(_o4);
const closing = m.verdict === 'hop'
? `Tóm lại: theo Bát trạch, hướng căn hợp với ${_o5}. ${_o2} Thông tin chỉ mang tính tham khảo.`
: m.verdict === 'tamduoc'
? `Tóm lại: hướng căn khá ổn với ${_o5}; bố trí trong nhà như trên giúp tận dụng thêm các hướng tốt. ${_o2} Thông tin chỉ mang tính tham khảo.`
: `Tóm lại: hướng căn chưa phải hướng tốt nhất theo tuổi của ${_o5}, nhưng có thể bù một phần bằng cách bố trí trong nhà như trên. ${_o2} Thông tin chỉ mang tính tham khảo.`;
const text = [title + '.', ...intro, kind === 'chungcu' ? 'Gợi ý bố trí (chung cư – không cần sửa kết cấu):' : 'Gợi ý bố trí (nhà đất):', ...remedies.map((r) => '• ' + r), closing].join('\n');
return { verdict: m.verdict, kind, title, intro, remedies, closing, text };
}
export function aiPrompt(m, adv, { laSoText = '' } = {}) {
return withRules(`Bạn là chuyên gia phong thuỷ nhà ở (Bát trạch) và tử vi, viết cho chuyên viên bất động sản ĐỌC CHO KHÁCH NGHE. Tiếng Việt, giọng ấm áp, tích cực, nói giảm nói tránh; không dùng từ doạ (xấu nhất, đại hung, tai hoạ, chết…), không nói bệnh tật/tai nạn, không cam kết.
Viết 4 phần ngắn: (1) Hướng nhà với mệnh khách – kết luận trung thực, nhẹ nhàng; (2) Ngũ hành nhà – người – bản mệnh; (3) 5–7 cách bố trí làm được thật (với CHUNG CƯ chỉ gợi ý kê giường, bàn, sofa, chọn phòng, rèm, thảm, cây, đèn lối vào, màu sắc; không gợi ý đổi hướng cửa, dời bếp hay sửa kết cấu; bếp chỉ nói khi thiết kế cho phép); (4) Câu kết: không hứa chắc, nhắc phong thuỷ chỉ là một phần, nên cân thêm vị trí, giá, pháp lý, tiện ích. Cuối bài ghi: "Thông tin chỉ mang tính tham khảo."
Dữ liệu đã tính sẵn (không tính lại):
- Loại nhà: ${adv && adv.kind === 'nhadat' ? 'nhà đất' : 'chung cư'}.
- Hướng nhìn ra: ${m.house.facingVi} (${m.ref}), toạ ${m.house.sittingVi}, ${m.house.groupVi}.
- Khách: cung ${m.person.gua} (${m.person.element}), ${m.person.groupVi}; hướng tốt: ${m.person.good.map((g) => g.dirVi + ' ' + g.starVi).join(', ')}; hướng chưa hợp: ${m.person.bad.map((g) => g.dirVi).join(', ')}.
- Hướng nhà ứng sao: ${m.starVi}; đánh giá: ${{ hop: 'hợp', tamduoc: 'tạm được', khonghop: 'chưa hợp' }[m.verdict]}.
Bản luận giải soạn sẵn (làm nền, viết lại hay hơn và chi tiết hơn):
${adv ? adv.text : ''}
${laSoText ? '\nLá số tử vi của khách:\n' + laSoText : ''}`);
}
