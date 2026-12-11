/*
 * TypeScript course visuals kit. Loaded after ../visuals/core.js and
 * ../python/visuals/kit.js (which give el, reg, dg, D, makeDnd, scene3d, stepper).
 *   tsSorter(host, cfg)   drag each chip into the right box
 *   typeLab(host, cfg)    edit code and see the type TypeScript gives every name
 *   compileLab(host, cfg) edit TypeScript and watch the JavaScript it becomes
 *   quizCards(host, cfg)  "will this type-check?" cards you flip
 */
(function () {
  'use strict';

  /* ---------- drag each chip into the right box ---------- */
  window.tsSorter = function sorter(host, cfg) {
    var pool = el('div', { class: 'pool' });
    var zonesBox = el('div', { class: 'zones' });
    var msg = el('div', { class: 'w-msg' });
    var right = 0, tries = 0, total = cfg.items.length, zones = [];
    cfg.buckets.forEach(function (b) {
      var body = el('div', { class: 'zone-body' });
      var z = el('div', { class: 'zone' }, [el('div', { class: 'zone-title', html: b.title }), body]);
      z._body = body; z._id = b.id;
      zones.push(z); zonesBox.appendChild(z);
    });
    var chips = cfg.items.slice().sort(function () { return Math.random() - 0.5; }).map(function (it) {
      var c = el('span', { text: it.label });
      c._item = it;
      pool.appendChild(c);
      return c;
    });
    host.appendChild(el('p', { class: 'w-note', html: cfg.help || 'Drag each item into the right box (or click an item, then click a box).' }));
    host.appendChild(pool);
    host.appendChild(zonesBox);
    host.appendChild(msg);
    makeDnd(chips, zones, function (chip, zone) {
      if (chip.classList.contains('locked')) return;
      tries++;
      if (chip._item.bucket === zone._id) {
        right++;
        chip.classList.add('locked');
        zone._body.appendChild(chip);
        msg.className = 'w-msg ok';
        msg.textContent = chip._item.ok || 'Yes!';
        if (right === total) {
          msg.textContent = 'All sorted! ' + total + ' items in ' + tries + ' tries.';
          host.appendChild(el('div', { class: 'w-row' }, [resetBtn(function () { host.innerHTML = ''; sorter(host, cfg); })]));
        }
      } else {
        chip.classList.remove('shake'); void chip.offsetWidth; chip.classList.add('shake');
        msg.className = 'w-msg bad';
        msg.textContent = chip._item.why || 'Not that box. Try another one.';
      }
    });
  };

  function engine() { return window.LANG_ENGINE; }
  function debounce(fn, ms) {
    var t = null;
    return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { fn.apply(null, a); }, ms); };
  }
  function editorIn(host, value, label, lines) {
    var wrap = el('div');
    host.appendChild(wrap);
    return { wrap: wrap, make: function (onChange) {
      return window.createEditor(wrap, { value: value, minLines: lines || 4, maxLines: 16, label: label, onChange: onChange, onRun: function () {} });
    } };
  }

  /* ---------- the type of every name, live ---------- */
  // cfg.code: starting code; cfg.note: text under the box; cfg.presets: [{ label, code }]
  window.typeLab = function (host, cfg) {
    var box = editorIn(host, cfg.code, 'Code to inspect', cfg.lines || 5);
    var table = el('div');
    var status = el('div', { class: 'w-note', text: 'Edit the code: the table shows the type TypeScript gives each name.' });
    var ed;
    var refresh = debounce(function () {
      var E = engine();
      if (!E) { status.textContent = 'TypeScript is not available.'; return; }
      if (!E.isReady()) status.textContent = 'Starting TypeScript…';
      E.inspect(ed.getValue()).then(function (info) {
        status.textContent = cfg.note || 'Edit the code: the table shows the type TypeScript gives each name.';
        table.innerHTML = '';
        var t = el('table', { class: 'ty-table' });
        (info.items || []).forEach(function (it) {
          t.appendChild(el('tr', null, [el('td', { class: 'k', text: it.kind }), el('td', { class: 'n', text: it.name }), el('td', { class: 't', text: it.type })]));
        });
        if (info.items && info.items.length) table.appendChild(t);
        if (info.error) table.appendChild(el('div', { class: 'w-out err', text: info.error }));
        else table.appendChild(el('div', { class: 'w-msg ok', text: '✓ No type errors.' }));
      });
    }, 350);
    ed = box.make(function () { refresh(); });
    if (cfg.presets) {
      var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'Try:' })]);
      cfg.presets.forEach(function (p) {
        row.appendChild(el('button', { class: 'btn small', type: 'button', text: p.label, onclick: function () { ed.setValue(p.code); refresh(); } }));
      });
      host.insertBefore(row, box.wrap);
    }
    host.appendChild(status);
    host.appendChild(table);
    refresh();
  };

  /* ---------- TypeScript in, JavaScript out ---------- */
  window.compileLab = function (host, cfg) {
    var grid = el('div', { class: 'ty-split' });
    host.appendChild(grid);
    var left = el('div'), right = el('div');
    grid.appendChild(left); grid.appendChild(right);
    left.appendChild(el('div', { class: 'pv-label', text: 'TypeScript (edit me)' }));
    right.appendChild(el('div', { class: 'pv-label', text: 'JavaScript (what actually runs)' }));
    var out = el('pre', { class: 'w-code', style: 'min-height:120px' });
    right.appendChild(out);
    var errs = el('div');
    host.appendChild(errs);
    var ed;
    var refresh = debounce(function () {
      var E = engine();
      if (!E) return;
      if (!E.isReady()) out.textContent = 'Starting TypeScript…';
      var code = ed.getValue();
      E.transpile(code).then(function (r) {
        out.innerHTML = window.highlightCode(String(r.js || '').replace(/^"use strict";\n/, '').trim() || '// (nothing: types disappear completely)', 'js');
        return E.inspect(code);
      }).then(function (info) {
        errs.innerHTML = '';
        if (info && info.error) errs.appendChild(el('div', { class: 'w-out err', text: info.error }));
        else errs.appendChild(el('div', { class: 'w-msg ok', text: '✓ No type errors.' }));
      });
    }, 350);
    var wrap = el('div');
    left.appendChild(wrap);
    ed = window.createEditor(wrap, { value: cfg.code, minLines: 6, maxLines: 18, label: 'TypeScript', onChange: function () { refresh(); }, onRun: function () {} });
    refresh();
  };

  /* ---------- "does this type-check?" cards ---------- */
  // regCards('name', cards): registers a widget; tests/verify-typescript.js asks the
  // real compiler about every card, so the answers can never be wrong.
  window.regCards = function (name, cards, help) {
    VIS.tsSamples = VIS.tsSamples || [];
    cards.forEach(function (c, i) { VIS.tsSamples.push({ name: name + ' #' + (i + 1), code: c.code, error: !c.ok }); });
    reg(name, function (host) { window.quizCards(host, { cards: cards, help: help }); });
  };
  // cfg.cards: [{ code, ok: true|false, why }]
  window.quizCards = function (host, cfg) {
    var score = el('div', { class: 'w-msg' });
    var right = 0, answered = 0;
    host.appendChild(el('p', { class: 'w-note', html: cfg.help || 'For each snippet: will TypeScript accept it? Then press <b>Check with the compiler</b> to see what the real TypeScript says.' }));
    cfg.cards.forEach(function (c) {
      var card = el('div', { class: 'callout', style: 'margin:8px 0' });
      card.appendChild(el('pre', { class: 'w-code', html: window.highlightCode(c.code, 'ts') }));
      var res = el('div', { class: 'w-msg' });
      var real = el('div');
      var yes = el('button', { class: 'btn small', type: 'button', text: '✓ Accepted' });
      var no = el('button', { class: 'btn small', type: 'button', text: '✕ Type error' });
      var ask = el('button', { class: 'btn small', type: 'button', text: 'Check with the compiler' });
      function pick(v) {
        if (card._done) return;
        card._done = true; answered++;
        var ok = v === c.ok;
        if (ok) right++;
        res.className = 'w-msg ' + (ok ? 'ok' : 'bad');
        res.innerHTML = (ok ? 'Right! ' : 'Not quite. ') + c.why;
        yes.disabled = no.disabled = true;
        score.textContent = right + ' of ' + answered + ' right so far' + (answered === cfg.cards.length ? '. Done!' : '');
      }
      yes.addEventListener('click', function () { pick(true); });
      no.addEventListener('click', function () { pick(false); });
      ask.addEventListener('click', function () {
        var E = engine();
        if (!E) return;
        real.textContent = 'Checking…';
        E.inspect(c.code).then(function (info) {
          real.innerHTML = '';
          real.appendChild(info.error ? el('div', { class: 'w-out err', text: info.error }) : el('div', { class: 'w-out', text: '✓ The compiler accepts this code.' }));
        });
      });
      card.appendChild(el('div', { class: 'w-row' }, [yes, no, el('span', { class: 'spacer' }), ask]));
      card.appendChild(res);
      card.appendChild(real);
      host.appendChild(card);
    });
    host.appendChild(score);
  };
})();
