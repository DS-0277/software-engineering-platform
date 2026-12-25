/*
 * six.js: more IPv6. Settings of the router advertisements, NAT64 for networks without IPv4, and DNS64 on a name server.
 *
 *   interface:  nat64 enable     ipv6 nd ra dns server X     ipv6 nd managed-config-flag     ipv6 nd other-config-flag     ipv6 nd ra suppress all
 *   global:     nat64 prefix stateful 64:ff9b::/96     nat64 v4 pool P 198.51.100.9 198.51.100.9     nat64 v6v4 list V6 pool P overload
 *   DNS64:      server ... serve: { dns: { dns64: '64:ff9b::' } }: a name with only an A record gets an AAAA record made from it
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip, IOS = NET.IOS, cmd = IOS.cmd, sh = IOS.show, I = 'if subif range', pad = (s, n) => String(s).padEnd(n);
  const low = (a) => ip.text(ip.parse(a).n & 0xffffffffn, 4), into = (net, a4) => ip.text(ip.parse(net).n | ip.parse(a4).n, 6); NET.six = { low, into };

  cmd(I, 'ipv6 nd ra dns server <ip6>', (x, a, no) => { x.ic.raDns = (x.ic.raDns || []).filter((y) => y !== a[0]); if (!no) x.ic.raDns.push(a[0]); }, 'Name server for everybody who hears the router');
  cmd(I, 'ipv6 nd managed-config-flag', (x, a, no) => { x.ic.raM = !no; }, 'Tell the hosts: ask DHCPv6 for an address'); cmd(I, 'ipv6 nd other-config-flag', (x, a, no) => { x.ic.raO = !no; }, 'Tell the hosts: ask DHCPv6 for the rest');
  cmd(I, 'ipv6 nd ra suppress [all]', (x, a, no) => { x.ic.noRa = !no; }, 'Send no router advertisements'); cmd(I, 'nat64 enable', (x, a, no) => { x.ic.nat64 = !no; }, 'Translate between IPv6 and IPv4 here');
  IOS.ifconf((d, ic, W) => { (ic.raDns || []).forEach((a) => W('ipv6 nd ra dns server ' + a)); if (ic.raM) W('ipv6 nd managed-config-flag'); if (ic.raO) W('ipv6 nd other-config-flag'); if (ic.noRa) W('ipv6 nd ra suppress all'); if (ic.nat64) W('nat64 enable'); });
  const six = (C) => (C.nat64 = C.nat64 || { prefix: null, pools: {}, lists: [] });
  cmd('conf', 'nat64 prefix stateful <pfx6>', (x, a, no) => { if (a[0].len !== 96) return '% The prefix has to be a /96\n'; six(x.cfg).prefix = no ? null : ip.net(a[0].a, 96); }, 'IPv6 addresses that stand for IPv4 addresses');
  cmd('conf', 'nat64 v4 pool <word> <ip> <ip>', (x, a, no) => { if (no) delete six(x.cfg).pools[a[0]]; else six(x.cfg).pools[a[0]] = { from: a[1], to: a[2] }; }, 'IPv4 addresses to use outside');
  cmd('conf', 'nat64 v6v4 list <word> pool <word> [overload]', (x, a, no) => { const N = six(x.cfg); N.lists = N.lists.filter((l) => l.list !== a[0]); if (!no) N.lists.push({ list: a[0], pool: a[1] }); }, 'Who may be translated');
  IOS.conf((d, W) => { const N = d.cfg.nat64; if (!N) return; if (N.prefix) W('nat64 prefix stateful ' + N.prefix + '/96'); Object.keys(N.pools).forEach((k) => W('nat64 v4 pool ' + k + ' ' + N.pools[k].from + ' ' + N.pools[k].to)); N.lists.forEach((l) => W('nat64 v6v4 list ' + l.list + ' pool ' + l.pool + ' overload')); }, 72);

  const T = (d) => (d.t64 = d.t64 && d.t64.since === d.since ? d.t64 : { since: d.since, table: [] }), port = (k, w) => (/^icmp/.test(k.proto) ? k.p.id : k.p[w]);
  // the same packet in the other language
  function turn(k, src, dst, o) {
    const p = Object.assign({}, k.p); let proto = k.proto; if (proto === 'icmp6') { if (p.type !== 128 && p.type !== 129) return null; p.type = p.type === 128 ? 8 : 0; proto = 'icmp'; } else if (proto === 'icmp') { if (p.type !== 8 && p.type !== 0) return null; p.type = p.type === 8 ? 128 : 129; proto = 'icmp6'; }
    if (/^icmp/.test(proto)) p.id = o.id || p.id; else { if (o.sp) p.sp = o.sp; if (o.dp) p.dp = o.dp; } const v = k.v === 6 ? 4 : 6; return Object.assign({ v, src, dst, ttl: k.ttl - 1, proto, tos: k.tos || 0, p }, v === 4 ? { id: Math.floor(k.p.seq || 1) & 65535, df: true } : {});
  }
  IOS.sync((d) => { if (d.isSwitch || !d.stack) return; Object.values(d.cfg.if).forEach((ic) => { if (!ic.i) return; ic.i.raDns = ic.raDns; ic.i.raM = ic.raM; ic.i.raO = ic.raO; ic.i.noRa = ic.noRa; const N = d.cfg.nat64; ic.i.also = ic.nat64 && N ? Object.values(N.pools).map((p) => p.from) : null; }); });
  IOS.hooksIn.push((d, i, k) => {
    const N = d.cfg.nat64, ic = i.ic; if (!N || !N.prefix || !ic || !ic.nat64 || !k.p || k.frag) return null; const t = T(d).table, s = d.stack; let out = null;
    if (k.v === 6 && ip.has(N.prefix, 96, k.dst)) {
      const l = N.lists.find((y) => (d.cfg.acls || {})[y.list] && NET.aclMatch(d.cfg.acls[y.list], k) === 'permit'), P = l && N.pools[l.pool]; if (!P) return 'no NAT64 rule for this sender'; if (k.ttl <= 1) return null;
      const pr = k.proto.replace('icmp6', 'icmp'), a4 = low(k.dst), sp = port(k, 'sp'); let e = t.find((y) => y.pr === pr && y.a === k.src && y.sp === sp); if (!e) { let q = sp; while (t.some((y) => y.pr === pr && y.gp === q)) q = 1024 + (q + 1) % 60000; e = { pr, a: k.src, sp, g: P.from, gp: q, to: a4, tp: port(k, 'dp') }; t.push(e); } e.t = d.net.t;
      out = turn(k, e.g, a4, { id: e.gp, sp: e.gp });
    } else if (k.v === 4 && k.proto === 'icmp' && k.p.orig) { // an error about one of our packets: translate the letter inside too
      const o = k.p.orig, e = t.find((y) => y.pr === o.proto && y.g === o.src && y.gp === port(o, 'sp')); if (!e) return null; const inner = turn(o, e.a, into(N.prefix, o.dst), { id: e.sp, sp: e.sp }), ty = k.p.type === 11 ? [3, 0] : k.p.code === 4 ? [2, 0] : k.p.code === 3 ? [1, 4] : k.p.code === 13 ? [1, 1] : [1, 0];
      out = { v: 6, src: into(N.prefix, k.src), dst: e.a, ttl: k.ttl - 1, proto: 'icmp6', tos: 0, p: Object.assign({ type: ty[0], code: ty[1], orig: inner }, k.p.mtu ? { mtu: k.p.mtu + 20 } : {}) };
    } else if (k.v === 4) { const pr = k.proto, e = t.find((y) => y.pr === pr && y.g === k.dst && y.gp === port(k, 'dp')); if (!e) return null; e.t = d.net.t; out = turn(k, into(N.prefix, k.src), e.a, { id: e.sp, dp: e.sp }); } else return null;
    if (!out) return true; const r = s.route(out.dst); if (!r) { s.lose(i, k, 'no route to ' + out.dst); return true; } s.emit(r.iface, out, r.hop || r.via || out.dst, i, r); return true;
  });
  sh('ipv6 interface <if>', (x, a) => { const i = x.dev.stack.iface(a[0]), ic = x.cfg.if[a[0]]; if (!i || !ic) return '% No such interface\n'; const up = i.port ? i.port.up : true, big = (s) => s.toUpperCase(), L = i.v6 || []; if (!i.v6on) return ic.name + ' is ' + (up ? 'up' : 'down') + ', IPv6 is disabled\n';
    return ic.name + ' is ' + (up ? 'up' : ic.shut ? 'administratively down' : 'down') + ', line protocol is ' + (up ? 'up' : 'down') + '\n  IPv6 is enabled, link-local address is ' + big((L.find((y) => ip.ll(y.a)) || {}).a || 'none') + '\n  Global unicast address(es):\n' + (L.filter((y) => !ip.ll(y.a)).map((y) => '    ' + big(y.a) + ', subnet is ' + big(ip.net(y.a, y.len)) + '/' + y.len).join('\n') || '    none') + '\n  Joined group address(es):\n' + ['FF02::1'].concat(x.dev.stack.forward && x.cfg.routing6 ? ['FF02::2'] : [], [...new Set(L.map((y) => big(ip.solicited(y.a))))]).map((g) => '    ' + g).join('\n') + '\n  MTU is ' + i.mtu + ' bytes\n  ND router advertisements are ' + (!x.cfg.routing6 || ic.noRa ? 'not sent' : 'sent every 200 seconds') + (ic.raDns && ic.raDns.length ? '\n  Hosts use DNS server ' + ic.raDns.map(big).join(', ') : '') + '\n  Hosts use ' + (ic.raM ? 'DHCP to obtain routable addresses.' : 'stateless autoconfig for addresses.') + '\n';
  }, 'Everything about IPv6 on one interface');
  sh('nat64 translations', (x) => 'Proto  Original IPv4         Translated IPv4\n       Translated IPv6       Original IPv6\n' + '-'.repeat(76) + '\n' + T(x.dev).table.map((e) => pad(e.pr, 7) + pad(e.to + (e.tp ? ':' + e.tp : ''), 22) + e.g + ':' + e.gp + '\n' + ' '.repeat(7) + pad('[' + into(six(x.cfg).prefix, e.to) + ']' + (e.tp ? ':' + e.tp : ''), 30) + ' [' + e.a + ']:' + e.sp).join('\n') + '\nTotal number of translations: ' + T(x.dev).table.length, 'Who talks through NAT64');
})();
