/*
 * addr.js: addresses. NET.ip works on text ('10.0.0.1', '2001:db8::1'), always in its shortest form, so === compares them.
 */
(function () {
  'use strict';
  const NET = window.NET = window.NET || {}, cache = new Map();
  const full = { 4: (1n << 32n) - 1n, 6: (1n << 128n) - 1n }, bits = { 4: 32, 6: 128 };

  function p4(s) {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(s); if (!m) return null;
    let n = 0n; for (let i = 1; i < 5; i++) { if (+m[i] > 255 || (m[i].length > 1 && m[i][0] === '0')) return null; n = n * 256n + BigInt(m[i]); } return n;
  }
  function p6(s) {
    if (!/^[0-9a-f:.]+$/i.test(s) || s.indexOf(':') < 0 || /:::/.test(s) || s.split('::').length > 2) return null;
    const v4 = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(s); if (v4) { const n = p4(v4[2]); if (n === null) return null; s = v4[1] + (n >> 16n).toString(16) + ':' + (n & 65535n).toString(16); }
    const halves = s.split('::').map((h) => (h ? h.split(':') : [])), have = halves[0].length + (halves[1] || []).length;
    if (halves.length === 1 ? have !== 8 : have > 7) return null;
    const g = halves.length === 1 ? halves[0] : halves[0].concat(Array(8 - have).fill('0'), halves[1]);
    let n = 0n; for (const x of g) { if (!/^[0-9a-f]{1,4}$/i.test(x)) return null; n = (n << 16n) + BigInt('0x' + x); } return n;
  }
  function parse(s) {
    if (cache.has(s)) return cache.get(s);
    let r = null; if (typeof s === 'string') { const a = p4(s); if (a !== null) r = { v: 4, n: a }; else { const b = p6(s); if (b !== null) r = { v: 6, n: b }; } }
    if (cache.size > 5000) cache.clear(); cache.set(s, r); return r;
  }
  function text(n, v) {
    if (v === 4) return [24n, 16n, 8n, 0n].map((k) => String((n >> k) & 255n)).join('.');
    const g = []; for (let i = 7n; i >= 0n; i--) g.push(((n >> (i * 16n)) & 65535n).toString(16));
    let at = -1, len = 1; for (let i = 0; i < 8; i++) { let j = i; while (j < 8 && g[j] === '0') j++; if (j - i > len) { at = i; len = j - i; } }
    return at < 0 ? g.join(':') : g.slice(0, at).join(':') + '::' + g.slice(at + len).join(':');
  }
  const mask = (len, v) => (full[v] >> BigInt(bits[v] - len)) << BigInt(bits[v] - len);
  const ip = {
    parse, text, bits,
    v: (s) => (parse(s) || {}).v,
    ok: (s, v) => { const p = parse(s); return !!p && (!v || p.v === v); },
    norm: (s) => { const p = parse(s); return p && text(p.n, p.v); },
    net: (s, len) => { const p = parse(s); return text(p.n & mask(len, p.v), p.v); },
    last: (s, len) => { const p = parse(s); return text((p.n & mask(len, p.v)) | (full[p.v] ^ mask(len, p.v)), p.v); },
    add: (s, k) => { const p = parse(s); return text((p.n + BigInt(k)) & full[p.v], p.v); },
    has: (net, len, s) => { const a = parse(net), b = parse(s); return !!a && !!b && a.v === b.v && ((a.n ^ b.n) & mask(len, a.v)) === 0n; },
    mask: (len) => text(mask(len, 4), 4), wild: (len) => text(full[4] ^ mask(len, 4), 4),
    len: (m) => { const p = parse(m); if (!p || p.v !== 4) return -1; for (let i = 0; i <= 32; i++) if (mask(i, 4) === p.n) return i; return -1; },
    wildHas: (net, wild, s) => { const a = parse(net), w = parse(wild), b = parse(s); return !!b && a.v === b.v && ((a.n ^ b.n) & (full[4] ^ w.n)) === 0n; },
    cidr: (s) => { const m = /^([^/]+)\/(\d+)$/.exec(s), p = m && parse(m[1]); return p && +m[2] <= bits[p.v] ? { a: text(p.n, p.v), len: +m[2], v: p.v } : null; },
    cmp: (a, b) => { const x = parse(a), y = parse(b); return x.v - y.v || (x.n < y.n ? -1 : x.n > y.n ? 1 : 0); },
    multi: (s) => { const p = parse(s); return !!p && (p.v === 4 ? (p.n >> 28n) === 14n : (p.n >> 120n) === 255n); },
    ll: (s) => { const p = parse(s); return !!p && (p.v === 4 ? (p.n >> 16n) === 0xa9fen : (p.n >> 118n) === 0x3fan); },
    priv: (s) => ip.has('10.0.0.0', 8, s) || ip.has('172.16.0.0', 12, s) || ip.has('192.168.0.0', 16, s) || ip.has('100.64.0.0', 10, s),
    loop: (s) => ip.has('127.0.0.0', 8, s) || s === '::1',
    // the multicast address that a neighbour solicitation for s goes to
    solicited: (s) => text((0xff0200000000000000000001ffn << 24n) | (parse(s).n & 0xffffffn), 6),
    eui: (net, mac) => { const b = mac.split(':').map((x) => parseInt(x, 16)); b[0] ^= 2; const id = [...b.slice(0, 3), 255, 254, ...b.slice(3)].reduce((a, x) => (a << 8n) + BigInt(x), 0n); return text((parse(net).n & mask(64, 6)) | id, 6); },
    arpa: (s) => { const p = parse(s); return p.v === 4 ? s.split('.').reverse().join('.') + '.in-addr.arpa' : p.n.toString(16).padStart(32, '0').split('').reverse().join('.') + '.ip6.arpa'; },
    bytes: (s) => { const p = parse(s), o = []; for (let i = bits[p.v] / 8 - 1; i >= 0; i--) o.push(Number((p.n >> BigInt(i * 8)) & 255n)); return o; }
  };
  NET.ip = ip;
  NET.mac = {
    all: 'ff:ff:ff:ff:ff:ff',
    // 02 = made up by us, not by a maker
    make: (n) => '02:b1:' + [24, 16, 8, 0].map((k) => ((n >>> k) & 255).toString(16).padStart(2, '0')).join(':'),
    norm: (s) => { const h = String(s).toLowerCase().replace(/[^0-9a-f]/g, ''); return h.length === 12 ? h.match(/../g).join(':') : null; },
    dots: (m) => m.replace(/:/g, '').replace(/(....)(?=.)/g, '$1.'),
    group: (m) => (parseInt(m.slice(0, 2), 16) & 1) === 1,
    of: (addr) => { const b = NET.ip.bytes(addr), h = (x) => x.toString(16).padStart(2, '0'); return b.length === 4 ? ['01', '00', '5e', h(b[1] & 127), h(b[2]), h(b[3])].join(':') : ['33', '33', ...b.slice(12).map(h)].join(':'); }
  };
})();
