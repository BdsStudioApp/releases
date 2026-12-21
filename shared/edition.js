var BDSEdition = (function () {
'use strict';
var EDITIONS = {
owner: { id: 'owner', ownerData: true, sample: false, showUsers: true, licensing: false, oneTouch: false, label: 'Bản của anh/chị' },
'ca-nhan': { id: 'ca-nhan', ownerData: false, sample: true, showUsers: false, licensing: true, oneTouch: true, label: 'Cá nhân' },
'cong-ty': { id: 'cong-ty', ownerData: false, sample: false, showUsers: true, licensing: true, oneTouch: false, label: 'Công ty' },
sale: { id: 'sale', ownerData: false, sample: true, showUsers: true, licensing: true, oneTouch: true, label: 'Bản mẫu' }
};
var RELEASES_REPO = 'DAN_TO_CHUC_GITHUB/bds-studio-releases';
var RELEASES_ORIGIN = 'https://raw.githubusercontent.com/' + RELEASES_REPO + '/main/';
var NEUTRAL_INSTANCE = {
APP_URL: '',
PUBLIC_URL: '',
LANDING_URL: '',
RELEASE_ORIGIN: RELEASES_ORIGIN,
LANDING_SHEET_ID: '',
CHANNEL: '',
OWNER_NAME: '',
OWNER_CCHN: ''
};
var OWNER_KEYS = Object.keys(NEUTRAL_INSTANCE);
function _oa(obj, keys) {
var _o7 = {}; for (var _o5 = 0; _o5 < keys.length; _o5++) { var _o6 = keys[_o5]; if (obj && obj[_o6] !== undefined) _o7[_o6] = obj[_o6]; } return _o7;
}
function resolveEdition(config) {
config = config || {};
var flags = EDITIONS[config.edition] || EDITIONS.owner;
var instance = {}; for (var _o6 in NEUTRAL_INSTANCE) instance[_o6] = NEUTRAL_INSTANCE[_o6];
var _o3 = _oa(config.INSTANCE || {}, OWNER_KEYS);
for (var _o2 in _o3) instance[_o2] = _o3[_o2];
if (flags.ownerData && (!instance.RELEASE_ORIGIN || instance.RELEASE_ORIGIN === RELEASES_ORIGIN)) {
instance.RELEASE_ORIGIN = instance.PUBLIC_URL || instance.APP_URL || RELEASES_ORIGIN;
}
if (!instance.RELEASE_ORIGIN) instance.RELEASE_ORIGIN = RELEASES_ORIGIN;
var _o8 = { edition: flags.id, flags: {}, instance: instance };
for (var _o0 in flags) _o8.flags[_o0] = flags[_o0];
return _o8;
}
function scrubMap(ownerInstance) {
ownerInstance = ownerInstance || {};
var _o9 = [];
var _o4 = function (u) { return String(u || '').replace(/^https?:\/\//, '').replace(/\/+$/, ''); };
var add = function (from, to) { var _o1 = String(from == null ? '' : from).trim(); if (_o1 && _o1 !== to) _o9.push([_o1, to]); };
['APP_URL', 'PUBLIC_URL', 'LANDING_URL'].forEach(function (_o6) {
if (ownerInstance[_o6]) { add(String(ownerInstance[_o6]).replace(/\/+$/, ''), ''); add(_o4(ownerInstance[_o6]), ''); }
});
add(ownerInstance.LANDING_SHEET_ID, '');
add(ownerInstance.CHANNEL, '');
add(ownerInstance.OWNER_NAME, '');
add(ownerInstance.OWNER_CCHN, '');
_o9.sort(function (a, b) { return b[0].length - a[0].length; });
return _o9;
}
return {
version: '1.0.0',
EDITIONS: EDITIONS, NEUTRAL_INSTANCE: NEUTRAL_INSTANCE, OWNER_KEYS: OWNER_KEYS,
RELEASES_REPO: RELEASES_REPO, RELEASES_ORIGIN: RELEASES_ORIGIN,
resolveEdition: resolveEdition, scrubMap: scrubMap
};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = BDSEdition;
if (typeof globalThis !== 'undefined' && globalThis) globalThis.BDSEdition = BDSEdition;
if (typeof window !== 'undefined') window.BDSEdition = BDSEdition;
