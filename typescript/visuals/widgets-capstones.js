/* TypeScript course, Chapter 8 widgets: the store loop, the router lab */
(function () {
  'use strict';

  /* ---- 8.1 dispatch actions and watch them flow through the reducer ---- */
  reg('store-loop', function (host) {
    var state = { todos: [], filter: 'all', nextId: 1 };
    var past = [];
    var ACTIONS = [
      { label: 'add "Milk"', a: { type: 'add', title: 'Milk' } },
      { label: 'add "Bread"', a: { type: 'add', title: 'Bread' } },
      { label: 'toggle 1', a: { type: 'toggle', id: 1 } },
      { label: 'setFilter "open"', a: { type: 'setFilter', filter: 'open' } },
      { label: 'undo', a: { type: 'undo' } }
    ];
    function reducer(s, a) {
      switch (a.type) {
        case 'add': return { todos: s.todos.concat([{ id: s.nextId, title: a.title, done: false }]), filter: s.filter, nextId: s.nextId + 1 };
        case 'toggle': return { todos: s.todos.map(function (t) { return t.id === a.id ? { id: t.id, title: t.title, done: !t.done } : t; }), filter: s.filter, nextId: s.nextId };
        case 'setFilter': return s.filter === a.filter ? s : { todos: s.todos, filter: a.filter, nextId: s.nextId };
      }
      return s;
    }
    var row = el('div', { class: 'w-row', style: 'flex-wrap:wrap' }, [el('span', { class: 'w-label', text: 'dispatch:' })]);
    host.appendChild(row);
    var stages = el('div', { style: 'display:flex;gap:10px;align-items:stretch;flex-wrap:wrap;margin:10px 0' });
    host.appendChild(stages);
    function stage(title) {
      var body = el('pre', { class: 'w-out', style: 'margin:4px 0 0;min-height:64px;white-space:pre-wrap;font-size:12px' });
      var box = el('div', { style: 'flex:1;min-width:180px;border:2px solid #d4d8e8;border-radius:12px;padding:8px;transition:border-color .2s, background .2s' }, [el('div', { text: title, style: 'font:700 13px var(--mono);color:#4f46e5' }), body]);
      stages.appendChild(box);
      return { box: box, body: body };
    }
    var sAction = stage('1. action');
    var sReducer = stage('2. reducer(state, action)');
    var sState = stage('3. new state → subscribers');
    var msg = el('div', { class: 'w-msg' });
    host.appendChild(msg);
    function flash(st) {
      st.box.style.borderColor = '#4f46e5'; st.box.style.background = '#eef2ff';
      setTimeout(function () { st.box.style.borderColor = '#d4d8e8'; st.box.style.background = ''; }, 500);
    }
    function showState() {
      sState.body.textContent = JSON.stringify(state, null, 1).replace(/\n\s*/g, ' ') + '\n\nhistory: ' + past.length + ' earlier state' + (past.length === 1 ? '' : 's');
    }
    ACTIONS.forEach(function (x) {
      row.appendChild(el('button', { class: 'btn small', type: 'button', text: x.label, onclick: function () {
        // the store changes right away; only the picture is animated
        var before = state, note, next;
        if (x.a.type === 'undo') {
          next = past.length ? past[past.length - 1] : state;
          note = past.length ? 'undo: take the last state from history' : 'undo: history is empty, nothing to do';
          if (past.length) past = past.slice(0, -1);
        } else {
          next = reducer(state, x.a);
          note = next === state ? 'case "' + x.a.type + '": returned the SAME state (nothing changed)' : 'case "' + x.a.type + '": returned a NEW state object';
          if (next !== state) past = past.concat([state]);
        }
        state = next;
        var changed = next !== before;
        sAction.body.textContent = JSON.stringify(x.a);
        flash(sAction);
        setTimeout(function () { flash(sReducer); sReducer.body.textContent = note; }, 300);
        setTimeout(function () {
          showState();
          if (changed) flash(sState);
          msg.className = 'w-msg' + (changed ? ' ok' : '');
          msg.textContent = changed ? 'State replaced (never mutated). Subscribers are notified.' : 'Same state object, so subscribers are not notified.';
        }, 600);
      } }));
    });
    sAction.body.textContent = '(press a button)';
    sReducer.body.textContent = '';
    showState();
  });

  /* ---- 8.3 type a URL, see which route matches ---- */
  reg('router-lab', function (host) {
    var ROUTES = ['/', '/users/:id', '/users/:id/posts/:postId', '/tags/:tag', '/about'];
    host.appendChild(el('pre', { class: 'w-code', html: window.highlightCode('const routes = [\n' + ROUTES.map(function (r) { return '  "' + r + '"'; }).join(',\n') + '\n];', 'ts') }));
    var input = el('input', { class: 'w-input', type: 'text', value: '/users/42/posts/7?draft=1', style: 'font:600 15px var(--mono);width:100%;max-width:420px;padding:8px 10px;border-radius:8px;border:2px solid #d4d8e8' });
    var row = el('div', { class: 'w-row' }, [el('span', { class: 'w-label', text: 'URL:' }), input]);
    host.appendChild(row);
    var presets = el('div', { class: 'w-row', style: 'flex-wrap:wrap' }, [el('span', { class: 'w-label', text: 'Try:' })]);
    ['/', '/users/7', '/tags/type%20script', '/users/7/edit', '/about?x=1'].forEach(function (u) {
      presets.appendChild(el('button', { class: 'btn small', type: 'button', text: u, onclick: function () { input.value = u; go(); } }));
    });
    host.appendChild(presets);
    var table = el('div');
    host.appendChild(table);
    function match(pattern, path) {
      var a = pattern.split('/').filter(Boolean), b = path.split('/').filter(Boolean);
      if (a.length !== b.length) return { ok: false, why: a.length + ' segment' + (a.length === 1 ? '' : 's') + ' expected, got ' + b.length };
      var out = {};
      for (var i = 0; i < a.length; i++) {
        if (a[i].charAt(0) === ':') { try { out[a[i].slice(1)] = decodeURIComponent(b[i]); } catch (e) { out[a[i].slice(1)] = b[i]; } }
        else if (a[i] !== b[i]) return { ok: false, why: '"' + a[i] + '" ≠ "' + b[i] + '"' };
      }
      return { ok: true, params: out };
    }
    function go() {
      var parts = input.value.split('?');
      var path = parts[0] || '/';
      var found = false;
      table.innerHTML = '';
      ROUTES.forEach(function (r) {
        var m = found ? { ok: false, why: 'not tried: an earlier route matched' } : match(r, path);
        var win = m.ok && !found;
        if (win) found = true;
        table.appendChild(el('div', { style: 'display:flex;gap:10px;align-items:center;padding:6px 10px;margin:4px 0;border-radius:8px;font:600 13px var(--mono);background:' + (win ? '#e7f6ee' : '#f5f6fa') }, [
          el('span', { text: win ? '✓' : '·', style: 'width:14px;color:' + (win ? '#22a06b' : '#9aa3c7') }),
          el('span', { text: r, style: 'min-width:220px' }),
          el('span', { text: win ? 'params = ' + JSON.stringify(m.params) : m.why, style: 'color:' + (win ? '#1d2233' : '#8a91ad') })
        ]));
      });
      var q = parts[1] ? ' · query: ' + JSON.stringify(Object.fromEntries(new URLSearchParams(parts[1]))) : '';
      table.appendChild(el('div', { class: 'w-msg' + (found ? ' ok' : ' bad'), text: (found ? 'Matched.' : 'No route matched: show the 404 page.') + q }));
    }
    input.addEventListener('input', go);
    go();
  });
})();
