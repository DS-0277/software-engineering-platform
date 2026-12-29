/*
 * team.js: the team board. Jobs with needs are given to agents. The board works out when each one starts, what it costs, who waits, and where two of them get in each other's way.
 *
 *   spec: { kind: 'team', task: html, who: [['lead', 'Lead'], ['a', 'Helper 1']], jobs: [{ id: 'find', t: 'Find suppliers', min: 6, tok: 30, need: ['plan'], on: 'price list' (what it changes), only: ['lead'], not: 'maker' (another job whose agent may not do this one) }], brief: 4 (thousand tokens each helper needs before it can begin), pass: 2 (minutes to hand a result to another agent), start: { find: 'lead' } }
 *     tok is in thousands of tokens; $4 per million.
 *   lines for solutions:  give find a      take find      goals: h.end, h.cost, h.tok, h.who(id), h.clash (list), h.done (all jobs given), h.used (agents with work), h.wait
 */
(function (root) {
  'use strict';
  var D = root.DESK, C = ['#17807a', '#c25a22', '#b98512', '#3f7fb3', '#7a4b78', '#5f8a2e'];
  function State(spec) { this.spec = spec; this.at = Object.assign({}, spec.start); }
  State.prototype.job = function (id) { var j = this.spec.jobs.filter(function (x) { return x.id === id; })[0]; if (!j) throw Error('no job ' + id); return j; };
  State.prototype.give = function (id, w) { this.job(id); if (w && !this.spec.who.some(function (x) { return x[0] === w; })) throw Error('no agent ' + w); if (w) this.at[id] = w; else delete this.at[id]; if (this.on) this.on(); };
  State.prototype.do = function (l) { var m = /^(give|take) (\S+)(?: (\S+))?$/.exec(l.trim()); if (!m) throw Error('unknown line'); this.give(m[2], m[1] === 'give' ? m[3] : null); return this; };
  State.prototype.calc = function () {
    var s = this, J = s.spec.jobs.filter(function (j) { return s.at[j.id]; }), T = {}, free = {}, clash = [], tok = 0, left = J.slice(), wait = 0;
    s.spec.jobs.forEach(function (j) { var w = s.at[j.id]; if (!w) return; if (j.only && j.only.indexOf(w) < 0) clash.push('"' + j.t + '" is not a job for ' + s.name(w) + '.'); if (j.not && s.at[j.not] === w) clash.push(s.name(w) + ' would check its own work: "' + j.t + '".'); (j.need || []).forEach(function (n) { if (!s.at[n]) clash.push('"' + j.t + '" waits for "' + s.job(n).t + '", and nobody does that.'); }); });
    while (left.length) { var best = null; left.forEach(function (j) { if ((j.need || []).some(function (n) { return s.at[n] && !T[n]; })) return; var w = s.at[j.id], st = free[w] || 0; (j.need || []).forEach(function (n) { if (T[n]) st = Math.max(st, T[n].end + (T[n].w !== w ? s.spec.pass || 0 : 0)); }); if (!best || st < best.st) best = { j: j, st: st, w: w }; }); if (!best) { clash.push('Two jobs wait for each other.'); break; } wait += best.st - (free[best.w] || 0); T[best.j.id] = { start: best.st, end: best.st + best.j.min, w: best.w }; free[best.w] = best.st + best.j.min; tok += best.j.tok; left.splice(left.indexOf(best.j), 1); }
    var used = Object.keys(free); tok += used.filter(function (w) { return w !== s.spec.who[0][0]; }).length * (s.spec.brief || 0);
    J.forEach(function (a, i) { J.slice(i + 1).forEach(function (b) { var x = T[a.id], y = T[b.id]; if (a.on && a.on === b.on && x && y && x.w !== y.w && x.start < y.end && y.start < x.end) clash.push('"' + a.t + '" and "' + b.t + '" both change the ' + a.on + ' at the same time.'); }); });
    return { T: T, end: Math.max.apply(null, [0].concat(Object.keys(T).map(function (k) { return T[k].end; }))), tok: tok, cost: tok * 4 / 1000, clash: clash, used: used.length, wait: wait, done: J.length === s.spec.jobs.length };
  };
  State.prototype.name = function (w) { return (this.spec.who.filter(function (x) { return x[0] === w; })[0] || ['', w])[1]; };
  function helpers(s) { var r = s.calc(); r.who = function (id) { return s.at[id]; }; return r; }
  function view(host, s, spec) {
    var el = D.el, list = el('div', { class: 'tm-l' }), time = el('div', { class: 'tm-t' }), say = el('div', { class: 'sf-r', 'aria-live': 'polite' }), col = {}; spec.who.forEach(function (w, i) { col[w[0]] = C[i % C.length]; }); if (spec.task) host.appendChild(el('div', { class: 'ag-task', html: spec.task })); host.appendChild(list); host.appendChild(time); host.appendChild(say);
    function show() {
      var r = s.calc(); list.replaceChildren(); spec.jobs.forEach(function (j) { list.appendChild(el('div', { class: 'tm-j', style: '--c:' + (col[s.at[j.id]] || '#b89c70') }, [el('div', {}, [el('b', { text: j.t }), el('small', { text: j.min + ' min, ' + j.tok + 'K tokens' + (j.need && j.need.length ? '. Needs: ' + j.need.map(function (n) { return s.job(n).t; }).join(', ') : '') + (j.on ? '. Changes the ' + j.on : '') })]), D.select([['', 'nobody yet']].concat(spec.who), s.at[j.id] || '', function (v) { s.give(j.id, v); show(); }, { 'aria-label': 'Who does: ' + j.t })])); });
      time.replaceChildren(); spec.who.forEach(function (w) { var tr = el('div', { class: 'tm-tr' }); spec.jobs.forEach(function (j) { var t = r.T[j.id]; if (t && t.w === w[0]) tr.appendChild(el('i', { style: 'left:' + t.start / Math.max(r.end, 1) * 100 + '%;width:' + j.min / Math.max(r.end, 1) * 100 + '%;background:' + col[w[0]], title: j.t + ': minute ' + t.start + ' to ' + t.end })); }); time.appendChild(el('div', { class: 'tm-r' }, [el('b', { text: w[1] }), tr])); });
      say.className = 'sf-r ' + (r.clash.length ? 'bad' : r.done ? 'good' : ''); say.innerHTML = (r.clash.length ? '<b>Flow broken.</b> ' + r.clash[0] : '<b>' + (r.done ? 'Finished after ' + r.end + ' minutes.' : 'Give every job to somebody.') + '</b>') + '<p>' + r.end + ' min, ' + r.tok + 'K tokens, about $' + r.cost.toFixed(2) + '. Waiting time of the agents: ' + r.wait + ' min.</p>';
    }
    show(); return { show: show };
  }
  D.kind('team', { build: function (spec) { return new State(spec); }, helpers: helpers, view: view });
})(typeof window !== 'undefined' ? window : globalThis);
