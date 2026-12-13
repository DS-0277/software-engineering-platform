/*
 * design-kit/exercises.js — the exercise kinds for the architecture and system design courses.
 * app.js hands any exercise or project whose `kind` is listed in window.EXERCISE_KINDS to the function here.
 *
 *   EXERCISE_KINDS[kind](ex, body, ui)
 *     ex    the exercise from the lesson file
 *     body  the element to fill (the card, its title and its instructions are already drawn)
 *     ui    { isDone(), markDone(), draft(), setDraft(v), successLink(), stateOf(id), markIdDone(id) }
 *
 * Kinds
 *   design    draw a design on the canvas; "Check my design" scores it against ex.rubric (DK.checkDesign)
 *   sim       tune settings (ex.controls) until a simulation meets ex.targets
 *   estimate  a back-of-the-envelope number, accepted within a range
 *   scenario  type 'choice' (pick one), 'order' (put steps in order) or 'sort' (sort cards into groups)
 *   decision  write an ADR or design note, tick a checklist, then compare with a model answer
 *   steps     a project made of several of the above, done when every step is done
 */
(function () {
  'use strict';
  var DK = window.DK;
  var K = window.EXERCISE_KINDS = window.EXERCISE_KINDS || {};

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function shuffled(list, seed) {
    var R = DK.rng(hash(seed)), a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R.next() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    // never hand out the answer already in order
    if (a.length > 1 && a.every(function (x, i) { return x === list[i]; })) a.push(a.shift());
    return a;
  }
  function banner(ok, text) { return el('div', { class: 'banner ' + (ok ? 'ok' : 'no'), text: text }); }
  function hintRow(ex, extra) {
    var hint = el('div', { class: 'hint-box', html: '<b>Hint:</b> ' + (ex.hint || 'Re-read the lesson section this is about.') });
    hint.hidden = true;
    var btn = el('button', { type: 'button', class: 'btn small', text: 'Hint', onclick: function () { hint.hidden = !hint.hidden; btn.textContent = hint.hidden ? 'Hint' : 'Hide hint'; } });
    return { btn: btn, box: hint };
  }

  /* ------------------------------------------------------------------ design */
  K.design = function (ex, body, ui) {
    var saved = null;
    try { saved = ui.draft() ? JSON.parse(ui.draft()) : null; } catch (e) { saved = null; }
    var cv = DK.canvas(body, {
      design: saved || ex.starter || { nodes: [], edges: [] }, palette: ex.palette, height: ex.height || 380,
      onChange: function (d) { ui.setDraft(JSON.stringify(d)); }
    });
    var out = el('div', { class: 'dk-result' });
    var h = hintRow(ex);
    var refBox = el('div', { class: 'dk-ref' });
    refBox.hidden = true;
    var tries = 0;
    var check = el('button', { type: 'button', class: 'btn small check', text: '✓ Check my design', onclick: function () {
      tries++;
      var r = DK.checkDesign(cv.get(), ex.rubric);
      out.innerHTML = '';
      var list = el('div', { class: 'checks' });
      r.items.forEach(function (it) {
        list.appendChild(el('div', { class: 'check ' + (it.ok ? 'pass' : 'fail') }, [
          el('span', { class: 'ico', text: it.ok ? '✓' : '✕' }),
          el('span', null, [it.text, !it.ok && (it.why || it.detail) ? el('span', { class: 'msg', text: [it.why, it.detail].filter(Boolean).join(' ') }) : null])
        ]));
      });
      out.appendChild(el('div', { class: 'dk-score', text: 'Score: ' + r.passed + ' / ' + r.total }));
      out.appendChild(list);
      if (r.ok) {
        ui.markDone();
        var b = banner(true, '✓ Your design meets every requirement. Compare it with the model answer: there is often more than one good design.  ');
        b.appendChild(ui.successLink());
        out.appendChild(b);
      } else out.appendChild(banner(false, r.passed + ' of ' + r.total + ' checks passed. Read the red notes, change your design and check again.'));
    } });
    var refBtn = el('button', { type: 'button', class: 'btn small', text: 'Compare with a model answer', onclick: function () {
      if (!refBox.hidden) { refBox.hidden = true; refBtn.textContent = 'Compare with a model answer'; return; }
      if (!ui.isDone() && tries === 0 && !confirm('Peek at a model answer before trying? You learn more by trying first.')) return;
      refBox.innerHTML = '';
      refBox.appendChild(el('div', { class: 'pv-label', text: 'A model answer' }));
      DK.canvas(refBox, { design: ex.reference, readOnly: true, height: ex.height || 380 });
      if (ex.referenceNote) refBox.appendChild(el('div', { class: 'prose', html: ex.referenceNote }));
      refBox.hidden = false;
      refBtn.textContent = 'Hide the model answer';
    } });
    var reset = el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () {
      if (!confirm('Clear your design and start again?')) return;
      cv.set(ex.starter || { nodes: [], edges: [] });
      ui.setDraft(null);
      out.innerHTML = '';
    } });
    body.appendChild(el('div', { class: 'toolbar' }, [check, el('span', { class: 'spacer' }), h.btn, refBtn, reset]));
    body.appendChild(h.box);
    body.appendChild(out);
    body.appendChild(refBox);
  };

  /* ------------------------------------------------------------------ sim */
  // the design with the learner's settings applied
  K.applySettings = function (base, controls, values) {
    var d = DK.clone(base);
    controls.forEach(function (c, i) {
      var n = d.nodes.filter(function (x) { return x.id === c.node; })[0];
      if (!n) return;
      n.props = n.props || {};
      n.props[c.prop] = values[i];
    });
    return d;
  };
  K.simResult = function (ex, values) {
    var d = K.applySettings(ex.design, ex.controls, values);
    var r = DK.simulate(d, Object.assign({ seconds: 20, seed: 11 }, ex.load));
    var t = ex.targets || {};
    var checks = [];
    if (t.p99Max != null) checks.push({ ok: r.p99 <= t.p99Max, text: 'Slowest 1% (p99) at most ' + t.p99Max + ' ms', got: Math.round(r.p99) + ' ms' });
    if (t.errorMax != null) checks.push({ ok: r.errorRate <= t.errorMax, text: 'Failed requests at most ' + (t.errorMax * 100) + '%', got: (r.errorRate * 100).toFixed(2) + '%' });
    if (t.costMax != null) checks.push({ ok: r.cost <= t.costMax, text: 'Cost at most $' + t.costMax.toLocaleString('en-US') + ' per month', got: '$' + Math.round(r.cost).toLocaleString('en-US') });
    if (t.throughputMin != null) checks.push({ ok: r.throughput >= t.throughputMin, text: 'Handles at least ' + t.throughputMin + ' requests per second', got: Math.round(r.throughput) + ' req/s' });
    return { design: d, res: r, checks: checks, ok: checks.length > 0 && checks.every(function (c) { return c.ok; }) };
  };
  K.sim = function (ex, body, ui) {
    var values = ex.controls.map(function (c) { return c.start; });
    try { var sv = JSON.parse(ui.draft() || 'null'); if (Array.isArray(sv) && sv.length === values.length) values = sv; } catch (e) { /* none */ }
    var ctl = el('div', { class: 'dk-controls' });
    ex.controls.forEach(function (c, i) {
      var val = el('b', { text: values[i] + (c.unit ? ' ' + c.unit : '') });
      var input = el('input', { type: 'range', min: c.min, max: c.max, step: c.step || 1, value: values[i], class: 'dk-range', 'aria-label': c.label });
      input.addEventListener('input', function () { values[i] = +input.value; val.textContent = values[i] + (c.unit ? ' ' + c.unit : ''); ui.setDraft(JSON.stringify(values)); preview(); });
      ctl.appendChild(el('label', { class: 'dk-control' }, [el('span', { text: c.label }), input, val]));
    });
    body.appendChild(ctl);
    var load = ex.load || {};
    body.appendChild(el('div', { class: 'w-note', text: 'Traffic: ' + load.rps + ' requests per second for ' + (load.seconds || 20) + ' simulated seconds.' }));
    var cvHost = el('div');
    body.appendChild(cvHost);
    var cv = DK.canvas(cvHost, { design: ex.design, readOnly: true, height: ex.height || 300 });
    function preview() { cv.set(K.applySettings(ex.design, ex.controls, values)); }
    preview();
    var out = el('div', { class: 'dk-result' });
    var h = hintRow(ex);
    var run = el('button', { type: 'button', class: 'btn small check', text: '▶ Run the simulation', onclick: function () {
      var r = K.simResult(ex, values);
      var st = {};
      Object.keys(r.res.nodes).forEach(function (id) { st[id] = { util: r.res.nodes[id].util }; });
      cv.set(r.design);
      cv.setStatus(st);
      out.innerHTML = '';
      var list = el('div', { class: 'checks' });
      r.checks.forEach(function (c) {
        list.appendChild(el('div', { class: 'check ' + (c.ok ? 'pass' : 'fail') }, [el('span', { class: 'ico', text: c.ok ? '✓' : '✕' }), el('span', null, [c.text, el('span', { class: 'msg', text: 'Result: ' + c.got })])]));
      });
      out.appendChild(list);
      if (r.ok) {
        ui.markDone();
        var b = banner(true, '✓ Every target met. ');
        if (ex.explain) b.appendChild(el('span', { html: ex.explain + ' ' }));
        b.appendChild(ui.successLink());
        out.appendChild(b);
      } else out.appendChild(banner(false, 'Not every target is met yet. The bars on each box show how busy it is: red means it is the bottleneck.'));
    } });
    body.appendChild(el('div', { class: 'toolbar' }, [run, el('span', { class: 'spacer' }), h.btn]));
    body.appendChild(h.box);
    body.appendChild(out);
  };

  /* ------------------------------------------------------------------ estimate */
  K.estimate = function (ex, body, ui) {
    var input = el('input', { class: 'w-input dk-est', type: 'text', inputmode: 'decimal', placeholder: ex.placeholder || 'Your estimate', 'aria-label': 'Your estimate' });
    if (ui.draft()) input.value = ui.draft();
    input.addEventListener('input', function () { ui.setDraft(input.value); });
    var out = el('div', { class: 'dk-result' });
    var worked = el('div', { class: 'solution-box prose', html: '<b>Worked answer:</b> ' + ex.steps });
    worked.hidden = true;
    var tries = 0;
    function check() {
      var raw = input.value;
      if (ex.unit === '%') raw = raw.replace(/%/g, '');
      var v = DK.parseNumber(raw);
      tries++;
      out.innerHTML = '';
      if (isNaN(v)) { out.appendChild(banner(false, 'Type a number. You can write 2500, 2.5k, 3M or 40%.')); return; }
      if (DK.inRange(v, ex)) {
        ui.markDone();
        var b = banner(true, '✓ Good estimate. The expected answer is about ' + DK.fmt(ex.answer) + (ex.unit ? ' ' + ex.unit : '') + '.  ');
        b.appendChild(ui.successLink());
        out.appendChild(b);
        worked.hidden = false;
      } else {
        var high = v > (ex.range ? ex.range[1] : ex.answer);
        out.appendChild(banner(false, (high ? 'Too high.' : 'Too low.') + ' Check your units and each step' + (tries >= 2 ? ', or open the worked answer.' : '.')));
        if (tries >= 2) showBtn.hidden = false;
      }
    }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    var h = hintRow(ex);
    var showBtn = el('button', { type: 'button', class: 'btn small', text: 'Show the worked answer', onclick: function () { worked.hidden = false; } });
    showBtn.hidden = !ui.isDone();
    body.appendChild(el('div', { class: 'w-row' }, [input, ex.unit ? el('span', { class: 'w-label', text: ex.unit }) : null,
      el('button', { type: 'button', class: 'btn small check', text: '✓ Check', onclick: check }), el('span', { class: 'spacer' }), h.btn, showBtn]));
    body.appendChild(h.box);
    body.appendChild(out);
    body.appendChild(worked);
  };

  /* ------------------------------------------------------------------ scenario */
  K.scenario = function (ex, body, ui) {
    var out = el('div', { class: 'dk-result' });
    var h = hintRow(ex);
    function win(text) {
      ui.markDone();
      var b = banner(true, '✓ ' + (text || 'Correct.') + '  ');
      b.appendChild(ui.successLink());
      out.appendChild(b);
    }
    if (ex.diagram) {
      var dh = el('div', { class: 'dk-scn-diagram' });
      body.appendChild(dh);
      DK.canvas(dh, { design: ex.diagram, readOnly: true, height: ex.diagramHeight || 260 });
    }
    if (ex.type === 'choice') {
      var opts = el('div', { class: 'opts' });
      ex.options.forEach(function (o, k) {
        var b = el('button', { type: 'button', class: 'opt' }, [el('span', { class: 'letter', text: 'ABCDEF'.charAt(k) }), el('span', { text: o.text })]);
        b.addEventListener('click', function () {
          out.innerHTML = '';
          Array.prototype.forEach.call(opts.children, function (x) { x.classList.remove('right', 'wrong'); });
          var right = k === ex.answer;
          b.classList.add(right ? 'right' : 'wrong');
          out.appendChild(el('div', { class: 'explain ' + (right ? 'ok' : 'no'), html: '<b>' + (right ? 'Yes.' : 'Not this one.') + '</b> ' + (o.why || '') }));
          if (right) win(ex.explain ? '' : 'Correct.');
          if (right && ex.explain) out.appendChild(el('div', { class: 'prose', html: ex.explain }));
        });
        opts.appendChild(b);
      });
      body.appendChild(opts);
    } else if (ex.type === 'order') {
      var order = shuffled(ex.items, ex.id);
      var list = el('ol', { class: 'dk-order' });
      function drawOrder() {
        list.innerHTML = '';
        order.forEach(function (item, i) {
          list.appendChild(el('li', null, [
            el('span', { class: 'grow', text: item }),
            el('button', { type: 'button', class: 'btn small', 'aria-label': 'Move up: ' + item, text: '↑', disabled: i === 0, onclick: function () { order.splice(i - 1, 0, order.splice(i, 1)[0]); drawOrder(); } }),
            el('button', { type: 'button', class: 'btn small', 'aria-label': 'Move down: ' + item, text: '↓', disabled: i === order.length - 1, onclick: function () { order.splice(i + 1, 0, order.splice(i, 1)[0]); drawOrder(); } })
          ]));
        });
      }
      drawOrder();
      body.appendChild(list);
      body.appendChild(el('div', { class: 'toolbar' }, [el('button', { type: 'button', class: 'btn small check', text: '✓ Check the order', onclick: function () {
        out.innerHTML = '';
        var wrong = order.filter(function (x, i) { return x !== ex.items[i]; }).length;
        Array.prototype.forEach.call(list.children, function (li, i) { li.className = order[i] === ex.items[i] ? 'ok' : 'bad'; });
        if (!wrong) { win('Right order.'); if (ex.explain) out.appendChild(el('div', { class: 'prose', html: ex.explain })); }
        else out.appendChild(banner(false, wrong + ' step' + (wrong > 1 ? 's are' : ' is') + ' in the wrong place (shown in red).'));
      } }), el('span', { class: 'spacer' }), h.btn]));
    } else if (ex.type === 'sort') {
      var cards = shuffled(ex.items.map(function (it) { return it; }), ex.id);
      var tray = el('div', { class: 'dk-tray', 'aria-label': 'Cards to sort' });
      var zones = ex.buckets.map(function (b) {
        return el('div', { class: 'dk-zone', 'data-bucket': b }, [el('div', { class: 'dk-zone-title', text: b })]);
      });
      var chips = cards.map(function (it) {
        var c = el('div', { class: 'dk-card', text: it.text });
        c._item = it;
        tray.appendChild(c);
        return c;
      });
      var zoneWrap = el('div', { class: 'dk-zones' }, zones);
      zones.push(tray);
      body.appendChild(el('div', { class: 'w-note', text: 'Drag each card into a box, or click a card and then click a box.' }));
      body.appendChild(tray);
      body.appendChild(zoneWrap);
      makeDnd(chips, zones, function (chip, zone) { zone.appendChild(chip); chip.classList.remove('ok', 'bad'); });
      body.appendChild(el('div', { class: 'toolbar' }, [el('button', { type: 'button', class: 'btn small check', text: '✓ Check my sorting', onclick: function () {
        out.innerHTML = '';
        var left = chips.filter(function (c) { return c.parentNode === tray; }).length;
        var wrong = 0;
        chips.forEach(function (c) {
          if (c.parentNode === tray) return;
          var ok = c.parentNode.getAttribute('data-bucket') === c._item.bucket;
          c.classList.toggle('ok', ok);
          c.classList.toggle('bad', !ok);
          if (!ok) wrong++;
        });
        if (left) out.appendChild(banner(false, 'Sort every card first (' + left + ' left).'));
        else if (wrong) {
          out.appendChild(banner(false, wrong + ' card' + (wrong > 1 ? 's are' : ' is') + ' in the wrong box (shown in red). Move ' + (wrong > 1 ? 'them' : 'it') + ' and check again.'));
          if (ui.hintsAfterWrong !== false) chips.forEach(function (c) {
            if (c.classList.contains('bad') && c._item.why) out.appendChild(el('div', { class: 'w-note', html: '<b>' + esc(c._item.text) + ':</b> ' + c._item.why }));
          });
        }
        else { win('Every card is in the right box.'); if (ex.explain) out.appendChild(el('div', { class: 'prose', html: ex.explain })); }
      } }), el('span', { class: 'spacer' }), h.btn]));
    }
    body.appendChild(h.box);
    body.appendChild(out);
  };

  /* ------------------------------------------------------------------ decision */
  K.decision = function (ex, body, ui) {
    var saved = {};
    try { saved = JSON.parse(ui.draft() || '{}') || {}; } catch (e) { saved = {}; }
    var areas = ex.prompts.map(function (p, i) {
      var ta = el('textarea', { class: 'dk-text', rows: p.rows || 3, placeholder: p.placeholder || '', 'aria-label': p.label });
      ta.value = saved[i] || '';
      ta.addEventListener('input', function () { saved[i] = ta.value; ui.setDraft(JSON.stringify(saved)); });
      body.appendChild(el('label', { class: 'dk-prompt' }, [el('span', { class: 'w-label', text: p.label }), ta]));
      return ta;
    });
    var list = el('div', { class: 'checklist' });
    list.appendChild(el('div', { class: 'cl-title', text: 'Check your own writing. Tick each item when your answer does it:' }));
    var boxes = ex.checklist.map(function (item, i) {
      var cb = el('input', { type: 'checkbox', id: ex.id + '-ck-' + i });
      if (ui.isDone()) cb.checked = true;
      list.appendChild(el('label', { class: 'cl-item', for: ex.id + '-ck-' + i }, [cb, el('span', { text: item })]));
      return cb;
    });
    body.appendChild(list);
    var out = el('div', { class: 'dk-result' });
    var model = el('div', { class: 'solution-box prose', html: '<b>A model answer to compare with yours:</b>' + ex.model });
    model.hidden = !ui.isDone();
    var h = hintRow(ex);
    var min = ex.minWords || 6;
    body.appendChild(el('div', { class: 'toolbar' }, [el('button', { type: 'button', class: 'btn small check', text: '✓ I am done: compare with a model answer', onclick: function () {
      out.innerHTML = '';
      var short = areas.filter(function (ta) { return ta.value.trim().split(/\s+/).filter(Boolean).length < min; }).length;
      if (short) { out.appendChild(banner(false, 'Write at least ' + min + ' words in every box (' + short + ' still too short).')); return; }
      if (!boxes.every(function (b) { return b.checked; })) { out.appendChild(banner(false, 'Read your answer against the checklist and tick every item first.')); return; }
      ui.markDone();
      model.hidden = false;
      var b = banner(true, '✓ Saved. Compare your answer with the model answer below: different words are fine if the ideas match.  ');
      b.appendChild(ui.successLink());
      out.appendChild(b);
    } }), el('span', { class: 'spacer' }), h.btn]));
    body.appendChild(h.box);
    body.appendChild(out);
    body.appendChild(model);
  };

  /* ------------------------------------------------------------------ steps (projects) */
  K.steps = function (ex, body, ui) {
    var status = el('div', { class: 'dk-steps-status' });
    body.appendChild(status);
    function refresh() {
      var done = ex.steps.filter(function (s) { return ui.stateOf(s.id); }).length;
      status.textContent = done + ' of ' + ex.steps.length + ' steps done';
      if (done === ex.steps.length) ui.markDone();
    }
    ex.steps.forEach(function (s, i) {
      var card = el('section', { class: 'dk-step' + (ui.stateOf(s.id) ? ' done' : '') });
      card.appendChild(el('h3', { text: 'Step ' + (i + 1) + ': ' + s.title }));
      card.appendChild(el('div', { class: 'prose', html: s.instructions }));
      var inner = el('div');
      card.appendChild(inner);
      body.appendChild(card);
      K[s.kind](s, inner, {
        isDone: function () { return !!ui.stateOf(s.id); },
        markDone: function () { ui.markIdDone(s.id); card.classList.add('done'); refresh(); },
        draft: function () { return ui.draftOf(s.id); },
        setDraft: function (v) { ui.setDraftOf(s.id, v); },
        successLink: function () {
          var next = body.querySelectorAll('.dk-step')[i + 1];
          return next ? el('a', { href: '#', text: 'Next step ↓', onclick: function (e) { e.preventDefault(); next.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }) : ui.successLink();
        },
        stateOf: ui.stateOf, markIdDone: ui.markIdDone, draftOf: ui.draftOf, setDraftOf: ui.setDraftOf
      });
    });
    refresh();
  };
})();
