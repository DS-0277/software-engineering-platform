/*
 * tcp.js: TCP with its real states, sequence numbers, windows, retransmission (timer, three duplicate ACKs, SACK) and
 * congestion control. Text is sent as bytes: one character, one byte (NET.utf8 turns letters into bytes).
 *
 *   tcp.listen(80, (c) => { c.ondata = (text) => c.send('...'); c.onend = () => c.close(); });
 *   tcp.connect('10.0.0.5', 80, { onopen, ondata, onend, onfail })      c.send(text, note)   c.close()   c.abort()
 * `note` tells the packet inspector what the bytes are, for example { proto: 'tls', ... }.
 */
(function () {
  'use strict';
  const NET = window.NET, ip = NET.ip, W = 4294967296, add = (a, n) => (a + n) % W, diff = (a, b) => { const d = (a - b) % W; return d > W / 2 ? d - W : d < -W / 2 ? d + W : d; };
  NET.utf8 = (s) => unescape(encodeURIComponent(s)); NET.fromUtf8 = (s) => { try { return decodeURIComponent(escape(s)); } catch (e) { return s; } };

  class Conn {
    constructor(tcp, la, lp, ra, rp, o) {
      Object.assign(this, { tcp, net: tcp.net, la, lp, ra, rp, state: 'CLOSED', out: [], flight: [], ooo: [], rcvBuf: 65535, held: 0, reads: true, cwnd: 10, ssthresh: 1e9, dup: 0, rto: 1000, srtt: 0, rttvar: 0, tries: 0, wnd: 65535, bytesIn: 0, bytesOut: 0, re: 0, ws: 7, peerWs: 0, sackOk: true, cc: 'cubic', born: tcp.net.t }, o);
      this.mss = Math.min(1460, tcp.mtuFor(ra) - (ip.v(ra) === 4 ? 40 : 60)); this.iss = Math.floor(this.net.rand() * W); this.una = this.nxt = this.iss;
    }
    get key() { return this.lp + '|' + this.ra + '|' + this.rp; }
    get inflight() { return this.flight.reduce((a, s) => a + (s.sacked || s.lost ? 0 : s.len), 0); }
    get window() { return Math.max(0, this.rcvBuf - this.held); }
    go(s) { this.state = s; if (this.onstate) this.onstate(s); this.net.emit('tcp', this); }
    seg(flags, more) { const p = Object.assign({ sp: this.lp, dp: this.rp, seq: this.nxt, ack: /A/.test(flags) ? this.rnxt : 0, flags, win: /S/.test(flags) ? Math.min(65535, this.window) : this.window >> this.useWs, wscale: /S/.test(flags) ? 0 : this.useWs, data: '' }, more); if (this.ooo.length && this.sackOk && /A/.test(flags)) p.sack = blocks(this.ooo); this.sent = this.net.t; this.tcp.stack.send({ dst: this.ra, proto: 'tcp', p, df: true, tos: this.tos || 0 }, { src: this.la }); }
    get useWs() { return this.scaled ? this.ws : 0; }
    syn(ack) { const o = { mss: this.mss, sackOk: true, ws: this.ws, seq: this.iss }; this.flight = [{ seq: this.iss, len: 1, syn: true, t: this.net.t }]; this.nxt = this.iss; this.seg(ack ? 'SA' : 'S', o); this.nxt = add(this.iss, 1); this.arm(); }
    send(data, note) { if (/CLOSED|LAST|FIN|CLOSING|TIME/.test(this.state) || this.finq) return false; this.out.push({ data, note, at: 0 }); this.pump(); return true; }
    get waiting() { return this.out.reduce((a, b) => a + b.data.length - b.at, 0); }
    // as much as the receiver's window and the network's window allow
    pump() {
      if (!/ESTABLISHED|CLOSE_WAIT/.test(this.state)) return;
      while (this.out.length) {
        const room = Math.min(this.wnd - diff(this.nxt, this.una), Math.floor(this.cwnd) * this.mss - this.inflight); const b = this.out[0], left = b.data.length - b.at; if (!left) { this.out.shift(); continue; }
        const want = Math.min(this.mss, left); if (room < want) { if (this.wnd - diff(this.nxt, this.una) <= 0 && !this.flight.length) this.persist(); break; }
        const data = b.data.substr(b.at, want), s = { seq: this.nxt, len: want, data, note: b.note && b.at === 0 ? b.note : b.note ? { more: b.note.proto || true } : null, t: this.net.t }; b.at += want; if (b.at >= b.data.length) this.out.shift(); this.flight.push(s); this.bytesOut += want; this.seg(this.out.length ? 'A' : 'PA', { data, app: s.note }); this.nxt = add(this.nxt, want); if (!this.timer) this.arm();
      }
      if (this.finq && !this.out.length && !this.finSent) this.fin();
    }
    persist() { if (this.ptimer) return; this.probe = Math.min((this.probe || 500) * 2, 60000); this.ptimer = this.net.after(this.probe, () => { this.ptimer = null; if (this.state === 'CLOSED' || this.wnd > 0) return; this.seg('A', { seq: add(this.nxt, -1), probe: true }); this.persist(); }, true); }
    close() { if (this.finq || this.state === 'CLOSED') return; if (/SYN/.test(this.state)) return this.kill(); this.finq = true; if (!this.out.length) this.fin(); }
    fin() { this.finSent = true; this.flight.push({ seq: this.nxt, len: 1, fin: true, t: this.net.t }); this.seg('FA'); this.nxt = add(this.nxt, 1); this.go(this.state === 'CLOSE_WAIT' ? 'LAST_ACK' : 'FIN_WAIT_1'); this.arm(); }
    abort() { if (this.state !== 'CLOSED') this.seg('RA'); this.kill(); }
    kill(why) { this.net.cancel(this.timer); this.net.cancel(this.ptimer); this.timer = null; const was = this.state; this.go('CLOSED'); this.tcp.conns.delete(this.key); if (why) { this.why = why; if (/SYN_SENT/.test(was) ? this.onfail : this.onreset) (/SYN_SENT/.test(was) ? this.onfail : this.onreset)(why); else if (this.onfail) this.onfail(why); } }
    arm() { this.net.cancel(this.timer); this.timer = this.flight.length ? this.net.after(this.rto, () => this.timeout(), true) : null; }
    timeout() {
      this.timer = null; const s = this.flight.find((x) => !x.sacked); if (!s) return; const syn = /SYN/.test(this.state);
      if (++this.tries > (syn ? (this.synTries || 3) : 8)) return this.kill('Connection timed out');
      this.rto = Math.min(this.rto * 2, 60000); if (!syn) { this.ssthresh = Math.max(2, Math.floor(this.inflight / this.mss / 2)); this.cwnd = 1; this.dup = 0; this.recover = null; this.flight.forEach((x) => { if (!x.sacked) x.lost = true; }); }
      this.again(s, 'timer'); this.arm(); this.net.emit('cwnd', this);
    }
    again(s, why) { this.re++; s.lost = false; s.re = why; const keep = this.nxt; s.t = null; this.nxt = s.seq; if (s.syn) this.seg(this.state === 'SYN_RCVD' ? 'SA' : 'S', { mss: this.mss, sackOk: true, ws: this.ws, re: why }); else if (s.fin) this.seg('FA', { re: why }); else this.seg('PA', { data: s.data, app: s.note, re: why }); this.nxt = keep; }
    sample(ms) { if (!this.srtt) { this.srtt = ms; this.rttvar = ms / 2; } else { this.rttvar = 0.75 * this.rttvar + 0.25 * Math.abs(this.srtt - ms); this.srtt = 0.875 * this.srtt + 0.125 * ms; } this.minRtt = Math.min(this.minRtt || 1e9, ms); this.rto = Math.max(200, this.srtt + Math.max(10, 4 * this.rttvar)); }
    grow(n) { const c = NET.cc && NET.cc[this.cc]; if (this.cwnd < this.ssthresh) this.cwnd += n; else if (c) c.grow(this, n); else this.cwnd += n / this.cwnd; }
    input(p, pkt) {
      const f = p.flags, S = /S/.test(f), A = /A/.test(f);
      if (this.state === 'SYN_SENT') {
        if (/R/.test(f)) { if (A && p.ack === this.nxt) this.kill('Connection refused'); return; } if (!S) return;
        if (A && p.ack !== this.nxt) return this.seg('R', { seq: p.ack }); this.rnxt = add(p.seq, 1); this.options(p); this.una = p.ack; this.flight = []; this.arm(); this.sample(this.net.t - this.born); this.wnd = p.win; this.go('ESTABLISHED'); this.seg('A'); if (this.onopen) this.onopen(this); this.pump(); return;
      }
      if (/R/.test(f)) { if (Math.abs(diff(p.seq, this.rnxt)) <= this.window) this.kill('Connection reset by peer'); return; }
      if (S && !(this.state === 'SYN_RCVD' && !A)) return this.seg('A'); if (S) return;
      if (A) {
        this.wnd = p.win << (this.scaled ? this.peerWs : 0); if (this.wnd > 0 && this.ptimer) { this.net.cancel(this.ptimer); this.ptimer = null; this.probe = 0; }
        if (p.sack) p.sack.forEach(([a, b]) => this.flight.forEach((s) => { if (diff(s.seq, a) >= 0 && diff(add(s.seq, s.len), b) <= 0) s.sacked = true; }));
        const n = diff(p.ack, this.una);
        if (n > 0 && diff(p.ack, this.nxt) <= 0) {
          let acked = 0, rtt = null; while (this.flight.length && diff(add(this.flight[0].seq, this.flight[0].len), p.ack) <= 0) { const s = this.flight.shift(); acked++; if (s.t !== null && !s.re) rtt = this.net.t - s.t; } if (rtt !== null) this.sample(rtt); else if (this.srtt) this.rto = Math.max(200, this.srtt + Math.max(10, 4 * this.rttvar)); this.una = p.ack; this.tries = 0; this.dup = 0;
          if (this.recover !== null && this.recover !== undefined) { if (diff(p.ack, this.recover) >= 0) { this.recover = null; this.cwnd = Math.max(2, this.ssthresh); } else { const s = this.flight.find((x) => !x.sacked && !x.re); if (s && this.flight.some((x) => x.sacked) || s && s === this.flight[0]) this.again(s, 'fast'); } } else { const lost = this.flight.filter((x) => x.lost); lost.slice(0, Math.max(1, Math.floor(this.cwnd))).forEach((s) => this.again(s, 'timer')); this.grow(acked); }
          this.arm(); this.net.emit('cwnd', this);
          if (this.state === 'SYN_RCVD') { this.go('ESTABLISHED'); if (this.onopen) this.onopen(this); }
          if (this.finSent && p.ack === this.nxt) { if (this.state === 'FIN_WAIT_1') this.go('FIN_WAIT_2'); else if (this.state === 'CLOSING') this.wait2(); else if (this.state === 'LAST_ACK') return this.kill(); }
          if (this.onsent) this.onsent();
        } else if (n === 0 && this.flight.length && !p.data && !/F/.test(f)) {
          if (++this.dup === 3 && (this.recover === null || this.recover === undefined)) { const s = this.flight.find((x) => !x.sacked); if (s) { const c = NET.cc && NET.cc[this.cc]; this.ssthresh = Math.max(2, c && c.cut ? c.cut(this) : Math.floor(this.cwnd / 2)); this.recover = this.nxt; this.cwnd = this.ssthresh; this.again(s, 'fast'); this.arm(); this.net.emit('cwnd', this); } }
        }
      }
      if (this.state === 'SYN_RCVD') return;
      const len = p.data.length; let ack = p.probe;
      if (len) { const d = diff(p.seq, this.rnxt); ack = true; if (len > this.window && d >= 0) { this.seg('A'); return; } if (d === 0) this.take(p.data, p.app); else if (d > 0 && !this.ooo.some((o) => o.seq === p.seq)) { this.ooo.push({ seq: p.seq, data: p.data, app: p.app }); this.ooo.sort((x, y) => diff(x.seq, y.seq)); } let o; while (this.ooo.length && diff((o = this.ooo[0]).seq, this.rnxt) <= 0) { this.ooo.shift(); if (diff(o.seq, this.rnxt) === 0) this.take(o.data, o.app); } }
      if (/F/.test(f)) this.finAt = add(p.seq, len);
      if (this.finAt !== undefined && this.finAt === this.rnxt && !this.finGot) { this.finGot = true; this.rnxt = add(this.rnxt, 1); ack = true; if (this.state === 'ESTABLISHED') this.go('CLOSE_WAIT'); else if (this.state === 'FIN_WAIT_1') this.go('CLOSING'); else if (this.state === 'FIN_WAIT_2') { this.seg('A'); this.wait2(); return; } const n = this.sent; this.seg('A'); ack = false; if (this.onend) this.onend(); return this.pump(); }
      if (/F/.test(f) && this.finGot) ack = true;
      const before = this.nxt; this.flush(); this.pump(); if (ack && this.state !== 'CLOSED' && this.nxt === before && !this.acked) this.seg('A'); this.acked = false;
    }
    options(p) { this.scaled = p.ws !== undefined; this.peerWs = p.ws || 0; this.sackOk = !!p.sackOk; if (p.mss) this.mss = Math.min(this.mss, p.mss); }
    take(data, app) { this.rnxt = add(this.rnxt, data.length); this.bytesIn += data.length; this.held += data.length; (this.inq = this.inq || []).push([data, app]); }
    // hand the bytes to the program, unless it is not reading
    flush() { if (!this.reads || !this.inq) return; const q = this.inq; this.inq = null; q.forEach(([d, a]) => { this.held -= d.length; if (this.ondata) this.ondata(d, a); }); }
    read(on) { const shut = this.window < this.mss; this.reads = on; if (on) { this.flush(); if (shut && this.state !== 'CLOSED') this.seg('A', { update: true }); } }
    wait2() { this.go('TIME_WAIT'); this.net.cancel(this.timer); this.timer = null; this.net.after(60000, () => { if (this.state === 'TIME_WAIT') this.kill(); }, true); }
  }
  const blocks = (L) => { const o = []; L.forEach((s) => { const l = o[o.length - 1], e = add(s.seq, s.data.length); if (l && l[1] === s.seq) l[1] = e; else o.push([s.seq, e]); }); return o.slice(0, 3); };

  class Tcp {
    constructor(stack) { this.stack = stack; this.net = stack.net; this.conns = new Map(); this.ports = new Map(); this.half = 0; }
    mtuFor(a) { const r = this.stack.route(a), m = r && r.iface ? r.iface.mtu : 1500; return Math.min(m, this.stack.pmtu.get(a) || 9000); }
    listen(port, fn, o) { if (this.ports.has(port)) return null; const l = Object.assign({ port, fn, addr: null }, o); this.ports.set(port, l); return l; }
    unlisten(port) { this.ports.delete(port); }
    connect(ra, rp, h, o) {
      const s = this.stack, lp = (o && o.lp) || s.ephemeral(), me = s.mine(ra), r = me ? null : s.route(ra), la = (o && o.src) || (me ? ra : r && r.iface && s.source(r.iface, ra.includes(":") ? ra : r.hop || r.via || ra)); const c = new Conn(this, la, lp, ra, rp, h);
      if (!la) { this.net.at(this.net.t, () => { c.state = 'SYN_SENT'; c.kill('Network is unreachable'); }); return c; } if (this.cc) c.cc = this.cc; this.conns.set(c.key, c); c.go('SYN_SENT'); c.syn(false); return c;
    }
    input(i, pkt) {
      const p = pkt.p, c = this.conns.get(p.dp + '|' + pkt.src + '|' + p.sp); if (c && !(c.state === 'TIME_WAIT' && /S/.test(p.flags))) return c.input(p, pkt); if (c) this.conns.delete(c.key);
      const l = this.ports.get(p.dp); if (/R/.test(p.flags)) return;
      if (l && /S/.test(p.flags) && !/A/.test(p.flags) && (!l.addr || l.addr === pkt.dst)) {
        const half = [...this.conns.values()].filter((x) => x.lp === p.dp && x.state === 'SYN_RCVD').length; if (l.backlog && half >= l.backlog) { this.stack.lose(i, pkt, 'the queue of half-open connections is full'); return; }
        const n = new Conn(this, pkt.dst, p.dp, pkt.src, p.sp); if (this.cc) n.cc = this.cc; n.rnxt = add(p.seq, 1); n.options(p); n.wnd = p.win; this.conns.set(n.key, n); n.server = l; if (l.synTries) n.synTries = l.synTries; n.onopen = () => l.fn(n); n.go('SYN_RCVD'); n.syn(true); return;
      }
      // nobody listens here
      const q = /A/.test(p.flags) ? { flags: 'R', seq: p.ack, ack: 0 } : { flags: 'RA', seq: 0, ack: add(p.seq, p.data.length + (/[SF]/.test(p.flags) ? 1 : 0)) }; this.stack.send({ dst: pkt.src, proto: 'tcp', df: true, p: Object.assign({ sp: p.dp, dp: p.sp, win: 0, data: '' }, q) }, { src: pkt.dst });
    }
    icmp(o, p, pkt, why) { const c = this.conns.get(o.p.sp + '|' + o.dst + '|' + o.p.dp); if (!c) return; if (/Frag|too big/.test(why)) { c.mss = p.mtu - (o.v === 4 ? 40 : 60); const F = c.flight.slice(), D = F.filter((s) => s.data).map((s) => s.data).join(''); if (!D) return; c.flight = []; c.nxt = F[0].seq; c.finSent = false; c.out.unshift({ data: D, at: 0, note: F[0].note }); c.pump(); return; } if (c.state === 'SYN_SENT') c.kill(/Port/.test(why) ? 'Connection refused' : /filter|prohib/i.test(why) ? 'No route to host' : /Host|Address/.test(why) ? 'No route to host' : /Net|No route/.test(why) ? 'Network is unreachable' : 'No route to host'); }
    list() { return [...this.conns.values()]; }
  }
  // how the sending window grows once the slow start is over
  NET.cc = {
    reno: { grow: (c, n) => { c.cwnd += n / c.cwnd; }, cut: (c) => Math.floor(c.cwnd / 2) },
    cubic: { grow: (c, n) => { if (!c.wmax) { c.cwnd += n / c.cwnd; return; } const t = (c.net.t - c.epoch) / 1000, K = Math.cbrt(c.wmax * 0.3 / 0.4), want = 0.4 * Math.pow(t - K, 3) + c.wmax; c.cwnd += want > c.cwnd ? Math.min(n / 2, (want - c.cwnd) / c.cwnd * n) : 0.01 * n; }, cut: (c) => { c.wmax = c.cwnd; c.epoch = c.net.t; return Math.floor(c.cwnd * 0.7); } }
  };
  NET.Tcp = Tcp; NET.Conn = Conn; NET.seqDiff = diff;
})();
