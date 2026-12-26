/*
 * host.js: computers of every sort (pc, laptop, server, phone, printer). One network card, a stack, some programs.
 *
 *   { ip: '192.168.1.10/24', gw: '192.168.1.1', dns: ['192.168.1.2'], dhcp: true, ip6: '2001:db8:1::10/64', gw6, auto6: false, os: 'linux'|'windows'|'mac',
 *     serve: { http: { '/': 'Hello' }, dns: { zone text or records }, dhcp: {...}, echo: true, iperf: true }, files: { path: text }, hosts: { name: ip } }
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip;
  class Host extends NET.Dev {
    constructor(n, k, name, o) {
      super(n, k, name, o); this.os = o.os || 'linux'; this.cards = o.cards || (o.wifi !== undefined ? [] : this.os === 'windows' ? ['Ethernet'] : this.os === 'mac' ? ['en0'] : ['eth0']); if (o.wifi !== undefined) this.addPort(this.os === 'windows' ? 'Wi-Fi' : this.os === 'mac' ? 'en0' : 'wlan0', { radio: true }); this.cards.forEach((c) => this.addPort(c));
      this.files = Object.assign({}, o.files); this.hosts = Object.assign({}, o.hosts); // /etc/hosts is a file that programs read and people edit
      Object.defineProperty(this.files, '/etc/hosts', { configurable: true, get: () => '127.0.0.1\tlocalhost\n' + Object.keys(this.hosts).map((k) => this.hosts[k] + '\t' + k + '\n').join(''), set: (t) => { this.hosts = {}; String(t).split('\n').forEach((l) => { const w = l.replace(/#.*/, '').trim().split(/\s+/); if (w.length > 1) w.slice(1).forEach((x) => { if (x !== 'localhost') this.hosts[x.toLowerCase()] = w[0]; }); }); } });
      this.set = { dhcp: !!o.dhcp, ip: o.ip || '', gw: o.gw || '', dns: [].concat(o.dns || []), ip6: o.ip6 || '', gw6: o.gw6 || '', auto6: o.auto6 }; if (o.wifi !== undefined) { this.set.wifi = o.wifi || ''; this.set.pass = o.pass || ''; } this.more = o.more || []; this.typed = (o.typed || []).slice(); // lines typed at the command line, gone after a restart
      this.serve = Object.assign({}, o.serve); this.mtu = o.mtu || 1500;
    }
    start(again) {
    if (again) this.typed = [];
      const s = this.stack = new NET.Stack(this, { forward: false }); this.services = {}; this.dnsCache = {}; this.lease = null; this.dnsFrom = null;
      this.ports.forEach((p) => { p.mtu = this.mtu; const i = s.addIf({ name: p.name, port: p, mac: p.mac, mtu: this.mtu, auto6: this.set.auto6 === true, up: () => p.up && (!p.radio || !!p.joined), out: (f) => p.send(f) }); p.iface = i; }); s.addIf({ name: 'lo', mac: '00:00:00:00:00:00', mtu: 65536, up: () => true, out() {} }); s.forward = !!this.opts.forward; if (this.opts.reno) s.tcp.cc = 'reno';
      if (this.opts.noping) s.noPing = true; if (this.opts.privacy === false) s.privacy = false; this.apply(); Object.keys(this.serve).forEach((k) => { if (NET.services[k]) this.run(k, this.serve[k]); });
      if (this.typed.length && NET.shell) { const L = this.typed; this.typed = []; const sh = NET.shell(this); L.forEach((l) => sh.exec(this.os === 'linux' ? 'sudo ' + l.replace(/^sudo\s+/, '') : l, () => {}, () => {})); }
    }
    stop() { Object.values(this.services || {}).forEach((s) => s && s.stop && s.stop()); this.net.cancel(this.renew); if (this.stack) { this.stack.ifs.forEach((i) => { i.on = false; }); this.stack.tcp.list().forEach((c) => c.net.cancel(c.timer)); } }
    get main() { return this.stack.ifs[0]; }
    // the settings window: a fixed address or "ask the network"
    apply(o) {
      Object.assign(this.set, o); if (o && (o.wifi !== undefined || o.pass !== undefined) && NET.wifi) NET.wifi.set(this, this.set.wifi); const S = this.set, s = this.stack, i = this.main; s.statics = s.statics.filter((r) => r.ra || r.typed); this.net.cancel(this.renew); this.lease = null; const c = S.ip && ip.cidr(S.ip);
      if (S.dhcp) { s.setV4(i, null); if (NET.dhcpClient && s.live(i)) NET.dhcpClient(this, i); } else { s.setV4(i, c ? c.a : null, c ? c.len : 0); if (S.gw && ip.ok(S.gw, 4)) s.statics.push({ net: '0.0.0.0', len: 0, via: S.gw, ad: 1, metric: 0, src: 'S' }); }
      this.more.forEach((m) => { if (m.ip) { const x = ip.cidr(m.ip), j = s.iface(m.on || i.name); if (x.v === 4) s.setV4(j, x.a, x.len, j === i); else s.setV6(j, x.a, x.len); } else if (m.route) { const r = ip.cidr(m.route); s.statics = s.statics.filter((y) => m.metric || !(y.net === r.a && y.len === r.len && !y.ra)); s.statics.push({ net: r.a, len: r.len, via: m.via, ad: 1, metric: m.metric || 0, src: 'S', typed: true }); } });
      i.auto6 = S.auto6 === true; if (S.ip6 || S.auto6) { if (!i.v6on) s.enable6(i); i.v6 = i.v6.filter((x) => x.how !== 'manual'); const d = S.ip6 && ip.cidr(S.ip6); if (d) s.setV6(i, d.a, d.len); if (S.gw6) s.statics.push({ net: '::', len: 0, via: S.gw6, iface: ip.ll(S.gw6) ? i : undefined, ad: 1, metric: 0, src: 'S' }); } s.changed();
    }
    get dns() { return this.tunDns ? this.tunDns : this.set.dns.length ? this.set.dns : this.lease && this.lease.dns || this.dnsFrom || []; }
    setDns(L) { this.dnsFrom = L; }
    receive(p, f) { if (f.type === 'eap') return; if (p.iface) { if (f.vlan) { const s = this.stack.ifs.find((i) => i.port === p && i.tag === f.vlan); if (s) this.stack.receive(s, f); return; } this.stack.receive(p.iface, f); if (this.sniff) this.sniff(p, f); } }
    linkChange(p) { const i = p.iface; if (!i || !this.power) return; this.stack.changed(); if (p.up && (!p.radio || p.joined)) { if (this.set.dhcp && i === this.main && !(this.lease && this.lease.busy)) NET.dhcpClient && NET.dhcpClient(this, i); this.stack.linkUp(i); } else this.stack.linkDown(i); }
    run(k, o) { this.halt(k); this.services[k] = NET.services[k](this, o === true ? {} : o) || {}; this.serve[k] = o; }
    halt(k) { const s = this.services[k]; if (s && s.stop) s.stop(); delete this.services[k]; delete this.serve[k]; }
    export() { const o = Object.assign({}, this.opts, { serve: this.serve, files: this.files, hosts: this.hosts, dhcp: this.set.dhcp, ip: this.set.ip, gw: this.set.gw, dns: this.set.dns, ip6: this.set.ip6, gw6: this.set.gw6, auto6: this.set.auto6, wifi: this.set.wifi, pass: this.set.pass, more: this.more, typed: this.typed, stopped: this.stopped, failed: this.failed, nginxLoaded: this.serve && this.serve.nginx ? this.nginxLoaded : undefined, ownRoots: this.ownRoots, nginxKept: this.nginxCache && this.nginxCache.size ? Array.from(this.nginxCache, ([k, e]) => [k, { r: e.r, left: e.until - this.net.t }]) : undefined }); ['x', 'y', 'label', 'no', 'kind', 'name', 'power'].forEach((k) => delete o[k]); return JSON.parse(JSON.stringify(o)); }
  }
  ['pc', 'laptop', 'server', 'phone', 'printer', 'camera', 'machine'].forEach((k) => { NET.kinds[k] = Host; });
  NET.Host = Host; NET.services = NET.services || {};
})();
