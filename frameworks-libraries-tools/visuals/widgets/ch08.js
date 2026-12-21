// Chapter 8 · widgets: by hand vs declarative, props down / events up, one counter in five frameworks
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- by hand vs declarative
  var PRODUCTS = [{ name: 'Mug', price: 12 }, { name: 'Lamp', price: 40 }, { name: 'Pen', price: 3 }];
  add('whyframeworks', 'fw-manual-decl', 'Update a cart by hand, then declaratively', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row fw-tabs"></div><div class="fw-two"><div><h5 class="fw-h5">By hand (imperative)</h5><div class="fw-shop" data-k="m"></div><pre class="fw-code fw-ops" data-k="m"></pre></div><div><h5 class="fw-h5">Declarative: UI = f(state)</h5><div class="fw-shop" data-k="d"></div><pre class="fw-code fw-ops" data-k="d"></pre></div></div><p class="muted fw-verdict"></p>';
    var bar = w.querySelector('.fw-tabs');
    PRODUCTS.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.textContent = '+ ' + p.name + ' €' + p.price; bar.appendChild(b); });
    var rm = document.createElement('button'); rm.type = 'button'; rm.dataset.i = 'rm'; rm.textContent = 'Remove last'; bar.appendChild(rm);
    var reset = document.createElement('button'); reset.type = 'button'; reset.dataset.i = 'reset'; reset.textContent = 'Reset'; bar.appendChild(reset);
    var state, manual, opsM, opsD, renders;
    function shopHtml(v) {
      return '<div class="fw-shophead">Cart <span class="pill' + (v.badgeBad ? ' no' : '') + '">' + v.badge + '</span></div><ul>' + v.items.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul><div>Total: €' + v.total + '</div>' +
        (v.banner ? '<div class="pill ok' + (v.bannerBad ? ' no' : '') + '">Free shipping!</div>' : '') + '<div><button type="button" ' + (v.disabled ? 'disabled' : '') + ' class="' + (v.btnBad ? 'fw-bad' : '') + '">Checkout</button></div>';
    }
    function truth() { var t = state.reduce(function (s, p) { return s + p.price; }, 0); return { badge: state.length, items: state.map(function (p) { return p.name; }), total: t, banner: t >= 50, disabled: state.length === 0 }; }
    function init() { state = []; manual = { badge: 0, items: [], total: 0, banner: false, disabled: true }; opsM = []; opsD = []; renders = 0; draw(); }
    function draw() {
      var t = truth(); renders++;
      var m = Object.assign({}, manual);
      m.badgeBad = m.badge !== t.badge; m.bannerBad = m.banner !== t.banner; m.btnBad = m.disabled !== t.disabled;
      if (!m.banner && t.banner) { m.banner = true; m.bannerBad = true; m.missing = true; }
      w.querySelector('.fw-shop[data-k=m]').innerHTML = shopHtml(m).replace('<div class="pill ok no">Free shipping!</div>', m.missing ? '<div class="pill no">(banner missing!)</div>' : '<div class="pill ok no">Free shipping!</div>');
      w.querySelector('.fw-shop[data-k=d]').innerHTML = shopHtml(t);
      w.querySelector('.fw-ops[data-k=m]').textContent = opsM.slice(-6).join('\n') || '// click a button above';
      w.querySelector('.fw-ops[data-k=d]').textContent = opsD.slice(-6).join('\n') || '// click a button above';
      var wrong = (m.badgeBad ? 1 : 0) + (m.bannerBad ? 1 : 0) + (m.btnBad ? 1 : 0);
      w.querySelector('.fw-verdict').textContent = wrong ? 'The hand-written version is now wrong in ' + wrong + ' place' + (wrong > 1 ? 's' : '') + ': its handlers forgot to update the banner and the Checkout button. The declarative side recomputed everything from state and cannot disagree with itself.' : 'Both sides agree so far. Keep adding items past €50, then remove them.';
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i === 'reset') { init(); return; }
      if (b.dataset.i === 'rm') {
        if (!state.length) return;
        var gone = state.pop();
        manual.items.pop(); manual.badge--; manual.total -= gone.price;
        opsM.push('list.lastChild.remove()', 'badge.textContent = ' + manual.badge, 'total.textContent = "€' + manual.total + '"');
      } else {
        var p = PRODUCTS[+b.dataset.i]; state.push(p);
        manual.items.push(p.name); manual.badge++; manual.total += p.price;
        opsM.push('list.append(li("' + p.name + '"))', 'badge.textContent = ' + manual.badge, 'total.textContent = "€' + manual.total + '"', '// forgot: banner, checkout button');
      }
      opsD.push('setCart(newItems)   // render #' + (renders) + ' → framework patches the DOM');
      draw();
    });
    init();
  });

  // ---- props down, events up
  var TREE = { id: 'App', state: 'currency, cart', kids: [
    { id: 'Header', props: 'cartCount', kids: [{ id: 'CartBadge', props: 'count' }] },
    { id: 'ProductList', props: 'products, currency, onAdd', kids: [
      { id: 'ProductCard', props: 'product, currency, onAdd', kids: [{ id: 'Price', props: 'amount, currency' }, { id: 'AddButton', props: 'onClick' }] }
    ] },
    { id: 'Footer', props: '(none)' }
  ] };
  add('components', 'fw-comp-tree', 'Props down, events up', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row fw-tabs"><button type="button" data-a="cur">App: switch currency EUR ⇄ USD</button><button type="button" data-a="add">Click "Add" in ProductCard</button></div><div class="fw-tree"></div><pre class="fw-code fw-ops"></pre>';
    var tree = w.querySelector('.fw-tree'), log = w.querySelector('.fw-ops'), currency = 'EUR', count = 0;
    function node(n, depth) {
      return '<div class="fw-node" data-id="' + n.id + '" style="margin-left:' + depth * 22 + 'px"><b>&lt;' + n.id + '&gt;</b> <small class="muted">' + (n.state ? 'state: ' + n.state : 'props: ' + n.props) + '</small><span class="fw-ntag"></span></div>' + (n.kids || []).map(function (k) { return node(k, depth + 1); }).join('');
    }
    tree.innerHTML = node(TREE, 0);
    function mark(ids, cls, tags) {
      tree.querySelectorAll('.fw-node').forEach(function (el) { el.classList.remove('down', 'up'); el.querySelector('.fw-ntag').textContent = ''; });
      ids.forEach(function (id, i) { var el = tree.querySelector('[data-id=' + id + ']'); el.classList.add(cls); el.querySelector('.fw-ntag').textContent = tags[i] || ''; });
    }
    w.querySelector('.fw-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'cur') {
        currency = currency === 'EUR' ? 'USD' : 'EUR';
        mark(['App', 'ProductList', 'ProductCard', 'Price'], 'down', ['setCurrency("' + currency + '")', '↓ currency="' + currency + '"', '↓ currency="' + currency + '"', '↓ shows ' + (currency === 'EUR' ? '€12.00' : '$13.10')]);
        log.textContent = 'App owns currency. It changes its state; the new value flows down as props to every component that needs it.\nHeader, CartBadge and Footer do not receive currency, so nothing changes for them.';
      } else {
        count++;
        mark(['AddButton', 'ProductCard', 'ProductList', 'App', 'Header', 'CartBadge'], 'up', ['onClick()', '↑ onAdd(product.id)', '↑ onAdd(id)', 'setCart([...cart, id])', '↓ cartCount=' + count, '↓ count=' + count]);
        log.textContent = 'AddButton cannot change the cart: it does not own it. It calls onClick, ProductCard calls onAdd, and the event travels up to App, which owns the cart.\nApp updates its state, and the new count flows back down to Header and CartBadge.';
      }
    });
    log.textContent = 'Try both buttons. Gold = values flowing down as props; rose = an event travelling up.';
  });

  // ---- one counter, five frameworks (React and Vue are the real libraries)
  var WAYS = {
    js: { label: 'Plain JS', code: "let count = 0;\nconst btn = document.querySelector('button');\nbtn.addEventListener('click', () => {\n  count++;\n  btn.textContent = `Clicked ${count} times`;   // you update the DOM\n});" },
    react: { label: 'React (live)', code: "import { useState } from 'react';\n\nexport function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <button onClick={() => setCount(count + 1)}>\n      Clicked {count} times\n    </button>\n  );\n}" },
    vue: { label: 'Vue (live)', code: "<script setup>\nimport { ref } from 'vue';\nconst count = ref(0);\n</script>\n\n<template>\n  <button @click=\"count++\">Clicked {{ count }} times</button>\n</template>" },
    angular: { label: 'Angular', code: "import { Component, signal } from '@angular/core';\n\n@Component({\n  selector: 'app-counter',\n  template: `<button (click)=\"inc()\">Clicked {{ count() }} times</button>`\n})\nexport class Counter {\n  count = signal(0);\n  inc() { this.count.update(c => c + 1); }\n}" },
    svelte: { label: 'Svelte 5', code: "<script>\n  let count = $state(0);\n</script>\n\n<button onclick={() => count++}>\n  Clicked {count} times\n</button>" }
  };
  var NOTE = {
    js: 'You keep the DOM in sync yourself. Fine for one button; painful for a whole app.',
    react: 'Running the real React 19 library: each click calls setCount, React re-runs Counter and patches the text.',
    vue: 'Running the real Vue 3 library: count is a ref; Vue tracks that the template reads it and re-renders this component when it changes.',
    angular: 'Angular cannot run without its build step here, so this button imitates it. In a real app the compiler turns the template into instructions that read the count() signal.',
    svelte: 'The Svelte compiler turns this file into a few lines that set the button text when count changes. This button imitates that compiled code.'
  };
  add('sidebyside', 'fw-five-ways', 'One counter, five frameworks', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row fw-tabs"></div><div class="fw-two"><pre class="fw-code"></pre><div><div class="fw-stage"></div><p class="muted fw-note"></p></div></div>';
    var tabs = w.querySelector('.fw-tabs'), pre = w.querySelector('pre'), stage = w.querySelector('.fw-stage'), note = w.querySelector('.fw-note'), cur = 'react', unmount = null;
    Object.keys(WAYS).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.textContent = WAYS[k].label; tabs.appendChild(b); });
    function plain() {
      var count = 0, b = document.createElement('button'); b.type = 'button'; b.textContent = 'Clicked 0 times';
      b.addEventListener('click', function () { count++; b.textContent = 'Clicked ' + count + ' times'; });
      stage.appendChild(b); return function () {};
    }
    function show() {
      if (unmount) { try { unmount(); } catch (e) { /* ignore */ } unmount = null; }
      stage.innerHTML = '';
      tabs.querySelectorAll('button').forEach(function (b) { b.className = b.dataset.k === cur ? 'primary' : ''; });
      pre.textContent = WAYS[cur].code; note.textContent = NOTE[cur];
      var box = document.createElement('div'); stage.appendChild(box);
      if (cur === 'react' && window.FWENG && FWENG.load('react')) {
        var R = window.React, root = window.ReactDOM.createRoot(box);
        var Counter = function () { var s = R.useState(0); return R.createElement('button', { type: 'button', onClick: function () { s[1](s[0] + 1); } }, 'Clicked ', s[0], ' times'); };
        root.render(R.createElement(Counter)); unmount = function () { root.unmount(); };
      } else if (cur === 'vue' && window.FWENG && FWENG.load('vue')) {
        var app = window.Vue.createApp({ setup: function () { return { count: window.Vue.ref(0) }; }, template: '<button type="button" @click="count++">Clicked {{ count }} times</button>' });
        app.mount(box); unmount = function () { app.unmount(); };
      } else { stage.removeChild(box); unmount = plain(); }
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { cur = b.dataset.k; show(); } });
    show();
  });
})();
