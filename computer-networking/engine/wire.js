/*
 * wire.js: what really travels on the cable. NET.dissect(frame) turns a frame of the lab into its bytes, with real
 * checksums, and into the tree of fields that the packet inspector shows.
 *
 *   { bytes, layers: [{ key, name, from, to, fields: [{ name, key, value, show, from, to, note, bits }] }], proto, info, src, dst, keys }
 *   NET.filter('ip.addr == 10.0.0.1 && tcp')(d)     display filters in the style of Wireshark
 *   NET.bpf('tcp port 80 and host 10.0.0.1')(d)     capture filters in the style of tcpdump
 *   NET.pcap([{ f, t }])                            a capture file that the real Wireshark opens
 * Protocols that live on top bring their own writer: NET.apps[name] = { ports, name, build(app) → bytes, tree(b, app), info(app) }.
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip;
  const PROTO = { icmp: 1, igmp: 2, tcp: 6, udp: 17, gre: 47, esp: 50, icmp6: 58, ospf: 89, vrrp: 112 }, PNAME = { icmp: 'ICMP', igmp: 'IGMP', tcp: 'TCP', udp: 'UDP', gre: 'GRE', esp: 'ESP', icmp6: 'ICMPv6', ospf: 'OSPF', vrrp: 'VRRP' };
  const PORTS = NET.ports = { 20: 'ftp-data', 21: 'ftp', 22: 'ssh', 23: 'telnet', 25: 'smtp', 53: 'domain', 67: 'bootps', 68: 'bootpc', 69: 'tftp', 80: 'http', 110: 'pop3', 123: 'ntp', 143: 'imap', 161: 'snmp', 162: 'snmptrap', 179: 'bgp', 389: 'ldap', 443: 'https', 445: 'microsoft-ds', 465: 'smtps', 514: 'syslog', 546: 'dhcpv6-client', 547: 'dhcpv6-server', 587: 'submission', 853: 'domain-s', 993: 'imaps', 1812: 'radius', 3306: 'mysql', 3389: 'ms-wbt-server', 5201: 'iperf3', 5432: 'postgresql', 8080: 'http-alt' };
  NET.apps = NET.apps || {}; NET.PNAME = PNAME; NET.PROTO = PROTO;

  /* a writer that remembers which bytes belong to which field */
  class B {
    constructor() { this.b = []; this.layers = []; this.keys = {}; }
    get n() { return this.b.length; }
    layer(key, name) { const l = { key, name, from: this.n, to: this.n, fields: [] }; this.layers.push(l); this.l = l; this.key(key, 1); return l; }
    key(k, v) { (this.keys[k] = this.keys[k] || []).push(v); }
    f(name, key, bytes, value, show, note) { const from = this.n; for (const x of bytes) this.b.push(x & 255); const f = { name, key, value, show: show === undefined ? String(value) : show, note, from, to: this.n }; this.l.fields.push(f); this.l.to = this.n; if (key) this.key(key, value); return f; }
    sub(name, key, value, show, note) { const L = this.l.fields[this.l.fields.length - 1]; const f = { name, key, value, show: show === undefined ? String(value) : show, note, from: L.from, to: L.to, sub: true }; this.l.fields.push(f); if (key) this.key(key, value); return f; }
    u8(name, key, v, show, note) { return this.f(name, key, [v], v, show, note); }
    u16(name, key, v, show, note) { return this.f(name, key, [v >> 8, v], v, show, note); }
    u32(name, key, v, show, note) { v = v >>> 0; return this.f(name, key, [v >>> 24, v >>> 16, v >>> 8, v], v, show, note); }
    mac(name, key, m, note) { return this.f(name, key, macB(m), m, undefined, note); }
    ip(name, key, a, note) { return this.f(name, key, ip.bytes(a), a, undefined, note); }
    text(name, key, s, show, note) { return this.f(name, key, strB(s), s, show, note); }
    put(at, v) { this.b[at] = (v >> 8) & 255; this.b[at + 1] = v & 255; }
  }
  const macB = (m) => m.split(':').map((x) => parseInt(x, 16)), strB = (s) => { const o = new Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i) & 255; return o; }, hex = (v, n) => '0x' + (v >>> 0).toString(16).padStart(n || 4, '0');
  const sum = (b, from, to, start) => { let s = start || 0; for (let i = from; i < to; i += 2) s += (b[i] << 8) + (i + 1 < to ? b[i + 1] : 0); while (s >> 16) s = (s & 65535) + (s >> 16); return ~s & 65535; };
  const pseudo = (pkt, len) => { let s = 0; for (const a of [pkt.src, pkt.dst]) { const b = ip.bytes(a); for (let i = 0; i < b.length; i += 2) s += (b[i] << 8) + b[i + 1]; } return s + PROTO[pkt.proto] + len; };

  /* sizes, without writing everything out */
  const sizes = new WeakMap(), appBytes = new WeakMap();
  function bytesOf(p) { if (!p.app || !NET.apps[p.app.proto] || !NET.apps[p.app.proto].build || p.data) return p.data || ''; let b = appBytes.get(p.app); if (b === undefined) { b = NET.apps[p.app.proto].build(p.app); appBytes.set(p.app, b); } return b; }
  function body(pkt) {
    const p = pkt.p; if (sizes.has(p)) return sizes.get(p); let n;
    if (pkt.proto === 'tcp') n = 20 + tcpOpts(p).length + p.data.length; else if (pkt.proto === 'udp') n = 8 + bytesOf(p).length; else if (pkt.proto === 'icmp' || pkt.proto === 'icmp6') n = p.orig ? 8 + Math.min(pkt.v === 4 ? 28 : 1232, NET.ipSize(p.orig)) : p.type === 134 ? 16 + 8 + 32 * (p.prefixes || []).length + (p.dns && p.dns.length ? 8 + 16 * p.dns.length : 0) : p.type >= 133 && p.type <= 136 ? (p.type === 133 ? 8 : 24) + (p.lla ? 8 : 0) : 8 + (p.len || 0); else if (pkt.proto === 'gre') n = 4 + (pkt.gkey === undefined ? 0 : 4) + NET.ipSize(p); else if (NET.raw && NET.raw[pkt.proto]) n = NET.raw[pkt.proto].size(p); else n = 40;
    sizes.set(p, n); return n;
  }
  NET.ipSize = (pkt) => pkt.frag ? (pkt.v === 4 ? 20 : 48) + pkt.frag.len : (pkt.v === 4 ? 20 : 40) + body(pkt);
  NET.size = (f) => { const h = 14 + (f.vlan ? 4 : 0) + 4; let n = 46; if (f.type === 'ip4' || f.type === 'ip6') n = NET.ipSize(f.p); else if (f.type === 'arp') n = 28; else if (NET.l2 && NET.l2[f.type]) { const z = NET.l2[f.type].size; n = typeof z === 'function' ? z(f.p) : z || 60; }; return h + Math.max(46 - (f.vlan ? 4 : 0), n); };
  function tcpOpts(p) { const o = []; if (/S/.test(p.flags)) { if (p.mss) o.push(['Maximum segment size', 'tcp.options.mss_val', [2, 4, p.mss >> 8, p.mss], p.mss, p.mss + ' bytes', 'The largest piece of data this side wants in one packet.']); if (p.sackOk) o.push(['SACK permitted', '', [4, 2], 1, 'yes', 'This side can say exactly which pieces have arrived.']); if (p.ws !== undefined) o.push(['Window scale', 'tcp.options.wscale.shift', [3, 3, p.ws], p.ws, 'multiply by ' + (1 << p.ws), 'The window field is only 16 bits, so both sides agree on a factor.']); } if (p.sack) { const b = [5, 2 + 8 * p.sack.length]; p.sack.forEach(([x, y]) => { [x, y].forEach((v) => b.push(v >>> 24, v >>> 16, v >>> 8, v)); }); o.push(['SACK', 'tcp.options.sack', b, 1, p.sack.map(([x, y]) => x + ' to ' + y).join(', '), 'Pieces that arrived after a gap.']); } let n = o.reduce((a, x) => a + x[2].length, 0); if (n % 4) o.push(['Padding', '', Array(4 - n % 4).fill(1), 0, 'none']); const r = o.reduce((a, x) => a.concat(x[2]), []); r.list = o; return r; }

  /* the whole frame */
  const done = new WeakMap();
  const frameTree = NET.frameTree = function (w, f, d) {
    w.layer('eth', 'Ethernet II'); w.mac('Destination', 'eth.dst', f.dst, f.dst === NET.mac.all ? 'All ones: everybody on this network.' : 'The next device on this cable, not always the final one.'); w.key('eth.addr', f.dst); w.mac('Source', 'eth.src', f.src, 'The device that put the frame on this cable.'); w.key('eth.addr', f.src);
    const ty = { arp: 0x0806, ip4: 0x0800, ip6: 0x86dd, lacp: 0x8809, lldp: 0x88cc, eap: 0x888e }, l2 = NET.l2 && NET.l2[f.type];
    if (f.vlan) { w.f('Type', 'eth.type', [0x81, 0], 0x8100, '802.1Q VLAN tag (0x8100)', 'A tag follows before the real contents.'); w.layer('vlan', '802.1Q VLAN tag'); w.u16('VLAN ID', 'vlan.id', ((f.pcp || 0) << 13) | f.vlan, String(f.vlan) + (f.pcp ? ', priority ' + f.pcp : ''), 'The network this frame belongs to. Priority uses the first three bits.'); w.keys['vlan.id'] = [f.vlan]; }
    if (l2 && l2.llc) w.u16('Length', 'eth.len', (typeof l2.size === 'function' ? l2.size(f.p) : l2.size), undefined, 'Up to 1500, this field is a length. From 1536, it is a type.'); else w.u16(f.vlan ? 'Type of the contents' : 'Type', f.vlan ? 'vlan.etype' : 'eth.type', ty[f.type] || 0x88b5, ({ arp: 'ARP', ip4: 'IPv4', ip6: 'IPv6', lacp: 'Slow protocols', lldp: 'LLDP', eap: '802.1X' }[f.type] || f.type) + ' (' + hex(ty[f.type] || 0x88b5) + ')', 'What is inside this frame.');
    if (f.type === 'arp') arp(w, f.p, d); else if (f.type === 'ip4' || f.type === 'ip6') packet(w, f.p, d); else if (l2) l2.tree(w, f.p, d, f); else d.proto = f.type.toUpperCase();
  };
  NET.dissect = function (f) {
    if (done.has(f)) return done.get(f);
    const w = new B(), d = { proto: '', info: '', src: f.src, dst: f.dst }; frameTree(w, f, d);
    const min = 60 - (0); if (w.n < min) { w.l = w.layers[0]; const keep = w.l.to; w.f('Padding', '', Array(min - w.n).fill(0), 0, (min - w.n) + ' empty bytes', 'An Ethernet frame has at least 60 bytes, without its checksum.'); w.l.to = keep; }
    d.bytes = Uint8Array.from(w.b); d.layers = w.layers; d.keys = w.keys; w.key('frame.len', w.n); w.key('frame.protocols', w.layers.map((l) => l.key).join(':')); d.len = w.n; done.set(f, d); return d;
  };
  function arp(w, p, d) {
    w.layer('arp', 'Address Resolution Protocol (' + (p.op === 1 ? 'request' : 'reply') + ')');
    w.u16('Hardware type', 'arp.hw.type', 1, 'Ethernet (1)'); w.u16('Protocol type', 'arp.proto.type', 0x800, 'IPv4 (0x0800)'); w.u8('Hardware size', '', 6); w.u8('Protocol size', '', 4); w.u16('Operation', 'arp.opcode', p.op, p.op === 1 ? 'request (1)' : 'reply (2)', p.op === 1 ? 'A question to everybody.' : 'An answer to the one who asked.');
    w.mac('Sender MAC address', 'arp.src.hw_mac', p.sha); w.ip('Sender IP address', 'arp.src.proto_ipv4', p.spa); w.mac('Target MAC address', 'arp.dst.hw_mac', p.tha, p.op === 1 ? 'Unknown: that is the question.' : ''); w.ip('Target IP address', 'arp.dst.proto_ipv4', p.tpa);
    d.proto = 'ARP'; d.info = p.spa === p.tpa ? 'ARP announcement for ' + p.spa : p.op === 1 ? 'Who has ' + p.tpa + '? Tell ' + p.spa : p.spa + ' is at ' + p.sha; if (d.dst === NET.mac.all) d.dst = 'Broadcast';
  }
  function packet(w, pkt, d) {
    d.src = pkt.src; d.dst = pkt.dst; const size = NET.ipSize(pkt), at = w.n, fr = pkt.frag;
    if (pkt.v === 4) {
      w.layer('ip', 'Internet Protocol Version 4'); w.u8('Version and header length', 'ip.version', 0x45, 'version 4, header 20 bytes', 'Two numbers of four bits share this byte.'); w.keys['ip.version'] = [4]; w.u8('Differentiated services', 'ip.dsfield', pkt.tos || 0, hex(pkt.tos || 0, 2) + (pkt.tos ? ' (DSCP ' + (pkt.tos >> 2) + ')' : ''), 'Asks for better or worse treatment in queues.'); w.key('ip.dsfield.dscp', (pkt.tos || 0) >> 2);
      w.u16('Total length', 'ip.len', size, size + ' bytes'); w.u16('Identification', 'ip.id', pkt.id || 0, hex(pkt.id || 0)); w.u16('Flags and fragment offset', 'ip.flags', (pkt.df ? 0x4000 : 0) | (fr && fr.more ? 0x2000 : 0) | (fr ? fr.off / 8 : 0), pkt.df ? "don't fragment" : fr ? (fr.more ? 'more fragments, ' : 'last fragment, ') + 'offset ' + fr.off : 'none', 'May a router cut this packet into pieces?'); w.key('ip.flags.df', pkt.df ? 1 : 0); w.key('ip.flags.mf', fr && fr.more ? 1 : 0); w.key('ip.frag_offset', fr ? fr.off : 0);
      w.u8('Time to live', 'ip.ttl', pkt.ttl, undefined, 'Every router takes one away. At zero, the packet is thrown away.'); w.u8('Protocol', 'ip.proto', PROTO[pkt.proto], PNAME[pkt.proto] + ' (' + PROTO[pkt.proto] + ')'); const c = w.u16('Header checksum', 'ip.checksum', 0, '', 'Finds damage in the header. Every router works it out again.'); w.ip('Source address', 'ip.src', pkt.src); w.ip('Destination address', 'ip.dst', pkt.dst); const s = sum(w.b, at, w.n); w.put(c.from, s); c.value = s; c.show = hex(s) + ' (correct)';
      w.key('ip.addr', pkt.src); w.key('ip.addr', pkt.dst);
    } else {
      w.layer('ipv6', 'Internet Protocol Version 6'); w.f('Version, traffic class, flow label', 'ipv6.version', [0x60 | (pkt.tos || 0) >> 4, ((pkt.tos || 0) & 15) << 4, 0, 0], 6, 'version 6'); w.u16('Payload length', 'ipv6.plen', size - 40, size - 40 + ' bytes', 'Without this header, unlike the length in IPv4.'); w.u8('Next header', 'ipv6.nxt', fr ? 44 : PROTO[pkt.proto], fr ? 'Fragment (44)' : PNAME[pkt.proto] + ' (' + PROTO[pkt.proto] + ')'); w.u8('Hop limit', 'ipv6.hlim', pkt.ttl, undefined, 'The time to live of IPv6, under an honest name.'); w.ip('Source address', 'ipv6.src', pkt.src); w.ip('Destination address', 'ipv6.dst', pkt.dst); w.key('ipv6.addr', pkt.src); w.key('ipv6.addr', pkt.dst);
      if (fr) { w.f('Fragment header', '', [PROTO[pkt.proto], 0, fr.off >> 8, (fr.off & 248) | (fr.more ? 1 : 0), 0, 0, pkt.id >> 8, pkt.id], fr.off, 'offset ' + fr.off + (fr.more ? ', more to come' : ', last')); }
    }
    if (fr && fr.off) { d.proto = pkt.v === 4 ? 'IPv4' : 'IPv6'; d.info = 'Fragment of a ' + PNAME[pkt.proto] + ' packet, offset ' + fr.off; w.layer('data', 'Data'); w.f('A later piece', 'data.len', Array(fr.len).fill(0x61), fr.len, fr.len + ' bytes'); return; }
    const p = pkt.p, start = w.n;
    if (pkt.proto === 'tcp') tcp(w, pkt, d, start); else if (pkt.proto === 'udp') udp(w, pkt, d, start); else if (pkt.proto === 'icmp' || pkt.proto === 'icmp6') icmp(w, pkt, d, start);
    else if (pkt.proto === 'gre') { w.layer('gre', 'Generic Routing Encapsulation'); w.u16('Flags and version', 'gre.flags', pkt.gkey === undefined ? 0 : 0x2000, pkt.gkey === undefined ? 'none' : 'a key follows'); w.u16('Protocol type', 'gre.proto', p.v === 4 ? 0x800 : 0x86dd, p.v === 4 ? 'IPv4' : 'IPv6', 'A whole packet follows, with addresses of its own.'); if (pkt.gkey !== undefined) w.u32('Key', 'gre.key', pkt.gkey, undefined, 'Both ends must use the same number. It is no secret.'); const o = {}; packet(w, p, o); d.proto = 'GRE'; d.info = 'Inside: ' + o.src + ' > ' + o.dst + ' ' + o.proto + ', ' + o.info; }
    else if (NET.raw && NET.raw[pkt.proto]) NET.raw[pkt.proto].tree(w, p, d, pkt); else d.proto = PNAME[pkt.proto] || pkt.proto;
    if (fr) { d.info += ' (first fragment)'; w.b.length = Math.min(w.n, start + fr.len); }
  }
  function tcp(w, pkt, d, at) {
    const p = pkt.p, o = tcpOpts(p), F = { F: 1, S: 2, R: 4, P: 8, A: 16 }, names = { S: 'SYN', F: 'FIN', R: 'RST', P: 'PSH', A: 'ACK' }; let bits = 0; for (const k in F) if (p.flags.includes(k)) bits |= F[k]; const list = ['F', 'S', 'R', 'P', 'A'].filter((k) => p.flags.includes(k)).map((k) => names[k]);
    w.layer('tcp', 'Transmission Control Protocol'); w.u16('Source port', 'tcp.srcport', p.sp, port(p.sp, 'tcp')); w.u16('Destination port', 'tcp.dstport', p.dp, port(p.dp, 'tcp')); w.key('tcp.port', p.sp); w.key('tcp.port', p.dp); w.u32('Sequence number', 'tcp.seq', p.seq, undefined, 'The number of the first byte in this segment. It begins at a random value.'); w.u32('Acknowledgment number', 'tcp.ack', p.ack || 0, undefined, 'The number of the byte this side expects next.');
    w.f('Header length and flags', 'tcp.flags', [(5 + o.length / 4) << 4, bits], bits, (20 + o.length) + ' bytes, ' + (list.join(', ') || 'none')); for (const k of ['S', 'A', 'P', 'R', 'F']) w.key('tcp.flags.' + ({ S: 'syn', A: 'ack', P: 'push', R: 'reset', F: 'fin' }[k]), p.flags.includes(k) ? 1 : 0);
    w.u16('Window', 'tcp.window_size_value', p.win, p.win + (p.wscale ? ' (times ' + (1 << p.wscale) + ' = ' + (p.win << p.wscale) + ')' : ''), 'How many bytes this side can still take in.'); w.key('tcp.window_size', p.win << (p.wscale || 0)); const c = w.u16('Checksum', 'tcp.checksum', 0, '', 'Covers the data and the addresses.'); w.u16('Urgent pointer', '', 0); o.list.forEach((x) => w.f('Option: ' + x[0], x[1], x[2], x[3], x[4], x[5])); w.key('tcp.len', p.data.length); if (p.re) { w.key('tcp.analysis.retransmission', 1); w.sub('Note', '', 1, p.re === 'fast' ? 'sent again after three duplicate ACKs' : 'sent again because the timer ran out'); }
    d.proto = 'TCP'; d.info = p.sp + ' → ' + p.dp + ' [' + list.join(', ') + '] Seq=' + p.seq + (p.flags.includes('A') ? ' Ack=' + p.ack : '') + ' Win=' + (p.win << (p.wscale || 0)) + ' Len=' + p.data.length + (p.re ? ' (retransmission)' : p.probe ? ' (window probe)' : '');
    if (p.data.length) upper(w, p, d, 'tcp'); const s = sum(w.b, at, w.n, pseudo(pkt, w.n - at)); w.put(c.from, s); c.value = s; c.show = hex(s) + ' (correct)';
  }
  function udp(w, pkt, d, at) {
    const p = pkt.p, b = bytesOf(p); w.layer('udp', 'User Datagram Protocol'); w.u16('Source port', 'udp.srcport', p.sp, port(p.sp)); w.u16('Destination port', 'udp.dstport', p.dp, port(p.dp)); w.key('udp.port', p.sp); w.key('udp.port', p.dp); w.u16('Length', 'udp.length', 8 + b.length, 8 + b.length + ' bytes'); const c = w.u16('Checksum', 'udp.checksum', 0, '');
    d.proto = 'UDP'; d.info = p.sp + ' → ' + p.dp + ' Len=' + b.length; if (b.length) upper(w, p, d, 'udp', b); const s = sum(w.b, at, w.n, pseudo(pkt, w.n - at)) || 65535; w.put(c.from, s); c.value = s; c.show = hex(s) + ' (correct)';
  }
  const port = (n) => n + (PORTS[n] ? ' (' + PORTS[n] + ')' : n >= 49152 ? ' (picked at random)' : '');
  function upper(w, p, d, over, b) {
    const a = p.app && NET.apps[p.app.proto], raw = b === undefined ? p.data : b;
    if (a && a.tree) { a.tree(w, p.app, d, raw); return; }
    const byText = Object.values(NET.apps).find((x) => x.sniff && x.sniff(raw, p)); if (byText) { byText.tree(w, null, d, raw); return; }
    w.layer('data', 'Data'); const print = /^[\x09\x0a\x0d\x20-\x7e\x80-\xff]*$/.test(raw); w.text(print ? 'Text' : 'Bytes', 'data.data', raw, print ? NET.fromUtf8(raw).slice(0, 200) : raw.length + ' bytes'); w.key('data.len', raw.length); if (p.app && p.app.more) d.info += ' (continues)';
  }
  function icmp(w, pkt, d, at) {
    const p = pkt.p, v6 = pkt.v === 6, k = v6 ? 'icmpv6' : 'icmp'; w.layer(k, v6 ? 'Internet Control Message Protocol v6' : 'Internet Control Message Protocol'); const name = NET.icmpName(pkt.v, p); w.u8('Type', k + '.type', p.type, p.type + ' (' + name + ')'); w.u8('Code', k + '.code', p.code || 0); const c = w.u16('Checksum', k + '.checksum', 0, '');
    d.proto = v6 ? 'ICMPv6' : 'ICMP'; d.info = name;
    const opt = (t, m) => m && w.f(t, k + '.opt.linkaddr', [/Source/.test(t) ? 1 : 2, 1].concat(macB(m)), m);
    if (p.orig) { if (p.mtu && !v6) w.f('Next-hop MTU', 'icmp.mtu', [0, 0, p.mtu >> 8, p.mtu], p.mtu, p.mtu + ' bytes', 'The largest packet the next link can take.'); else if (p.mtu) w.u32('MTU', 'icmpv6.mtu', p.mtu); else w.u32('Unused', '', 0); const from = w.n, keep = w.l, o = { }; packet(w, p.orig, o); w.b.length = Math.min(w.n, from + (v6 ? 1232 : 28)); w.layers = w.layers.slice(0, w.layers.indexOf(keep) + 1); keep.fields.push({ name: 'The packet it is about', key: '', value: 1, show: o.src + ' to ' + o.dst + ', ' + (PNAME[p.orig.proto] || ''), from, to: w.n, note: 'Its first bytes come back, so the sender knows which one it was.' }); keep.to = w.n; }
    else if (p.type === 135 || p.type === 136) { if (p.type === 136) w.f('Flags', '', [(p.router ? 128 : 0) | (p.sol ? 64 : 0) | (p.over ? 32 : 0), 0, 0, 0], 1, [p.router && 'router', p.sol && 'solicited', p.over && 'override'].filter(Boolean).join(', ') || 'none'); else w.u32('Reserved', '', 0); w.ip('Target address', 'icmpv6.nd.ns.target_address', p.target); opt(p.type === 135 ? 'Source link-layer address' : 'Target link-layer address', p.lla); d.info = p.type === 135 ? 'Neighbor solicitation for ' + p.target + (pkt.src === '::' ? ' (is it free?)' : ' from ' + p.lla) : 'Neighbor advertisement ' + p.target + ' is at ' + p.lla; }
    else if (p.type === 133) { w.u32('Reserved', '', 0); opt('Source link-layer address', p.lla); }
    else if (p.type === 134) { w.u8('Hop limit', '', 64); w.u8('Flags', 'icmpv6.nd.ra.flag', (p.m ? 128 : 0) | (p.o ? 64 : 0), 'managed ' + (p.m ? 1 : 0) + ', other ' + (p.o ? 1 : 0), 'Managed: get the address by DHCPv6. Other: get only DNS and the like there.'); w.u16('Router lifetime', 'icmpv6.nd.ra.router_lifetime', p.life, p.life + ' s'); w.u32('Reachable time', '', 0); w.u32('Retransmission timer', '', 0); opt('Source link-layer address', p.lla); (p.prefixes || []).forEach((x) => { w.f('Prefix', 'icmpv6.opt.prefix', [3, 4, x.len, x.auto ? 0xc0 : 0x80, 0, 0x27, 0x8d, 0, 0, 9, 0x3a, 0x80, 0, 0, 0, 0].concat(ip.bytes(x.net)), x.net, x.net + '/' + x.len + (x.auto ? ', make your own address' : '')); }); if (p.dns && p.dns.length) w.f('DNS servers', '', [25, 1 + 2 * p.dns.length, 0, 0, 0, 0, 7, 8].concat(...p.dns.map(ip.bytes)), 1, p.dns.join(', ')); d.info = 'Router advertisement from ' + p.lla; }
    else { w.u16('Identifier', k + '.ident', p.id || 0, undefined, 'Tells several pings of one computer apart.'); w.u16('Sequence number', k + '.seq', p.seq || 0); const L = p.len || 0; if (L) w.f('Data', 'data.len', Array.from({ length: L }, (x, i) => 0x10 + (i + 8) % 0x68), L, L + ' bytes', 'Filling. The answer brings the same bytes back.'); d.info = name + '  id=' + hex(p.id || 0) + ', seq=' + p.seq + ', ttl=' + pkt.ttl; }
    const s = v6 ? sum(w.b, at, w.n, pseudo(pkt, w.n - at)) : sum(w.b, at, w.n); w.put(c.from, s); c.value = s; c.show = hex(s) + ' (correct)';
  }

  /* display filters */
  NET.filter = function (text) {
    const T = []; const re = /\s*(?:(&&|\|\||==|!=|>=|<=|>|<|!|\(|\)|\band\b|\bor\b|\bnot\b|\beq\b|\bne\b|\bcontains\b|\bmatches\b|\bin\b)|"([^"]*)"|(\{[^}]*\})|([\w.:/-]+))/gy; let m; const s = text.trim(); if (!s) return () => true;
    while (re.lastIndex < s.length && (m = re.exec(s))) T.push(m[1] ? { op: { and: '&&', or: '||', not: '!', eq: '==', ne: '!=' }[m[1]] || m[1] } : m[2] !== undefined ? { v: m[2] } : m[3] ? { set: m[3].slice(1, -1).split(/[\s,]+/).filter(Boolean) } : { w: m[4] }); if (re.lastIndex < s.length && !m) throw Error('"' + s.slice(-12) + '" is not understood');
    let i = 0; const err = (x) => { throw Error(x); };
    const or = () => { let a = and(); while (T[i] && T[i].op === '||') { i++; const l = a, r = and(); a = (d) => l(d) || r(d); } return a; }, and = () => { let a = not(); while (T[i] && T[i].op === '&&') { i++; const l = a, r = not(); a = (d) => l(d) && r(d); } return a; }, not = () => { if (T[i] && T[i].op === '!') { i++; const a = not(); return (d) => !a(d); } return prim(); };
    const prim = () => {
      const t = T[i++]; if (!t) err('Something is missing at the end'); if (t.op === '(') { const a = or(); if (!T[i] || T[i].op !== ')') err('A closing bracket is missing'); i++; return a; } if (!t.w) err('Expected a protocol or a field, for example ip.addr'); const k = t.w.toLowerCase(), o = T[i];
      if (!KNOWN(k)) err('"' + t.w + '" is neither a protocol nor a field'); if (!o || !/^(==|!=|>=|<=|>|<|contains|matches|in)$/.test(o.op || '')) return (d) => d.keys[k] !== undefined && (!/\.flags\.|retransmission/.test(k) || d.keys[k].some(Boolean)); i++; const r = T[i++]; if (!r || r.op) err('A value is missing after ' + o.op); if (o.op === 'in') { if (!r.set) err('Write the values in { }'); return (d) => (d.keys[k] || []).some((x) => r.set.some((y) => eq(x, y))); }
      const val = r.v !== undefined ? r.v : r.w; if (o.op === 'matches') { const e = new RegExp(val, 'i'); return (d) => (d.keys[k] || []).some((x) => e.test(String(x))); }
      return (d) => { const L = d.keys[k]; if (!L) return false; if (o.op === '!=') return !L.some((x) => eq(x, val)); return L.some((x) => o.op === '==' ? eq(x, val) : o.op === 'contains' ? String(x).toLowerCase().includes(String(val).toLowerCase()) : cmp(x, val, o.op)); };
    };
    const num = (x) => typeof x === 'number' ? x : /^0x[0-9a-f]+$/i.test(x) ? parseInt(x, 16) : /^-?\d+(\.\d+)?$/.test(x) ? +x : /^(true|false)$/i.test(x) ? +/true/i.test(x) : NaN, cmp = (a, b, o) => { a = num(a); b = num(b); return o === '>' ? a > b : o === '<' ? a < b : o === '>=' ? a >= b : a <= b; };
    const eq = (x, y) => { const c = /\//.test(y) && ip.cidr(y); if (c) return ip.has(ip.net(c.a, c.len), c.len, x); if (typeof x === 'number') return x === num(y); const n = ip.norm(y) || (NET.mac.norm(y) && /[:-]/.test(y) ? NET.mac.norm(y) : y); return String(x).toLowerCase() === String(n).toLowerCase(); };
    const f = or(); if (i < T.length) err('Did not expect "' + (T[i].op || T[i].w || T[i].v) + '" there. Join two conditions with && or ||'); return f;
  };
  const PRE = /^(eth|vlan|arp|ip|ipv6|icmp|icmpv6|tcp|udp|dns|dhcp|dhcpv6|http|http2|http3|tls|quic|data|frame|stp|lldp|cdp|lacp|ospf|bgp|vrrp|hsrp|gre|esp|isakmp|wg|wlan|eapol|eap|radius|vxlan|snmp|syslog|ntp|smtp|imap|ssh|rtp|sip|rip|igmp|ftp|telnet|iperf)$/;
  const KNOWN = (k) => PRE.test(k.split('.')[0]) && /^[a-z0-9_.]+$/.test(k) && !/\.$/.test(k);

  /* capture filters */
  NET.bpf = function (text) {
    const T = text.toLowerCase().replace(/([()!])/g, ' $1 ').trim().split(/\s+/).filter(Boolean); if (!T.length) return () => true; let i = 0; const err = () => { throw Error("can't parse filter expression: syntax error"); };
    const or = () => { let a = and(); while (T[i] === 'or' || T[i] === '||') { i++; const l = a, r = and(); a = (d) => l(d) || r(d); } return a; }, and = () => { let a = un(); while (T[i] === 'and' || T[i] === '&&') { i++; const l = a, r = un(); a = (d) => l(d) && r(d); } return a; };
    const un = () => { if (T[i] === 'not' || T[i] === '!') { i++; const a = un(); return (d) => !a(d); } if (T[i] === '(') { i++; const a = or(); if (T[i++] !== ')') err(); return a; } return prim(); };
    const any = (d, ks, f) => ks.some((k) => (d.keys[k] || []).some(f));
    const prim = () => {
      let w = T[i++], pro = null, dir = ''; const has = (k) => (d) => !!d.keys[k]; if (!w) err();
      if (/^(tcp|udp|icmp|icmp6|arp|ip|ip6|vlan|broadcast|multicast|stp)$/.test(w)) { const k = { icmp6: 'icmpv6', ip6: 'ipv6' }[w] || w; if (w === 'broadcast') return (d) => any(d, ['eth.dst'], (x) => x === NET.mac.all); if (w === 'vlan' && /^\d+$/.test(T[i] || '')) { const v = +T[i++]; return (d) => any(d, ['vlan.id'], (x) => x === v); } pro = has(k); if (!/^(src|dst|port|host|net|portrange)$/.test(T[i] || '')) return pro; w = T[i++]; }
      if (w === 'src' || w === 'dst') { dir = w; w = T[i++]; if (ip.ok(w)) { i--; w = 'host'; } } const v = T[i++]; if (v === undefined) err(); const pick = (b) => dir ? b.map((k) => k + '.' + dir) : b.flatMap((k) => [k + '.src', k + '.dst']); let f;
      if (w === 'host') { const a = ip.norm(v); if (!a) throw Error('unknown host ' + v); f = (d) => any(d, pick(['ip', 'ipv6']).concat(dir ? [] : ['arp.src.proto_ipv4', 'arp.dst.proto_ipv4']), (x) => x === a); } else if (w === 'net') { const c = ip.cidr(v); if (!c) err(); f = (d) => any(d, pick(['ip', 'ipv6']), (x) => ip.has(ip.net(c.a, c.len), c.len, x)); } else if (w === 'port') { const n = +v || +Object.keys(PORTS).find((k) => PORTS[k] === v); f = (d) => any(d, ['tcp', 'udp'].flatMap((k) => dir ? [k + (dir === 'src' ? '.srcport' : '.dstport')] : [k + '.port']), (x) => x === n); } else if (w === 'ether') { const m = NET.mac.norm(T[i++]); f = (d) => any(d, ['eth.addr'], (x) => x === m); } else err();
      return pro ? (d) => pro(d) && f(d) : f;
    };
    const f = or(); if (i < T.length) err(); return f;
  };

  NET.pcap = function (list, epoch) {
    const o = [0xd4, 0xc3, 0xb2, 0xa1, 2, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 1, 0, 0, 0], le = (v) => o.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255);
    list.forEach((c) => { const b = NET.dissect(c.f).bytes, us = Math.round((epoch + c.t) * 1000); le(Math.floor(us / 1e6)); le(us % 1e6); le(b.length); le(b.length); for (const x of b) o.push(x); }); return Uint8Array.from(o);
  };
  NET.B = B; NET.hex = hex; NET.strB = strB; NET.sum = sum; NET.bytesOf = bytesOf;
})();
