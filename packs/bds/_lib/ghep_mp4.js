const _o2 = 1000;
const _o1 = 500_000;
const enc = new TextEncoder();
const _o19 = n => [n & 255];
const u16 = n => [(n >>> 8) & 255, n & 255];
const u24 = n => [(n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
const u64 = n => { const _ok = Math.floor(n / 2 ** 32), lo = n >>> 0; return [...u32(_ok), ...u32(lo)]; };
const i32 = n => u32(n < 0 ? n + 2 ** 32 : n);
const str = _oz => [...enc.encode(_oz)];
const zeros = n => new Array(n).fill(0);
function _o9(parts) {
let _on = 0;
for (const _ov of parts) _on += _ov.length;
const _ot = new Uint8Array(_on);
let _or = 0;
for (const _ov of parts) { _ot.set(_ov, _or); _or += _ov.length; }
return _ot;
}
export function box(type, ...parts) {
const flat = [];
const _o1d = _ov => {
if (_ov instanceof Uint8Array) flat.push(_ov);
else if (Array.isArray(_ov)) {
if (_ov.every(x => typeof x === 'number')) flat.push(Uint8Array.from(_ov));
else _ov.forEach(_o1d);
}
};
parts.forEach(_o1d);
const body = _o9(flat);
return _o9([Uint8Array.from([...u32(8 + body.length), ...str(type)]), body]);
}
export const fullBox = (type, version, flags, ...parts) => box(type, [_o19(version), u24(flags)].flat(), ...parts);
const MATRIX = [0x00010000, 0, 0, 0, 0x00010000, 0, 0, 0, 0x40000000].flatMap(u32);
const _o16 = d => {
if (!d) return null;
if (d instanceof Uint8Array) return d;
if (ArrayBuffer.isView(d)) return new Uint8Array(d.buffer, d.byteOffset, d.byteLength);
if (d instanceof ArrayBuffer) return new Uint8Array(d);
return null;
};
const _o0 = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
export function aacConfig(sampleRate, channels) {
let _oi = _o0.indexOf(sampleRate);
if (_oi < 0) _oi = 3;
const _o1b = (2 << 11) | (_oi << 7) | ((channels & 15) << 3);
return Uint8Array.from(u16(_o1b));
}
const desc = (tag, body) => {
const n = body.length;
return [tag, 0x80 | ((n >>> 21) & 127), 0x80 | ((n >>> 14) & 127), 0x80 | ((n >>> 7) & 127), n & 127, ...body];
};
function _oh(asc, bitrate = 128000) {
const dsi = desc(0x05, [...asc]);
const dcd = desc(0x04, [0x40 , 0x15 , ...u24(0), ...u32(bitrate), ...u32(bitrate), ...dsi]);
const _og = desc(0x03, [...u16(1) , 0, ...dcd, ...desc(0x06, [0x02])]);
return fullBox('esds', 0, 0, _og);
}
export function opusPreSkip(description) {
const d = _o16(description);
if (d && d.length >= 19 && String.fromCharCode(...d.subarray(0, 8)) === 'OpusHead') return d[10] | (d[11] << 8);
return 312;
}
function _od(channels, sampleRate, description) {
return box('dOps', [0, channels & 255, ...u16(opusPreSkip(description)), ...u32(sampleRate), ...u16(0), 0]);
}
export function runLength(values) {
const _ot = [];
for (const _o1b of values) {
const _om = _ot[_ot.length - 1];
if (_om && _om[1] === _o1b) _om[0]++; else _ot.push([1, _o1b]);
}
return _ot;
}
function _ow(t) {
const _oz = t.samples;
const ts = t.timescale;
const _oy = _o1a => Math.round((_o1a * ts) / 1e6);
const n = _oz.length;
const pts = _oz.map(x => _oy(x.ts));
const _o10 = [...pts].sort((a, _o5) => a - _o5);
const _o6 = _o10.length ? _o10[0] : 0;
const dts = _o10.map(_o1b => _o1b - _o6);
const durs = [];
for (let _ol = 0; _ol + 1 < n; _ol++) durs.push(dts[_ol + 1] - dts[_ol]);
if (n) {
const _ou = _oz[n - 1].dur > 0 ? _oy(_oz[n - 1].ts + _oz[n - 1].dur) - _oy(_oz[n - 1].ts) : 0;
durs.push(Math.max(1, _ou || durs[n - 2] || 1));
}
const offs = pts.map((_ov, _ol) => _ov - _o6 - dts[_ol]);
const needCtts = offs.some(_or => _or !== 0);
const mediaDur = durs.reduce((a, _o5) => a + _o5, 0);
const skip = Math.max(0, Math.min(t.skip || 0, mediaDur - 1));
const shownMs = Math.round(((mediaDur - skip) / ts) * _o2);
return { ...t, n, dts, durs, offs, needCtts, mediaDur, skip, shownMs, startUs: n ? Math.max(0, (_o6 * 1e6) / ts) : 0 };
}
function _oa(t, trackIdx) {
const _ot = [];
let _oc = null;
for (let _ol = 0; _ol < t.n; _ol++) {
const _o1a = (t.dts[_ol] * 1e6) / t.timescale + t.startUs;
if (!_oc || _o1a - _oc.startUs >= _o1) { _oc = { track: trackIdx, first: _ol, count: 0, startUs: _o1a }; _ot.push(_oc); }
_oc.count++;
}
return _ot;
}
function _o13(t, chunks, offsets) {
const _o14 = fullBox('stts', 0, 0, (() => {
const r = runLength(t.durs);
return [...u32(r.length), ...r.flatMap(([_o8, _o1b]) => [...u32(_o8), ...u32(_o1b)])];
})());
const parts = [t.stsd, _o14];
if (t.kind === 'video') {
const keys = [];
t.samples.forEach((x, _ol) => { if (x.key) keys.push(_ol + 1); });
if (keys.length !== t.n) parts.push(fullBox('stss', 0, 0, [...u32(keys.length), ...keys.flatMap(u32)]));
}
if (t.needCtts) {
const r = runLength(t.offs);
parts.push(fullBox('ctts', 1, 0, [...u32(r.length), ...r.flatMap(([_o8, _o1b]) => [...u32(_o8), ...i32(_o1b)])]));
}
const sc = [];
chunks.forEach((_o8, _ol) => { if (!sc.length || sc[sc.length - 1][1] !== _o8.count) sc.push([_ol + 1, _o8.count]); });
parts.push(fullBox('stsc', 0, 0, [...u32(sc.length), ...sc.flatMap(([first, cnt]) => [...u32(first), ...u32(cnt), ...u32(1)])]));
parts.push(fullBox('stsz', 0, 0, [...u32(0), ...u32(t.n), ...t.samples.flatMap(x => u32(x.bytes.length))]));
parts.push(fullBox('co64', 0, 0, [...u32(offsets.length), ...offsets.flatMap(u64)]));
return box('stbl', ...parts);
}
function _o18(t, id, chunks, offsets) {
const _o1b = t.kind === 'video';
const _o15 = t.shownMs;
const _o12 = Math.round(t.startUs / 1000);
const tkhd = fullBox('tkhd', 0, 3, [
...u32(0), ...u32(0), ...u32(id), ...u32(0), ...u32(_o15 + _o12),
...zeros(8), ...u16(0), ...u16(_o1b ? 0 : 1) , ...u16(_o1b ? 0 : 0x0100), ...u16(0),
...MATRIX, ...u32(_o1b ? t.width * 65536 : 0), ...u32(_o1b ? t.height * 65536 : 0),
]);
const edits = [];
if (_o12 > 0) edits.push([_o12, -1]);
edits.push([_o15, t.skip]);
const edts = box('edts', fullBox('elst', 0, 0, [...u32(edits.length), ...edits.flatMap(([d, m]) => [...u32(d), ...i32(m), ...u16(1), ...u16(0)])]));
const mdhd = fullBox('mdhd', 0, 0, [...u32(0), ...u32(0), ...u32(t.timescale), ...u32(t.mediaDur), ...u16(0x55c4) , ...u16(0)]);
const hdlr = fullBox('hdlr', 0, 0, [...u32(0), ...str(_o1b ? 'vide' : 'soun'), ...zeros(12), ...str(_o1b ? 'VideoHandler' : 'SoundHandler'), 0]);
const xmhd = _o1b ? fullBox('vmhd', 0, 1, zeros(8)) : fullBox('smhd', 0, 0, zeros(4));
const dinf = box('dinf', fullBox('dref', 0, 0, u32(1), fullBox('url ', 0, 1)));
return box('trak', tkhd, edts, box('mdia', mdhd, hdlr, box('minf', xmhd, dinf, _o13(t, chunks, offsets))));
}
function _o1c({ width, height, description }) {
const _o4 = _o16(description);
if (!_o4 || !_o4.length) throw new Error('Thiếu avcC (decoderConfig.description) của H.264');
return fullBox('stsd', 0, 0, u32(1), box('avc1',
zeros(6), u16(1), u16(0), u16(0), zeros(12), u16(width), u16(height),
u32(0x00480000), u32(0x00480000), u32(0), u16(1), zeros(32), u16(0x0018), u16(0xffff),
box('avcC', _o4), box('pasp', u32(1), u32(1))));
}
function _o3({ codec, sampleRate, channels, description, bitrate }) {
const head = [zeros(6), u16(1), zeros(8), u16(channels), u16(16), u16(0), u16(0), u32((sampleRate & 0xffff) * 65536)];
if (codec === 'opus') return fullBox('stsd', 0, 0, u32(1), box('Opus', ...head, _od(channels, sampleRate, description)));
const asc = _o16(description) && _o16(description).length ? _o16(description) : aacConfig(sampleRate, channels);
return fullBox('stsd', 0, 0, u32(1), box('mp4a', ...head, _oh(asc, bitrate)));
}
export function createMp4({ video, audio = null } = {}) {
if (!video || !(video.width > 0) || !(video.height > 0)) throw new Error('createMp4: thiếu video.width/height');
const fps = video.fps > 0 ? video.fps : 30;
const _o17 = [{
kind: 'video', timescale: Math.round(fps * 1000), width: video.width, height: video.height,
stsd: _o1c(video), samples: [],
}];
if (audio) {
const _o11 = audio.codec === 'opus' ? 48000 : (audio.sampleRate || 48000);
const skip = Number.isFinite(audio.priming) && audio.priming >= 0 ? Math.round(audio.priming) : (audio.codec === 'opus' ? opusPreSkip(audio.description) : 0);
_o17.push({ kind: 'audio', timescale: _o11, skip, stsd: _o3({ ...audio, sampleRate: _o11, channels: audio.channels || 2 }), samples: [] });
}
let _of = false;
const add = (t, bytes, ts, dur, key) => {
if (_of) throw new Error('createMp4: đã finish()');
const _o5 = _o16(bytes);
if (!_o5) throw new Error('createMp4: bytes phải là Uint8Array');
t.samples.push({ bytes: _o5, ts: Number(ts) || 0, dur: Number(dur) || 0, key: !!key });
};
return {
addVideo(bytes, tsMicros, durMicros, key) { add(_o17[0], bytes, tsMicros, durMicros, key); },
addAudio(bytes, tsMicros, durMicros) {
if (!_o17[1]) throw new Error('createMp4: không khai báo audio');
add(_o17[1], bytes, tsMicros, durMicros, true);
},
finish() {
if (_of) throw new Error('createMp4: đã finish()');
_of = true;
const ready = _o17.map(_ow).filter(t => t.n > 0 || t.kind === 'video');
const _ob = ready.map((t, _ol) => _oa(t, _ol));
const _os = _ob.flat().sort((a, _o5) => a.startUs - _o5.startUs || a.track - _o5.track);
let rel = 0;
for (const _o8 of _os) {
_o8.rel = rel;
const _oz = ready[_o8.track].samples;
for (let _ol = _o8.first; _ol < _o8.first + _o8.count; _ol++) rel += _oz[_ol].bytes.length;
}
const _oe = rel;
const _oo = _oe + 8 > 0xffffffff ? 16 : 8;
const _oj = box('ftyp', str('isom'), u32(0x200), str('isom'), str('iso2'), str('mp42'), str('avc1'));
const _o7 = _o6 => {
const _oq = Math.max(0, ...ready.map(t => t.shownMs + Math.round(t.startUs / 1000)));
const mvhd = fullBox('mvhd', 0, 0, [
...u32(0), ...u32(0), ...u32(_o2), ...u32(_oq), ...u32(0x00010000), ...u16(0x0100), ...zeros(10),
...MATRIX, ...zeros(24), ...u32(ready.length + 1),
]);
const traks = ready.map((t, _ol) => _o18(t, _ol + 1, _ob[_ol], _ob[_ol].map(_o8 => _o6 + _o8.rel)));
return box('moov', mvhd, ...traks);
};
const _ox = _o7(0);
const _o6 = _oj.length + _ox.length + _oo;
const _op = _o7(_o6);
const head = _oo === 8
? Uint8Array.from([...u32(_oe + 8), ...str('mdat')])
: Uint8Array.from([...u32(1), ...str('mdat'), ...u64(_oe + 16)]);
const _ot = new Uint8Array(_o6 + _oe);
_ot.set(_oj, 0);
_ot.set(_op, _oj.length);
_ot.set(head, _oj.length + _op.length);
for (const _o8 of _os) {
const _oz = ready[_o8.track].samples;
let _or = _o6 + _o8.rel;
for (let _ol = _o8.first; _ol < _o8.first + _o8.count; _ol++) { _ot.set(_oz[_ol].bytes, _or); _or += _oz[_ol].bytes.length; }
}
for (const t of _o17) t.samples = [];
return _ot;
},
};
}
