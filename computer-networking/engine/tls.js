/*
 * tls.js: certificates and TLS. The messages, their order, their sizes and every check are real; the encryption itself is only
 * imitated (the bytes in the packet list look random, and both ends keep the contents in a drawer).
 *
 *   serve: { https: { pages: {...}, cert: { names: ['shop.birch.example'] }, tls: ['1.2', '1.3'], h3: true, clientCert: true } }
 *   files: { '/etc/ssl/shop.pem': NET.pem([...]) }      or, shorter:  certs: { '/etc/ssl/shop.pem': { names, issuer, from, to, chain } }
 *   NET.tlsClient(host, conn, name, options, (stream, error) => ...)        a stream has send, close, ondata, onend like a TCP connection
 *   @opt keylog true                                    the packet list shows the contents too, like Wireshark with a key log file
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip, S = NET.services, A = NET.apps, DAY = 86400000;
  const hash = NET.hashText = (s) => { let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b + s.charCodeAt(i), 0x5bd1e995) ^ (b >>> 13); } return ((a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0')); };
  // bytes that look random but are the same every time
  const noise = NET.noise = (seed, n) => { let a = parseInt(hash(String(seed)).slice(0, 8), 16) | 0; const o = []; for (let i = 0; i < n; i++) { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; o.push(String.fromCharCode((t ^ (t >>> 14)) & 255)); } return o.join(''); };
  const b64 = (s) => (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'latin1').toString('base64')), un64 = (s) => (typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('latin1'));
  const day = (d) => new Date(d).toISOString().slice(0, 10);

  /* ================================================= certificates */
  // the authorities that every computer of this course trusts, and the ones in between
  const ROOT = 'Open Gate Root X1', MID = 'Open Gate R12', CA = {}; NET.CA = { ROOT, MID, all: CA };
  const make = NET.mkCert = (o) => { const c = { s: o.name || (o.names || [])[0] || 'unknown', n: o.names || [], i: o.issuer || MID, f: o.from, t: o.to, k: o.key || 'EC P-256', sn: '', kid: '', aid: '' }; if (o.ca) c.ca = 1; if (o.use) c.u = o.use; c.kid = o.kid || hash('key ' + c.s + ' ' + (o.salt || '') + (c.ca ? '' : c.f)); c.aid = c.i === c.s ? c.kid : (o.aid || hash('key ' + c.i + ' ')); c.sn = hash('sn' + c.s + c.f + c.t + c.i); c.sig = hash(c.s + c.n.join() + c.i + c.f + c.t + c.kid + c.aid); return c; };
  const ca = (name, issuer, from, to) => (CA[name] = make({ name, issuer, from, to, ca: true, kid: hash('key ' + name + ' '), key: issuer === name ? 'RSA 4096' : 'EC P-384' })); ca(ROOT, ROOT, '2015-06-04', '2035-06-04'); ca(MID, ROOT, '2024-03-13', '2029-03-12'); ca('Open Gate E7', ROOT, '2024-03-13', '2029-03-12'); ca('Harbour Trust Root G2', 'Harbour Trust Root G2', '2013-08-01', '2038-01-15');
  // an authority of one's own, for example inside a company
  NET.ownCA = (name) => CA[name] || ca(name, name, '2025-01-01', '2035-01-01');
  NET.pem = (L) => [].concat(L).map((c) => '-----BEGIN CERTIFICATE-----\n' + b64(JSON.stringify(c)).replace(/(.{64})/g, '$1\n').replace(/\n$/, '') + '\n-----END CERTIFICATE-----\n').join('');
  NET.unpem = (t) => (String(t || '').match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g) || []).map((b) => { try { return JSON.parse(un64(b.replace(/-----[^-]+-----|\s/g, ''))); } catch (e) { return null; } }).filter(Boolean);
  // { names, issuer, from, to, chain: false }  →  the certificate and the ones above it, as a server should send them
  NET.issue = (net, o) => { const now = net.epoch; o = Object.assign({ from: day(now - 20 * DAY), to: day(now + 70 * DAY) }, o); if (o.self) o.issuer = o.name || o.names[0]; if (o.issuer && !CA[o.issuer] && !o.self) NET.ownCA(o.issuer); const c = make(o), L = [c]; if (o.chain !== false) for (let i = CA[c.i]; i && i.i !== i.s; i = CA[i.i]) L.push(i); return L; };
  const start = NET.Host.prototype.start; NET.Host.prototype.start = function (again) { if (this.opts.certs && !this.certsDone) { this.certsDone = true; Object.keys(this.opts.certs).forEach((f) => { if (this.files[f] === undefined) this.files[f] = NET.pem(NET.issue(this.net, this.opts.certs[f])); }); } start.call(this, again); };
  const nameFits = NET.nameFits = (p, n) => { p = p.toLowerCase(); n = n.toLowerCase(); if (p === n) return true; return p.startsWith('*.') && n.split('.').length === p.split('.').length && n.endsWith(p.slice(1)); };
  const now = (h) => h.net.epoch + h.net.t + (h.skew || 0);
  const roots = NET.roots = (h) => [ROOT, 'Harbour Trust Root G2'].map((r) => CA[r]).concat(h.ownRoots || []).filter((c) => !(h.opts.distrust || []).includes(c.s));
  // what a browser checks: null, or { code, why, alert }
  NET.checkCert = function (h, chain, name, o) {
    o = o || {}; const T = o.cacert !== undefined ? NET.unpem(o.cacert) : roots(h), leaf = chain[0], t = now(h), bad = (why, alert) => ({ code: 60, why: 'SSL certificate problem: ' + why, cert: true, alert }); if (!leaf) return bad('no certificate', 'handshake failure');
    let c = leaf, k = 0; const way = [leaf]; for (;;) { const root = T.find((r) => r.kid === c.aid && r.s === c.i); if (root || T.some((r) => r.kid === c.kid && r.sn === c.sn)) { if (root && root.sn !== c.sn) way.push(root); break; } if (c.i === c.s) return bad(k ? 'self-signed certificate in certificate chain' : 'self-signed certificate', 'unknown ca'); const up = chain.find((x) => x.s === c.i && x !== c); if (!up) return bad(k ? 'unable to get issuer certificate' : 'unable to get local issuer certificate', 'unknown ca'); if (up.kid !== c.aid || !up.ca) return bad(up.ca ? 'certificate signature failure' : 'invalid CA certificate', 'bad certificate'); way.push(up); c = up; if (++k > 6) return bad('certificate chain too long', 'unknown ca'); }
    for (const x of way) { if (t < Date.parse(x.f)) return bad('certificate is not yet valid', 'bad certificate'); if (t >= Date.parse(x.t) + DAY) return bad('certificate has expired', 'certificate expired'); }
    if (name && !o.anyName && !leaf.n.some((p) => nameFits(p, name))) return { code: 60, why: "SSL: no alternative certificate subject name matches target host name '" + name + "'", cert: true, name: true, alert: 'bad certificate' };
    return null;
  };

  /* ================================================= records and messages on the wire */
  const u = (v, n) => { let s = ''; for (let i = n - 1; i >= 0; i--) s += String.fromCharCode(Math.floor(v / Math.pow(256, i)) & 255); return s; }, size = { cert: (c) => 480 + (c.k.startsWith('RSA') ? 760 : 260) + c.n.join('').length + c.s.length + c.i.length };
  const SUITE = { '1.3': 'TLS_AES_128_GCM_SHA256', '1.2': 'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256' }, VER = { '1.0': 0x301, '1.1': 0x302, '1.2': 0x303, '1.3': 0x304 }, GROUP = { X25519MLKEM768: [0x11ec, 1216, 1120], x25519: [0x1d, 32, 32], secp256r1: [0x17, 65, 65] }; NET.tlsGroups = GROUP;
  const ALERT = { 'close notify': 0, 'handshake failure': 40, 'bad certificate': 42, 'certificate expired': 45, 'unknown ca': 48, 'protocol version': 70, 'unrecognized name': 112, 'certificate required': 116, 'no application protocol': 120 };
  // each message as a list of fields: [name, key, bytes, value, text, note]. The same list gives the bytes and the picture.
  const ext = (id, body) => u(id, 2) + u(body.length, 2) + body;
  const M = NET.tlsMsg = {
    ClientHello(m) {
      const F = []; F.push(['Version', '', u(0x303, 2), 0x303, 'TLS 1.2 (0x0303)', 'Always says 1.2, for old devices in between. The real versions are in an extension.'], ['Random', 'tls.handshake.random', m.random, 1, NET.hexText(m.random.slice(0, 8)) + '…', '32 random bytes, new for every connection.'], ['Session ID', '', u(32, 1) + noise('sid' + m.random, 32), 1, '32 bytes']);
      const cs = m.suites || ['TLS_AES_128_GCM_SHA256', 'TLS_AES_256_GCM_SHA384', 'TLS_CHACHA20_POLY1305_SHA256'].concat(m.versions.includes('1.2') ? ['TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256', 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256'] : []); F.push(['Cipher suites', 'tls.handshake.ciphersuite', u(cs.length * 2, 2) + cs.map((c, i) => u(0x1301 + i, 2)).join(''), cs[0], cs.length + ' offered: ' + cs.slice(0, 3).join(', ') + (cs.length > 3 ? ' …' : ''), 'Which kinds of encryption this side can do.'], ['Compression', '', u(0x100, 2), 0, 'none']);
      const E = []; if (m.sni) E.push(['Server name (SNI)', 'tls.handshake.extensions_server_name', ext(0, u(m.sni.length + 3, 2) + '\0' + u(m.sni.length, 2) + m.sni), m.sni, m.sni, m.ech ? 'Only the public name of the provider. The real one is encrypted (ECH).' : 'The name of the website, readable by everybody on the way!']); if (m.ech) E.push(['Encrypted Client Hello', 'tls.handshake.extensions_ech', ext(0xfe0d, noise('ech' + m.random, 220)), 1, '220 encrypted bytes', 'The real name and the real offer are in here.']);
      E.push(['Supported versions', 'tls.handshake.extensions.supported_version', ext(43, u(m.versions.length * 2, 1) + m.versions.map((v) => u(VER[v], 2)).join('')), m.versions[0], m.versions.map((v) => 'TLS ' + v).join(', ')], ['Supported groups', '', ext(10, u(m.groups.length * 2, 2) + m.groups.map((g) => u(GROUP[g][0], 2)).join('')), m.groups[0], m.groups.join(', '), 'Ways to agree on a secret.']); if (m.versions.includes('1.3')) { const g = m.groups[0]; E.push(['Key share', 'tls.handshake.extensions_key_share_group', ext(51, u(GROUP[g][1] + 4, 2) + u(GROUP[g][0], 2) + u(GROUP[g][1], 2) + noise('ks' + m.random, GROUP[g][1])), g, g + ', ' + GROUP[g][1] + ' bytes', /MLKEM/.test(g) ? 'Half classic, half safe against quantum computers. That is why this packet is so large.' : 'The public half of a fresh key.']); }
      if (m.alpn && m.alpn.length) E.push(['ALPN', 'tls.handshake.extensions_alpn_str', ext(16, u(m.alpn.reduce((a, x) => a + x.length + 1, 0), 2) + m.alpn.map((x) => u(x.length, 1) + x).join('')), m.alpn[0], m.alpn.join(', '), 'Which protocols this side would like to speak afterwards.']); E.push(['Signature algorithms', '', ext(13, u(16, 2) + noise('sa', 16)), 1, 'ecdsa_secp256r1_sha256, rsa_pss_rsae_sha256 …']); if (m.quic) E.push(['QUIC transport parameters', '', ext(57, noise('tp' + m.random, 48)), 1, 'idle timeout 30 s, streams 100, window 15 MB']);
      if (m.psk) E.push(['Pre-shared key', 'tls.handshake.extensions.psk', ext(41, noise('psk' + m.random, 140)), 1, 'a ticket from last time', 'I have been here before. With this, the certificate isn\'t needed.']); if (m.early) E.push(['Early data', 'tls.handshake.extensions.early_data', ext(42, ''), 1, 'yes', 'The first request comes along right away (0-RTT).']);
      const n = E.reduce((a, e) => a + e[2].length, 0), pad = !m.quic && 160 + n < 508 ? 508 - 160 - n : 0; if (pad > 4) E.push(['Padding', '', ext(21, '\0'.repeat(pad - 4)), pad, pad - 4 + ' empty bytes']); F.push(['Extensions length', '', u(n + pad, 2), n + pad]); return F.concat(E);
    },
    ServerHello(m) { const F = [['Version', '', u(0x303, 2), 0x303, 'TLS 1.2 (0x0303)'], ['Random', 'tls.handshake.random', m.random, 1, NET.hexText(m.random.slice(0, 8)) + '…'], ['Session ID', '', u(32, 1) + noise('sid' + m.random, 32), 1, '32 bytes'], ['Cipher suite', 'tls.handshake.ciphersuite', u(0x1301, 2), SUITE[m.v], SUITE[m.v], 'The server has chosen.'], ['Compression', '', '\0', 0, 'none']], E = []; if (m.v === '1.3') { E.push(['Supported versions', 'tls.handshake.extensions.supported_version', ext(43, u(0x304, 2)), '1.3', 'TLS 1.3']); const g = GROUP[m.group]; E.push(['Key share', 'tls.handshake.extensions_key_share_group', ext(51, u(g[0], 2) + u(g[2], 2) + noise('sks' + m.random, g[2])), m.group, m.group + ', ' + g[2] + ' bytes', 'With this, both can work out the same secret. From now on, everything is encrypted.']); if (m.psk) E.push(['Pre-shared key', 'tls.handshake.extensions.psk', ext(41, u(0, 2)), 1, 'accepted', 'The ticket is good.']); } else if (m.alpn) E.push(['ALPN', 'tls.handshake.extensions_alpn_str', ext(16, u(m.alpn.length + 1, 2) + u(m.alpn.length, 1) + m.alpn), m.alpn, m.alpn]); F.push(['Extensions length', '', u(E.reduce((a, e) => a + e[2].length, 0), 2), 1]); return F.concat(E); },
    EncryptedExtensions: (m) => [['Extensions', '', ext(16, u((m.alpn || '').length + 1, 2) + u((m.alpn || '').length, 1) + (m.alpn || '')) + (m.quic ? noise('stp', 60) : ''), 1, m.alpn ? 'ALPN: ' + m.alpn : 'none', 'Which protocol is spoken afterwards.']],
    CertificateRequest: () => [['Request', '', noise('creq', 40), 1, 'Please identify yourself too', 'Only with mutual TLS.']],
    Certificate: (m) => (m.chain.length ? m.chain : []).map((c, i) => [i ? 'Next certificate' : 'Certificate', 'tls.handshake.certificate', u(size.cert(c), 3) + noise('cert' + c.sn, size.cert(c)), c.s, c.s + ', issued by ' + c.i + ', ' + c.f + ' to ' + c.t, i ? '' : 'Valid for: ' + (c.n.join(', ') || 'no name')]).concat(m.chain.length ? [] : [['Certificate', '', u(0, 3), 0, 'none']]),
    CertificateVerify: (m) => [['Signature', '', noise('cv' + m.random, 74), 1, 'over the whole conversation', 'Proves that this side also has the private key.']],
    Finished: (m) => [['Verify data', '', noise('fin' + m.random + m.who, 32), 1, '32 bytes', 'A checksum over all messages. If somebody has changed one, it doesn\'t match.']],
    NewSessionTicket: (m) => [['Ticket', '', noise('nst' + m.random, 200), 1, 'valid for 7200 seconds', 'With this, it goes faster next time.']],
    ServerKeyExchange: (m) => [['Key exchange', '', noise('ske' + m.random, 140), 1, 'x25519, signed'],], ServerHelloDone: () => [], ClientKeyExchange: (m) => [['Key exchange', '', noise('cke' + m.random, 33), 1, 'x25519']]
  };
  NET.hexText = (s) => [...s].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  const NUM = { ClientHello: 1, ServerHello: 2, NewSessionTicket: 4, EncryptedExtensions: 8, Certificate: 11, ServerKeyExchange: 12, CertificateRequest: 13, ServerHelloDone: 14, CertificateVerify: 15, ClientKeyExchange: 16, Finished: 20 }, TITLE = { ClientHello: 'Client Hello', ServerHello: 'Server Hello', NewSessionTicket: 'New Session Ticket', EncryptedExtensions: 'Encrypted Extensions', Certificate: 'Certificate', ServerKeyExchange: 'Server Key Exchange', CertificateRequest: 'Certificate Request', ServerHelloDone: 'Server Hello Done', CertificateVerify: 'Certificate Verify', ClientKeyExchange: 'Client Key Exchange', Finished: 'Finished' }; NET.tlsTitle = TITLE;
  const msgBytes = NET.tlsBytes = (m) => { const b = M[m.m](m).map((f) => f[2]).join(''); return u(NUM[m.m], 1) + u(b.length, 3) + b; };
  // rec: { t: 'hs'|'ccs'|'app'|'alert', enc, msgs, data, alert }
  let recNo = 0; const recBytes = (r) => { if (r.bytes) return r.bytes; const inner = r.t === 'hs' ? r.msgs.map(msgBytes).join('') : r.t === 'ccs' ? '\x01' : r.t === 'alert' ? u(2, 1) + u(ALERT[r.alert], 1) : r.data; const type = r.t === 'ccs' ? 20 : r.enc && (r.v !== '1.2' || r.t === 'app') ? 23 : r.t === 'alert' ? 21 : r.t === 'hs' ? 22 : 23, body = r.enc ? noise('rec' + (++recNo) + inner.length, inner.length + 17) : inner; r.type = type; r.len = body.length; return (r.bytes = u(type, 1) + u(r.first ? 0x301 : 0x303, 2) + u(body.length, 2) + body); };
  const show = (w, m) => { M[m.m](m).forEach((f) => w.f(f[0], f[1], strB(f[2]), f[3], f[4], f[5])); }, strB = (s) => Array.from(s, (c) => c.charCodeAt(0)); NET.tlsShow = show;
  // the inside of an encrypted record, for those who have the keys
  A.tls = {
    ports: [443], name: 'TLS', sniff: (s, p) => p && p.app && p.app.more === 'tls',
    tree(w, a, d, raw) {
      if (!a) { w.layer('tls', 'Transport Layer Security'); w.f('A later piece of a record', 'tls.segment.data', strB(raw), raw.length, raw.length + ' bytes', 'The record began in an earlier packet.'); d.proto = 'TLS'; d.info = 'Continuation of a TLS record, ' + raw.length + ' bytes'; return; }
      let at = 0; const T = [], keys = a.net && a.net.keylog; for (const r of a.recs) {
        if (at >= raw.length) break; const B = recBytes(r), cut = raw.length - at < B.length, V = 'TLSv1.' + (r.v || '1.3').slice(2), body = B.slice(5); w.layer('tls', V + ' Record: ' + (r.type === 23 ? 'Application Data' : r.type === 20 ? 'Change Cipher Spec' : r.type === 21 ? 'Alert' : 'Handshake')); w.u8('Content type', 'tls.record.content_type', r.type, { 20: 'Change Cipher Spec', 21: 'Alert', 22: 'Handshake', 23: 'Application Data' }[r.type] + ' (' + r.type + ')'); w.u16('Version', 'tls.record.version', r.first ? 0x301 : 0x303); w.u16('Length', 'tls.record.length', r.len, r.len + ' bytes' + (cut ? ', continues in the next packet' : ''));
        const names = r.t === 'hs' ? r.msgs.map((m) => TITLE[m.m]) : r.t === 'alert' ? ['Alert: ' + r.alert] : r.t === 'ccs' ? ['Change Cipher Spec'] : ['Application Data'];
        if (!r.enc && r.t === 'hs') { let used = 5; r.msgs.forEach((m) => { const mb = msgBytes(m); w.f('Handshake type', 'tls.handshake.type', strB(mb.slice(0, 1)), NUM[m.m], TITLE[m.m] + ' (' + NUM[m.m] + ')'); w.f('Length', '', strB(mb.slice(1, 4)), mb.length - 4, mb.length - 4 + ' bytes'); show(w, m); used += mb.length; }); }
        else if (r.t === 'alert' && !r.enc) { w.u8('Level', '', 2, 'fatal'); w.u8('Description', 'tls.alert_message.desc', ALERT[r.alert], r.alert + ' (' + ALERT[r.alert] + ')'); } else if (r.t === 'ccs') w.u8('Message', '', 1, 'Only for old devices in between that expect it'); else {
          w.f('Encrypted contents', 'tls.app_data', strB(body), body.length, body.length + ' bytes', keys ? 'The keys are known here, so the contents follow below.' : 'Without the keys, nobody can read this.'); if (keys) { if (r.t === 'hs') r.msgs.forEach((m) => { w.sub('Decrypted: ' + TITLE[m.m], 'tls.handshake.type', NUM[m.m], M[m.m](m).map((f) => f[4]).filter(Boolean).join('; ') || 'empty'); }); else if (r.t === 'alert') w.sub('Decrypted: Alert', 'tls.alert_message.desc', ALERT[r.alert], r.alert); else { const tx = r.show || (/^[\x09\x0a\x0d\x20-\x7e]/.test(r.data) ? r.data.split('\r\n')[0].slice(0, 90) : r.data.length + ' bytes'); w.sub('Decrypted', 'http.data', 1, tx); const q = /^(\S+) (\S+) HTTP/.exec(r.data); if (q) w.key('http.request', 1); } }
        } at += B.length; T.push(...(r.enc && !keys ? [r.type === 23 ? 'Application Data' : 'Encrypted Handshake Message'] : names));
      }
      w.b.length = Math.min(w.n, w.n - Math.max(0, at - raw.length)); const L = w.layers[w.layers.length - 1]; L.to = Math.min(L.to, w.n); d.proto = 'TLSv1.' + (a.recs[0].v || '1.3').slice(2); d.info = T.filter((x, i) => x !== T[i - 1]).join(', ') + (a.sni ? ' (SNI=' + a.sni + ')' : '');
    }
  };

  /* ================================================= a TLS connection over any stream */
  class Tls {
    constructor(h, c, box, me) { Object.assign(this, { h, net: h.net, c, box, me, v: '1.3' }); this.n = 0; this.want = box ? box[me ? 0 : 1] : null; this.reads = true; }
    get lp() { return this.c.lp; } get rp() { return this.c.rp; } get ra() { return this.c.ra; } get la() { return this.c.la; } get state() { return this.c.state; } get cwnd() { return this.c.cwnd; } get out() { return this.c.out; }
    // several records leave together, so that they can share packets
    put(recs, more) { recs.forEach((r) => { r.v = r.v || this.v; }); const b = recs.map(recBytes).join(''); recs.forEach((r) => this.box[this.me ? 1 : 0].push(r)); this.c.send(b, Object.assign({ proto: 'tls', recs, net: this.net, more: undefined }, more)); }
    feed(d) { this.n += d.length; while (this.want.length && this.n >= recBytes(this.want[0]).length) { const r = this.want.shift(); this.n -= r.bytes.length; if (this.on) this.on(r); if (this.dead) return; } }
    ready() { this.up = true; this.on = (r) => { if (r.t === 'app') { this.bytesIn = (this.bytesIn || 0) + r.data.length; if (this.ondata) this.ondata(r.data, r.app); } else if (r.t === 'alert') { if (r.alert !== 'close notify') { this.dead = true; if (this.onreset) this.onreset('tlsv1 alert ' + r.alert, r.alert); } } else if (r.t === 'hs' && r.msgs[0].m === 'NewSessionTicket' && this.keep) this.keep(r.msgs[0]); }; }
    send(data, app) { const recs = []; for (let i = 0; i < data.length; i += 16384) recs.push({ t: 'app', enc: true, data: data.slice(i, i + 16384), app: i ? undefined : app, show: i ? 'more of it' : app && app.show }); if (recs.length) this.put(recs); return true; }
    alert(a, enc) { this.put([{ t: 'alert', alert: a, enc }]); }
    close() { if (this.shut || this.dead) return; this.shut = true; this.alert('close notify', true); this.c.close(); } abort() { this.dead = true; this.c.abort(); } get flight() { return this.c.flight; }
  }
  const versions = (o) => { const L = o.versions || ['1.3', '1.2']; return L.slice().sort().reverse(); };

  NET.tlsClient = function (h, c, name, o, cb) {
    const n = h.net, random = Array.from({ length: 32 }, () => String.fromCharCode(Math.floor(n.rand() * 256))).join(''), box = [[], []], T = new Tls(h, c, box, true); T.want = box[0]; (n.tlsBoxes = n.tlsBoxes || new Map()).set(random, box); let over = false; const on = o.on || (() => {});
    const fail = (e) => { if (over) return; over = true; T.dead = true; if (e.alert) { T.alert(e.alert); } c.close(); cb(null, e); }, good = () => { if (over) return; over = true; T.ready(); if (name) T.keep = (m) => { (h.tickets = h.tickets || {})[name] = { t: n.t, alpn: T.alpn, random: m.random }; }; cb(T); };
    const tick = o.noTicket ? null : (h.tickets || {})[name], psk = tick && n.t - tick.t < 7200000, V = versions(o), groups = o.groups || h.opts.groups || ['X25519MLKEM768', 'x25519', 'secp256r1'], hello = { m: 'ClientHello', random, sni: ip.ok(name) ? null : o.ech ? o.ech : name, real: name, ech: !!o.ech, versions: V, groups, alpn: o.alpn || ['http/1.1'], psk };
    c.ondata = (d) => { if (!over && !T.n && d.charCodeAt(0) > 24) return fail({ code: 35, why: 'TLS connect error: error:0A00010B:SSL routines::wrong version number' }); T.feed(d); }; c.onend = () => { if (!over) fail({ code: 35, why: 'TLS connect error: unexpected eof while reading' }); else { if (T.onend) T.onend(); else c.close(); } }; c.onreset = (w) => { if (!over) fail({ code: 35, why: 'Recv failure: ' + w }); else if (T.onreset) T.onreset(w); }; c.onfail = null;
    let chain = null, sh = null, want = null; const verify = () => { on('certificate', chain); return o.insecure ? null : NET.checkCert(h, chain, name, { cacert: o.cacert }); };
    T.on = (r) => {
      if (r.t === 'alert') { return fail({ code: r.alert === 'certificate required' ? 56 : 35, why: 'TLS connect error: error:0A000' + (1000 + ALERT[r.alert]).toString(16).toUpperCase() + ':SSL routines::tlsv1 alert ' + r.alert }); } if (r.t === 'ccs') return;
      if (r.t === 'app') return; r.msgs.forEach((m) => {
        if (over) return; on('got', TITLE[m.m]); if (m.m === 'ServerHello') { sh = m; T.v = m.v; T.alpn = m.alpn; T.resumed = !!m.psk; T.group = m.group; T.suite = SUITE[m.v]; } else if (m.m === 'EncryptedExtensions') T.alpn = m.alpn; else if (m.m === 'CertificateRequest') want = true; else if (m.m === 'Certificate') { chain = T.chain = m.chain; const e = verify(); if (e) fail(e); }
        else if (m.m === 'ServerHelloDone') { T.put([{ t: 'hs', msgs: [{ m: 'ClientKeyExchange', random }] }, { t: 'ccs' }, { t: 'hs', enc: true, msgs: [{ m: 'Finished', random, who: 'c' }] }]); }
        else if (m.m === 'Finished') { if (T.v === '1.3') { const mine = want ? o.cert ? NET.unpem(o.cert) : [] : null; T.put([{ t: 'ccs' }, { t: 'hs', enc: true, msgs: (mine ? [{ m: 'Certificate', chain: mine }].concat(mine.length ? [{ m: 'CertificateVerify', random }] : []) : []).concat([{ m: 'Finished', random, who: 'c' }]) }]); } good(); }
      });
    };
    T.v = V.includes('1.3') ? '1.3' : V[0]; on('hello', hello); T.put([{ t: 'hs', first: true, msgs: [hello] }], { sni: hello.sni });
  };

  /* what a server knows about its certificates: o.cert is a list for NET.issue, a path, or a list of paths */
  const certs = NET.serverCerts = (h, o) => { const conf = h.files[o.conf || '/etc/nginx/nginx.conf'] || '', f = [...conf.matchAll(/^\s*ssl_certificate\s+([^;]+);/gm)].map((m) => m[1].trim()), L = f.length ? f : [].concat(o.cert || { names: ['localhost'], self: true }); return L.map((x) => (typeof x === 'string' ? NET.unpem(h.files[x]) : NET.issue(h.net, x))).filter((x) => x.length); };
  // a waiting server: fn(stream) is called after the handshake
  NET.tlsServer = function (h, c, o, fn) {
    const n = h.net, conf = h.files[o.conf || '/etc/nginx/nginx.conf'] || '', pv = /ssl_protocols\s+([^;]+);/.exec(conf), V = pv ? pv[1].match(/1(\.\d)?(?=\s|$)/g).map((x) => (x === '1' ? '1.0' : x)) : o.tls || ['1.2', '1.3']; let T = null, buf = '', name = '';
    const reply = (hello) => {
      name = hello.real; const v = hello.versions.find((x) => V.includes(x)), random = noise('srv' + hello.random, 32); T.v = v || '1.2'; if (!v) { T.alert('protocol version'); T.dead = true; return c.close(); } if (o.byName) o = Object.assign({}, o, o.byName(hello.real)); const L = o.certs || certs(h, o), chain = L.find((x) => hello.real && x[0].n.some((p) => nameFits(p, hello.real))) || L[0] || [], alpn = (o.alpn || ['http/1.1']).find((x) => hello.alpn.includes(x)); T.sni = hello.sni; T.name = name; T.alpn = alpn; const psk = hello.psk && v === '1.3' && !o.noTickets, group = hello.groups.find((g) => (o.groups || Object.keys(GROUP)).includes(g)) || 'x25519'; T.group = group;
      if (v === '1.3') { const M2 = [{ m: 'EncryptedExtensions', alpn }]; if (!psk) { if (o.clientCert) M2.push({ m: 'CertificateRequest' }); M2.push({ m: 'Certificate', chain }, { m: 'CertificateVerify', random }); } M2.push({ m: 'Finished', random, who: 's' }); T.put([{ t: 'hs', msgs: [{ m: 'ServerHello', v, random, group, psk, alpn }] }, { t: 'ccs' }, { t: 'hs', enc: true, msgs: M2 }]); }
      else T.put([{ t: 'hs', msgs: [{ m: 'ServerHello', v, random, group: 'x25519', alpn }] }, { t: 'hs', msgs: [{ m: 'Certificate', chain }] }, { t: 'hs', msgs: [{ m: 'ServerKeyExchange', random }] }, { t: 'hs', msgs: [{ m: 'ServerHelloDone' }] }]);
      let theirs = null; T.on = (r) => { if (r.t === 'alert') { T.dead = true; h.net.emit('tls', { h, alert: r.alert }); return c.close(); } if (r.t !== 'hs') return; r.msgs.forEach((m) => {
        if (m.m === 'Certificate') theirs = m.chain; if (m.m !== 'Finished') return; if (o.clientCert && !psk && o.ask) { T.client = theirs && theirs[0]; T.clientBad = T.client ? NET.checkCert(h, theirs, null, { cacert: o.clientCert }) : null; (h.known = h.known || {})[hello.random] = T; } else if (o.clientCert && !psk) { const bad = !theirs || !theirs.length ? { alert: 'certificate required' } : NET.checkCert(h, theirs, null, { cacert: typeof o.clientCert === 'string' ? h.files[o.clientCert] : undefined }); if (bad) { T.alert(bad.alert || 'bad certificate', true); T.dead = true; return c.close(); } T.client = theirs[0]; }
        if (T.v === '1.2') T.put([{ t: 'ccs' }, { t: 'hs', enc: true, msgs: [{ m: 'Finished', random, who: 's' }] }]); else if (!o.noTickets) T.put([{ t: 'hs', enc: true, msgs: [{ m: 'NewSessionTicket', random }] }]); T.ready(); fn(T);
      }); };
    };
    c.ondata = (d) => { if (T) return T.feed(d); buf += d; if (buf.charCodeAt(0) !== 22) { if (o.plain) return o.plain(c, buf); c.ondata = null; const m = '<html><head><title>400 The plain HTTP request was sent to HTTPS port</title></head></html>\n'; c.send(NET.httpText('HTTP/1.1 400 Bad Request', { Server: 'nginx', 'Content-Type': 'text/html', 'Content-Length': m.length, Connection: 'close' }, m)); return c.close(); } if (buf.length < 43) return; const box = (n.tlsBoxes || new Map()).get(buf.slice(11, 43)); if (!box) return c.abort(); T = new Tls(h, c, box, false); T.on = (r) => { if (r.t === 'hs' && r.msgs[0].m === 'ClientHello') reply(r.msgs[0]); }; const b = buf; buf = ''; T.feed(b); };
    c.onend = () => { if (T && T.up && T.onend) T.onend(); else c.close(); }; c.onreset = (w) => { if (T && T.onreset) T.onreset(w); };
  };

  /* the web server with a certificate */
  S.https = (h, o) => {
    const site = NET.site(h, o), port = o.port || 443, x = Object.assign({ alpn: ['http/1.1'] }, o); if (NET.h2Server && o.h2 !== false && !o.tls) x.alpn = ['h2', 'http/1.1'];
    h.stack.tcp.listen(port, (c) => NET.tlsServer(h, c, x, (s) => { if (s.alpn === 'h2') NET.h2Server(h, s, site); else site.serve(s); }), { backlog: o.backlog, addr: o.addr || null }); const q = o.h3 && NET.quicListen ? NET.quicListen(h, port, Object.assign({}, x, { alpn: ['h3'] }), (k) => NET.h3Server(h, k, site)) : null; site.stop = () => { h.stack.tcp.unlisten(port); if (q) q.stop(); }; return site;
  };
})();
