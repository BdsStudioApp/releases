import { classOf, classOfWrite, aiMode, LEVELS, CTY_KIND_PREFIX } from './cty_actions.js';
export const TICKET_TTL_MS = 30 * 60000;
export const DEFAULT_DAILY_CAP = 30;
export const MAX_DAILY_CAP = 100;
export const clampCap = (v, d = DEFAULT_DAILY_CAP) => { const _o2 = Math.floor(Number(v)); return _o2 >= 1 ? Math.min(MAX_DAILY_CAP, _o2) : d; };
export const AI_ID_PREFIX = 'cty_ai_';
export const FOREIGN_AI_KINDS = Object.freeze(['ai_staff', 'ai_room', 'ai_memory', 'ai_skill', 'ai_staff_hidden', 'ai_room_hidden', 'ai_memory_hidden', 'ai_skill_hidden']);
export const FOREIGN_AI_JOB_TYPES = Object.freeze(['staff_task']);
export const FOREIGN_AI_SETTINGS = Object.freeze(['memory', 'memory_summary', 'memory_seeded', 'staff', 'rooms', 'staff_chat', 'skills', 'skill_versions', 'ai.routes', 'budget']);
export const CTY_KINDS = Object.freeze({ staff: 'cty_staff', room: 'cty_room', memory: 'cty_memory', skill: 'cty_skill', rule: 'cty_rule', audit: 'cty_audit', intent: 'cty_intent', proposal: 'cty_proposal' });
export const CTY_JOB_TYPE = 'cty_task';
export const CTY_SETTING_PREFIX = 'cty.';
const _o3 = l => LEVELS.indexOf(l);
export const isAiId = id => String(id || '').startsWith(AI_ID_PREFIX);
export const isCtyKind = k => String(k || '').startsWith(CTY_KIND_PREFIX);
export function makeTicket({ staff, room, user, maxLevel = 'D', dailyCap, now = Date.now(), ttl = TICKET_TTL_MS, id, solo = false } = {}) {
if (!user || !user.id || isAiId(user.id)) throw new Error('Vé ủy quyền phải thay mặt một người thật');
if (!staff || !staff.id) throw new Error('Thiếu phòng AI');
const _o1 = LEVELS.includes(maxLevel) && maxLevel !== 'E' ? maxLevel : 'B';
return Object.freeze({
kind: 'cty_ticket', id: id || 'tk_' + now.toString(36), ai: true,
staff_id: String(staff.id).startsWith(AI_ID_PREFIX) ? staff.id : AI_ID_PREFIX + staff.id, staff_name: staff.name || '',
room_id: room && room.id || '', on_behalf_of: user.id, on_behalf_name: user.full_name || user.name || user.username || '', role: user.role || 'sale',
scope: (user.perms && user.perms.customers_scope) || 'own', perms: { ...(user.perms || {}) },
max_level: _o1, cap: clampCap(dailyCap), iat: now, exp: now + ttl, solo: !!solo,
});
}
export function canTouchCustomer(ticket, customer) {
if (!customer) return true;
if (ticket.scope === 'all') return true;
if (ticket.scope === 'own') return customer.owner === ticket.on_behalf_of;
return customer.created_by === ticket.on_behalf_of;
}
export function decide(ticket, req = {}, ctx = {}) {
const now = ctx.now || Date.now();
const _o0 = (reason, level = 'E') => ({ mode: 'deny', level, reason });
if (!ticket || ticket.kind !== 'cty_ticket' || !ticket.ai) return _o0('Không có vé ủy quyền hợp lệ');
if (now > ticket.exp) return _o0('Vé ủy quyền đã hết hạn');
let level;
if (req.action) level = classOf(req.action);
else if (req.table) {
const row = req.row || {}, before = req.before || {};
if (req.table === 'objects' && (FOREIGN_AI_KINDS.includes(row.kind) || FOREIGN_AI_KINDS.includes(before.kind))) return _o0('Dữ liệu của tính năng AI khác – gói Công ty AI không được đụng');
if (req.table === 'jobs' && (FOREIGN_AI_JOB_TYPES.includes(row.type) || FOREIGN_AI_JOB_TYPES.includes(before.type))) return _o0('Việc của tính năng AI khác – gói Công ty AI không được đụng');
if (req.table === 'jobs' && row.type && row.type !== CTY_JOB_TYPE) return _o0('Gói chỉ tạo việc loại ' + CTY_JOB_TYPE);
if (req.table === 'settings') {
const key = String(row.key || '');
if (!key.startsWith(CTY_SETTING_PREFIX)) return _o0('Cài đặt ngoài khu riêng của gói');
level = 'B';
} else level = classOfWrite(req.table, row);
if (req.table === 'objects' && req.before && 'owner' in row && row.owner !== before.owner) return _o0('AI không đổi người giữ khách – đề xuất chuyển khách qua thẻ duyệt');
if ((row.owner && isAiId(row.owner)) || (row.created_by && isAiId(row.created_by))) return _o0('Khách không bao giờ thuộc về phòng AI');
} else return _o0('Yêu cầu không rõ');
if (req.action && /^(pool\.push|objects\.assign|members\.reassign)$/.test(req.action) && isAiId(ctx.assignee)) return _o0('Không chia lead cho phòng AI');
const mode = aiMode(level);
if (mode === 'deny') return _o0('Hành động cấm với AI (' + (req.action || req.table) + ')', level);
if (_o3(level) > _o3(ticket.max_level)) return _o0('Vượt trần của phòng (tối đa mức ' + ticket.max_level + ')', level);
if (req.action && typeof ctx.userCan === 'function' && !ctx.userCan(req.action)) return _o0('Người giao việc không có quyền này', level);
if (!canTouchCustomer(ticket, ctx.customer)) return _o0('Khách ngoài phạm vi của người giao việc', level);
if (mode === 'self' && ticket.cap && (Number(ctx.usedToday) || 0) >= ticket.cap) return _o0('Đã hết trần thao tác hôm nay', level);
return { mode, level, reason: mode === 'self' ? 'Tự làm (mức ' + level + ')' : 'Đề xuất – chờ người duyệt (mức ' + level + ')' };
}
export function auditLabel(ticket = {}) {
const who = 'Công ty AI · ' + (ticket.staff_name || ticket.staff_id || '');
return ticket.solo ? who : who + ' – thay mặt ' + (ticket.on_behalf_name || ticket.on_behalf_of || '');
}
export function auditEntry(ticket, { op, table = '', id = '', before = null, after = null, reason = '', level = '' }, now = Date.now()) {
return {
kind: CTY_KINDS.audit, actor: 'ai', staff_id: ticket.staff_id, staff_name: ticket.staff_name, room_id: ticket.room_id,
on_behalf_of: ticket.on_behalf_of, op, table, target_id: id, level, reason: String(reason || '').slice(0, 300),
before: before ? JSON.stringify(before).slice(0, 20000) : '', after: after ? JSON.stringify(after).slice(0, 20000) : '', at: now,
label: auditLabel(ticket),
};
}
export function undoOf(entry) {
if (!entry || entry.actor !== 'ai' || entry.level !== 'B') return null;
if (entry.before) return { table: entry.table, row: JSON.parse(entry.before) };
if (entry.after) { const a = JSON.parse(entry.after); return { table: entry.table, row: { ...a, deleted: 1 } }; }
return null;
}
export function intentKey(action, target, payloadHash) { return [action, target, payloadHash].join('|'); }
export function canSend(intent) {
if (!intent) return { ok: true };
if (intent.status === 'sent') return { ok: false, reason: 'Đã gửi rồi – không gửi lại' };
if (intent.status === 'unknown') return { ok: false, reason: 'Chưa rõ lần trước đã tới chưa – cần người kiểm rồi quyết' };
if (intent.status === 'planned') return { ok: false, reason: 'Đang gửi dở – chờ kết quả' };
return { ok: true };
}
export const seatCount = users => (users || []).filter(u => u && u.status !== 'locked' && !Number(u.deleted) && !isAiId(u.id) && !u.ai).length;
export const humansOnly = list => (list || []).filter(x => x && !x.ai && !isAiId(x.id || x.user_id));
