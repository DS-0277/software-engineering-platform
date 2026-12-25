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
      this.mss = Math.min(1460, tcp.mtuFor(ra) - (ip.v(ra) === 4 ? 40 : 60)); if (!(o && o.rcvBuf)) this.rcvBuf = tcp.rmem[1]; this.delivered = 0; this.iss = Math.floor(this.net.rand() * W); this.una = this.nxt = this.iss;
    }
    get key() { return this.lp + '|' + this.ra + '|' + this.rp; }
    get inflight() { return this.flight.reduce((a, s) => a + (s.sacked || s.lost ? 0 : s.len), 0); }
    get window() { return Math.max(0, this.rcvBuf - this.held); }
    go(s) { this.state = s; if (this.onstate) this.onstate(s); this.net.emit('tcp', this); }
    seg(flags, more) { const p = Object.assign({ sp: this.lp, dp: this.rp, seq: this.nxt, ack: /A/.test(flags) ? this.rnxt : 0, flags, win: /S/.test(flags) ? Math.min(65535, this.window) : this.window >> this.useWs, wscale: /S/.test(flags) ? 0 : this.useWs, data: '' }, more); if (this.ooo.length && this.sackOk && /A/.test(flags)) { p.sack = blocks(this.ooo); while (p.sack.length && p.data.length + 4 + 8 * p.sack.length > this.mss) p.sack.pop(); if (!p.sack.length) delete p.sack; } this.sent = this.net.t; this.tcp.stack.send({ dst: this.ra, proto: 'tcp', p, df: true, tos: this.tos || 0 }, { src: this.la }); }
    get useWs() { return this.scaled ? this.ws : 0; }
    syn(ack) { const o = { mss: this.mss, sackOk: true, ws: this.ws, seq: this.iss }; this.flight = [{ seq: this.iss, len: 1, syn: true, t: this.net.t }]; this.nxt = this.iss; this.seg(ack ? 'SA' : 'S', o); this.nxt = add(this.iss, 1); this.arm(); }
    send(data, note) { if (/CLOSED|LAST|FIN|CLOSING|TIME/.test(this.state) || this.finq) return false; this.out.push({ data, note, at: 0 }); this.pump(); return true; }
    get waiting() { return this.out.reduce((a, b) => a + b.data.length - b.at, 0); }
    // as much as the receiver's window and the network's window allow
    pump() {
      if (!/ESTABLISHED|CLOSE_WAIT/.test(this.state)) return; if (this.pace && this.flight.some((x) => x.lost)) return;
      let pipe = this.inflight; this.limited = false;
      while (this.out.length) {
        const prr = this.rec && !this.pace, far = prr ? this.may : Math.floor(this.cwnd) * this.mss - pipe, room = Math.min(this.wnd - diff(this.nxt, this.una), far); const b = this.out[0], left = b.data.length - b.at; if (!left) { this.out.shift(); continue; }
        const want = Math.min(this.mss, left); if (room < want) { this.limited = far < want; if (this.wnd - diff(this.nxt, this.una) < want && !this.flight.length) this.persist(); break; }
        if (this.pace) { const now = this.net.t; if (this.hold()) { this.limited = true; break; } this.nextAt = Math.max(now, this.nextAt || 0) + want / this.pace; }
        const data = b.data.substr(b.at, want), s = { seq: this.nxt, len: want, data, note: b.note && b.at === 0 ? b.note : b.note ? { more: b.note.proto || true } : null, t: this.net.t, d0: this.delivered }; pipe += want; if (prr) { this.may -= want; this.prrOut += want; } b.at += want; if (b.at >= b.data.length) this.out.shift(); this.flight.push(s); this.bytesOut += want; this.seg(this.out.length ? 'A' : 'PA', { data, app: s.note }); this.nxt = add(this.nxt, want); if (!this.timer) this.arm();
      }
      if (this.finq && !this.out.length && !this.finSent) this.fin();
    }
    // a method that paces its packets waits here for the next departure
    hold() { const now = this.net.t; if (!this.pace || !(this.nextAt > now + 1e-6)) return false; if (!this.gate) this.gate = this.net.after(this.nextAt - now, () => { this.gate = null; if (this.state === 'CLOSED') return; this.resend(); this.pump(); }, true); return true; }
    persist() { if (this.ptimer) return; this.probe = Math.min((this.probe || 500) * 2, 60000); this.ptimer = this.net.after(this.probe, () => { this.ptimer = null; if (this.state === 'CLOSED' || this.flight.length || !this.out.length) return; if (this.wnd > 0) { const b = this.out[0], w = Math.min(this.wnd, this.mss, b.data.length - b.at), d = b.data.substr(b.at, w); b.at += w; if (b.at >= b.data.length) this.out.shift(); this.flight.push({ seq: this.nxt, len: w, data: d, note: null, t: this.net.t, d0: this.delivered }); this.bytesOut += w; this.seg('PA', { data: d }); this.nxt = add(this.nxt, w); return this.arm(); } this.seg('A', { seq: add(this.nxt, -1), probe: true }); this.persist(); }, true); }
    close() { if (this.finq || this.state === 'CLOSED') return; if (/SYN/.test(this.state)) return this.kill(); this.finq = true; if (!this.out.length) this.fin(); }
    fin() { this.finSent = true; this.flight.push({ seq: this.nxt, len: 1, fin: true, t: this.net.t }); this.seg('FA'); this.nxt = add(this.nxt, 1); this.go(this.state === 'CLOSE_WAIT' ? 'LAST_ACK' : 'FIN_WAIT_1'); this.arm(); }
    abort() { if (this.state !== 'CLOSED') this.seg('RA'); this.kill(); }
    kill(why) { this.net.cancel(this.timer); this.net.cancel(this.ptimer); this.net.cancel(this.gate); this.timer = null; const was = this.state; this.go('CLOSED'); this.tcp.conns.delete(this.key); if (why) { this.why = why; if (/SYN_SENT/.test(was) ? this.onfail : this.onreset) (/SYN_SENT/.test(was) ? this.onfail : this.onreset)(why); else if (this.onfail) this.onfail(why); } }
    arm() { this.net.cancel(this.timer); this.timer = this.flight.length ? this.net.after(this.rto, () => this.timeout(), true) : null; }
    timeout() {
      this.timer = null; const s = this.flight.find((x) => !x.sacked); if (!s) return; const syn = /SYN/.test(this.state);
      if (++this.tries > (syn ? (this.synTries || 3) : 8)) return this.kill('Connection timed out');
      this.rto = Math.min(this.rto * 2, 60000); if (!syn) { this.ssthresh = Math.max(2, Math.floor(this.inflight / this.mss / 2)); this.cwnd = 1; this.dup = 0; this.recover = null; this.flight.forEach((x) => { if (!x.sacked) x.lost = true; }); }
      this.again(s, 'timer'); this.arm(); this.net.emit('cwnd', this);
    }
    again(s, why) { this.re++; s.lost = false; s.re = why; const keep = this.nxt; s.t = null; s.rt = this.net.t; this.nxt = s.seq; if (s.syn) this.seg(this.state === 'SYN_RCVD' ? 'SA' : 'S', { mss: this.mss, sackOk: true, ws: this.ws, re: why }); else if (s.fin) this.seg('FA', { re: why }); else this.seg('PA', { data: s.data, app: s.note, re: why }); this.nxt = keep; }
    sample(ms) { if (!this.srtt) { this.srtt = ms; this.rttvar = ms / 2; } else { this.rttvar = 0.75 * this.rttvar + 0.25 * Math.abs(this.srtt - ms); this.srtt = 0.875 * this.srtt + 0.125 * ms; } this.minRtt = Math.min(this.minRtt || 1e9, ms); this.rto = Math.max(200, this.srtt + Math.max(10, 4 * this.rttvar)); }
    // which segments are lost? Three later ones have arrived, or one that was sent clearly later (this is how SACK and RACK do it)
    find() { let above = 0, k = 0; const F = this.flight, slack = (this.minRtt || 0) / 4 + 1; for (let i = F.length - 1; i >= 0; i--) { const s = F[i]; if (s.sacked) { above++; continue; } if (s.lost) { k++; continue; } if ((!s.re && above >= 3) || (above && (s.re ? s.rt : s.t) < this.newest - slack)) { s.lost = true; k++; } } return k; }
    get rec() { return this.recover !== null && this.recover !== undefined; }
    // during a repair, only so much may leave as the others have confirmed, a little less even (proportional rate reduction)
    prr(newly) { this.prrIn += newly; const pipe = this.inflight, goal = this.ssthresh * this.mss; this.may = Math.max(0, pipe > goal ? Math.ceil(this.prrIn * goal / this.prrAt) - this.prrOut : Math.min(goal - pipe, Math.max(this.prrIn - this.prrOut, newly) + this.mss)); }
    // send the lost ones again, as far as the window of the network allows; the first one always goes
    resend(first) { if (!this.flight.length) return; let pipe = this.inflight; const top = Math.max(1, Math.floor(this.cwnd)) * this.mss; for (const s of this.flight) { if (!s.lost || s.sacked) continue; const prr = this.rec && !this.pace; if (!first && (prr ? this.may < s.len : pipe + s.len > top)) break; if (!first && this.hold()) break; if (prr) { this.may -= s.len; this.prrOut += s.len; } first = false; if (this.pace) this.nextAt = Math.max(this.net.t, this.nextAt || 0) + s.len / this.pace; this.again(s, this.recover === null || this.recover === undefined ? 'timer' : 'fast'); pipe += s.len; } }
    grow(n) { const c = NET.cc && NET.cc[this.cc]; if (c && c.onack) return; if (!this.limited) return; if (this.cwnd < this.ssthresh) this.cwnd += n; else if (c) c.grow(this, n); else this.cwnd += n / this.cwnd; }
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
        let last = null, rtt = null, news = false; const had = this.delivered; const got = (s) => { this.delivered += s.len; const at = s.re ? s.rt : s.t; if (at > (this.newest || 0)) this.newest = at; if (!s.re && s.t !== null) { last = s; rtt = this.net.t - s.t; } }, cc = NET.cc[this.cc];
        if (p.sack) p.sack.forEach(([a, b]) => this.flight.forEach((s) => { if (!s.sacked && diff(s.seq, a) >= 0 && diff(add(s.seq, s.len), b) <= 0) { s.sacked = true; news = true; got(s); } }));
        const n = diff(p.ack, this.una);
        if (n > 0 && diff(p.ack, this.nxt) <= 0) {
          let acked = 0; while (this.flight.length && diff(add(this.flight[0].seq, this.flight[0].len), p.ack) <= 0) { const s = this.flight.shift(); acked++; if (!s.sacked) got(s); }
          if (rtt !== null) this.sample(rtt); else if (this.srtt) this.rto = Math.max(200, this.srtt + Math.max(10, 4 * this.rttvar)); this.una = p.ack; this.tries = 0; this.dup = 0; const rec = this.rec;
          if (rec && diff(p.ack, this.recover) >= 0) { this.recover = null; this.cwnd = Math.max(2, this.ssthresh); } else if (rec) { this.find(); const s = this.flight[0]; if (s && !s.re && !this.flight.some((x) => x.sacked)) s.lost = true; } else this.grow(acked);
          if (cc && cc.onack) cc.onack(this, last, rtt);
          if (this.rec) this.prr(this.delivered - had); this.resend(); this.arm(); this.net.emit('cwnd', this);
          if (this.state === 'SYN_RCVD') { this.go('ESTABLISHED'); if (this.onopen) this.onopen(this); }
          if (this.finSent && p.ack === this.nxt) { if (this.state === 'FIN_WAIT_1') this.go('FIN_WAIT_2'); else if (this.state === 'CLOSING') this.wait2(); else if (this.state === 'LAST_ACK') return this.kill(); }
          if (this.onsent) this.onsent();
        } else if (n === 0 && this.flight.length && !p.data && !/F/.test(f)) {
          const rec = this.rec; if (rtt !== null && news) this.minRtt = Math.min(this.minRtt || 1e9, rtt); this.dup++; const k = this.find();
          if (!rec && (this.dup === 3 || k)) { const s = this.flight.find((x) => !x.sacked); if (s) { s.lost = true; this.ssthresh = Math.max(2, cc && cc.cut ? cc.cut(this) : Math.floor(this.cwnd / 2)); this.recover = this.nxt; this.prrAt = Math.max(this.mss, diff(this.nxt, this.una)); this.prrIn = this.prrOut = 0; this.cwnd = this.ssthresh; this.prr(this.delivered - had); this.resend(true); this.arm(); this.net.emit('cwnd', this); } } else if (rec) { if (cc && cc.onack && news) cc.onack(this, last, rtt); this.prr(this.delivered - had); this.resend(); }
        }
      }
      if (this.state === 'SYN_RCVD') return;
      const len = p.data.length; let ack = p.probe;
      if (len) { const d = diff(p.seq, this.rnxt); ack = true; if (len > this.window && d >= 0) { this.seg('A'); return; } if (d === 0) this.take(p.data, p.app); else if (d > 0 && !this.ooo.some((o) => o.seq === p.seq)) { this.ooo.push({ no: this.oooNo = (this.oooNo || 0) + 1, seq: p.seq, data: p.data, app: p.app }); this.ooo.sort((x, y) => diff(x.seq, y.seq)); } let o; while (this.ooo.length && diff((o = this.ooo[0]).seq, this.rnxt) <= 0) { this.ooo.shift(); if (diff(o.seq, this.rnxt) === 0) this.take(o.data, o.app); } if (this.onheld) { this.onheld(); if (this.state === 'CLOSED') return; } }
      if (/F/.test(f)) this.finAt = add(p.seq, len);
      if (this.finAt !== undefined && this.finAt === this.rnxt && !this.finGot) { this.finGot = true; this.rnxt = add(this.rnxt, 1); ack = true; if (this.state === 'ESTABLISHED') this.go('CLOSE_WAIT'); else if (this.state === 'FIN_WAIT_1') this.go('CLOSING'); else if (this.state === 'FIN_WAIT_2') { this.seg('A'); this.wait2(); return; } const n = this.sent; this.seg('A'); ack = false; if (this.onend) this.onend(); return this.pump(); }
      if (/F/.test(f) && this.finGot) ack = true;
      const before = this.nxt; this.flush(); this.pump(); if (ack && this.state !== 'CLOSED' && this.nxt === before && !this.acked) this.seg('A'); this.acked = false;
    }
    options(p) { this.scaled = p.ws !== undefined; this.peerWs = p.ws || 0; this.sackOk = !!p.sackOk; if (p.mss) this.mss = Math.min(this.mss, p.mss); }
    take(data, app) { this.rnxt = add(this.rnxt, data.length); this.bytesIn += data.length; this.held += data.length; (this.inq = this.inq || []).push([data, app]); }
    // hand the bytes to the program, unless it is not reading
    flush() { if (!this.reads || !this.inq) return; const q = this.inq; this.inq = null; let n = 0; q.forEach(([d, a]) => { this.held -= d.length; n += d.length; if (this.ondata) this.ondata(d, a); }); this.tune(n); }
    // the receive buffer grows while the program keeps up (up to the third number of tcp_rmem)
    tune(n) { this.eaten = (this.eaten || 0) + n; if (this.eaten < this.rcvBuf || this.rcvBuf >= this.tcp.rmem[2]) return; this.rcvBuf = Math.min(this.tcp.rmem[2], this.rcvBuf * 2); this.eaten = 0; }
    // a program that reads slowly: it takes n bytes now
    consume(n) { const was = this.window; let took = 0; while (this.inq && this.inq.length && took < n) { const [d, a] = this.inq[0], k = Math.min(d.length, n - took); took += k; this.held -= k; if (this.ondata) this.ondata(d.slice(0, k), a); if (k === d.length) this.inq.shift(); else this.inq[0][0] = d.slice(k); } if (took && was < this.mss && this.state !== 'CLOSED') { if (this.window >= Math.min(this.mss * 2, this.rcvBuf / 2)) this.seg('A', { update: true }); } return took; }
    read(on) { const shut = this.window < this.mss; this.reads = on; if (on) { this.flush(); if (shut && this.state !== 'CLOSED') this.seg('A', { update: true }); } }
    wait2() { this.go('TIME_WAIT'); this.net.cancel(this.timer); this.timer = null; this.net.after(60000, () => { if (this.state === 'TIME_WAIT') this.kill(); }, true); }
  }
  // what has arrived beyond a hole, in blocks: the block with the newest packet comes first, and at most three fit
  const blocks = (L) => { const o = []; L.forEach((s) => { const l = o[o.length - 1], e = add(s.seq, s.data.length); if (l && l[1] === s.seq) { l[1] = e; l[2] = Math.max(l[2], s.no); } else o.push([s.seq, e, s.no]); }); return o.sort((a, b) => b[2] - a[2]).slice(0, 3).map((x) => [x[0], x[1]]); };

  class Tcp {
    constructor(stack) { this.stack = stack; this.net = stack.net; this.conns = new Map(); this.ports = new Map(); this.half = 0; this.rmem = [4096, 65535, 6291456]; }
    mtuFor(a) { const r = this.stack.route(a), m = r && r.iface ? r.iface.mtu : 1500; return Math.min(m, this.stack.pmtu.get(a) || 9000); }
    listen(port, fn, o) { if (this.ports.has(port)) return null; const l = Object.assign({ port, fn, addr: null }, o); this.ports.set(port, l); return l; }
    unlisten(port) { this.ports.delete(port); }
    connect(ra, rp, h, o) {
      const s = this.stack, lp = (o && o.lp) || s.ephemeral(), me = s.mine(ra), r = me ? null : s.route(ra), la = (o && o.src) || (me ? ra : r && r.iface && s.source(r.iface, ra.includes(":") ? ra : r.hop || r.via || ra)); const c = new Conn(this, la, lp, ra, rp, h);
      if (!la) { this.net.at(this.net.t, () => { c.state = 'SYN_SENT'; c.kill('Network is unreachable'); }); return c; } if (this.cc && !(h && h.cc)) c.cc = this.cc; this.conns.set(c.key, c); c.go('SYN_SENT'); c.syn(false); return c;
    }
    input(i, pkt) {
      const p = pkt.p, c = this.conns.get(p.dp + '|' + pkt.src + '|' + p.sp); if (c && !(c.state === 'TIME_WAIT' && /S/.test(p.flags))) return c.input(p, pkt); if (c) this.conns.delete(c.key);
      const l = this.ports.get(p.dp); if (/R/.test(p.flags)) return;
      if (l && /S/.test(p.flags) && !/A/.test(p.flags) && (!l.addr || l.addr === pkt.dst)) {
        const half = [...this.conns.values()].filter((x) => x.lp === p.dp && x.state === 'SYN_RCVD').length; const most = this.maxHalf || l.backlog, over = most && half >= most; if (over && this.cookies === false || l.full && l.full()) { this.stack.lose(i, pkt, 'the queue of half-open connections is full'); return; }
        const n = new Conn(this, pkt.dst, p.dp, pkt.src, p.sp); if (this.cc) n.cc = this.cc; n.rnxt = add(p.seq, 1); n.options(p); n.wnd = p.win; this.conns.set(n.key, n); n.server = l; if (l.synTries) n.synTries = l.synTries; n.onopen = () => l.fn(n); n.go('SYN_RCVD'); n.syn(true); if (over) this.net.after(3000, () => { if (n.state === 'SYN_RCVD') { this.net.cancel(n.timer); this.conns.delete(n.key); } }, true); /* a SYN cookie: nothing is kept in memory */ return;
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
    cubic: { grow: (c, n) => { if (!c.wmax) { c.cwnd += n / c.cwnd; return; } const t = (c.net.t - c.epoch) / 1000, K = Math.cbrt(c.wmax * 0.3 / 0.4), easy = c.wmax * 0.7 + 0.53 * t * 1000 / Math.max(1, c.srtt), want = Math.max(easy, 0.4 * Math.pow(t - K, 3) + c.wmax); c.cwnd += want > c.cwnd ? Math.min(n / 2, (want - c.cwnd) / c.cwnd * n) : 0.01 * n / c.cwnd; }, cut: (c) => { c.wmax = c.cwnd; c.epoch = c.net.t; return Math.floor(c.cwnd * 0.7); } },
    // BBR measures the speed of the narrowest place and the shortest round trip, and paces its packets to exactly that
    bbr: {
      cut: (c) => Math.floor(c.cwnd),
      onack(c, seg, rtt) {
        const t = c.net.t, B = c.bbr || (c.bbr = { mode: 'startup', bw: [], round: 0, next: 0, full: 0, still: 0, rtt: 1e9, rttAt: t, phase: 0, phaseAt: t });
        if (rtt !== null && (rtt <= B.rtt || t - B.rttAt > 10000)) { B.rtt = rtt; B.rttAt = t; if (B.mode === 'rtt') B.mode = 'probe'; }
        if (!seg) return; const at = seg.t, speed = (c.delivered - seg.d0) / Math.max(0.01, t - at); let turn = false; if (seg.d0 >= B.next) { B.round++; B.next = c.delivered; turn = true; }
        const top = () => B.bw.reduce((a, x) => Math.max(a, x[1]), 0); if (c.limited || speed > top()) B.bw.push([B.round, speed]); B.bw = B.bw.filter((x) => x[0] > B.round - 10); const bw = top() || speed, bdp = bw * B.rtt;
        if (B.mode === 'startup' && turn) { if (bw > B.full * 1.25) { B.full = bw; B.still = 0; } else if (++B.still >= 3) B.mode = 'drain'; } if (B.mode === 'drain' && c.inflight <= bdp) { B.mode = 'probe'; B.phaseAt = t; B.phase = 2; }
        if (B.mode === 'probe' && t - B.phaseAt > B.rtt) { B.phase = (B.phase + 1) % 8; B.phaseAt = t; } if (B.mode === 'probe' && t - B.rttAt > 9800) { B.mode = 'rtt'; B.until = t + 200 + B.rtt; } if (B.mode === 'rtt' && t > B.until) { B.mode = 'probe'; B.rttAt = t; }
        const g = B.mode === 'startup' ? 2.89 : B.mode === 'drain' ? 0.35 : B.mode === 'rtt' ? 1 : [1.25, 0.75, 1, 1, 1, 1, 1, 1][B.phase];
        c.pace = bw * g; c.cwnd = B.mode === 'rtt' ? 4 : Math.max(4, Math.ceil(bdp * (B.mode === 'startup' ? 2.89 : 2) / c.mss)); c.ssthresh = c.cwnd;
      }
    }
  };
  NET.Tcp = Tcp; NET.Conn = Conn; NET.seqDiff = diff;
})();
