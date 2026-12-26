/*
 * wifi.js: access points and Wi-Fi clients.
 *
 *   ap ap1 50,20 ssid=Birch pass=oak-table-1 sec=wpa2 vlan=10 ch=1 ch5=36 power=17
 *      a second network: ssid2=Guests sec2=open vlan2=90 iso2=yes (guests can't see each other)
 *      sec: open | wpa2 | wpa3 | mixed (wpa2 and wpa3)      off24=yes / off5=yes switch a radio off      hidden=yes
 *   laptop lena 20,50 wifi=Birch pass=oak-table-1 ...      old=yes: only 2.4 GHz and WPA2
 *
 * The map is the floor plan: 100 % of its width are 40 metres. The signal falls with the distance, channels that
 * overlap disturb each other, and a client joins the strongest access point that knows its network.
 *   client.radio = { ap, ssid, band, ch, dbm, rate, busy }      client.wifiWhy = why it is not connected
 */
(function () {
  'use strict';
  const NET = window.NET, W = NET.wifi = { metres: 40, noise: -95 };
  const RATE = { 2.4: [287, 229, 172, 103, 69, 34, 17], 5: [1201, 961, 721, 432, 288, 144, 72] }, SNR = [35, 30, 25, 20, 15, 10, 5];
  const dist = (a, b) => Math.max(1, Math.hypot((a.x - b.x) / 100 * W.metres, (a.y - b.y) / 100 * W.metres * 0.55));
  // free air at one metre, then a little more than the square of the distance: furniture and people
  W.signal = (ap, d, band) => Math.round(+ap.set.power - (band === 2.4 ? 40 : 47) - 30 * Math.log10(dist(ap, d)) - (d.wall || 0));
  W.level = (dbm) => (dbm >= -55 ? 'excellent' : dbm >= -67 ? 'good' : dbm >= -75 ? 'weak' : 'very weak');
  const percent = (dbm) => Math.max(0, Math.min(100, 2 * (dbm + 100)));
  W.aps = (n) => Object.values(n.devs).filter((d) => d.kind === 'ap' && d.power);
  const SECS = { open: ['open'], wpa2: ['wpa2'], wpa3: ['wpa3'], mixed: ['wpa2', 'wpa3'] }, SHOW = { open: '--', wpa2: 'WPA2', wpa3: 'WPA3', mixed: 'WPA2 WPA3' };

  // how much others on the same or a neighbouring channel take away at this place
  W.trouble = (n, ap, d, band) => {
    const ch = +(band === 2.4 ? ap.set.ch : ap.set.ch5); let share = 1, dirt = 0;
    W.aps(n).forEach((o) => { if (o === ap || (band === 2.4 ? o.set.off24 : o.set.off5)) return; const c = +(band === 2.4 ? o.set.ch : o.set.ch5); if (Math.max(W.signal(o, d, band), W.signal(o, ap, band)) < -80) return; if (c === ch) share++; else if (band === 2.4 && Math.abs(c - ch) < 5) dirt++; });
    const users = Object.values(n.devs).filter((x) => x !== d && x.radio && x.radio.ap === ap && x.radio.band === band).length; return { share, dirt, users };
  };

  // the four messages in which both sides prove that they know the password
  NET.l2.eap = { size: (p) => 99 + (p.data || 0), tree: (w, p, d) => {
    w.layer('eapol', '802.1X Authentication (EAPOL)'); w.u8('Version', 'eapol.version', 2, '802.1X-2004'); w.u8('Type', 'eapol.type', 3, 'Key'); w.u16('Length', 'eapol.len', 95 + (p.data || 0)); w.u8('Descriptor', 'wlan_rsna_eapol.keydes.type', 2, 'RSN key'); w.u16('Key information', 'wlan_rsna_eapol.keydes.key_info', [0, 0x008a, 0x010a, 0x13ca, 0x030a][p.n], 'Message ' + p.n + ' of 4'); w.u16('Key length', '', p.n % 2 ? 16 : 0);
    w.f('Counter', '', [0, 0, 0, 0, 0, 0, 0, p.n > 2 ? 2 : 1], p.n > 2 ? 2 : 1); const R = (k, l) => Array.from({ length: l }, (_, i) => (p.seed * (i + 7) * (k * 31 + 11) >> 5) & 255); w.f('Nonce', 'wlan_rsna_eapol.keydes.nonce', p.n < 4 ? R(p.n === 2 ? 2 : 1, 32) : Array(32).fill(0), p.n < 4 ? 'a random number' : 'empty', undefined, 'Both sides mix two random numbers with the password. The password itself is never sent.');
    w.f('Key IV, RSC, reserved', '', Array(32).fill(0), '0'); w.f('MIC', 'wlan_rsna_eapol.keydes.mic', p.n > 1 ? R(p.ok ? 5 : 9, 16) : Array(16).fill(0), p.n > 1 ? 'proof of the password' : 'empty', undefined, 'Only somebody who knows the password can work out this value.'); w.u16('Key data length', '', p.data || 0); if (p.data) w.f('Key data', '', R(3, p.data), p.data + ' bytes, encrypted');
    d.proto = 'EAPOL'; d.info = 'Key (Message ' + p.n + ' of 4)';
  } };

  class AP extends NET.Dev {
    constructor(n, k, name, o) {
      super(n, k, name, o); this.addPort('eth0'); this.bridge = new NET.Bridge(this, { stp: false }); this.set = Object.assign({ ssid: 'Wi-Fi', pass: '', vlan: 1, ch: 1, ch5: 36, power: 17 }, NET.wifi.pick(o));
      this.uplink(); this.quietNoAddr = true; this.guardOut = (q) => !!(this.from && this.from.iso && q.radio);
    }
    uplink() { const S = this.set; this.bridge.vlans = { 1: 'default', [+S.vlan || 1]: 'a', [+S.vlan2 || 1]: 'b' }; this.ports[0].sw = { mode: 'trunk', vlan: 1, native: 1, allowed: null }; }
    nets() { const S = this.set, one = (k) => ({ k, ssid: S['ssid' + k], pass: S['pass' + k] || '', sec: S['sec' + k] || (S['pass' + k] ? 'wpa2' : 'open'), vlan: +S['vlan' + k] || 1, iso: !!S['iso' + k], hidden: !!S['hidden' + k] }); return [one('')].concat(S.ssid2 ? [one('2')] : []); }
    apply(o) { Object.assign(this.set, NET.wifi.pick(o)); this.uplink(); clients(this.net).forEach((d) => { if (d.radio && d.radio.ap === this) leave(d); }); this.net.emit('change'); }
    start() { this.bridge.start(); begin(this.net); }
    stop() { this.bridge.stop(); clients(this.net).forEach((d) => { if (d.radio && d.radio.ap === this) leave(d); }); }
    receive(p, f) { if (f.type === 'eap') return; this.from = p; this.bridge.receive(p, f); this.from = null; }
    linkChange(p) { if (!p.up) this.bridge.portDown(p); }
    export() { return Object.assign({}, this.set); }
  }
  W.pick = (o) => { const r = {}; ['ssid', 'pass', 'sec', 'vlan', 'iso', 'hidden', 'ssid2', 'pass2', 'sec2', 'vlan2', 'iso2', 'hidden2', 'ch', 'ch5', 'power', 'off24', 'off5'].forEach((k) => { if (o && o[k] !== undefined) r[k] = o[k]; }); return r; };
  NET.kinds.ap = AP;

  const clients = (n) => Object.values(n.devs).filter((d) => d.ports.some((p) => p.radio) && d.set && 'wifi' in d.set), port = (d) => d.ports.find((p) => p.radio);
  W.clients = clients;
  // everything this client can hear, the best first
  W.scan = (d) => { const L = []; W.aps(d.net).forEach((ap) => [2.4, 5].forEach((band) => { if (band === 2.4 ? ap.set.off24 : ap.set.off5 || d.opts.old) return; const dbm = W.signal(ap, d, band); if (dbm < -88) return; ap.nets().forEach((s) => L.push({ ap, band, ch: +(band === 2.4 ? ap.set.ch : ap.set.ch5), dbm, s })); })); return L.sort((a, b) => b.dbm - a.dbm); };
  function leave(d) { const p = port(d); if (d.radio) { const q = d.radio.port; d.radio = null; if (p.link) d.net.unlink(p.link); q.dev.ports = q.dev.ports.filter((x) => x !== q); q.dev.bridge.portDown(q); } d.busy = false; }
  function look(d) {
    if (!d.power || d.busy) return; const n = d.net, S = d.set, mine = W.scan(d).filter((x) => x.s.ssid === S.wifi), why = (t) => { d.wifiWhy = t; };
    if (!S.wifi) { if (d.radio) leave(d); why('no network chosen'); return; }
    if (d.radio) { const r = d.radio, now = mine.find((x) => x.ap === r.ap && x.band === r.band && x.s.k === r.k); if (!now) { leave(d); why('the network is gone'); } else { tune(d, now); const b = best(mine); if (b && b.ap !== r.ap && r.dbm < -65 && b.dbm >= r.dbm + 8) { leave(d); d.roams = (d.roams || 0) + 1; join(d, b); } else if (r.dbm < -86) { leave(d); why('the signal is too weak'); } } return; }
    if (!mine.length) return why(W.aps(n).some((a) => a.nets().some((s) => s.ssid === S.wifi)) ? 'the signal is too weak' : 'no network called ' + S.wifi); const b = best(mine); if (!b) return why('the signal is too weak');
    const can = d.opts.old ? ['open', 'wpa2'] : ['open', 'wpa2', 'wpa3']; if (!SECS[b.s.sec].some((x) => can.includes(x))) return why('this device does not know ' + SHOW[b.s.sec]); join(d, b);
  }
  // 5 GHz if it is good enough, otherwise the strongest
  const best = (L) => { const f = L.filter((x) => x.band === 5 && x.dbm >= -72); return f[0] || L.filter((x) => x.dbm >= -84)[0] || null; };
  function tune(d, x) { const p = port(d), T = W.trouble(d.net, x.ap, d, x.band), snr = x.dbm - W.noise - T.dirt * 9, i = SNR.findIndex((v) => snr >= v), phy = RATE[x.band][i < 0 ? 6 : i]; Object.assign(d.radio, { dbm: x.dbm, rate: phy, share: T.share, dirt: T.dirt, ch: x.ch, real: Math.max(1, Math.round(phy * 0.6 / (T.share + T.users * 0.5) * Math.pow(0.6, T.dirt))) }); if (p.link) { p.link.rate = d.radio.real; p.link.loss = snr < 8 ? 0.12 : T.dirt ? 0.02 * T.dirt : 0; p.link.ms = 1.5 + T.share * 0.5; } }
  function join(d, x) {
    const n = d.net, p = port(d), ap = x.ap, s = x.s, q = ap.addPort('radio-' + d.name, { radio: true, iso: s.iso }); q.sw = { mode: 'access', vlan: s.vlan, native: 1, allowed: null }; d.radio = { ap, port: q, ssid: s.ssid, k: s.k, band: x.band, sec: s.sec }; d.wifiWhy = ''; p.joined = s.sec === 'open'; const L = n.link(p, q, { kind: 'radio', ms: 2 }); tune(d, x); if (p.joined) { n.flip(L); return; }
    d.busy = true; const ok = s.pass === (d.set.pass || ''), seed = 1000 + Math.floor(n.rand() * 60000), say = (from, k, data) => n.at(n.t + k * 12, () => { if (p.link === L) from.send({ src: from.mac, dst: from.peer.mac, type: 'eap', p: { n: k, seed, ok, data } }); }, true); say(q, 1); say(p, 2, 22); if (ok) { say(q, 3, 56); say(p, 4); }
    n.after(ok ? 60 : 1500, () => { d.busy = false; if (p.link !== L) return; if (ok) { p.joined = true; n.flip(L); } else { leave(d); d.wifiWhy = 'wrong password'; d.quietUntil = n.t + 15000; } }, true);
  }
  function begin(n) { if (n.wifiOn) return; n.wifiOn = n.every(2000, () => clients(n).forEach((d) => { if (!d.radio && d.quietUntil > n.t) return; look(d); }), 600); }
  W.set = (d, ssid, pass) => { leave(d); d.quietUntil = 0; d.set.wifi = ssid; if (pass !== undefined) d.set.pass = pass; look(d); };
  W.leave = leave;

  /* ---------- the commands of the clients */
  const tool = NET.tool, pad = (s, k) => String(s).padEnd(k), bars = (v) => (v > 80 ? '****' : v > 55 ? '*** ' : v > 30 ? '**  ' : '*   ');
  const later = (c, ms, f) => c.h.net.after(ms, f);
  const settle = (c, f) => { const t = c.h.net.t, go = () => { if (c.h.radio && !c.h.busy || c.h.wifiWhy === 'wrong password' || c.h.net.t - t > 6000) f(); else later(c, 200, go); }; later(c, 100, go); };
  tool('nmcli', 'linux', 'nmcli dev wifi: which Wi-Fi networks are here?  nmcli dev wifi connect NAME password PASSWORD, nmcli dev disconnect wlan0', (c) => {
    const a = c.a.filter((x) => x !== '--ask'), d = c.h; if (!d.set || !port(d)) { c.print('Error: No Wi-Fi device found.\n'); return c.done(4); } const i = a.indexOf('connect');
    if (/^d/.test(a[0] || '') && /^dis/.test(a[1] || '')) { d.set.wifi = ''; leave(d); c.print("Device 'wlan0' successfully disconnected.\n"); return c.done(0); }
    if (i > 0) { const name = a[i + 1], pi = a.indexOf('password'), pass = pi > 0 ? a[pi + 1] : undefined; if (!W.scan(d).some((x) => x.s.ssid === name)) { c.print("Error: No network with SSID '" + (name || '') + "' found.\n"); return c.done(10); } W.set(d, name, pass === undefined ? '' : pass); return settle(c, () => { if (d.radio) { c.print("Device 'wlan0' successfully activated with '" + name + "'.\n"); return c.done(0); } c.print('Error: Connection activation failed: ' + (d.wifiWhy === 'wrong password' ? 'Secrets were required, but not provided. (The password is wrong.)' : d.wifiWhy) + '\n'); c.done(4); }); }
    if (a.length && !/^(d|r)/.test(a[0])) { c.print("Error: argument '" + a[0] + "' not understood. Try 'nmcli dev wifi'.\n"); return c.done(2); }
    c.print(pad('IN-USE', 8) + pad('BSSID', 19) + pad('SSID', 14) + pad('CHAN', 6) + pad('RATE', 13) + pad('SIGNAL', 8) + pad('BARS', 6) + 'SECURITY\n' + W.scan(d).map((x) => pad(d.radio && d.radio.ap === x.ap && d.radio.band === x.band && d.radio.k === x.s.k ? '*' : '', 8) + pad(x.ap.ports[0].mac.replace(/^../, x.band === 5 ? '0a' : '06'), 19) + pad(x.s.hidden ? '--' : x.s.ssid, 14) + pad(x.ch, 6) + pad(x.band === 5 ? '1200 Mbit/s' : '287 Mbit/s', 13) + pad(percent(x.dbm), 8) + pad(bars(percent(x.dbm)), 6) + SHOW[x.s.sec] + '\n').join('')); c.done(0);
  });
  tool('iw', 'linux', 'iw dev wlan0 link: signal and speed of my Wi-Fi connection', (c) => { const r = c.h.radio, p = port(c.h); if (!p || !r) { c.print('Not connected.\n'); return c.done(0); } c.print('Connected to ' + r.ap.ports[0].mac.replace(/^../, r.band === 5 ? '0a' : '06') + ' (on wlan0)\n\tSSID: ' + r.ssid + '\n\tfreq: ' + (r.band === 5 ? 5000 + 5 * r.ch : 2407 + 5 * r.ch) + '\n\tsignal: ' + r.dbm + ' dBm\n\trx bitrate: ' + r.rate + '.0 MBit/s\n\ttx bitrate: ' + r.rate + '.0 MBit/s\n'); c.done(0); });
  tool('netsh', 'windows', 'netsh interface ipv4 set address name="Ethernet" static ADDRESS MASK GATEWAY, or dhcp.  netsh wlan show interfaces: my Wi-Fi', (c) => { const d = c.h, r = d.radio, t = c.a.join(' '); if (/^int/i.test(c.a[0] || '')) return NET.netshIp(c); if (!port(d)) { c.print('There is no wireless interface on the system.\n'); return c.done(1); } if (/show net/.test(t)) c.print('\n' + [...new Set(W.scan(d).filter((x) => !x.s.hidden).map((x) => x.s.ssid))].map((s, i) => { const L = W.scan(d).filter((x) => x.s.ssid === s); return 'SSID ' + (i + 1) + ' : ' + s + '\n    Authentication         : ' + ({ open: 'Open', wpa2: 'WPA2-Personal', wpa3: 'WPA3-Personal', mixed: 'WPA3-Personal' }[L[0].s.sec]) + L.map((x) => '\n    Signal : ' + percent(x.dbm) + '%   Channel : ' + x.ch).join('') + '\n'; }).join('\n')); else if (/show int/.test(t)) c.print('\n    Name                   : Wi-Fi\n    State                  : ' + (r ? 'connected' : 'disconnected') + '\n' + (r ? '    SSID                   : ' + r.ssid + '\n    Band                   : ' + r.band + ' GHz\n    Channel                : ' + r.ch + '\n    Receive rate (Mbps)    : ' + r.rate + '\n    Signal                 : ' + percent(r.dbm) + '%\n    Rssi                   : ' + r.dbm + '\n' : '')); else c.print('The following command was not found: ' + t + '.\nTry: netsh wlan show interfaces\n'); c.done(0); });
  tool('wdutil', 'mac', 'wdutil info: signal and channel of my Wi-Fi connection', (c) => { const r = c.h.radio; c.print(r ? '    SSID                 : ' + r.ssid + '\n    RSSI                 : ' + r.dbm + ' dBm\n    Noise                : -95 dBm\n    Tx Rate              : ' + r.rate + '.0 Mbps\n    Channel              : ' + (r.band === 5 ? '5g' : '2g') + r.ch + '\n' : '    Not connected\n'); c.done(0); });
})();
