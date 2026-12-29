/*
 * runview.js: draws the runs of an agent, tables and bars.
 *
 *   RUNVIEW.draw('run' | 'table' | 'bars', data)          what show(), table() and bars() of the practice kit hand over
 *   RUNVIEW.parse(text) -> items                          a run written by hand, one step per line:
 *       user: text     say: text     call: find_customer {"name": "Noor"}     result: text     error: text     rules: text     note: text (a remark beside the run)     event: text     other name: text (another agent)
 *   RUNVIEW.row(item, tag) -> element
 */
(function (root) {
  'use strict';
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  var ICON = { user: ['Customer', 'rv-user'], say: ['Agent', 'rv-say'], call: ['Tool call', 'rv-call'], result: ['Result', 'rv-res'], error: ['Error', 'rv-err'], rules: ['Rules', 'rv-rules'], note: ['Note', 'rv-note'], event: ['Event', 'rv-event'] };
  function parse(text) {
    return text.replace(/\s+$/, '').split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      var m = /^([^:]{1,24}): (.*)$/.exec(l); if (!m) throw Error('run line: ' + l); return ICON[m[1]] ? { k: m[1], t: m[2].replace(/\\n/g, '\n') } : { k: 'other', who: m[1], t: m[2].replace(/\\n/g, '\n') };
    });
  }
  function args(i) { return Object.keys(i || {}).map(function (k) { return k + ': ' + (typeof i[k] === 'string' ? '"' + i[k] + '"' : JSON.stringify(i[k])); }).join(', '); }
  function items(messages) {
    var out = [];
    messages.forEach(function (m) {
      if (m.role === 'user') out.push({ k: 'user', t: String(m.content) });
      else if (m.role === 'assistant') { if (m.content) out.push({ k: 'say', t: String(m.content) }); (m.calls || []).forEach(function (c) { out.push({ k: 'call', t: c.name + '(' + args(c.input) + ')' }); }); }
      else if (m.role === 'tool') out.push({ k: m.error ? 'error' : 'result', t: String(m.content) });
      else out.push({ k: 'other', who: m.role, t: String(m.content) });
    });
    return out;
  }
  function row(x, tag) { var i = ICON[x.k] || [x.who, 'rv-other'], r = el(tag || 'div', 'rv-i ' + i[1]); r.appendChild(el('b', '', i[0])); r.appendChild(el('span', '', x.t)); return r; }
  function run(d) {
    var box = el('div', 'rv'); if (d.title) box.appendChild(el('div', 'rv-t', d.title)); items(d.items || []).forEach(function (x) { box.appendChild(row(x)); });
    if (d.steps) box.appendChild(el('div', 'rv-foot', 'End: ' + (d.end === 'limit' ? 'stopped at the limit' : 'answer') + ' · ' + d.steps + (d.steps === 1 ? ' step' : ' steps') + ' · ' + Number(d.tokens).toLocaleString('en-US') + ' tokens · $' + Number(d.cost).toFixed(4)));
    return box;
  }
  function table(d) {
    var w = el('div', 'result-grid rv-table'), t = el('table'), h = el('tr'), b = el('tbody'); d.columns.forEach(function (c) { h.appendChild(el('th', '', c)); }); var hd = el('thead'); hd.appendChild(h); t.appendChild(hd);
    d.rows.forEach(function (r) { var tr = el('tr'); r.forEach(function (v) { tr.appendChild(el('td', typeof v === 'number' ? 'num' : '', v === null ? '' : typeof v === 'number' && !Number.isInteger(v) ? String(Number(v.toPrecision(6))) : String(v))); }); b.appendChild(tr); }); t.appendChild(b); w.appendChild(t); return w;
  }
  function bars(d) {
    var box = el('div', 'rv-bars'); if (d.title) box.appendChild(el('div', 'rv-t', d.title));
    d.rows.forEach(function (r) { var l = el('div', 'rv-b'), tr = el('div', 'rv-tr'), i = el('i'); i.style.width = Math.max(0, Math.min(1, r[1])) * 100 + '%'; tr.appendChild(i); l.appendChild(el('span', '', r[0])); l.appendChild(tr); l.appendChild(el('b', '', Math.round(r[1] * 100) + '%')); box.appendChild(l); }); return box;
  }
  root.RUNVIEW = { parse: parse, items: items, row: row, draw: function (k, d) { return k === 'run' ? run(d) : k === 'table' ? table(d) : k === 'bars' ? bars(d) : null; } };
})(typeof window !== 'undefined' ? window : globalThis);
