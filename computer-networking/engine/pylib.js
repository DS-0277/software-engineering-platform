/*
 * pylib.js: more modules for the small Python: struct, json, math, random, re, hashlib and friends here in JavaScript,
 * and queue, asyncio streams, selectors, collections, dataclasses, enum, ipaddress, argparse, logging and others in Python.
 */
(function () {
  'use strict';
  const NET = window.NET, P = NET.py.P, { F, Bytes, Tuple, Obj, T, err, mod, fn, ncls, opt, bstr } = P, TE = (m) => err('TypeError', m), VE = (m) => err('ValueError', m), chr = String.fromCharCode;

  /* ================================================= numbers and bytes */
  mod('math', (d) => {
    Object.assign(d, { pi: new F(Math.PI), e: new F(Math.E), inf: new F(Infinity), nan: new F(NaN), tau: new F(2 * Math.PI) }); ['sin', 'cos', 'tan', 'atan', 'exp', 'log10', 'log2'].forEach((k) => fn(d, k, (a) => new F(Math[k](P.val(a[0]))))); fn(d, 'sqrt', (a) => { if (P.val(a[0]) < 0) throw VE('math domain error'); return new F(Math.sqrt(P.val(a[0]))); }); fn(d, 'log', (a) => { if (P.val(a[0]) <= 0) throw VE('math domain error'); return new F(a[1] === undefined ? Math.log(P.val(a[0])) : Math.log(P.val(a[0])) / Math.log(P.val(a[1]))); }); fn(d, 'pow', (a) => new F(Math.pow(P.val(a[0]), P.val(a[1]))));
    ['ceil', 'floor', 'trunc'].forEach((k) => fn(d, k, (a) => (P.isInt(a[0]) ? a[0] : P.fit(BigInt(Math[k](P.val(a[0]))))))); fn(d, 'gcd', (a) => a.reduce((x, y) => { while (y) [x, y] = [y, x % y]; return Math.abs(x); }, 0)); fn(d, 'hypot', (a) => new F(Math.hypot(...a.map(P.val)))); fn(d, 'isclose', (a) => Math.abs(P.val(a[0]) - P.val(a[1])) <= 1e-9 * Math.max(Math.abs(P.val(a[0])), Math.abs(P.val(a[1])))); fn(d, 'isinf', (a) => Math.abs(P.val(a[0])) === Infinity); fn(d, 'isnan', (a) => Number.isNaN(P.val(a[0]))); fn(d, 'prod', (a) => P.sync(P.list(a[0])).reduce((x, y) => P.bin('*', x, y), 1));
  });
  mod('random', (d, p) => {
    let own = null; const r = () => { if (own === null) return p.net.rand(); own = (own * 1103515245 + 12345) % 2147483648; return own / 2147483648; }, L = (x) => P.sync(P.list(x)), int = (a, b) => a + Math.floor(r() * (b - a)); fn(d, 'random', () => new F(r())); fn(d, 'seed', (a) => { own = a[0] === undefined || a[0] === null ? null : Number(P.val(P.isInt(a[0]) ? a[0] : P.len(P.str(a[0])))) % 2147483648; }); fn(d, 'randint', (a) => { if (a[1] < a[0]) throw VE('empty range for randrange() (' + a[0] + ', ' + (a[1] + 1) + ', ' + (a[1] + 1 - a[0]) + ')'); return int(a[0], a[1] + 1); }); fn(d, 'randrange', (a) => (a.length === 1 ? int(0, a[0]) : a[0] + int(0, Math.ceil((a[1] - a[0]) / (a[2] || 1))) * (a[2] || 1)));
    fn(d, 'choice', (a) => { const x = L(a[0]); if (!x.length) throw err('IndexError', 'Cannot choose from an empty sequence'); return x[int(0, x.length)]; }); fn(d, 'choices', (a, kw) => Array.from({ length: opt(a, 2, kw, 'k', 1) }, () => { const x = L(a[0]); return x[int(0, x.length)]; })); fn(d, 'uniform', (a) => new F(P.val(a[0]) + r() * (P.val(a[1]) - P.val(a[0])))); fn(d, 'shuffle', (a) => { const x = a[0]; for (let i = x.length - 1; i > 0; i--) { const j = int(0, i + 1);[x[i], x[j]] = [x[j], x[i]]; } }); fn(d, 'sample', (a) => { const x = L(a[0]), o = []; while (o.length < a[1]) o.push(x.splice(int(0, x.length), 1)[0]); return o; }); fn(d, 'getrandbits', (a) => { let b = 0n; for (let i = 0; i < a[0]; i++) b = b << 1n | BigInt(int(0, 2)); return P.fit(b); }); fn(d, 'randbytes', (a) => new Bytes(Array.from({ length: a[0] }, () => chr(int(0, 256))).join('')));
  });
  mod('struct', (d) => {
    const E = d.error = ncls('struct', 'error', [T.Exception], {}), bad = (m) => new P.Raise(P.mkerr(E, [m])), SZ = { x: 1, c: 1, b: 1, B: 1, '?': 1, h: 2, H: 2, i: 4, I: 4, l: 4, L: 4, q: 8, Q: 8, n: 8, N: 8, e: 2, f: 4, d: 8, s: 1, p: 1 };
    const parse = (f) => { f = f instanceof Bytes ? f.s : f; let od = '@', i = 0; if (/^[<>!=@]/.test(f)) { od = f[0]; i = 1; } const nat = od === '@', L = [], re = /\s*(\d*)([a-zA-Z?])/y; re.lastIndex = i; let off = 0; f = f.trimEnd(); while (re.lastIndex < f.length) { const at = re.lastIndex, m = re.exec(f); if (!m || !(m[2] in SZ)) { re.lastIndex = at; throw bad('bad char in struct format'); } const c = m[2], z = nat && /[lL]/.test(c) ? 8 : SZ[c], n = m[1] === '' ? 1 : +m[1]; if (nat && z > 1) off = Math.ceil(off / z) * z; if (/[sp]/.test(c)) { L.push([c, off, n]); off += n; } else for (let k = 0; k < n; k++) { if (c !== 'x') L.push([c, off, z]); off += z; } } return { L, n: off, le: od === '<' || od === '=' || od === '@' ? 'little' : 'big' }; };
    const fb = (x, z, le) => { const b = new DataView(new ArrayBuffer(8)); if (z === 4) b.setFloat32(0, x, le === 'little'); else b.setFloat64(0, x, le === 'little'); let s = ''; for (let i = 0; i < z; i++) s += chr(b.getUint8(i)); return s; }, bf = (s, z, le) => { const b = new DataView(new ArrayBuffer(8)); for (let i = 0; i < z; i++) b.setUint8(i, s.charCodeAt(i)); return new F(z === 4 ? b.getFloat32(0, le === 'little') : b.getFloat64(0, le === 'little')); };
    const pack = (f, v) => { const S = parse(f); if (v.length !== S.L.length) throw bad('pack expected ' + S.L.length + ' items for packing (got ' + v.length + ')'); let s = ''; S.L.forEach(([c, off, z], i) => { s = s.padEnd(off, '\0'); const x = v[i]; if (c === 's') { if (!(x instanceof Bytes)) throw bad("argument for 's' must be a bytes object"); s += x.s.slice(0, z).padEnd(z, '\0'); } else if (c === 'c') { if (!(x instanceof Bytes) || x.s.length !== 1) throw bad('char format requires a bytes object of length 1'); s += x.s; } else if (c === '?') s += chr(P.t(x) ? 1 : 0); else if (/[fd]/.test(c)) { if (!P.num(x)) throw bad('required argument is not a float'); s += fb(P.val(x), z, S.le); } else { if (!P.isInt(x)) throw bad('required argument is not an integer'); const sg = c === c.toLowerCase(), top = 1n << BigInt(8 * z), lo = sg ? -top / 2n : 0n, hi = (sg ? top / 2n : top) - 1n, b = BigInt(x); if (b < lo || b > hi) throw bad(z === 8 ? 'int too large to convert' : "'" + c + "' format requires " + lo + ' <= number <= ' + hi); s += P.toB(x, z, S.le, sg); } }); return s.padEnd(S.n, '\0'); };
    const unpack = (f, s, at, loose) => { const S = parse(f); if (loose ? s.length - at < S.n : s.length !== S.n) throw bad(loose ? 'unpack_from requires a buffer of at least ' + (at + S.n) + ' bytes for unpacking ' + S.n + ' bytes at offset ' + at + ' (actual buffer size is ' + s.length + ')' : 'unpack requires a buffer of ' + S.n + ' bytes'); return new Tuple(S.L.map(([c, off, z]) => { const x = s.substr(at + off, z); return c === 's' || c === 'c' ? new Bytes(x) : c === '?' ? x !== '\0' : /[fd]/.test(c) ? bf(x, z, S.le) : P.frB(x, S.le, c === c.toLowerCase()); })); };
    fn(d, 'pack', (a) => new Bytes(pack(a[0], a.slice(1)))); fn(d, 'unpack', (a) => unpack(a[0], bstr(a[1]), 0, false)); fn(d, 'unpack_from', (a, kw) => unpack(a[0], bstr(a[1]), opt(a, 2, kw, 'offset', 0), true)); fn(d, 'calcsize', (a) => parse(a[0]).n); fn(d, 'iter_unpack', (a) => { const n = parse(a[0]).n, s = bstr(a[1]), o = []; for (let i = 0; i < s.length; i += n) o.push(unpack(a[0], s.substr(i, n), 0, false)); return o; });
    d.Struct = ncls('struct', 'Struct', [], { __init__: (a) => { a[0].d.format = a[1]; a[0].d.size = parse(a[1]).n; return null; }, pack: (a) => new Bytes(pack(a[0].d.format, a.slice(1))), unpack: (a) => unpack(a[0].d.format, bstr(a[1]), 0, false), unpack_from: (a) => unpack(a[0].d.format, bstr(a[1]), a[2] || 0, true) });
  });

  /* ================================================= json */
  mod('json', (d) => {
    const E = d.JSONDecodeError = ncls('json.decoder', 'JSONDecodeError', [T.ValueError], {}), q = (s, asc) => { const t = JSON.stringify(s); return asc ? t.replace(/[\x7f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')) : t; };
    const dump = function* (x, o, lv) { if (x === null || typeof x === 'boolean') return { null: 'null', true: 'true', false: 'false' }[String(x)]; if (typeof x === 'string') return q(x, o.asc); if (P.isInt(x)) return String(x); if (x instanceof F) return Number.isNaN(x.v) ? 'NaN' : Number.isFinite(x.v) ? P.fl(x.v) : x.v > 0 ? 'Infinity' : '-Infinity'; const nl = o.ind === null ? '' : '\n' + o.ind.repeat(lv + 1), end = o.ind === null ? '' : '\n' + o.ind.repeat(lv); if (Array.isArray(x) || x instanceof Tuple) { const L = []; for (const y of x.a || x) L.push(yield* dump(y, o, lv + 1)); return L.length ? '[' + nl + L.join(o.sep[0] + nl) + end + ']' : '[]'; } if (x instanceof P.Dict) { const L = []; let K = x.items().map((e) => e.a); if (o.sort) K = K.sort((a, b) => (P.lt(a[0], b[0]) ? -1 : 1)); for (const [k, v] of K) { if (k !== null && typeof k !== 'string' && !P.num(k)) throw TE('keys must be str, int, float, bool or None, not ' + P.tn(k)); L.push(q(typeof k === 'string' ? k : yield* dump(k, o, 0), o.asc) + o.sep[1] + (yield* dump(v, o, lv + 1))); } return L.length ? '{' + nl + L.join(o.sep[0] + nl) + end + '}' : '{}'; } if (o.def) return yield* dump(yield* P.call(o.def, [x], 0), o, lv); throw TE('Object of type ' + P.tn(x) + ' is not JSON serializable'); };
    const dumps = function* (a, kw) { const i = kw.indent, sp = kw.separators ? (yield* P.list(kw.separators)) : [i === undefined || i === null ? ', ' : ',', ': ']; return yield* dump(a[0], { ind: i === undefined || i === null ? null : typeof i === 'string' ? i : ' '.repeat(i), sep: sp, asc: kw.ensure_ascii === undefined || P.t(kw.ensure_ascii), sort: kw.sort_keys && P.t(kw.sort_keys), def: kw.default }, 0); };
    const loads = (s) => {
      if (s instanceof Bytes) s = P.dec(s.s, 'utf-8'); if (typeof s !== 'string') throw TE('the JSON object must be str, bytes or bytearray, not ' + P.tn(s)); let i = 0; const bad = (m, at) => { const b = s.slice(0, at).split('\n'), l = b.length, c = b[l - 1].length + 1, e = new P.Raise(P.mkerr(E, [m + ': line ' + l + ' column ' + c + ' (char ' + at + ')'])); Object.assign(e.o.d, { msg: m, pos: at, lineno: l, colno: c, doc: s }); return e; }, ws = () => { while (' \t\n\r'.includes(s[i]) && i < s.length) i++; };
      const str = () => { const at = i++; let o = ''; for (; ;) { if (i >= s.length) throw bad('Unterminated string starting at', at); const c = s[i]; if (c === '"') { i++; return o; } if (c < ' ') throw bad('Invalid control character at', i); if (c !== '\\') { o += c; i++; continue; } const e = s[i + 1], m = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' }[e]; if (m) { o += m; i += 2; } else if (e === 'u' && /^[\da-fA-F]{4}$/.test(s.substr(i + 2, 4))) { o += chr(parseInt(s.substr(i + 2, 4), 16)); i += 6; } else throw bad(e === 'u' ? 'Invalid \\uXXXX escape' : 'Invalid \\escape', i); } };
      const val = () => {
        const c = s[i]; if (c === '"') return str(); if (c === '{') { const o = new P.Dict(); i++; ws(); if (s[i] === '}') { i++; return o; } for (; ;) { if (s[i] !== '"') throw bad('Expecting property name enclosed in double quotes', i); const k = str(); ws(); if (s[i] !== ':') throw bad("Expecting ':' delimiter", i); i++; ws(); o.set(k, val()); ws(); if (s[i] === '}') { i++; return o; } if (s[i] !== ',') throw bad("Expecting ',' delimiter", i); const at = i++; ws(); if (s[i] === '}') throw bad('Illegal trailing comma before end of object', at); } }
        if (c === '[') { const o = []; i++; ws(); if (s[i] === ']') { i++; return o; } for (; ;) { o.push(val()); ws(); if (s[i] === ']') { i++; return o; } if (s[i] !== ',') throw bad("Expecting ',' delimiter", i); const at = i++; ws(); if (s[i] === ']') throw bad('Illegal trailing comma before end of array', at); } }
        for (const [w, v] of [['null', null], ['true', true], ['false', false], ['NaN', new F(NaN)]]) if (s.startsWith(w, i)) { i += w.length; return v; } const m = /^-?(?:0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(s.slice(i, i + 400)); if (!m) throw bad('Expecting value', i); i += m[0].length; return m[1] || m[2] ? new F(+m[0]) : P.fit(BigInt(m[0]));
      }; ws(); const v = val(); ws(); if (i < s.length) throw bad('Extra data', i); return v;
    };
    fn(d, 'dumps', dumps); fn(d, 'loads', (a) => loads(a[0])); fn(d, 'dump', function* (a, kw) { yield* P.callm(a[1], 'write', [yield* dumps(a, kw)], 0); return null; }); fn(d, 'load', function* (a) { return loads(yield* P.callm(a[0], 'read', [], 0)); });
  });

  /* ================================================= fingerprints and codes */
  const by = (s) => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }, prim = (n) => { const o = []; for (let i = 2; o.length < n; i++) if (o.every((p) => i % p)) o.push(i); return o; }, frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0, K2 = prim(64).map((p) => frac(Math.cbrt(p))), H2 = prim(8).map((p) => frac(Math.sqrt(p)));
  const blocks = (s, le, f) => { const n = s.length, a = by(s + '\x80' + '\0'.repeat((119 - n % 64) % 64) + '\0'.repeat(8)), v = new DataView(a.buffer); v.setUint32(a.length - (le ? 8 : 4), (n * 8) >>> 0, le); v.setUint32(a.length - (le ? 4 : 8), Math.floor(n / 536870912), le); for (let o = 0; o < a.length; o += 64) f((i) => v.getUint32(o + i * 4, le) | 0); }, hx = (H, le) => H.map((x) => { const b = [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255].map((y) => chr(y & 255)); return (le ? b.reverse() : b).join(''); }).join(''), rr = (x, n) => x >>> n | x << 32 - n, rl = (x, n) => x << n | x >>> 32 - n;
  const HASH = NET.hash = {
    sha256: (s) => { const H = H2.slice(); blocks(s, false, (w) => { const W = []; for (let i = 0; i < 64; i++) W[i] = i < 16 ? w(i) : (W[i - 16] + (rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ W[i - 15] >>> 3) + W[i - 7] + (rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ W[i - 2] >>> 10)) | 0; let [a, b, c, d, e, f, g, h] = H; for (let i = 0; i < 64; i++) { const t = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + (e & f ^ ~e & g) + K2[i] + W[i]) | 0, u = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + (a & b ^ a & c ^ b & c)) | 0; h = g; g = f; f = e; e = (d + t) | 0; d = c; c = b; b = a; a = (t + u) | 0; } [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; }); }); return hx(H); },
    sha1: (s) => { const H = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476, 0xc3d2e1f0 | 0]; blocks(s, false, (w) => { const W = []; let [a, b, c, d, e] = H; for (let i = 0; i < 80; i++) { W[i] = i < 16 ? w(i) : rl(W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16], 1); const t = (rl(a, 5) + e + W[i] + (i < 20 ? (b & c | ~b & d) + 0x5a827999 : i < 40 ? (b ^ c ^ d) + 0x6ed9eba1 : i < 60 ? (b & c | b & d | c & d) + 0x8f1bbcdc : (b ^ c ^ d) + 0xca62c1d6)) | 0; e = d; d = c; c = rl(b, 30); b = a; a = t; } [a, b, c, d, e].forEach((x, i) => { H[i] = (H[i] + x) | 0; }); }); return hx(H); },
    md5: (s) => { const H = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476], R = [[7, 12, 17, 22], [5, 9, 14, 20], [4, 11, 16, 23], [6, 10, 15, 21]]; blocks(s, true, (w) => { let [a, b, c, d] = H; for (let i = 0; i < 64; i++) { const q = i >> 4, f = q === 0 ? b & c | ~b & d : q === 1 ? d & b | ~d & c : q === 2 ? b ^ c ^ d : c ^ (b | ~d), g = [i, 5 * i + 1, 3 * i + 5, 7 * i][q] % 16, t = (a + f + (Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0) + w(g)) | 0; a = d; d = c; c = b; b = (b + rl(t, R[q][i % 4])) | 0; } [a, b, c, d].forEach((x, i) => { H[i] = (H[i] + x) | 0; }); }); return hx(H, true); }
  }; NET.hmac = (k, m, n) => { const h = HASH[n || 'sha256']; if (k.length > 64) k = h(k); k = k.padEnd(64, '\0'); const x = (v) => [...k].map((c) => chr(c.charCodeAt(0) ^ v)).join(''); return h(x(0x5c) + h(x(0x36) + m)); };
  const hashC = (name, f) => ncls('_hashlib', 'HASH', [], { __init__: (a) => { a[0].buf = a[1] === undefined ? '' : bstr(a[1]); a[0].d.name = name; return null; }, update: (a) => { a[0].buf += bstr(a[1]); }, digest: (a) => new Bytes(f(a[0].buf)), hexdigest: (a) => P.hexs(f(a[0].buf)).join('') });
  mod('hashlib', (d) => { Object.keys(HASH).forEach((n) => { d[n] = hashC(n, HASH[n]); }); fn(d, 'new', function* (a) { if (!d[a[0]]) throw VE('unsupported hash type ' + a[0]); return yield* P.call(d[a[0]], a.slice(1), 0); }); });
  mod('hmac', (d) => { const C = ncls('hmac', 'HMAC', [], { __init__: (a, kw) => { const m = opt(a, 3, kw, 'digestmod'), n = typeof m === 'string' ? m : m && m.name === 'HASH' ? Object.keys(HASH).find((k) => P.import('hashlib', 1).d[k] === m) : null; if (!n) throw TE("Missing required argument 'digestmod'."); Object.assign(a[0], { key: bstr(a[1]), buf: a[2] ? bstr(a[2]) : kw.msg ? bstr(kw.msg) : '', n }); return null; }, update: (a) => { a[0].buf += bstr(a[1]); }, digest: (a) => new Bytes(NET.hmac(a[0].key, a[0].buf, a[0].n)), hexdigest: (a) => P.hexs(NET.hmac(a[0].key, a[0].buf, a[0].n)).join('') }); d.HMAC = d.new = C; fn(d, 'digest', (a) => new Bytes(NET.hmac(bstr(a[0]), bstr(a[1]), a[2]))); fn(d, 'compare_digest', (a) => P.eq(a[0], a[1])); });
  mod('base64', (d) => { const e = (s) => btoa(s), D = (x) => { const s = (x instanceof Bytes ? x.s : x).replace(/\s/g, ''); try { return new Bytes(atob(s)); } catch (z) { throw new P.Raise(P.mkerr(ncls('binascii', 'Error', [T.ValueError], {}), ['Incorrect padding'])); } }; fn(d, 'b64encode', (a) => new Bytes(e(bstr(a[0])))); fn(d, 'b64decode', (a) => D(a[0])); fn(d, 'urlsafe_b64encode', (a) => new Bytes(e(bstr(a[0])).replace(/\+/g, '-').replace(/\//g, '_'))); fn(d, 'urlsafe_b64decode', (a) => D((a[0] instanceof Bytes ? a[0].s : a[0]).replace(/-/g, '+').replace(/_/g, '/'))); });
  const crc = (s) => { let c = -1; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i); for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xedb88320 : 0); } return (c ^ -1) >>> 0; }; mod('binascii', (d) => { fn(d, 'hexlify', (a) => new Bytes(P.hexs(bstr(a[0])).join(''))); fn(d, 'unhexlify', (a) => P.fromhex(a[0] instanceof Bytes ? a[0].s : a[0])); fn(d, 'crc32', (a) => crc(bstr(a[0]))); }); mod('zlib', (d) => { fn(d, 'crc32', (a) => crc(bstr(a[0]))); });
  mod('secrets', (d, p) => { const b = (n) => { let s = ''; for (let i = 0; i < n; i++) s += chr(Math.floor(p.net.rand() * 256)); return s; }; fn(d, 'token_bytes', (a) => new Bytes(b(a[0] || 32))); fn(d, 'token_hex', (a) => P.hexs(b(a[0] || 32)).join('')); fn(d, 'token_urlsafe', (a) => btoa(b(a[0] || 32)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')); fn(d, 'randbelow', (a) => Math.floor(p.net.rand() * a[0])); });

  /* ================================================= re */
  mod('re', (d) => {
    Object.assign(d, { IGNORECASE: 2, I: 2, MULTILINE: 8, M: 8, DOTALL: 16, S: 16, VERBOSE: 64, X: 64 }); const E = d.error = ncls('re', 'PatternError', [T.Exception], {}), conv = (p, fl) => { let s = p; if (fl & 64) s = s.replace(/\\#/g, '\\x23').replace(/#.*$/gm, '').replace(/\s+/g, ''); s = s.replace(/\(\?P</g, '(?<').replace(/\(\?P=(\w+)\)/g, '\\k<$1>').replace(/\\A/g, '^').replace(/\\Z/g, '$'); try { return new RegExp(s, 'g' + (fl & 2 ? 'i' : '') + (fl & 8 ? 'm' : '') + (fl & 16 ? 's' : '') + 'd'); } catch (e) { throw new P.Raise(P.mkerr(E, [e.message])); } };
    const MC = ncls('re', 'Match', [], { group: (a) => { const g = (k) => { const v = typeof k === 'string' ? (a[0].m.groups || {})[k] : a[0].m[k]; if (typeof k === 'number' ? k >= a[0].m.length : !(k in (a[0].m.groups || {}))) throw err('IndexError', 'no such group'); return a[0].w(v); }; return a.length < 2 ? g(0) : a.length === 2 ? g(a[1]) : new Tuple(a.slice(1).map(g)); }, groups: (a) => new Tuple([...a[0].m].slice(1).map(a[0].w)), groupdict: (a) => { const o = {}; Object.keys(a[0].m.groups || {}).forEach((k) => { o[k] = a[0].w(a[0].m.groups[k]); }); return P.dict(o); }, start: (a) => a[0].m.indices[a[1] || 0][0], end: (a) => a[0].m.indices[a[1] || 0][1], span: (a) => new Tuple(a[0].m.indices[a[1] || 0].slice()), __getitem__: (a) => MC.d.group(a), __repr__: (a) => '<re.Match object; span=(' + a[0].m.indices[0].join(', ') + '), match=' + P.repr(a[0].w(a[0].m[0])) + '>' });
    const PC = ncls('re', 'Pattern', [], {}), U = (x) => (x instanceof Bytes ? x.s : x), mk = (p, fl) => { if (p instanceof Obj) return p; const o = new Obj(PC); o.re = conv(U(p), fl || 0); o.b = p instanceof Bytes; o.w = (v) => (v === undefined ? null : o.b ? new Bytes(v) : v); o.d.pattern = p; return o; }, mt = (o, m) => { if (!m) return null; const x = new Obj(MC); x.m = m; x.w = o.w; return x; }, at = (o, s, i) => { if (typeof s !== 'string' && !(s instanceof Bytes)) throw TE("expected string or bytes-like object, got '" + P.tn(s) + "'"); if ((s instanceof Bytes) !== o.b) throw TE('cannot use a ' + (o.b ? 'bytes' : 'string') + ' pattern on a ' + (o.b ? 'string' : 'bytes-like') + ' object'); o.re.lastIndex = i || 0; return o.re.exec(U(s)); };
    const all = (o, s) => { const L = []; let i = 0; for (; ;) { const m = at(o, s, i); if (!m) return L; L.push(m); i = m.index + (m[0].length || 1); if (i > U(s).length) return L; } }, OPS = {
      search: (o, a) => mt(o, at(o, a[0])), match: (o, a) => { const m = at(o, a[0]); return m && m.index === 0 ? mt(o, m) : null; }, fullmatch: (o, a) => { const r = new RegExp('^(?:' + o.re.source + ')$', o.re.flags); r.lastIndex = 0; return mt(o, r.exec(U(a[0]))); }, findall: (o, a) => all(o, a[0]).map((m) => (m.length === 1 ? o.w(m[0]) : m.length === 2 ? o.w(m[1] === undefined ? '' : m[1]) : new Tuple([...m].slice(1).map((x) => o.w(x === undefined ? '' : x))))), finditer: (o, a) => all(o, a[0]).map((m) => mt(o, m)), split: (o, a) => { const s = U(a[0]), r = []; let i = 0; all(o, a[0]).slice(0, a[1] || undefined).forEach((m) => { r.push(o.w(s.slice(i, m.index)), ...[...m].slice(1).map(o.w)); i = m.index + m[0].length; }); r.push(o.w(s.slice(i))); return r; },
      sub: function* (o, a) { const s = U(a[1]); let r = '', i = 0; for (const m of all(o, a[1]).slice(0, a[2] || undefined)) { r += s.slice(i, m.index); r += typeof a[0] === 'string' || a[0] instanceof Bytes ? U(a[0]).replace(/\\(?:g<(\w+)>|(\d))/g, (_, n, k) => { const v = k ? m[+k] : /^\d+$/.test(n) ? m[+n] : m.groups[n]; return v === undefined ? '' : v; }).replace(/\\n/g, '\n') : U(yield* P.call(a[0], [mt(o, m)], 0)); i = m.index + m[0].length; } return o.w(r + s.slice(i)); }
    }; Object.keys(OPS).forEach((n) => { const g = OPS[n], N = { sub: 3, split: 2 }[n] || 1; PC.d[n] = n === 'sub' ? function* (a) { return yield* g(a[0], a.slice(1)); } : (a) => g(a[0], a.slice(1)); PC.d[n].pyname = n; fn(d, n, n === 'sub' ? function* (a, kw) { return yield* g(mk(a[0], opt(a, 4, kw, 'flags', 0)), a.slice(1, 4)); } : (a, kw) => g(mk(a[0], opt(a, 1 + N, kw, 'flags', 0)), a.slice(1, 1 + N))); }); fn(d, 'compile', (a, kw) => mk(a[0], opt(a, 1, kw, 'flags', 0))); fn(d, 'escape', (a) => a[0].replace(/[^\w]/g, '\\$&'));
  });

  /* ================================================= classes that the language itself needs */
  const none = ' = None', TY = 'Any Optional Union List Dict Set Tuple Callable Iterator Iterable Generator Awaitable Coroutine NamedTuple Protocol TypeAlias ClassVar Final Literal Self Sequence Mapping'; mod('typing', (d) => { TY.split(' ').forEach((n) => { d[n] = ncls('typing', n, [], {}); }); d.TYPE_CHECKING = false; fn(d, 'cast', (a) => a[1]); fn(d, 'TypeVar', () => null); void none; }); mod('__future__', (d) => { d.annotations = null; });
  mod('collections', (d) => {
    const DC = d.defaultdict = P.cls('defaultdict', [T.dict]), CC = d.Counter = P.cls('Counter', [T.dict]), OD = d.OrderedDict = P.cls('OrderedDict', [T.dict]); [DC, CC, OD].forEach((c) => { c.module = 'collections'; }); DC.show = (x, b) => 'defaultdict(' + P.repr(x.fac) + ', ' + b + ')'; CC.show = (x) => 'Counter(' + (x.size ? '{' + x.items().sort((a, b) => P.val(b.a[1]) - P.val(a.a[1])).map((e) => P.repr(e.a[0]) + ': ' + P.repr(e.a[1])).join(', ') + '}' : '') + ')'; OD.show = (x, b) => 'OrderedDict(' + (x.size ? b : '') + ')';
    DC.make = function* (a, kw) { const o = new P.Dict(); o.cls = DC; o.fac = a[0] === undefined ? null : a[0]; o.miss = (k) => { if (o.fac === null) throw err('KeyError', k); const v = P.sync(P.call(o.fac, [], 0)); o.set(k, v); return v; }; yield* P.upd(o, a.slice(1), kw); return o; }; OD.make = function* (a, kw) { const o = new P.Dict(); o.cls = OD; yield* P.upd(o, a, kw); return o; }; const cnt = function* (o, x, s) { if (x instanceof P.Dict) x.items().forEach((e) => o.set(e.a[0], P.add(o.get(e.a[0]) || 0, e.a[1] * s))); else for (const k of yield* P.list(x)) o.set(k, (o.get(k) || 0) + s); }; CC.make = function* (a) { const o = new P.Dict(); o.cls = CC; o.miss = () => 0; if (a[0] !== undefined) yield* cnt(o, a[0], 1); return o; };
    fn(CC.d, 'most_common', (a) => a[0].items().sort((x, y) => P.val(y.a[1]) - P.val(x.a[1])).slice(0, a[1] === undefined ? undefined : a[1])); fn(CC.d, 'update', function* (a) { yield* cnt(a[0], a[1], 1); return null; }); fn(CC.d, 'subtract', function* (a) { yield* cnt(a[0], a[1], -1); return null; }); fn(CC.d, 'total', (a) => a[0].vals().reduce((x, y) => P.add(x, y), 0)); fn(OD.d, 'move_to_end', (a) => { const v = a[0].get(a[1]); a[0].del(a[1]); a[0].set(a[1], v); });
    const cut = (o) => { while (o.max !== null && o.q.length > o.max) o.q.shift(); }; d.deque = ncls('collections', 'deque', [], { __init__: function* (a, kw) { a[0].q = a[1] === undefined ? [] : yield* P.list(a[1]); a[0].max = opt(a, 2, kw, 'maxlen', null); a[0].d.maxlen = a[0].max; cut(a[0]); return null; }, append: (a) => { a[0].q.push(a[1]); cut(a[0]); }, appendleft: (a) => { a[0].q.unshift(a[1]); if (a[0].max !== null && a[0].q.length > a[0].max) a[0].q.pop(); }, pop: (a) => { if (!a[0].q.length) throw err('IndexError', 'pop from an empty deque'); return a[0].q.pop(); }, popleft: (a) => { if (!a[0].q.length) throw err('IndexError', 'pop from an empty deque'); return a[0].q.shift(); }, extend: function* (a) { a[0].q.push(...yield* P.list(a[1])); cut(a[0]); return null; }, clear: (a) => { a[0].q.length = 0; }, remove: (a) => { P.M.list.remove(a[0].q, [a[1]]); }, __len__: (a) => a[0].q.length, __iter__: (a) => { const q = a[0].q; let i = 0; return P.lazy((function* () { while (i < q.length) yield new P.Yield(q[i++]); return null; })(), 'deque_iterator'); }, __getitem__: (a) => P.item(a[0].q, a[1]), __setitem__: (a) => P.setitem(a[0].q, a[1], a[2]), __contains__: (a) => P.has(a[0].q, a[1]), __repr__: (a) => 'deque(' + P.repr(a[0].q) + (a[0].max === null ? '' : ', maxlen=' + a[0].max) + ')' });
    fn(d, 'namedtuple', (a, kw) => mkNT(a[0], typeof a[1] === 'string' ? a[1].trim().split(/[\s,]+/) : P.sync(P.list(a[1])), kw.defaults ? P.sync(P.list(kw.defaults)) : []));
  });
  const mkNT = (name, F1, defs) => { const c = ncls('__main__', name, [T.tuple], {}); c.fields = F1; c.d._fields = new Tuple(F1); c.make = (a, kw) => { const v = F1.map((f, i) => (i < a.length ? a[i] : f in kw ? kw[f] : i >= F1.length - defs.length ? defs[i - F1.length + defs.length] : undefined)), miss = F1.filter((f, i) => v[i] === undefined); if (a.length > F1.length) throw TE(name + '.__new__() takes ' + (F1.length + 1) + ' positional arguments but ' + (a.length + 1) + ' were given'); if (miss.length) throw TE(name + '.__new__() missing ' + miss.length + ' required positional argument' + (miss.length > 1 ? 's' : '') + ': ' + miss.map((x) => "'" + x + "'").join(' and ')); const t = new Tuple(v); t.cls = c; return t; }; fn(c.d, '_asdict', (a) => { const o = {}; F1.forEach((f, i) => { o[f] = a[0].a[i]; }); return P.dict(o); }); fn(c.d, '_replace', (a, kw) => c.make(F1.map((f, i) => (f in kw ? kw[f] : a[0].a[i])), {})); c.d._make = new P.Static((a) => c.make(P.sync(P.list(a[0])), {})); return c; };
  P.mods0 = mkNT; const onNT = (c) => { const an = c.d.__ann || [], n = mkNT(c.name, an, an.filter((x) => x in c.d).map((x) => c.d[x])); Object.keys(c.d).forEach((k) => { if (k !== '__ann' && !an.includes(k)) n.d[k] = c.d[k]; }); return n; }; const typ = P.modules.typing; mod('typing', (d, p, m) => { typ(d, p, m); d.NamedTuple.onsub = onNT; });
  mod('enum', (d) => {
    const EC = d.Enum = ncls('enum', 'Enum', [], {}), IC = d.IntEnum = ncls('enum', 'IntEnum', [EC], {}), AUTO = { auto: 1 }; fn(d, 'auto', () => AUTO); d.StrEnum = ncls('enum', 'StrEnum', [EC], {}); d.unique = (a) => a[0];
    const on = (int) => (c) => { const mem = {}; let last = 0; Object.keys(c.d).forEach((k) => { const v = c.d[k]; if (k.startsWith('__') || v instanceof P.Fn || v instanceof P.Prop || v instanceof P.Static || v instanceof P.ClsM) return; const x = v === AUTO ? last + 1 : v; if (P.isInt(x)) last = x; const same = Object.values(mem).find((m) => P.eq(m.d.value, x)); if (same) { mem[k] = same; c.d[k] = same; return; } const o = new (int ? P.IntObj : Obj)(c); o.d.name = k; o.d.value = x; mem[k] = o; c.d[k] = o; }); c.members = mem; c.make = (a) => { const m = Object.values(mem).find((x) => P.eq(x.d.value, a[0] instanceof Obj && a[0].d.value !== undefined ? a[0].d.value : a[0])); if (!m) throw VE(P.repr(a[0]) + ' is not a valid ' + c.name); return m; }; c.onsub = null; const def = (n, f) => { if (!(n in c.d)) c.d[n] = f; }; def('__repr__', (a) => '<' + c.name + '.' + a[0].d.name + ': ' + P.repr(a[0].d.value) + '>'); if (!int) def('__hash__', (a) => P.id(a[0])); if (int) { def('__str__', (a) => P.str(a[0].d.value)); def('__format__', (a) => P.format(a[0].d.value, a[1])); } else def('__str__', (a) => c.name + '.' + a[0].d.name); return c; }; EC.onsub = on(false); IC.onsub = on(true); d.StrEnum.onsub = (c) => { c.d.__str__ = (a) => a[0].d.value; return on(false)(c); };
  });
  mod('dataclasses', (d) => {
    const FC = ncls('dataclasses', 'Field', [], {}); fn(d, 'field', (a, kw) => { const o = new Obj(FC); o.k = kw; return o; });
    const deco = (c, kw) => {
      const up = [...c.mro].reverse().filter((x) => x !== c && x.dc).flatMap((x) => x.dc), own = (c.d.__ann || []).map((n) => { const v = c.d[n], k = v instanceof Obj && v.cls === FC ? v.k : v === undefined ? {} : { default: v }; if (Array.isArray(v) || v instanceof P.Dict) throw VE('mutable default ' + P.repr(P.type(v)) + ' for field ' + n + ' is not allowed: use default_factory'); if (v instanceof Obj && v.cls === FC) { if ('default' in k) c.d[n] = k.default; else delete c.d[n]; } return [n, k]; }), L = up.filter(([n]) => !own.some((o) => o[0] === n)).concat(own); c.dc = L; let seen = false; L.forEach(([n, k]) => { if (k.init === false) return; if ('default' in k || 'default_factory' in k) seen = true; else if (seen) throw TE("non-default argument '" + n + "' follows default argument"); });
      const I = L.filter(([, k]) => k.init !== false), init = function* (a, kws) { const o = a[0]; if (a.length - 1 > I.length) throw TE(c.name + '.__init__() takes ' + (I.length + 1) + ' positional arguments but ' + a.length + ' were given'); const miss = []; for (const x of Object.keys(kws || {})) if (!I.some(([n]) => n === x)) throw TE(c.name + "." + "__init__() got an unexpected keyword argument '" + x + "'"); for (const [n, k] of L) { const i = I.findIndex((x) => x[0] === n); o.d[n] = i >= 0 && i + 1 < a.length ? a[i + 1] : i >= 0 && kws && n in kws ? kws[n] : 'default' in k ? k.default : k.default_factory ? yield* P.call(k.default_factory, [], 0) : (miss.push(n), null); } if (miss.length) throw TE(c.name + '.__init__() missing ' + miss.length + ' required positional argument' + (miss.length > 1 ? 's' : '') + ': ' + miss.map((x) => "'" + x + "'").join(' and ')); if (c.find('__post_init__')) yield* P.callm(o, '__post_init__', [], 0); if (kw.frozen) o.locked = true; return null; }; if (!('__init__' in c.d)) { init.pyname = '__init__'; c.d.__init__ = init; }
      const def = (n, f) => { if (!(n in c.d)) { f.pyname = n; c.d[n] = f; } }; def('__repr__', (a) => c.name + '(' + L.filter(([, k]) => k.repr !== false).map(([n]) => n + '=' + P.repr(a[0].d[n])).join(', ') + ')'); if (kw.eq !== false) def('__eq__', (a) => (a[1] instanceof Obj && a[1].cls === a[0].cls ? L.every(([n]) => P.eq(a[0].d[n], a[1].d[n])) : P.NI)); if (kw.frozen) def('__hash__', (a) => P.key(new Tuple(L.map(([n]) => a[0].d[n])))); if (kw.order) def('__lt__', (a) => P.lt(new Tuple(L.map(([n]) => a[0].d[n])), new Tuple(L.map(([n]) => a[1].d[n])))); def('__match_args__', new Tuple(I.map(([n]) => n))); return c;
    }; fn(d, 'dataclass', (a, kw) => (a.length ? deco(a[0], {}) : (b) => deco(b[0], kw))); const asd = (o) => { if (o instanceof Obj && o.cls.dc) { const r = {}; o.cls.dc.forEach(([n]) => { r[n] = asd(o.d[n]); }); return P.dict(r); } if (Array.isArray(o)) return o.map(asd); return o; }; fn(d, 'asdict', (a) => asd(a[0])); d.FrozenInstanceError = P.Frozen; fn(d, 'astuple', (a) => new Tuple(a[0].cls.dc.map(([n]) => a[0].d[n]))); fn(d, 'fields', (a) => new Tuple((a[0].dc || a[0].cls.dc).map(([n]) => { const o = new Obj(FC); o.d.name = n; return o; }))); fn(d, 'replace', function* (a, kw) { const o = a[0], k = {}; o.cls.dc.forEach(([n]) => { k[n] = n in kw ? kw[n] : o.d[n]; }); return yield* P.call(o.cls, [], k); });
  });
  mod('abc', (d) => { d.ABC = ncls('abc', 'ABC', [], {}); d.ABCMeta = T.type; fn(d, 'abstractmethod', (a) => { a[0].abs = true; return a[0]; }); });
  mod('itertools', (d) => { const Y = (v) => new P.Yield(v), g = (n, f) => fn(d, n, function* (a, kw) { return P.lazy(f(a, kw), n); }), each = function* (x) { const it = yield* P.iter(x); return function* () { return yield* P.step(it); }; }; g('count', function* (a, kw) { let i = opt(a, 0, kw, 'start', 0); const s = opt(a, 1, kw, 'step', 1); for (; ;) { yield Y(i); i = P.add(i, s); } }); g('cycle', function* (a) { const L = yield* P.list(a[0]); while (L.length) for (const x of L) yield Y(x); }); g('repeat', function* (a) { for (let i = 0; a[1] === undefined || i < a[1]; i++) yield Y(a[0]); }); g('chain', function* (a) { for (const x of a) { const nx = yield* each(x); let v; while ((v = yield* nx()) !== P.END) yield Y(v); } }); g('islice', function* (a) { const [s, e, st] = a.length < 3 ? [0, a[1], 1] : [a[1] || 0, a[2], a[3] || 1], nx = yield* each(a[0]); for (let i = 0; e === null || i < e; i++) { const v = yield* nx(); if (v === P.END) return; if (i >= s && (i - s) % st === 0) yield Y(v); } }); g('takewhile', function* (a) { for (const x of yield* P.list(a[1])) { if (!P.t(yield* P.call(a[0], [x], 0))) return; yield Y(x); } }); g('product', function* (a, kw) { let R = [[]], S = []; for (const x of a) S.push(yield* P.list(x)); if (kw.repeat) S = Array.from({ length: kw.repeat }, () => S).flat(); S.forEach((L) => { R = R.flatMap((r) => L.map((x) => r.concat([x]))); }); for (const r of R) yield Y(new Tuple(r)); }); const pick = function* (L, k, o, ord) { if (o.length === k) { yield Y(new Tuple(o.map((i) => L[i]))); return; } for (let i = ord ? 0 : o.length ? o[o.length - 1] + 1 : 0; i < L.length; i++) if (!o.includes(i)) yield* pick(L, k, o.concat(i), ord); }; g('combinations', function* (a) { yield* pick(yield* P.list(a[0]), a[1], [], false); }); g('permutations', function* (a) { const L = yield* P.list(a[0]); yield* pick(L, a[1] === undefined ? L.length : a[1], [], true); }); g('groupby', function* (a, kw) { const f = opt(a, 1, kw, 'key', null); let k, L = null; for (const x of yield* P.list(a[0])) { const n = f ? yield* P.call(f, [x], 0) : x; if (L && P.eq(n, k)) L.push(x); else { if (L) yield Y(new Tuple([k, L])); k = n; L = [x]; } } if (L) yield Y(new Tuple([k, L])); }); g('accumulate', function* (a) { let s; for (const x of yield* P.list(a[0])) { s = s === undefined ? x : a[1] ? yield* P.call(a[1], [s, x], 0) : P.add(s, x); yield Y(s); } }); });
  mod('_kit', (d) => { fn(d, 'copy', (a) => { const o = a[0]; if (o instanceof Obj) { const n = new Obj(o.cls); Object.assign(n, o); n.d = Object.assign(Object.create(null), o.d); return n; } return Array.isArray(o) ? o.slice() : o instanceof P.Dict ? P.M.dict.copy(o) : o instanceof P.PSet ? new P.PSet(o.list()) : o; }); const deep = (o) => (Array.isArray(o) ? o.map(deep) : o instanceof P.Dict ? (() => { const n = P.M.dict.copy(o); n.items().forEach((e) => n.set(e.a[0], deep(e.a[1]))); return n; })() : o instanceof Tuple ? new Tuple(o.a.map(deep)) : o instanceof Obj && !o.cls.native ? (() => { const n = new Obj(o.cls); Object.keys(o.d).forEach((k) => { n.d[k] = deep(o.d[k]); }); return n; })() : o); fn(d, 'deepcopy', (a) => deep(a[0])); fn(d, 'trace', (a) => { const e = new P.Raise(a[0]); return P.trace(e, P.cur.argv[0], P.cur.src); }); fn(d, 'utc', (a) => new Tuple((() => { const x = new Date(Math.floor(P.val(a[0])) * 1000); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate(), x.getUTCHours(), x.getUTCMinutes(), x.getUTCSeconds()]; })())); fn(d, 'epoch', (a) => Date.UTC(a[0], a[1] - 1, a[2], a[3] || 0, a[4] || 0, a[5] || 0) / 1000); fn(d, 'strftime', (a) => { const t = a[1].a, x = new Date(Date.UTC(t[0], t[1] - 1, t[2])); return P.strftime(a[0], t.slice(0, 6).concat([(x.getUTCDay() + 6) % 7, Math.floor((x - Date.UTC(t[0], 0, 1)) / 864e5) + 1]), t[6]); }); fn(d, 'ipok', (a) => NET.ip.ok(a[0], a[1])); fn(d, 'ipnorm', (a) => NET.ip.norm(a[0])); });
  mod('copy', (d) => { const k = P.import('_kit', 1).d; d.copy = k.copy; d.deepcopy = k.deepcopy; }); mod('errno', (d) => { Object.assign(d, { EPERM: 1, ENOENT: 2, EBADF: 9, EAGAIN: 11, EWOULDBLOCK: 11, EACCES: 13, EINVAL: 22, EPIPE: 32, EMSGSIZE: 90, EADDRINUSE: 98, EADDRNOTAVAIL: 99, ENETUNREACH: 101, ECONNRESET: 104, EISCONN: 106, ENOTCONN: 107, ETIMEDOUT: 110, ECONNREFUSED: 111, EHOSTUNREACH: 113, EINPROGRESS: 115 }); }); mod('string', (d) => { const l = 'abcdefghijklmnopqrstuvwxyz'; Object.assign(d, { ascii_lowercase: l, ascii_uppercase: l.toUpperCase(), ascii_letters: l + l.toUpperCase(), digits: '0123456789', hexdigits: '0123456789abcdefABCDEF', punctuation: '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~' }); });
  mod('signal', (d) => { Object.assign(d, { SIGINT: 2, SIGTERM: 15, SIG_DFL: 0, SIG_IGN: 1 }); fn(d, 'signal', () => null); }); mod('traceback', (d) => { const k = P.import('_kit', 1).d; fn(d, 'print_exception', (a) => { P.cur.out(k.trace([a[0]])); }); fn(d, 'format_exception_only', (a) => [a[0].cls.name + ': ' + P.str(a[0]) + '\n']); });

  /* ================================================= modules written in Python */
  P.pylib('functools', `
def wraps(f):
    def deco(g):
        g.__wrapped__ = f
        return g
    return deco
def partial(f, *a, **k):
    def go(*b, **m):
        return f(*a, *b, **{**k, **m})
    return go
def reduce(f, items, *start):
    it = iter(items)
    r = start[0] if start else next(it)
    for x in it: r = f(r, x)
    return r
def lru_cache(maxsize=128):
    if callable(maxsize): return cache(maxsize)
    return cache
def cache(f):
    seen = {}
    def go(*a):
        if a not in seen: seen[a] = f(*a)
        return seen[a]
    go.cache_clear = lambda: seen.clear()
    return go
def cmp_to_key(f):
    class K:
        def __init__(self, x): self.x = x
        def __lt__(self, o): return f(self.x, o.x) < 0
    return K
`);
  P.pylib('operator', `
def itemgetter(*k):
    return (lambda o: o[k[0]]) if len(k) == 1 else (lambda o: tuple(o[x] for x in k))
def attrgetter(n): return lambda o: getattr(o, n)
def add(a, b): return a + b
def mul(a, b): return a * b
`);
  P.pylib('contextlib', `
class _CM:
    def __init__(self, g): self.g = g
    def __enter__(self): return next(self.g)
    def __exit__(self, t, e, tb):
        if e is None:
            next(self.g, None)
            return False
        try: self.g.throw(e)
        except StopIteration: return True
        except BaseException as x:
            if x is e: return False
            raise
        return True
def contextmanager(f):
    def go(*a, **k): return _CM(f(*a, **k))
    return go
class suppress:
    def __init__(self, *c): self.c = c
    def __enter__(self): return self
    def __exit__(self, t, e, tb): return e is not None and isinstance(e, self.c)
class closing:
    def __init__(self, x): self.x = x
    def __enter__(self): return self.x
    def __exit__(self, *a): self.x.close()
`);
  P.pylib('queue', `
import threading, time
from collections import deque
class Empty(Exception): pass
class Full(Exception): pass
class Queue:
    def __init__(self, maxsize=0):
        self.maxsize = maxsize
        self.queue = deque()
        self.c = threading.Condition()
        self.unfinished_tasks = 0
    def _put(self, x): self.queue.append(x)
    def _get(self): return self.queue.popleft()
    def qsize(self): return len(self.queue)
    def empty(self): return not self.queue
    def full(self): return 0 < self.maxsize <= len(self.queue)
    def put(self, item, block=True, timeout=None):
        with self.c:
            if self.full():
                if not block or not self.c.wait_for(lambda: not self.full(), timeout): raise Full
            self._put(item)
            self.unfinished_tasks += 1
            self.c.notify_all()
    def get(self, block=True, timeout=None):
        with self.c:
            if not self.queue:
                if not block or not self.c.wait_for(lambda: len(self.queue) > 0, timeout): raise Empty
            x = self._get()
            self.c.notify_all()
            return x
    def put_nowait(self, item): self.put(item, False)
    def get_nowait(self): return self.get(False)
    def task_done(self):
        with self.c:
            self.unfinished_tasks -= 1
            self.c.notify_all()
    def join(self):
        with self.c: self.c.wait_for(lambda: self.unfinished_tasks <= 0)
class SimpleQueue(Queue): pass
class LifoQueue(Queue):
    def _get(self): return self.queue.pop()
class PriorityQueue(Queue):
    def _get(self):
        x = min(self.queue)
        self.queue.remove(x)
        return x
`);
  P.pylib('heapq', `
def heappush(h, x):
    h.append(x)
    h.sort()
def heappop(h): return h.pop(0)
def heapify(h): h.sort()
def nsmallest(n, it): return sorted(it)[:n]
def nlargest(n, it): return sorted(it, reverse=True)[:n]
`);
  P.pylib('selectors', `
import select
from collections import namedtuple
EVENT_READ = 1
EVENT_WRITE = 2
SelectorKey = namedtuple("SelectorKey", "fileobj fd events data")
class DefaultSelector:
    def __init__(self): self.k = {}
    def register(self, fileobj, events, data=None):
        if fileobj in self.k: raise KeyError(f"{fileobj!r} (FD {fileobj.fileno()}) is already registered")
        key = SelectorKey(fileobj, fileobj.fileno(), events, data)
        self.k[fileobj] = key
        return key
    def unregister(self, fileobj):
        if fileobj not in self.k: raise KeyError(f"{fileobj!r} is not registered")
        return self.k.pop(fileobj)
    def modify(self, fileobj, events, data=None):
        self.unregister(fileobj)
        return self.register(fileobj, events, data)
    def get_map(self): return self.k
    def select(self, timeout=None):
        r = [f for f, k in self.k.items() if k.events & 1]
        w = [f for f, k in self.k.items() if k.events & 2]
        a, b, _ = select.select(r, w, [], timeout)
        return [(k, (1 if f in a else 0) | (2 if f in b else 0)) for f, k in self.k.items() if f in a or f in b]
    def close(self): self.k = {}
    def __enter__(self): return self
    def __exit__(self, *a): self.close()
SelectSelector = DefaultSelector
`);
  mod('concurrent', () => {}); P.pylib('concurrent.futures', `
import threading, queue
class Future:
    def __init__(self):
        self.e = threading.Event()
        self.v = self.x = None
    def done(self): return self.e.is_set()
    def result(self, timeout=None):
        if not self.e.wait(timeout): raise TimeoutError()
        if self.x is not None: raise self.x
        return self.v
    def exception(self, timeout=None):
        self.e.wait(timeout)
        return self.x
class ThreadPoolExecutor:
    def __init__(self, max_workers=8, thread_name_prefix=""):
        self.n = max_workers
        self.q = queue.Queue()
        self.t = []
        self.idle = 0
    def _work(self):
        while True:
            self.idle += 1
            job = self.q.get()
            self.idle -= 1
            if job is None: return
            f, fn, a, k = job
            try: f.v = fn(*a, **k)
            except Exception as e: f.x = e
            f.e.set()
    def submit(self, fn, *a, **k):
        f = Future()
        self.q.put((f, fn, a, k))
        if self.idle < self.q.qsize() and len(self.t) < self.n:
            t = threading.Thread(target=self._work, name=f"ThreadPoolExecutor-0_{len(self.t)}")
            self.t.append(t)
            t.start()
        return f
    def map(self, fn, *its):
        fs = [self.submit(fn, *a) for a in zip(*its)]
        return (f.result() for f in fs)
    def shutdown(self, wait=True):
        for t in self.t: self.q.put(None)
        if wait:
            for t in self.t: t.join()
    def __enter__(self): return self
    def __exit__(self, *a): self.shutdown()
def as_completed(fs, timeout=None):
    left = list(fs)
    import time
    while left:
        for f in list(left):
            if f.done():
                left.remove(f)
                yield f
        if left: time.sleep(0.001)
`);
  P.pylib('asyncio', `
import socket as _s
class IncompleteReadError(EOFError):
    def __init__(self, partial, expected):
        super().__init__(f"{len(partial)} bytes read on a total of {expected} expected bytes")
        self.partial = partial
        self.expected = expected
class LimitOverrunError(Exception): pass
class StreamReader:
    def __init__(self, sock):
        self._sock = sock
        self._buf = b""
        self._eof = False
    async def _more(self):
        await _ready(self._sock, "r")
        try: d = self._sock.recv(65536)
        except BlockingIOError: return
        except OSError as e:
            if e.errno == 9: d = b""
            else: raise
        if not d: self._eof = True
        self._buf += d
    def at_eof(self): return self._eof and not self._buf
    async def read(self, n=-1):
        if n < 0:
            while not self._eof: await self._more()
            n = len(self._buf)
        elif n:
            while not self._buf and not self._eof: await self._more()
        d, self._buf = self._buf[:n], self._buf[n:]
        return d
    async def readexactly(self, n):
        while len(self._buf) < n:
            if self._eof:
                d, self._buf = self._buf, b""
                raise IncompleteReadError(d, n)
            await self._more()
        d, self._buf = self._buf[:n], self._buf[n:]
        return d
    async def readuntil(self, separator=b"\\n"):
        while separator not in self._buf:
            if len(self._buf) > 65536: raise LimitOverrunError("Separator is not found, and chunk exceed the limit")
            if self._eof:
                d, self._buf = self._buf, b""
                raise IncompleteReadError(d, "undefined")
            await self._more()
        i = self._buf.find(separator) + len(separator)
        d, self._buf = self._buf[:i], self._buf[i:]
        return d
    async def readline(self):
        try: return await self.readuntil(b"\\n")
        except IncompleteReadError as e: return e.partial
        except LimitOverrunError as e: raise ValueError("Separator is not found, and chunk exceed the limit")
    def __aiter__(self): return self
    async def __anext__(self):
        l = await self.readline()
        if not l: raise StopAsyncIteration
        return l
class StreamWriter:
    def __init__(self, sock):
        self._sock = sock
        self._out = b""
        self._closing = False
        self._task = None
    def write(self, data):
        if self._closing or not data: return
        self._out += data
        self._push()
    def _push(self):
        while self._out:
            try: n = self._sock.send(self._out)
            except BlockingIOError: break
            except OSError as e:
                self._err = e
                self._out = b""
                return
            self._out = self._out[n:]
        if self._out and self._task is None: self._task = create_task(self._later())
    async def _later(self):
        while self._out:
            await _ready(self._sock, "w")
            t, self._task = self._task, 1
            self._push()
            self._task = t
        self._task = None
    _err = None
    def writelines(self, L): self.write(b"".join(L))
    async def drain(self):
        if self._err: raise self._err
        while len(self._out) > 65536: await _ready(self._sock, "w")
        await sleep(0)
    def can_write_eof(self): return True
    def write_eof(self): self._sock.shutdown(_s.SHUT_WR)
    def close(self):
        if not self._closing:
            self._closing = True
            if self._out: create_task(self._end())
            else: self._sock.close()
    async def _end(self):
        while self._out: await sleep(0.01)
        self._sock.close()
    def is_closing(self): return self._closing
    async def wait_closed(self):
        while self._out: await sleep(0.01)
    def get_extra_info(self, name, default=None):
        try:
            if name == "peername": return self._sock.getpeername()
            if name == "sockname": return self._sock.getsockname()
            if name == "socket": return self._sock
        except OSError: pass
        return default
async def _connect(s, addr):
    s.setblocking(False)
    try: s.connect(addr)
    except BlockingIOError: pass
    try: await _ready(s, "w")
    except BaseException:
        s.close()
        raise
    e = s.getsockopt(_s.SOL_SOCKET, _s.SO_ERROR)
    if e:
        s.close()
        import os
        raise OSError(e, f"Connect call failed {addr}") if e not in (111, 110) else (ConnectionRefusedError if e == 111 else TimeoutError)(e, f"Connect call failed {addr}")
async def open_connection(host=None, port=None, **k):
    info = await to_thread(_s.getaddrinfo, host, port, 0, _s.SOCK_STREAM)
    last = None
    for fam, kind, p, n, addr in info:
        s = _s.socket(fam, kind)
        try: await _connect(s, addr)
        except OSError as e:
            last = e
            continue
        return StreamReader(s), StreamWriter(s)
    raise last
class Server:
    def __init__(self, sock, cb):
        self.sockets = (sock,)
        self._cb = cb
        self._t = create_task(self._accept())
        self._f = None
    async def _accept(self):
        s = self.sockets[0]
        while True:
            await _ready(s, "r")
            try: c, a = s.accept()
            except BlockingIOError: continue
            c.setblocking(False)
            r = self._cb(StreamReader(c), StreamWriter(c))
            if r is not None: create_task(r)
    async def serve_forever(self):
        self._f = Future()
        try: await self._f
        finally: self.close()
    async def start_serving(self): pass
    def is_serving(self): return bool(self.sockets)
    def close(self):
        if self.sockets:
            self._t.cancel()
            self.sockets[0].close()
            self.sockets = ()
    async def wait_closed(self): pass
    async def __aenter__(self): return self
    async def __aexit__(self, *a): self.close()
async def start_server(client_connected_cb, host=None, port=None, backlog=100, reuse_address=True, **k):
    fam = _s.AF_INET6 if host and ":" in host else _s.AF_INET
    s = _s.socket(fam, _s.SOCK_STREAM)
    s.setsockopt(_s.SOL_SOCKET, _s.SO_REUSEADDR, 1)
    try:
        s.bind((host or "", port or 0))
    except OSError as e:
        s.close()
        raise OSError(e.errno, f"error while attempting to bind on address {(host or '0.0.0.0', port)}: {e.strerror.lower()}")
    s.listen(backlog)
    s.setblocking(False)
    return Server(s, client_connected_cb)
class _Q:
    def __init__(self): self.w = []
    async def wait(self):
        f = Future()
        self.w.append(f)
        try: await f
        finally:
            if f in self.w: self.w.remove(f)
    def one(self):
        while self.w:
            f = self.w.pop(0)
            if not f.done():
                f.set_result(None)
                return
    def all(self):
        for f in list(self.w):
            if not f.done(): f.set_result(None)
        self.w = []
class QueueEmpty(Exception): pass
class QueueFull(Exception): pass
class Queue:
    def __init__(self, maxsize=0):
        self.maxsize = maxsize
        self._i = []
        self._g = _Q()
        self._p = _Q()
        self._j = _Q()
        self._n = 0
    def qsize(self): return len(self._i)
    def empty(self): return not self._i
    def full(self): return 0 < self.maxsize <= len(self._i)
    def put_nowait(self, x):
        if self.full(): raise QueueFull
        self._i.append(x)
        self._n += 1
        self._g.one()
    def get_nowait(self):
        if not self._i: raise QueueEmpty
        x = self._i.pop(0)
        self._p.one()
        return x
    async def put(self, x):
        while self.full(): await self._p.wait()
        self.put_nowait(x)
    async def get(self):
        while not self._i: await self._g.wait()
        return self.get_nowait()
    def task_done(self):
        self._n -= 1
        if not self._n: self._j.all()
    async def join(self):
        while self._n: await self._j.wait()
class Event:
    def __init__(self):
        self._on = False
        self._q = _Q()
    def is_set(self): return self._on
    def set(self):
        self._on = True
        self._q.all()
    def clear(self): self._on = False
    async def wait(self):
        while not self._on: await self._q.wait()
        return True
class Semaphore:
    def __init__(self, value=1):
        self._v = value
        self._q = _Q()
    def locked(self): return self._v == 0
    async def acquire(self):
        while self._v <= 0: await self._q.wait()
        self._v -= 1
        return True
    def release(self):
        self._v += 1
        self._q.one()
    async def __aenter__(self): await self.acquire()
    async def __aexit__(self, *a): self.release()
class Lock(Semaphore):
    def __init__(self): super().__init__(1)
class timeout:
    def __init__(self, delay): self._d = delay
    async def __aenter__(self):
        self._late = False
        self._k = current_task()
        def late():
            self._late = True
            self._k.cancel()
        self._t = None if self._d is None else _later(self._d, late, ())
        return self
    async def __aexit__(self, t, e, tb):
        if self._t and not self._t.done(): self._t.cancel()
        if self._late and isinstance(e, CancelledError): raise TimeoutError from e
        return False
class TaskGroup:
    async def __aenter__(self):
        self._t = []
        self._me = current_task()
        self._bad = None
        return self
    def create_task(self, coro, name=None):
        t = create_task(coro, name=name)
        self._t.append(t)
        def end(x):
            if not x.cancelled() and x.exception() and self._bad is None:
                self._bad = x.exception()
                for y in self._t: y.cancel()
                self._me.cancel()
        t.add_done_callback(end)
        return t
    async def __aexit__(self, t, e, tb):
        if e is not None:
            for x in self._t: x.cancel()
        while any(not x.done() for x in self._t):
            try: await wait([x for x in self._t if not x.done()])
            except CancelledError:
                for x in self._t: x.cancel()
        await sleep(0)
        if self._bad: raise self._bad
        return False
class DatagramTransport:
    def __init__(self, s, p):
        self._s = s
        self._p = p
        self._t = create_task(self._run())
    async def _run(self):
        while True:
            await _ready(self._s, "r")
            try: d, a = self._s.recvfrom(65536)
            except BlockingIOError: continue
            except OSError as e:
                self._p.error_received(e)
                continue
            self._p.datagram_received(d, a)
    def sendto(self, data, addr=None):
        if addr: self._s.sendto(data, addr)
        else: self._s.send(data)
    def close(self):
        self._t.cancel()
        self._s.close()
        self._p.connection_lost(None)
    def get_extra_info(self, n, default=None): return self._s.getsockname() if n == "sockname" else self._s if n == "socket" else default
class Protocol:
    def connection_made(self, transport): pass
    def connection_lost(self, exc): pass
class DatagramProtocol(Protocol):
    def datagram_received(self, data, addr): pass
    def error_received(self, exc): pass
class _Loop:
    def time(self): return _time()
    def create_task(self, c): return create_task(c)
    def create_future(self): return Future()
    def call_later(self, d, f, *a): return _later(d, f, a)
    def call_soon(self, f, *a): return _later(0, f, a)
    def call_at(self, t, f, *a): return _later(t - _time(), f, a)
    async def run_in_executor(self, ex, f, *a): return await to_thread(f, *a)
    async def sock_recv(self, s, n):
        await _ready(s, "r")
        return s.recv(n)
    async def sock_recvfrom(self, s, n):
        await _ready(s, "r")
        return s.recvfrom(n)
    async def sock_sendall(self, s, d):
        while d:
            await _ready(s, "w")
            d = d[s.send(d):]
    async def sock_sendto(self, s, d, a): return s.sendto(d, a)
    async def sock_accept(self, s):
        await _ready(s, "r")
        c, a = s.accept()
        c.setblocking(False)
        return c, a
    async def sock_connect(self, s, a): await _connect(s, a)
    async def create_datagram_endpoint(self, factory, local_addr=None, remote_addr=None, **k):
        s = _s.socket(_s.AF_INET, _s.SOCK_DGRAM)
        if k.get("allow_broadcast"): s.setsockopt(_s.SOL_SOCKET, _s.SO_BROADCAST, 1)
        s.bind(local_addr or ("", 0))
        if remote_addr: s.connect(remote_addr)
        s.setblocking(False)
        p = factory()
        t = DatagramTransport(s, p)
        p.connection_made(t)
        return t, p
def get_running_loop():
    _need()
    return _Loop()
def get_event_loop(): return _Loop()
async def ainput(prompt=""):
    print(prompt, end="")
    return (await _stdin()).rstrip("\\n")
`, (d) => { Object.assign(d, P.import('_asyncio', 1).d); d._need = d._loop; d.TimeoutError = T.TimeoutError; });
  P.pylib('ipaddress', `
import _kit
class AddressValueError(ValueError): pass
class NetmaskValueError(ValueError): pass
def _bits(s, v):
    if v == 4: return int.from_bytes(bytes(int(x) for x in s.split(".")), "big")
    a, _, b = s.partition("::")
    A = [x for x in a.split(":") if x]
    B = [x for x in b.split(":") if x]
    if "::" in s: A = A + ["0"] * (8 - len(A) - len(B)) + B
    n = 0
    for x in A: n = n << 16 | int(x, 16)
    return n
def _text(n, v):
    if v == 4: return ".".join(str(x) for x in n.to_bytes(4, "big"))
    return _kit.ipnorm(":".join(format(n >> (112 - 16 * i) & 65535, "x") for i in range(8)))
class _Addr:
    def __init__(self, a, v):
        self.version = v
        self.max_prefixlen = 32 if v == 4 else 128
        if isinstance(a, int): self._n = a
        elif isinstance(a, bytes): self._n = int.from_bytes(a, "big")
        else:
            if not _kit.ipok(str(a), v): raise AddressValueError(f"{a!r} does not appear to be an IPv4 or IPv6 address")
            self._n = _bits(_kit.ipnorm(str(a)), v)
        self.packed = self._n.to_bytes(self.max_prefixlen // 8, "big")
    def __str__(self): return _text(self._n, self.version)
    def __repr__(self): return f"IPv{self.version}Address('{self}')"
    def __int__(self): return self._n
    def __eq__(self, o): return isinstance(o, _Addr) and self._n == o._n and self.version == o.version
    def __hash__(self): return self._n
    def __lt__(self, o): return self._n < o._n
    def __add__(self, k): return _Addr(self._n + k, self.version)
    def __sub__(self, k): return self._n - k._n if isinstance(k, _Addr) else _Addr(self._n - k, self.version)
    def _in(self, *nets): return any(self in ip_network(n) for n in nets if (":" in n) == (self.version == 6))
    @property
    def is_private(self): return self._in("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8", "169.254.0.0/16", "192.0.2.0/24", "198.51.100.0/24", "203.0.113.0/24", "fc00::/7", "fe80::/10", "::1/128", "2001:db8::/32")
    @property
    def is_global(self): return not self.is_private and not self._in("100.64.0.0/10") and not self.is_multicast
    @property
    def is_loopback(self): return self._in("127.0.0.0/8", "::1/128")
    @property
    def is_link_local(self): return self._in("169.254.0.0/16", "fe80::/10")
    @property
    def is_multicast(self): return self._in("224.0.0.0/4", "ff00::/8")
class _Net:
    def __init__(self, s, strict=True):
        a, _, p = str(s).partition("/")
        ad = ip_address(a)
        self.version = v = ad.version
        w = ad.max_prefixlen
        if "." in p: p = bin(int(ip_address(p))).count("1")
        try: self.prefixlen = int(p) if p != "" else w
        except ValueError: raise NetmaskValueError(f"{p!r} is not a valid netmask")
        if not 0 <= self.prefixlen <= w: raise NetmaskValueError(f"{p!r} is not a valid netmask")
        m = (1 << w) - (1 << (w - self.prefixlen))
        if strict and int(ad) & ~m: raise ValueError(f"{s} has host bits set")
        self.network_address = _Addr(int(ad) & m, v)
        self.netmask = _Addr(m, v)
        self.hostmask = _Addr((1 << (w - self.prefixlen)) - 1, v)
        self.num_addresses = 1 << (w - self.prefixlen)
        self.broadcast_address = _Addr(int(self.network_address) + self.num_addresses - 1, v)
        self.with_prefixlen = str(self)
    def __str__(self): return f"{self.network_address}/{self.prefixlen}"
    def __repr__(self): return f"IPv{self.version}Network('{self}')"
    def __eq__(self, o): return str(self) == str(o)
    def __hash__(self): return hash(str(self))
    def __lt__(self, o): return (int(self.network_address), self.prefixlen) < (int(o.network_address), o.prefixlen)
    def __contains__(self, a):
        return a.version == self.version and int(self.network_address) <= int(a) <= int(self.broadcast_address)
    def __iter__(self): return (_Addr(int(self.network_address) + i, self.version) for i in range(self.num_addresses))
    def __getitem__(self, i): return _Addr(int(self.network_address if i >= 0 else self.broadcast_address + 1) + i, self.version)
    def hosts(self):
        if self.num_addresses <= 2: return iter(self)
        return (self.network_address + i for i in range(1, self.num_addresses - 1))
    def subnets(self, prefixlen_diff=1, new_prefix=None):
        p = self.prefixlen + prefixlen_diff if new_prefix is None else new_prefix
        w = self.network_address.max_prefixlen
        if p < self.prefixlen: raise ValueError("new prefix must be longer")
        for i in range(1 << (p - self.prefixlen)): yield _Net(f"{self.network_address + (i << (w - p))}/{p}")
    def supernet(self, prefixlen_diff=1, new_prefix=None): return _Net(f"{self.network_address}/{self.prefixlen - prefixlen_diff if new_prefix is None else new_prefix}", False)
    def overlaps(self, o): return self.network_address in o or o.network_address in self
    def subnet_of(self, o): return self.network_address in o and self.broadcast_address in o
class _If(_Addr):
    def __init__(self, s):
        self.network = _Net(s, False)
        self.ip = ip_address(str(s).split("/")[0])
        super().__init__(int(self.ip), self.ip.version)
    def __str__(self): return f"{self.ip}/{self.network.prefixlen}"
def ip_address(a):
    if isinstance(a, int): return _Addr(a, 4 if a < 1 << 32 else 6)
    if isinstance(a, bytes): return _Addr(a, 4 if len(a) == 4 else 6)
    if not _kit.ipok(str(a), 4) and not _kit.ipok(str(a), 6): raise ValueError(f"{a!r} does not appear to be an IPv4 or IPv6 address")
    return _Addr(a, 6 if ":" in str(a) else 4)
def ip_network(s, strict=True): return _Net(s, strict)
def ip_interface(s): return _If(s)
def IPv4Address(a): return _Addr(a, 4)
def IPv6Address(a): return _Addr(a, 6)
IPv4Network = IPv6Network = _Net
def summarize_address_range(a, b):
    n, e = int(a), int(b)
    w = a.max_prefixlen
    while n <= e:
        k = 0
        while k < w and n % (1 << (k + 1)) == 0 and n + (1 << (k + 1)) - 1 <= e: k += 1
        yield _Net(f"{_Addr(n, a.version)}/{w - k}")
        n += 1 << k
def collapse_addresses(L):
    L = sorted(set(L))
    done = False
    while not done:
        done = True
        for i in range(len(L) - 1):
            a, b = L[i], L[i + 1]
            if b.subnet_of(a):
                L.pop(i + 1); done = False; break
            if a.prefixlen == b.prefixlen and a.supernet() == b.supernet():
                L[i:i + 2] = [a.supernet()]; done = False; break
    return iter(L)
`);
  P.pylib('datetime', `
import _kit, time as _t
class timedelta:
    def __init__(self, days=0, seconds=0, microseconds=0, milliseconds=0, minutes=0, hours=0, weeks=0):
        self._s = (days + 7 * weeks) * 86400 + hours * 3600 + minutes * 60 + seconds + milliseconds / 1000 + microseconds / 1000000
    def total_seconds(self): return float(self._s)
    @property
    def days(self): return int(self._s // 86400)
    @property
    def seconds(self): return int(self._s % 86400)
    def __str__(self):
        s = self._s % 86400
        d = self.days
        f = s - int(s)
        s = int(s)
        return (f"{d} day{'s' if abs(d) != 1 else ''}, " if d else "") + f"{s // 3600}:{s // 60 % 60:02d}:{s % 60:02d}" + (f"{f:.6f}"[1:] if f > 1e-7 else "")
    def __eq__(self, o): return self._s == o._s
    def __lt__(self, o): return self._s < o._s
    def __add__(self, o): return timedelta(seconds=self._s + o._s)
    def __sub__(self, o): return timedelta(seconds=self._s - o._s)
class timezone:
    utc = "UTC"
UTC = "UTC"
class datetime:
    def __init__(self, year, month, day, hour=0, minute=0, second=0, microsecond=0, tzinfo=None):
        self.year, self.month, self.day, self.hour, self.minute, self.second, self.microsecond, self.tzinfo = year, month, day, hour, minute, second, microsecond, tzinfo
    @staticmethod
    def fromtimestamp(t, tz=None): return datetime(*_kit.utc(t), int(round((t % 1) * 1000000)) % 1000000, tz)
    @staticmethod
    def now(tz=None): return datetime.fromtimestamp(_t.time(), tz)
    @staticmethod
    def utcnow(): return datetime.now()
    def timestamp(self): return _kit.epoch(self.year, self.month, self.day, self.hour, self.minute, self.second) + self.microsecond / 1000000
    def strftime(self, f): return _kit.strftime(f, (self.year, self.month, self.day, self.hour, self.minute, self.second, self.microsecond))
    def isoformat(self, sep="T", timespec="auto"): return self.strftime(f"%Y-%m-%d{sep}%H:%M:%S") + (f".{self.microsecond:06d}" if self.microsecond and timespec == "auto" else "") + ("+00:00" if self.tzinfo else "")
    def __str__(self): return self.isoformat(" ")
    def __repr__(self): return f"datetime.datetime({self.year}, {self.month}, {self.day}, {self.hour}, {self.minute}, {self.second})"
    def __format__(self, f): return self.strftime(f) if f else str(self)
    def date(self): return self.strftime("%Y-%m-%d")
    def time(self): return self.strftime("%H:%M:%S")
    def __sub__(self, o): return timedelta(seconds=self.timestamp() - o.timestamp()) if isinstance(o, datetime) else datetime.fromtimestamp(self.timestamp() - o._s, self.tzinfo)
    def __add__(self, o): return datetime.fromtimestamp(self.timestamp() + o._s, self.tzinfo)
    def __eq__(self, o): return self.timestamp() == o.timestamp()
    def __lt__(self, o): return self.timestamp() < o.timestamp()
`);
  P.pylib('logging', `
import time, sys, threading, _kit
DEBUG, INFO, WARNING, ERROR, CRITICAL = 10, 20, 30, 40, 50
_N = {10: "DEBUG", 20: "INFO", 30: "WARNING", 40: "ERROR", 50: "CRITICAL"}
_c = {"level": 30, "format": "%(levelname)s:%(name)s:%(message)s", "datefmt": None}
def basicConfig(**k): _c.update({a: b for a, b in k.items() if a in _c})
class Logger:
    def __init__(self, name):
        self.name = name
        self.level = 0
    def setLevel(self, l): self.level = l
    def log(self, lv, msg, *a, exc_info=False):
        if lv < (self.level or _c["level"]): return
        t = time.time()
        d = {"levelname": _N.get(lv, str(lv)), "name": self.name, "message": msg % a if a else str(msg), "threadName": threading.current_thread().name, "asctime": time.strftime(_c["datefmt"] or "%Y-%m-%d %H:%M:%S", time.gmtime(t)) + ("" if _c["datefmt"] else f",{int(t * 1000) % 1000:03d}")}
        sys.stderr.write(_c["format"] % d + "\\n")
    def debug(self, m, *a, **k): self.log(10, m, *a)
    def info(self, m, *a, **k): self.log(20, m, *a)
    def warning(self, m, *a, **k): self.log(30, m, *a)
    def error(self, m, *a, **k): self.log(40, m, *a)
    def critical(self, m, *a, **k): self.log(50, m, *a)
    def exception(self, m, *a, **k): self.log(40, m, *a)
_root = Logger("root")
_all = {}
def getLogger(name=None):
    if name is None: return _root
    if name not in _all: _all[name] = Logger(name)
    return _all[name]
debug, info, warning, error, critical, exception = _root.debug, _root.info, _root.warning, _root.error, _root.critical, _root.exception
`);
  P.pylib('argparse', `
import sys
class Namespace:
    def __repr__(self): return "Namespace(" + ", ".join(f"{k}={v!r}" for k, v in vars(self).items()) + ")"
class ArgumentParser:
    def __init__(self, prog=None, description=None, **k):
        self.prog = prog or sys.argv[0]
        self.description = description
        self.a = []
    def add_argument(self, *names, **k):
        k["names"] = names
        k["dest"] = k.get("dest") or next((n for n in names if n.startswith("--")), names[0]).lstrip("-").replace("-", "_")
        self.a.append(k)
    def _u(self):
        o = []
        for k in self.a:
            n = k["names"][0]
            if n[0] == "-": o.append(f"[{n}]" if k.get("action") == "store_true" else f"[{n} {k['dest'].upper()}]")
            else: o.append(f"[{n}]" if k.get("nargs") == "?" else n)
        return f"usage: {self.prog} [-h] " + " ".join(o)
    def print_help(self):
        print(self._u() + ("\\n\\n" + self.description if self.description else "") + "\\n")
        for k in self.a: print(f"  {', '.join(k['names']):<20} {k.get('help') or ''}")
    def error(self, m):
        print(self._u() + f"\\n{self.prog}: error: {m}", file=sys.stderr)
        sys.exit(2)
    def _v(self, k, v):
        if k.get("type"):
            try: v = k["type"](v)
            except ValueError: self.error(f"argument {k['names'][0]}: invalid {k['type'].__name__} value: {v!r}")
        if k.get("choices") and v not in k["choices"]: self.error(f"argument {k['names'][0]}: invalid choice: {v!r} (choose from {', '.join(str(c) for c in k['choices'])})")
        return v
    def parse_args(self, args=None):
        L = list(sys.argv[1:] if args is None else args)
        ns = Namespace()
        for k in self.a: setattr(ns, k["dest"], k.get("default", False if k.get("action") == "store_true" else None))
        pos = [k for k in self.a if k["names"][0][0] != "-"]
        while L:
            w = L.pop(0)
            if w in ("-h", "--help"):
                self.print_help()
                sys.exit(0)
            if w[0] == "-" and len(w) > 1 and not w[1:].isdigit():
                n, eq, v = w.partition("=")
                k = next((k for k in self.a if n in k["names"]), None)
                if k is None: self.error(f"unrecognized arguments: {w}")
                if k.get("action") == "store_true": setattr(ns, k["dest"], True)
                elif eq or L: setattr(ns, k["dest"], self._v(k, v if eq else L.pop(0)))
                else: self.error(f"argument {'/'.join(k['names'])}: expected one argument")
            elif pos:
                k = pos[0]
                if k.get("nargs") in ("*", "+"):
                    pos = []
                    setattr(ns, k["dest"], [self._v(k, x) for x in [w] + L])
                    L = []
                else:
                    pos.pop(0)
                    setattr(ns, k["dest"], self._v(k, w))
            else: self.error(f"unrecognized arguments: {w}")
        miss = [k["names"][0] for k in pos if k.get("nargs") not in ("?", "*")]
        if miss: self.error("the following arguments are required: " + ", ".join(miss))
        return ns
`);
  P.pylib('textwrap', `
def dedent(s):
    L = s.split("\\n")
    n = min([len(l) - len(l.lstrip()) for l in L if l.strip()] or [0])
    return "\\n".join(l[n:] if l.strip() else "" for l in L)
def shorten(s, width, placeholder="[...]"): return s if len(s) <= width else s[:width - len(placeholder)] + placeholder
`);
  P.pylib('statistics', `
def mean(L):
    L = list(L)
    return sum(L) / len(L)
fmean = mean
def median(L):
    L = sorted(L)
    n = len(L)
    return L[n // 2] if n % 2 else (L[n // 2 - 1] + L[n // 2]) / 2
def stdev(L):
    m = mean(L)
    return (sum((x - m) ** 2 for x in L) / (len(L) - 1)) ** 0.5
`);
})();
