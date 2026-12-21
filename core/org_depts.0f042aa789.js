export async function renderOrgPanel(box, { ui, api, onChange } = {}) {
const { h, button, field, badge, toast } = ui;
let _o3 = null;
try { _o3 = await api.call('org.depts', {}); } catch (e) {
ui.mountTo(box, h('p', { class: 'muted small' }, e && e.code === 'UNKNOWN_ACTION' ? 'Máy chủ bản cũ chưa có "Phòng ban" – cập nhật máy chủ.' : (e && (e.userMessage || e.message)) || ''));
return;
}
const _o4 = () => renderOrgPanel(box, { ui, api, onChange });
const newDept = field({ label: 'Thêm phòng', id: 'dept-new', placeholder: 'vd Phòng Dự án', autocomplete: 'off' });
newDept.input.setAttribute('data-testid', 'dept-new');
const chips = h('div', { class: 'chips', 'data-testid': 'dept-list' }, (_o3.names || []).map((_o2) => h('span', { class: 'org-dept' }, badge(_o2, (_o3.base || []).includes(_o2) ? 'info' : 'neutral'),
(_o3.custom || []).includes(_o2) ? button('', async () => {
if (!(await ui.confirm('Xoá phòng "' + _o2 + '"? Người và nhóm đang ở phòng này về "Chưa chọn phòng".', { ok: 'Xoá phòng', title: 'Xoá phòng' }))) return;
await api.call('org.dept_remove', { name: _o2 }); toast('Đã xoá phòng', 'ok'); _o4(); if (onChange) onChange();
}, { kind: 'ghost', small: true, icon: 'x', title: 'Xoá phòng ' + _o2, testid: 'dept-del-' + _o2 }) : null)));
ui.mountTo(box, h('div', { class: 'sub-block org-panel', 'data-testid': 'org-panel' },
h('h4', { class: 'section-title' }, 'Phòng ban'),
h('p', { class: 'muted small' }, 'Gom người theo phòng (Kinh doanh, Marketing, Hành chính hoặc tên tự đặt). Nhóm sale ở Kho lead thuộc một phòng. Quyền vẫn tick ở từng người – phòng chỉ để gom người.'),
chips,
h('div', { class: 'btn-row' }, newDept, button('Thêm phòng', async () => {
const _o2 = String(newDept.getValue() || '').trim(); if (!_o2) return;
await api.call('org.dept_add', { name: _o2 }); toast('Đã thêm phòng ' + _o2, 'ok'); _o4();
}, { kind: 'secondary', icon: 'plus', testid: 'dept-add' }))));
}
export async function memberDeptField(box, { ui, api, user: u, onSaved } = {}) {
let _o3;
try { _o3 = await api.call('org.depts', {}); } catch { return; }
const _o0 = (_o3.members && _o3.members[u.id]) || '';
const _o1 = ui.field({ label: 'Phòng', type: 'select', value: _o0, id: 'user-dept', options: [{ value: '', label: 'Chưa chọn phòng' }, ...(_o3.names || []).map((_o2) => ({ value: _o2, label: _o2 }))],
onChange: async (v) => {
try { await api.call('org.dept_set', { user_id: u.id, dept: v }); ui.toast('Đã chuyển ' + (u.full_name || u.username) + ' sang ' + (v || 'Chưa chọn phòng'), 'ok'); if (onSaved) await onSaved(); }
catch (e) { ui.toast((e && (e.userMessage || e.message)) || 'Chưa lưu được', 'warn'); }
} });
_o1.setAttribute && _o1.setAttribute('data-testid', 'user-dept-field');
ui.mountTo(box, _o1);
}
export default { renderOrgPanel, memberDeptField };
