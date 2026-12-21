import * as M from './machine.js';
import * as P from './provision.js';
import { supportEmail } from './steps.js';
const STEP = 'diachi';
export function diachiWidget(ctl, { ui, rerender }) {
const { h, button } = ui;
const _o5 = ctl.config || {};
const base = P.baseDomain(_o5);
const flow = (ctl.state && ctl.state.flow) || 'personal';
const company = flow === 'company';
const _o7 = ctl.provision || P.createProvisionClient({ url: _o5.PROVISION_URL });
const data = () => ((ctl.state && ctl.state.data) || {}).diachi || {};
const _oz = (p) => ctl.set(M.setData(ctl.state, { diachi: { ...data(), ...p } }));
const _ox = h('div', { class: 'wiz-box wiz-diachi', 'data-testid': 'diachi' });
const live = h('div', { class: 'wiz-diachi-live', 'aria-live': 'polite', 'data-testid': 'diachi-live' });
let _o2 = false;
let _o1a = null, tsId = null;
if (!_o7.configured) {
_ox.append(h('div', { 'data-testid': 'diachi-noservice' }, wishBox(ctl, ui, { company })));
return _ox;
}
const _oe = data();
if (_oe.slug && _oe.sent) { _ox.append(live); setTimeout(() => _oi(_oe.slug, _oe.domain || '', _oe.mode || 'tu-do'), 0); return _ox; }
_or();
return _ox;
function _or() {
ui.clear(_ox);
const _od = data();
if (!company) {
const choice = _od.choice === 'custom' ? 'custom' : 'free';
_ox.append(ui.segmented([{ value: 'free', label: 'Dùng địa chỉ miễn phí' }, { value: 'custom', label: 'Gán tên miền riêng' }], choice,
(v) => { _oz({ choice: v }); _or(); }, { label: 'Địa chỉ app', name: 'diachi-choice' }));
_ox.append(choice === 'free' ? _oj() : _oc({ mode: 'ten-mien' }));
} else {
const has = _od.coHas === 'yes' ? 'yes' : _od.coHas === 'no' ? 'no' : '';
_ox.append(h('p', null, h('strong', null, 'Công ty đã có tên miền chưa?')),
ui.segmented([{ value: 'yes', label: 'Có, đã có tên miền' }, { value: 'no', label: 'Chưa có' }], has, (v) => { _oz({ coHas: v }); _or(); }, { label: 'Công ty đã có tên miền chưa?', name: 'diachi-co-has' }));
if (has === 'yes') {
_ox.append(h('p', { class: 'wiz-note', 'data-testid': 'diachi-co-separate' }, 'Đã có website? Nên mua THÊM 1 tên miền riêng cho app (vd tencongty-app.vn): app và dữ liệu khách tách khỏi website cũ – sửa website không làm hỏng app, app không đụng thư và website đang chạy.'));
const how = _od.coHow === 'seller' ? 'seller' : 'cf';
_ox.append(h('p', { class: 'muted small' }, 'Đặt app ở đâu?'),
ui.segmented([{ value: 'cf', label: 'Trong Cloudflare của công ty' }, { value: 'seller', label: 'Bên bán đặt giúp (trỏ CNAME)' }], how, (v) => { _oz({ coHow: v }); _or(); }, { label: 'Đặt app ở đâu', name: 'diachi-co-how' }));
_ox.append(how === 'cf' ? _o4() : _oc({ mode: 'ten-mien', withAdvice: false }));
} else if (has === 'no') {
_ox.append(h('p', { class: 'wiz-warn', 'data-testid': 'diachi-co-required' }, 'Dùng thử trước ở địa chỉ miễn phí bên dưới. Trước khi dùng thật nên có tên miền công ty (app ở app.tencongty.vn, trang riêng nhân viên ở ten.tencongty.vn) – bắt buộc trước khi dùng thật, gắn sau ở bước "Tên miền công ty" trong app, dữ liệu giữ nguyên.'),
_oj(), _o1());
}
}
_ox.append(live);
}
function _oj() {
const _od = data();
const _o1b = (ctl.getUser && ctl.getUser()) || {};
const _o9 = ((ctl.state && ctl.state.data && ctl.state.data.company) || {}).name || '';
let sugg = P.suggestSlugs(company ? _o9 || _o1b.full_name || '' : _o1b.full_name || _o1b.username || '', { extra: _o1b.username ? [_o1b.username] : [] });
const _oq = !company && !_o1b.full_name && _o1b.username ? P.normalizeSlug(_o1b.username).replace(/-+$/, '') : '';
if (_oq && P.slugProblem(_oq).ok) sugg = [_oq, ...sugg.filter((x) => x !== _oq)].slice(0, 5);
const status = h('p', { class: 'small', 'data-testid': 'diachi-slug-status', 'aria-live': 'polite', dataset: { state: 'idle' } });
const create = button('Tạo ngay', () => start({ slug: input.value, domain: '', mode: 'tu-do' }), { kind: 'primary', testid: 'diachi-create', disabled: true });
const input = h('input', { id: 'diachi-slug', type: 'text', inputmode: 'url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: String(P.SLUG_MAX + 5),
placeholder: sugg[0] || 'ten-cua-ban', value: _od.slug || sugg[0] || '', 'aria-describedby': 'diachi-rules', 'data-testid': 'diachi-slug' });
let _o15 = 0, seq = 0, last = '';
const _o6 = () => {
const v = P.normalizeSlug(input.value).replace(/-+$/, '');
if (v !== input.value && document.activeElement !== input) input.value = v;
if (v === last) return;
last = v;
const _ot = P.slugProblem(v);
create.disabled = true;
clearTimeout(_o15);
if (!_ot.ok) { _o13(_ot.code === 'EMPTY' ? '' : '❌ ' + _ot.msg, _ot.code === 'EMPTY' ? 'idle' : 'bad'); return; }
_o13('… Đang kiểm ' + v + '.' + base, 'checking');
const _on = ++seq;
_o15 = setTimeout(async () => {
let _ou;
try { _ou = await _o7.slug(v); } catch (e) { if (_on === seq) _o13('⚠️ ' + (e.message || P.ERROR_TEXT.NETWORK), 'bad'); return; }
if (_on !== seq) return;
if (_ou.available) { _o13('✅ Còn trống: ' + v + '.' + base, 'ok'); create.disabled = false; _oz({ slug: v }); } else _o13('❌ ' + (_ou.message || P.ERROR_TEXT.TAKEN), 'bad');
}, 350);
};
function _o13(msg, state) { status.textContent = msg; status.dataset.state = state; status.className = 'small ' + (state === 'ok' ? 'wiz-ok' : state === 'bad' ? 'form-err' : 'muted'); }
input.addEventListener('input', () => { const _o3 = input.selectionStart; const n = P.normalizeSlug(input.value); if (n !== input.value) { input.value = n; try { input.setSelectionRange(_o3, _o3); } catch { } } _o6(); });
input.addEventListener('blur', _o6);
if (input.value) setTimeout(_o6, 0);
return h('div', { class: 'wiz-diachi-free', 'data-testid': 'diachi-free' },
h('label', { for: 'diachi-slug', class: 'field-label' }, 'Dùng địa chỉ miễn phí:'),
h('div', { class: 'wiz-slug-row' }, h('span', { class: 'wiz-slug-pre' }, 'https://'), input, h('span', { class: 'wiz-slug-suf', 'data-testid': 'diachi-suffix' }, '.' + base)),
status,
h('p', { class: 'muted small', id: 'diachi-rules' }, 'Chữ thường không dấu (a-z), số (0-9) và dấu "-"; ' + P.SLUG_MIN + '–' + P.SLUG_MAX + ' ký tự; không bắt đầu/kết thúc bằng "-". Tên đã chọn không đổi được sau này.'),
sugg.length ? h('div', { class: 'wiz-sugg', 'data-testid': 'diachi-suggest' }, h('span', { class: 'muted small' }, 'Gợi ý: '),
sugg.map((_oy) => button(_oy, () => { input.value = _oy; _o6(); input.focus(); }, { kind: 'ghost', small: true, testid: 'diachi-sugg-' + _oy }))) : null,
h('div', { class: 'btn-row' }, create));
}
function _o1() {
const L = P.domainLinks(_o5);
const _o0 = (href, label, tid) => h('a', { class: 'btn btn-secondary btn-sm', href, target: '_blank', rel: P.SPONSORED_REL, 'data-testid': tid }, label);
return h('div', { class: 'wiz-note wiz-advice', 'data-testid': 'diachi-advice' },
h('p', null, h('strong', null, 'Nên mua và giữ tên miền ở Cloudflare – vì sao:')),
h('ul', null,
h('li', null, 'Bán tên miền đúng giá gốc của nhà quản lý tên miền, gia hạn không tăng giá, không bán thêm dịch vụ.'),
h('li', null, 'Miễn phí: DNS (trỏ tên miền) nhanh, chứng chỉ bảo mật https (SSL), mạng phân phối (CDN) giúp app mở nhanh.'),
h('li', null, 'Hộp thư theo tên miền MIỄN PHÍ để NHẬN thư: bật Email Routing → thư gửi tới hotro@(tên miền của anh/chị) tự chuyển về Gmail của anh/chị. Muốn GỬI thư bằng địa chỉ tên miền thì cần thêm dịch vụ khác (vd Google Workspace, Zoho Mail).'),
h('li', null, 'Đuôi .vn: Cloudflare KHÔNG bán .vn – mua ở nhà đăng ký tên miền Việt Nam (được Bộ TT&TT cấp phép), rồi đổi nameserver về Cloudflare để dùng các phần miễn phí trên.')),
h('div', { class: 'btn-row' }, _o0(L.url, 'Mua tên miền', 'diachi-buy'), L.vnUrl ? _o0(L.vnUrl, 'Mua tên miền .vn', 'diachi-buy-vn') : null),
L.affiliate || L.vnAffiliate ? h('p', { class: 'muted small', 'data-testid': 'diachi-disclosure' }, DISCLOSURE_TEXT)
: h('p', { class: 'muted small', 'data-testid': 'diachi-no-affiliate' }, NO_AFFILIATE_TEXT));
}
function _oc({ mode = 'ten-mien', withAdvice = true, takeCf = null } = {}) {
const _od = data();
const cname = h('div', { class: 'wiz-cname', 'data-testid': 'diachi-cname' });
const err = h('p', { class: 'small form-err', 'aria-live': 'polite', 'data-testid': 'diachi-domain-err' });
const create = button('Tạo ngay', () => go(), { kind: 'primary', testid: 'diachi-create', disabled: true });
const dom = ui.field({ label: company ? 'Tên miền của công ty cho app' : 'Tên miền riêng của anh/chị', id: 'diachi-domain', value: _od.domain || '', placeholder: company ? 'app.tencongty.vn' : 'app.tencuaban.com', inputmode: 'url', autocomplete: 'off',
hint: 'Nên dùng tên con, vd app.tencuaban.com (tên miền gốc tencuaban.com chỉ gắn được khi tên miền nằm ở Cloudflare).', onInput: () => _os() });
dom.input.setAttribute('data-testid', 'diachi-domain');
let slug = '', seq = 0;
async function _os() {
const _ot = P.domainProblem(dom.getValue(), { base });
ui.clear(cname); create.disabled = true; err.textContent = '';
if (!_ot.ok) { if (String(dom.getValue() || '').trim()) err.textContent = _ot.msg; return; }
const _on = ++seq;
slug = await _ok(_ot.host);
if (_on !== seq) return;
if (!slug) { err.textContent = P.ERROR_TEXT.NETWORK; return; }
_oz({ domain: _ot.host });
ui.mountTo(cname, _o8(_ot.host, slug));
create.disabled = false;
}
async function go() {
const _ot = P.domainProblem(dom.getValue(), { base });
if (!_ot.ok || !slug) return;
const cf = takeCf ? takeCf() : null;
if (takeCf && !cf) return;
await start({ slug, domain: _ot.host, mode, cf });
}
if (dom.getValue()) setTimeout(_os, 0);
return h('div', { class: 'wiz-diachi-custom', 'data-testid': 'diachi-custom' }, withAdvice ? _o1() : null, dom, err, cname, h('div', { class: 'btn-row' }, create));
}
async function _ok(host) {
for (let _ol = 0; _ol < 4; _ol++) {
const _oy = P.hiddenSlug(host, _ol);
if (!_oy) return '';
try { const _ou = await _o7.slug(_oy); if (_ou.available) return _oy; } catch { return ''; }
}
return '';
}
function _o8(host, slug, target = '') {
const _o3 = P.cnameFor(host, slug, { target });
return h('div', null,
h('p', null, h('strong', null, 'Thêm đúng 1 bản ghi ở nơi quản lý tên miền ' + _o3.zone + ':')),
ui.table([{ k: 'Loại (Type)', v: 'CNAME' }, { k: 'Tên (Name/Host)', v: _o3.name }, { k: 'Trỏ tới (Target/Value)', v: _o3.target }, { k: 'TTL', v: 'Tự động (Auto)' },
{ k: 'Proxy (chỉ ở Cloudflare)', v: 'Bật (đám mây cam)' }], [{ label: 'Ô cần điền', key: 'k' }, { label: 'Giá trị', key: 'v', render: (_ou) => h('code', { class: 'mono', 'data-testid': 'diachi-cname-' + (_ou.k.startsWith('Tên') ? 'name' : _ou.k.startsWith('Trỏ') ? 'target' : 'x') }, _ou.v) }]),
_o3.apex ? h('p', { class: 'wiz-warn' }, '⚠️ Đây là tên miền GỐC: chỉ gắn được khi tên miền đã nằm ở Cloudflare (nameserver Cloudflare). Dễ nhất: dùng tên con, vd app.' + host + '.') : null,
h('p', { class: 'muted small' }, 'Thêm xong có thể mất 5 phút đến 24 giờ (thường dưới 30 phút) mới chạy. Cloudflare tự cấp https.'));
}
function _o4() {
const guide = h('ol', { class: 'wiz-actions', 'data-testid': 'diachi-cf-guide' },
h('li', null, 'Đăng nhập dash.cloudflare.com bằng tài khoản Cloudflare của công ty → góc trên phải: biểu tượng người › ', h('strong', null, 'My Profile'), ' › ', h('strong', null, 'API Tokens'), ' › ', h('strong', null, 'Create Token'), '.'),
h('li', null, 'Chọn ', h('strong', null, 'Create Custom Token'), ' → đặt tên "BDS Studio" → Permissions: ', h('strong', null, 'Account › Cloudflare Pages › Edit'), ' (CHỈ quyền này).'),
h('li', null, 'Account Resources: ', h('strong', null, 'Include › tài khoản của công ty'), ' → (nên) đặt ngày hết hạn → ', h('strong', null, 'Continue to summary › Create Token'), ' → bấm Copy.'),
h('li', null, 'Account ID: trang Workers & Pages của tài khoản đó, cột phải "Account ID" (32 ký tự).'),
h('li', null, 'Tạo xong → ', h('strong', null, 'QUAY LẠI tab BDS Studio này'), ' → dán vào 2 ô dưới (chỉ 1 lần): mã gửi thẳng tới dịch vụ tạo app, được mã hoá ngay, KHÔNG lưu trên trình duyệt, không hiện lại. Thu hồi bất kỳ lúc nào ở trang API Tokens (khi đó bên bán không đưa được bản cập nhật lên nữa).'));
const acct = ui.field({ label: 'Account ID của Cloudflare công ty', id: 'diachi-cf-account', autocomplete: 'off', placeholder: '32 ký tự 0-9 a-f' });
acct.input.setAttribute('data-testid', 'diachi-cf-account');
const _o18 = ui.field({ label: 'Mã Cloudflare (API token)', id: 'diachi-cf-token', type: 'password', autocomplete: 'off', placeholder: 'dán mã vừa tạo' });
_o18.input.setAttribute('data-testid', 'diachi-cf-token'); _o18.input.setAttribute('autocomplete', 'off'); _o18.input.setAttribute('spellcheck', 'false');
const _ob = _oc({ mode: 'cf-khach', withAdvice: false, takeCf: () => {
const cf = { token: String(_o18.getValue() || '').trim(), account: String(acct.getValue() || '').trim().toLowerCase() };
if (!/^[A-Za-z0-9_-]{30,80}$/.test(cf.token) || !/^[a-f0-9]{32}$/.test(cf.account)) { ui.toast(P.ERROR_TEXT.BAD_CF + ' Account ID: 32 ký tự 0-9 a-f.', 'warn', 6000); return null; }
_o18.setValue(''); acct.setValue('');
return cf;
} });
return h('div', { class: 'wiz-diachi-cf', 'data-testid': 'diachi-cf' }, h('p', { class: 'wiz-note' }, 'App nằm trong tài khoản Cloudflare CỦA CÔNG TY: công ty giữ toàn quyền; bên bán chỉ dùng mã giới hạn (chỉ Cloudflare Pages) để đưa bản cập nhật đã ký lên.'),
guide, h('div', { class: 'grid-2' }, acct, _o18), _ob);
}
async function captchaToken() {
const key = String(_o5.TURNSTILE_SITEKEY || '').trim();
if (!key) return '';
const _o19 = await P.loadTurnstile();
if (!_o19) throw new P.ProvisionError('CAPTCHA', 'Không tải được ô kiểm tra chống máy (Cloudflare Turnstile) – kiểm tra mạng rồi thử lại.');
if (!_o1a || !_o1a.isConnected) { _o1a = h('div', { class: 'wiz-turnstile', 'data-testid': 'diachi-turnstile' }); _ox.appendChild(_o1a); tsId = null; }
return new Promise((resolve, reject) => {
const _op = { sitekey: key, language: 'vi', callback: (t) => resolve(t), 'error-callback': () => reject(new P.ProvisionError('CAPTCHA', P.ERROR_TEXT.CAPTCHA)) };
if (tsId === null) tsId = _o19.render(_o1a, _op); else { _o19.reset(tsId); _o19.remove(tsId); tsId = _o19.render(_o1a, _op); }
});
}
async function start({ slug, domain = '', mode = 'tu-do', cf = null }) {
if (_o2) return;
slug = P.normalizeSlug(slug);
const _ot = P.slugProblem(slug);
if (!_ot.ok) { ui.toast(_ot.msg, 'warn'); return; }
_o2 = true;
ui.mountTo(live, h('p', { 'data-testid': 'diachi-progress' }, ui.spinner(), ' Đang xác minh tài khoản Google và xin vé tạo app…'));
let _o16;
try { _o16 = await ctl.provisionTicket(slug); } catch (e) { _o2 = false; cf = null; return _og(e.message || P.ERROR_TEXT.BAD_TICKET, () => start({ slug, domain, mode })); }
let _ou;
try {
const turnstile = await captchaToken();
_ou = await _o7.create({ slug, edition: company ? 'cong-ty' : 'ca-nhan', ticket: _o16.ticket, ...(turnstile ? { turnstile } : {}), domain: domain || undefined, mode, ...(cf ? { cf } : {}) });
} catch (e) {
cf = null; _o2 = false;
if (e.code === 'HAS_APP' && e.data && e.data.slug) {
_oz({ slug: e.data.slug, sent: Date.now(), domain: '', mode: 'tu-do' });
return _oi(e.data.slug, '', 'tu-do', 'Máy chủ này đã có app ở ' + (e.data.url || e.data.slug + '.' + base) + ' – chuyển sang đó.');
}
return _og(e.message || P.ERROR_TEXT.INTERNAL, e.code === 'TAKEN' ? null : () => start({ slug, domain, mode }));
}
cf = null;
_o2 = false;
_oz({ slug, domain, mode, sent: Date.now(), ...(_ou && _ou.req ? { req: _ou.req } : {}) });
return _oi(slug, domain, mode, _ou && _ou.reused ? 'Đã có yêu cầu tạo app này – đang theo dõi.' : '');
}
async function _oi(slug, domain, mode, note = '') {
if (_o7.remember) _o7.remember(slug, data().req);
const _o12 = Number(data().sent) || Date.now();
const alive = () => { if (!_ox.isConnected) throw new P.ProvisionError('DETACHED', ''); };
const _o11 = (st, el) => ui.mountTo(live, h('div', { class: 'wiz-diachi-wait', 'data-testid': 'diachi-progress', dataset: { status: st } },
note ? h('p', { class: 'muted small' }, note) : null, ui.spinner(), ' ', P.progressText(st, Date.now() - _o12), el || null));
_o11('cho');
let _ow;
try {
_ow = await P.waitReady(_o7, slug, { intervalMs: ctl.pollMs || Number(_o5.PROVISION_POLL_MS) || 5000, timeoutMs: 20 * 60000 , until: domain ? ['ok', 'cho_dns'] : ['ok'],
onTick: (x) => { alive(); _o11(x.status); } });
if (_ow.cname_target && _ow.cname_target !== data().cname_target) _oz({ cname_target: _ow.cname_target });
if (_ow.status === 'cho_dns') {
const _o14 = _ow.url || P.freeUrl(slug, _o5);
const _o1e = () => h('div', null, _o8(domain, slug, _ow.cname_target || ''),
h('div', { class: 'btn-row' }, button('Dùng tạm ' + _o14.replace(/^https:\/\//, '') + ' (chuyển ngay)', () => _of({ url: _o14, domain: '' }), { kind: 'secondary', small: true, testid: 'diachi-use-temp' })));
_o11('cho_dns', _o1e());
_ow = await P.waitReady(_o7, slug, { intervalMs: ctl.pollMsDns || Number(_o5.PROVISION_POLL_MS) || 15000, timeoutMs: 24 * 3600000, until: ['ok'], onTick: (x) => { alive(); _o11(x.status, _o1e()); } });
}
} catch (e) {
if (e.code === 'DETACHED') return null;
return _og(e.message || P.ERROR_TEXT.INTERNAL, () => { _oz({ sent: 0 }); _or(); }, 'Chọn lại');
}
return _of({ url: _ow.url || (domain ? 'https://' + domain : P.freeUrl(slug, _o5)), domain: domain && _ow.status === 'ok' ? domain : '' });
}
function _of({ url, domain }) {
if (!_ox.isConnected) return;
const _oh = !ctl._diachiDone;
ctl._diachiDone = true;
ctl.set(M.record(ctl.state, STEP, { ok: true, msg: url.replace(/^https:\/\//, '') }));
_oz({ url, status: 'ok' });
let n = ctl.redirectDelay != null ? ctl.redirectDelay : _o5.PROVISION_REDIRECT_S != null ? Number(_o5.PROVISION_REDIRECT_S) : 5;
const left = h('span', { 'data-testid': 'diachi-countdown' }, String(n));
let _o17 = 0;
const go = () => { clearInterval(_o17); ctl.finishPortal({ url, domain }).catch((e) => ui.toast(e.message || String(e), 'warn', 6000)); };
ui.mountTo(live, h('div', { class: 'wiz-result is-ok', 'data-testid': 'diachi-done' },
h('p', { class: 'wiz-res-main' }, '✅ App riêng của anh/chị đã sẵn sàng: ', h('a', { href: url, rel: 'noopener', 'data-testid': 'diachi-url' }, url.replace(/^https:\/\//, ''))),
h('p', null, 'Tự chuyển sang app sau ', left, ' giây. Trang cài đặt tự xoá dữ liệu tạm trước khi chuyển; ở app mới anh/chị đăng nhập bằng tên + mật khẩu vừa tạo.'),
h('div', { class: 'btn-row' }, button('Mở app ngay', go, { kind: 'primary', testid: 'diachi-open' }))));
if (!_oh) { left.parentElement.textContent = 'Bấm "Mở app ngay" để chuyển sang app.'; return; }
_o17 = setInterval(() => { n--; left.textContent = String(Math.max(0, n)); if (n <= 0) go(); }, 1000);
if (n <= 0) go();
}
function _og(msg, retry, retryLabel = 'Thử lại') {
ui.mountTo(live, h('div', { class: 'wiz-result is-bad', 'data-testid': 'diachi-error' }, h('p', { class: 'wiz-res-main' }, '❌ ', msg),
h('div', { class: 'btn-row' }, retry ? button(retryLabel, retry, { kind: 'secondary', small: true, testid: 'diachi-retry' }) : null)));
if (typeof rerender === 'function' && !_ox.isConnected) rerender();
}
}
export function wishBox(ctl, ui, { company = false, showDefer = true } = {}) {
const { h, button } = ui;
const _o5 = ctl.config || {};
const base = P.baseDomain(_o5);
const _om = supportEmail(_o5);
const _oa = () => ((ctl.state && ctl.state.data) || {}).wish || {};
const status = h('p', { class: 'small muted', 'data-testid': 'wish-status', 'aria-live': 'polite', dataset: { state: 'idle' } });
const _o13 = (msg, st) => { status.textContent = msg; status.dataset.state = st; status.className = 'small ' + (st === 'ok' || st === 'sent' ? 'wiz-ok' : st === 'bad' ? 'form-err' : 'muted'); };
const _o1d = _oa();
const input = h('input', { id: 'wish-name', type: 'text', inputmode: 'url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
maxlength: company ? '253' : String(P.SLUG_MAX + 5), placeholder: company ? 'app.tencongty.vn' : 'ten-cua-ban', value: _o1d.name || '', 'aria-describedby': 'wish-rules', 'data-testid': 'wish-name' });
const full = (n) => (company ? n : n + '.' + base);
const _oo = () => {
const v = String(input.value || '').trim();
if (!v) return { ok: false, code: 'EMPTY', msg: '' };
if (company) { const _ot = P.domainProblem(v, { base }); return _ot.ok ? { ok: true, name: _ot.host } : _ot; }
const _oy = P.normalizeSlug(v).replace(/-+$/, ''); const _ot = P.slugProblem(_oy); return _ot.ok ? { ok: true, name: _oy } : _ot;
};
const _o10 = button('Gửi tên cho bên bán', async () => {
const _ov = _oo(); if (!_ov.ok) { _o6(); return; }
_o13('… Đang kiểm tên và gửi cho bên bán…', 'checking');
try {
if (typeof ctl.sendWish !== 'function') throw new P.ProvisionError('NO_SERVICE', 'Chưa gửi tự động được.');
const _ou = await ctl.sendWish(company ? { domain: _ov.name } : { slug: _ov.name });
ctl.set(M.setData(ctl.state, { wish: { name: _ov.name, full: (_ou && _ou.wish) || full(_ov.name), sent: (_ou && _ou.at) || Date.now() } }));
_o13('✅ Đã gửi cho bên bán: ' + full(_ov.name) + '. Bên bán tạo và gửi email trong vòng 24 giờ – bấm "Làm sau" để dùng app ngay.', 'sent');
} catch (e) { _o13('❌ ' + (e.message || 'Chưa gửi được.') + ' Hoặc gửi email cho bên bán: ' + _om + ' (kèm tên ' + full(_ov.name) + ').', 'bad'); }
}, { kind: 'primary', small: true, icon: 'mail', testid: 'wish-send', disabled: true });
function _o6() {
const _ou = _oo();
_o10.disabled = !_ou.ok;
if (_ou.code === 'EMPTY') return _o13('', 'idle');
if (!_ou.ok) return _o13('❌ ' + _ou.msg, 'bad');
const _o1c = _oa();
if (_o1c.sent && _o1c.name === _ou.name) return _o13('✅ Đã gửi cho bên bán: ' + (_o1c.full || full(_ou.name)) + ' – chờ email trong vòng 24 giờ.', 'sent');
return _o13('✅ Tên đúng quy tắc: ' + full(_ou.name) + ' – bấm "Gửi tên cho bên bán" để giữ tên.', 'ok');
}
input.addEventListener('input', () => {
if (!company) { const _o3 = input.selectionStart; const n = P.normalizeSlug(input.value); if (n !== input.value) { input.value = n; try { input.setSelectionRange(_o3, _o3); } catch { } } }
_o6();
});
if (input.value) setTimeout(_o6, 0);
return h('div', { class: 'wiz-wish', 'data-testid': 'wish' },
showDefer ? h('p', { class: 'wiz-note', 'data-testid': 'wish-defer' }, '⏳ ' + P.deferText(_o5, { company })) : null,
h('label', { for: 'wish-name', class: 'field-label' }, company ? 'Tên miền công ty muốn dùng cho app:' : 'Tên anh/chị muốn dùng (gửi trước để giữ tên):'),
company ? input : h('div', { class: 'wiz-slug-row' }, h('span', { class: 'wiz-slug-pre' }, 'https://'), input, h('span', { class: 'wiz-slug-suf' }, '.' + base)),
status,
h('p', { class: 'muted small', id: 'wish-rules' }, company ? 'Vd app.tencongty.vn. Bên bán gửi lại cách trỏ tên miền qua email.'
: 'Chữ thường không dấu (a-z), số (0-9) và dấu "-"; ' + P.SLUG_MIN + '–' + P.SLUG_MAX + ' ký tự; không bắt đầu/kết thúc bằng "-".'),
h('div', { class: 'btn-row' }, _o10),
h('p', { class: 'muted small' }, 'Cần gấp: email ', h('a', { href: 'mailto:' + _om + '?subject=' + encodeURIComponent('Địa chỉ app BDS Studio'), 'data-testid': 'wish-mail' }, _om), '.'));
}
export const DISCLOSURE_TEXT = P.DISCLOSURE + ' – bên bán có thể nhận hoa hồng nếu anh/chị mua qua link này; giá anh/chị trả không đổi. Mua ở đâu cũng được.';
export const NO_AFFILIATE_TEXT = 'Link tới trang Cloudflare Registrar: Cloudflare không có chương trình giới thiệu cho tên miền – bên bán không nhận hoa hồng, anh/chị trả đúng giá gốc.';
export default { diachiWidget, wishBox, DISCLOSURE_TEXT, NO_AFFILIATE_TEXT };
