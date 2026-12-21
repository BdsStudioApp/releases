export const LEVELS = ['A', 'B', 'C', 'D', 'E'];
export const LEVEL_LABEL = { A: 'Đọc', B: 'Ghi nháp', C: 'Ghi có ảnh hưởng – cần duyệt', D: 'Ra ngoài – cần duyệt', E: 'Cấm' };
export const AI_SELF = new Set(['A', 'B']);
export const AI_PROPOSE = new Set(['C', 'D']);
const L = (level, names) => names.trim().split(/\s+/).map(n => [n, level]);
export const ACTION_CLASS = Object.freeze(Object.fromEntries([
...L('A', `brief.today archive.status catalog.doc_get drive.usage g1.doc_get g2.zoa.followers g2.zoa.status g3.status g4.site_search
    inbox.drive_list landing.my_code landing.published landing.sale_codes members.data_status members.dup_flags members.view news.fetch
    org.depts pool.history pool.info pool.list pool.report public.catalog settings.get site.admin_list site.my_domain_check site.my_get
    site.page sync.pull users.directory users.list video.ai_online_poll video.remote_list videoai.estimate videoai.fetch videoai.poll
    videoai.status vm.status vm.suggested
    backup.config_get pool.home pool.team_members quote.photo_get sheet.links svc.status svc.tts.status svc.shotstack.status unit.photo_list telegram.join_check`),
...L('B', `ai.run ai.fresh catalog.research catalog.research_new catalog.extract catalog.doc_upload characters.image characters.upload
    g1.doc_upload g1.research inbox.drive_mark landing.page members.dup_seen site.my_save video.ai_online_start video.ai_script
    video.drive_finish video.drive_start video.remote_cancel video.remote_submit
    ai.image landing.design_copy quote.photo_add unit.photo_add svc.tts`),
...L('C', `g2.task.notify g3.alert landing.import_now members.reassign objects.assign pool.import pool.lead_status pool.push pool.reclaim
    pool.team_ping site.my_slug videoai.start
    pool.free_sales pool.from_mine pool.lead_ack pool.team_ack pool.team_assign pool.team_auto unit.folder_rename unit.photo_share svc.shotstack.render`),
...L('D', `g2.zoa.send g2.zoa.zns g3.event_remind landing.publish landing.unpublish site.my_unpublish`),
...L('E', `archive.erase archive.sync_now audit.list auth.device_deny auth.device_resend auth.device_verify auth.rename auth.tfa_resend
    auth.tfa_verify backup.list backup.now backup.restore budget.get catalog.doc_delete characters.delete_image cheer.confirm cheer.feed
    cheer.react cheer.seen connections.disconnect connections.status connections.test devices.list devices.revoke devices.slots
    email.verify_check email.verify_start engine.remote_drive_start engine.remote_poll engine.remote_progress engine.remote_update
    engine.token errors.report feedback.image feedback.list feedback.submit feedback.update g1.doc_delete g2.zoa.config g2.zoa.refresh
    g2.zoa.test g2.zoa.webhook g3.lead g3.zns_config instance.get instance.set invite.accept invite.create invite.info invite.list
    invite.resend invite.revoke invite.send_code landing.app_proof landing.lead lead.intake lead.intake_info lead.intake_redirects
    lead.intake_rotate license.get license.save me.email_defer me.update me.verify_email members.isolate_now members.provision
    org.dept_add org.dept_remove org.dept_set password.change password.reset_confirm password.reset_request perms.registry pool.config
    pool.erase pool.team_delete pool.team_save salt.get server.ensure_setup server.rollback server.self_update server.version
    session.check settings.set setup.identity setup.wizard_check site.admin_set site.cfg_get site.cfg_set site.key_rotate site.my_domain
    site.my_domain_remove sync.push system.check telegram.find_chat_id telegram.find_chat_id_mine telegram.set_mine telegram.test
    tfa.backup_codes tfa.disable tfa.enable tfa.send_code tfa.setup_totp tfa.status tfa.untrust users.create users.devices
    users.email_grace users.rename users.reset_password users.revoke_device users.update videoai.config videoai.keys vm.admin_list
    vm.config vm.decide vm.request vm.seen
    backup.config_set backup.export_xlsx lead.intake_source_delete lead.intake_source_save lead.intake_test svc.clear svc.set svc.test telegram.join_link unit.folder_trash unit.photo_delete users.delete`),
]));
export const TABLE_WRITE_CLASS = Object.freeze({
events: 'B', reminders: 'B', quotes: 'B', jobs: 'B', ideas: 'B', characters: 'B',
objects: 'C', policies: 'C', projects: 'C',
settings: 'E',
});
export const CTY_KIND_PREFIX = 'cty_';
export function classOf(action) {
return Object.prototype.hasOwnProperty.call(ACTION_CLASS, action) ? ACTION_CLASS[action] : 'E';
}
export function classOfWrite(table, row = {}, { erase = false } = {}) {
if (erase || Number(row && row.deleted) === 1) return 'E';
if (table === 'objects' && String(row && row.kind || '').startsWith(CTY_KIND_PREFIX)) return 'B';
return Object.prototype.hasOwnProperty.call(TABLE_WRITE_CLASS, table) ? TABLE_WRITE_CLASS[table] : 'E';
}
export function aiMode(level) {
return AI_SELF.has(level) ? 'self' : AI_PROPOSE.has(level) ? 'propose' : 'deny';
}
