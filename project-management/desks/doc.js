/*
 * doc.js: the document desk. The learner fills the parts of a document; every part has facts and rules that a machine can check honestly. Style is left to the checklist and the model answer.
 *
 *   spec: { kind: 'doc', title: 'Project charter', facts: html shown beside the page (notes, mails), parts: [{ id: 'goal', label: 'Goal', hint: 'One sentence', rows: 3, start: 'text that stands there already', need: [[rule, 'What the part needs']] }], check: ['things only a person can judge'] }
 *     rules: a list of words (one of them is enough, small and capital letters don't matter), a function (text, all) { return true; }, or { min: 5, max: 40 } (words), { not: ['asap'] }, { number: true }, { date: true }, { money: true }, { all: ['words', 'that must all be there'] }
 *   lines for solutions:  goal: Text of the part. A line that starts with + goes on in a new line of the same part.
 *   goals: h.ok('goal'), h.all, h.text('goal')         without goals of its own the desk has one goal for every part
 */
(function (root) {
  'use strict';
  var D = root.DESK || require('../../data-analytics/desk.js');
  function words(t) { return (t.match(/[\p{L}\p{N}$%][\p{L}\p{N}'’.,:%$-]*/gu) || []).length; }
  function has(t, w) { var i = t.toLowerCase().indexOf(w.toLowerCase()); return i >= 0; }
  function test(rule, t, all) {
    if (typeof rule === 'function') return !!rule(t, all); if (Array.isArray(rule)) return rule.some(function (w) { return has(t, w); }); var n = words(t);
    if (rule.min && n < rule.min) return false; if (rule.max && (n > rule.max || !n)) return false; if (rule.not && (!n || rule.not.some(function (w) { return new RegExp('(^|[^\\p{L}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!\\p{L})', 'iu').test(t); }))) return false;
    if (rule.number && !/\d/.test(t)) return false; if (rule.money && !/\$\s?\d|\d\s?(dollars|k\b)/i.test(t)) return false; if (rule.date && !/\b\d{1,2}\.? (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)|(Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}|\d{4}-\d\d-\d\d|\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/i.test(t)) return false; if (rule.all && !rule.all.every(function (w) { return Array.isArray(w) ? w.some(function (x) { return has(t, x); }) : has(t, w); })) return false; return true;
  }
  function State(spec) { var s = this; this.spec = spec; this.v = {}; spec.parts.forEach(function (p) { s.v[p.id] = p.start || ''; }); this.last = null; }
  State.prototype.report = function (p) { var s = this; return p.need.map(function (n) { return [test(n[0], s.v[p.id], s.v), n[1]]; }); };
  State.prototype.ok = function (id) { var p = this.spec.parts.find(function (x) { return x.id === id; }); if (!p) throw Error('no part ' + id); return this.report(p).every(function (r) { return r[0]; }); };
  State.prototype.do = function (l) { if (l.trim()[0] === '+' && this.last) this.v[this.last] += '\n' + l.trim().slice(1).trim(); else { var m = /^(\w+):\s*(.*)$/.exec(l.trim()); if (!m || !(m[1] in this.v)) throw Error('no part in "' + l + '"'); this.v[m[1]] = m[2]; this.last = m[1]; } if (this.on) this.on(); return this; };
  function helpers(s) { return { ok: function (id) { return s.ok(id); }, all: s.spec.parts.every(function (p) { return s.ok(p.id); }), text: function (id) { return s.v[id]; }, words: function (id) { return words(s.v[id]); } }; }
  function view(host, s, spec) {
    var el = D.el, rows = []; function part(p) { var need = el('ul', { class: 'dc-need' }), ta = el('textarea', { class: 'dc-t', rows: p.rows || 3, placeholder: p.hint || '', 'aria-label': p.label, oninput: function () { s.v[p.id] = ta.value; show(); if (s.on) s.on(); } }); ta.value = s.v[p.id]; function show() { var L = s.report(p); need.replaceChildren.apply(need, L.map(function (r) { return el('li', { class: r[0] ? 'ok' : '', html: r[1] }); })); } show(); rows.push(function () { ta.value = s.v[p.id]; show(); }); return el('div', { class: 'dc-part' }, [el('label', { text: p.label }), ta, need]); }
    host.appendChild(el('div', { class: 'dc' }, [spec.facts ? el('div', { class: 'dc-facts', html: spec.facts }) : null, el('div', { class: 'dc-page' }, [el('h4', { text: spec.title })].concat(spec.parts.map(part))), spec.check ? el('div', { class: 'dc-self' }, [el('b', { text: 'Only you can judge this' }), el('ul', {}, spec.check.map(function (c) { return el('li', {}, [el('label', { class: 'dk-check' }, [el('input', { type: 'checkbox' }), el('span', { html: c })])]); }))]) : null])); return { show: function () { rows.forEach(function (f) { f(); }); } };
  }
  D.kind('doc', { build: function (spec) { if (!spec.goals || !spec.goals.length) spec.goals = spec.parts.map(function (p) { return { t: spec.goalText ? spec.goalText.replace('{}', p.label) : '<b>' + p.label + '</b> has everything it needs', keep: true, f: function (s) { return s.ok(p.id); } }; }); return new State(spec); }, helpers: helpers, view: view }); root.DOCTEST = test;
})(typeof window !== 'undefined' ? window : globalThis);
