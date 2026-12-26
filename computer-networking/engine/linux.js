/*
 * linux.js: what somebody who looks after a Linux server needs besides the network tools: services (systemctl), settings of the
 * kernel (sysctl), background jobs, the simple firewall ufw, sed -i, and a few programs that misbehave on purpose.
 *
 *   serve: { slow: { port: 9100, rate: 20000 } }      a program that only reads 20,000 bytes a second
 *   serve: { app: { port: 8080, max: 4, pages: {...} } }   a shop program; with "close_connections no" in /etc/shop/app.conf it never closes
 *   stopped: { http: {...} }                          a service that is installed but not running
 *   sys: { 'net.ipv4.tcp_rmem': '4096 65535 65535' }  kernel settings        fw: { on: true, rules: [{ act: 'allow', port: 22, proto: 'tcp' }] }
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip, S = NET.services, H = NET.Host.prototype, tool = NET.tool, use = (t) => { throw { usage: t + '\n', message: t }; };
  const start = H.start, out = H.export;
  H.start = function (again) { if (!this.sys) { this.sys = Object.assign({}, this.opts.sys); this.stopped = Object.assign({}, this.opts.stopped); this.failed = this.opts.failed; this.ownRoots = this.opts.ownRoots; this.fw = Object.assign({ on: false, def: 'deny', rules: [] }, JSON.parse(JSON.stringify(this.opts.fw || {}))); } start.call(this, again); Object.keys(this.sys).forEach((k) => KEYS[k] && KEYS[k].set && KEYS[k].set(this, this.sys[k])); };
  H.export = function () { const o = out.call(this); return JSON.parse(JSON.stringify(Object.assign(o, { sys: this.sys, stopped: this.stopped, fw: this.fw }))); };

  /* ================================================= settings of the kernel */
  const KEYS = NET.sysctl = {
    'net.ipv4.tcp_congestion_control': { get: (h) => h.stack.tcp.cc || 'cubic', set(h, v) { if (!NET.cc[v]) return 'No such file or directory'; h.stack.tcp.cc = v; } },
    'net.ipv4.tcp_available_congestion_control': { get: () => Object.keys(NET.cc).join(' ') },
    'net.ipv4.tcp_rmem': { get: (h) => h.stack.tcp.rmem.join('\t'), set(h, v) { const L = String(v).trim().split(/\s+/).map(Number); if (L.length !== 3 || L.some((x) => !(x > 0))) return 'Invalid argument'; h.stack.tcp.rmem = L; } },
    'net.ipv4.ip_forward': { get: (h) => (h.stack.forward ? 1 : 0), set(h, v) { h.stack.forward = +v === 1; } }
  };
  tool('sysctl', 'linux', 'sysctl NAME: read a kernel setting.  sysctl -w NAME="VALUE": change it, -a: all', (c) => {
    const L = c.a.filter((x) => x[0] !== '-'); if (c.a.includes('-a')) Object.keys(KEYS).forEach((k) => L.push(k)); if (!L.length) use('Usage: sysctl [-w] variable[=value]'); let bad = 0;
    L.forEach((x) => { const m = /^([^=]+)=(.*)$/.exec(x), k = (m ? m[1] : x).trim(), K = KEYS[k]; if (!K) { bad = 1; c.print('sysctl: cannot stat /proc/sys/' + k.replace(/\./g, '/') + ': No such file or directory\n'); return; } if (m) { const e = K.set ? K.set(c.h, m[2].trim()) : 'permission denied'; if (e) { bad = 1; c.print('sysctl: setting key "' + k + '": ' + e + '\n'); return; } c.h.sys[k] = m[2].trim(); } c.print(k + ' = ' + K.get(c.h) + '\n'); }); c.done(bad);
  });

  /* ================================================= services */
  const UNITS = NET.units = { nginx: ['http', 'A web server'], named: ['dns', 'DNS name server'], iperf3: ['iperf', 'Speed test server'], shop: ['app', 'The online shop'], chrony: ['ntp', 'Clock synchronisation'], printd: ['slow', 'Print service'] };
  tool('systemctl', 'linux', 'systemctl status nginx: is the service running?  start, stop, restart, or list-units for all', (c) => {
    const [verb, n0] = c.a.filter((x) => x[0] !== '-'), h = c.h; if (!verb || verb === 'list-units') { Object.keys(UNITS).filter((u) => UNITS[u][0] in h.serve || UNITS[u][0] in h.stopped || u in h.serve || u in h.stopped).forEach((u) => c.print('  ' + (u + '.service').padEnd(18) + (UNITS[u][0] in h.serve || u in h.serve ? 'active  running  ' : 'inactive dead    ') + UNITS[u][1] + '\n')); return c.done(0); }
    const name = String(n0 || '').replace(/\.service$/, ''), u = UNITS[name], k = name === 'nginx' && ('nginx' in h.serve || 'nginx' in h.stopped) ? 'nginx' : u && u[0]; if (!u || !(k in h.serve || k in h.stopped)) { c.print((verb === 'status' ? 'Unit ' : 'Failed to ' + verb + ' ' + name + '.service: Unit ') + name + '.service ' + (verb === 'status' ? 'could not be found.' : 'not found.') + '\n'); return c.done(5); }
    const on = k in h.serve, halt = () => { h.stopped[k] = h.serve[k]; h.halt(k); }, go = () => { const o = h.stopped[k]; delete h.stopped[k]; h.run(k, o); const s = h.services[k]; if (s && s.failed) { h.failed = Object.assign({}, h.failed, { [k]: s.failed }); halt(); c.print('Job for ' + name + '.service failed because the control process exited with error code.\nSee "systemctl status ' + name + '.service" and "journalctl -xeu ' + name + '.service" for details.\n'); return false; } if (h.failed) delete h.failed[k]; return true; };
    if (verb === 'status') { c.print((on ? '● ' : '○ ') + name + '.service - ' + u[1] + '\n     Loaded: loaded (/usr/lib/systemd/system/' + name + '.service; enabled)\n     Active: ' + (on ? 'active (running)' : h.failed && h.failed[k] ? 'failed (Result: exit-code)' : 'inactive (dead)') + '\n' + (!on && h.failed && h.failed[k] ? '\n' + h.name + ' nginx[812]: ' + h.failed[k] + '\n' : '')); return c.done(on ? 0 : 3); }
    if (/^(re)?start$/.test(verb)) { if (verb === 'restart' && on) halt(); if (!(k in h.serve) && !go()) return c.done(1); } else if (verb === 'stop') { if (on) halt(); } else if (verb === 'reload') { if (on && h.services[k] && h.services[k].reload) { const r = h.services[k].reload(); if (r && !r.ok) { c.print('Job for ' + name + '.service failed.\nSee "systemctl status ' + name + '.service" and "journalctl -xeu ' + name + '.service" for details.\n'); return c.done(1); } } else if (on) { halt(); go(); } } else if (!/^(en|dis)able$/.test(verb)) use('Unknown command verb ' + verb + '.'); c.done(0);
  });
  // reads slowly, whatever arrives
  S.slow = (h, o) => {
    const port = o.port || 9100, rate = o.rate || 20000, L = new Set(); let got = 0; h.stack.tcp.listen(port, (c) => { c.reads = false; if (o.buf) c.rcvBuf = o.buf; c.ondata = (d) => { got += d.length; }; let end = false; c.onend = () => { end = true; }; const t = h.net.every(o.every || 250, () => { if (c.state === 'CLOSED') { h.net.cancel(t); L.delete(t); return; } c.consume(rate * (o.every || 250) / 1000); if (end && !(c.inq && c.inq.length)) { h.net.cancel(t); L.delete(t); c.close(); } }); L.add(t); });
    return { get got() { return got; }, stop() { h.stack.tcp.unlisten(port); L.forEach((t) => h.net.cancel(t)); h.stack.tcp.list().filter((c) => c.lp === port).forEach((c) => c.abort()); } };
  };
  // a shop program with a fixed number of places; if it never closes, every visitor keeps a place for good
  S.app = (h, o) => {
    const port = o.port || 8080, max = o.max || 4, leak = /close_connections\s+no/.test(h.files['/etc/shop/app.conf'] || ''), busy = new Set(), wait = [], pages = o.pages || { '/': '<h1>Shop</h1>\n' };
    const text = (q) => { const b = pages[q.path] === undefined ? '404\n' : pages[q.path]; return NET.httpText('HTTP/1.1 ' + (pages[q.path] === undefined ? '404 Not Found' : '200 OK'), { Server: 'birch-shop', 'Content-Type': 'text/html', 'Content-Length': b.length }, b); };
    const free = (c) => { busy.delete(c); while (wait.length && busy.size < max) serve(wait.shift()); }, serve = (c) => { if (c.state === 'CLOSED') return; busy.add(c); c.onend = () => { if (!leak) { c.close(); free(c); } }; c.onreset = () => free(c); c.ondata = NET.httpReader((q) => { h.net.after(o.slow || 2, () => c.send(text(q))); }, true); c.read(true); if (c.finGot) c.onend(); };
    h.stack.tcp.listen(port, (c) => { c.reads = false; c.onend = () => { if (!busy.has(c)) { const i = wait.indexOf(c); if (i >= 0 && !leak) { wait.splice(i, 1); c.close(); } } }; if (busy.size < max) serve(c); else wait.push(c); });
    return { stop() { h.stack.tcp.unlisten(port); h.stack.tcp.list().filter((c) => c.lp === port).forEach((c) => c.abort()); } };
  };

  /* ================================================= jobs in the background */
  const live = (s) => (s.bg = (s.bg || []).filter((j) => !j.over));
  tool('jobs', 'linux mac', 'jobs: what is running in the background', (c) => { live(c.sh).forEach((j) => c.print('[' + j.no + ']+  Running                 ' + j.text + ' &\n')); c.done(0); });
  tool('kill', 'linux mac', 'kill %1: end background job 1', (c) => { const n = +String(c.a.filter((x) => x[0] !== '-').pop() || '').replace('%', ''), j = live(c.sh).find((x) => x.no === n || x.pid === n); if (!j) { c.print('-bash: kill: ' + (c.a[0] || '') + ': no such job\n'); return c.done(1); } j.end(); c.print('[' + j.no + ']+  Terminated              ' + j.text + '\n'); c.done(0); });

  /* ================================================= changing a file */
  tool('sed', 'linux mac', "sed -i 's/old/new/' FILE: replace text in a file", (c) => { const a = c.a.filter((x) => x !== '-i' && x !== "''" && x !== '' && x !== '-e'), m = /^s(.)(.*?)\1(.*?)\1([gi]*)$/.exec(a[0] || ''), f = a[1]; const cut = /^\/(.*)\/d$/.exec(a[0] || ''); if (!(m || cut) || !f) use("Usage: sed -i 's/old/new/' file"); if (c.h.files[f] === undefined) { c.print("sed: can't read " + f + ': No such file or directory\n'); return c.done(2); } const re = cut ? new RegExp(cut[1]) : new RegExp(m[2], m[4]), L = c.h.files[f].split('\n'), t = (cut ? L.filter((l) => !re.test(l)) : L.map((l) => l.replace(re, m[3].replace(/\\(\d)/g, '$$$1')))).join('\n'); if (c.a.includes('-i')) c.h.files[f] = t; else c.print(t); c.done(0); });

  /* ================================================= ufw, the uncomplicated firewall */
  const fits = (r, pkt) => (!r.port || r.port === pkt.p.dp) && (!r.proto || r.proto === pkt.proto) && (!r.from || ip.has(ip.cidr(r.from).a, ip.cidr(r.from).len, pkt.src));
  H.hookIn = function (i, pkt) {
    const F = this.fw; if (!F || !F.on || i.name === 'lo' || !/^(tcp|udp)$/.test(pkt.proto) || !pkt.p || !this.stack.mine(pkt.dst)) return;
    if (pkt.proto === 'tcp') { if (!(/S/.test(pkt.p.flags) && !/A/.test(pkt.p.flags)) && this.stack.tcp.conns.has(pkt.p.dp + '|' + pkt.src + '|' + pkt.p.sp)) return; } else if (pkt.p.dp === 68 || pkt.p.dp >= 32768 && this.stack.udpPorts.has(pkt.p.dp)) return;
    const r = F.rules.find((x) => fits(x, pkt)), act = r ? r.act : F.def; if (act === 'allow') return; if (act === 'reject' && pkt.proto === 'tcp') { this.stack.send({ dst: pkt.src, proto: 'tcp', p: { sp: pkt.p.dp, dp: pkt.p.sp, seq: 0, ack: (pkt.p.seq + 1) % 4294967296, flags: 'RA', win: 0, data: '' } }, { src: pkt.dst }); return true; } return 'the firewall on ' + this.name + ' throws it away';
  };
  tool('ufw', 'linux', 'ufw status: the firewall of this computer.  ufw allow 80/tcp, ufw deny 23, ufw delete allow 80/tcp, enable, disable', (c) => {
    const F = c.h.fw, a = c.a.slice(), A = { allow: 'ALLOW', deny: 'DENY', reject: 'REJECT' }; let v = a.shift(); if (v === 'enable' || v === 'disable') { F.on = v === 'enable'; c.print(F.on ? 'Firewall is active and enabled on system startup\n' : 'Firewall stopped and disabled on system startup\n'); return c.done(0); }
    if (v === 'status') { if (!F.on) { c.print('Status: inactive\n'); return c.done(0); } c.print('Status: active\n' + (a[0] === 'verbose' ? 'Default: ' + F.def + ' (incoming), allow (outgoing)\n' : '') + '\nTo                         Action      From\n--                         ------      ----\n' + F.rules.map((r) => ((r.port || 'Anywhere') + (r.proto ? '/' + r.proto : '')).padEnd(27) + A[r.act].padEnd(12) + (r.from || 'Anywhere') + '\n').join('') + '\n'); return c.done(0); }
    if (v === 'default') { if (!A[a[0]]) use('ERROR: Invalid syntax'); F.def = a[0]; c.print("Default incoming policy changed to '" + F.def + "'\n"); return c.done(0); } let del = false; if (v === 'delete') { del = true; v = a.shift(); if (/^\d+$/.test(v)) { if (!F.rules[v - 1]) use('ERROR: Could not find rule \'' + v + "'"); F.rules.splice(v - 1, 1); c.print('Rule deleted\n'); return c.done(0); } } if (!A[v]) use('ERROR: Invalid syntax');
    const r = { act: v }, NAMED = { ssh: 22, http: 80, https: 443, domain: 53 }; if (a[0] === 'from') { r.from = a[1]; if (!ip.cidr(a[1])) use('ERROR: Bad source address'); const p = a.indexOf('port'), q = a.indexOf('proto'); if (p > 0) r.port = +a[p + 1]; if (q > 0) r.proto = a[q + 1]; } else { const m = /^(\w+)(?:\/(tcp|udp))?$/.exec(a[0] || ''); if (!m) use('ERROR: Bad port'); r.port = NAMED[m[1]] || +m[1]; if (NAMED[m[1]]) r.proto = 'tcp'; if (m[2]) r.proto = m[2]; if (!(r.port > 0 && r.port < 65536)) use('ERROR: Bad port'); }
    const same = F.rules.findIndex((x) => x.act === r.act && x.port === r.port && x.proto === r.proto && x.from === r.from); if (del) { if (same < 0) { c.print('Could not delete non-existent rule\n'); return c.done(1); } F.rules.splice(same, 1); c.print('Rule deleted\n'); return c.done(0); } if (same >= 0) { c.print('Skipping adding existing rule\n'); return c.done(0); } F.rules.push(r); c.print(F.on ? 'Rule added\n' : 'Rules updated\n'); c.done(0);
  });
})();
