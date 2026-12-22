// Chapter 10 · widgets (all run the real Vue 3, Vue Router and Pinia from vendor/vue-src.js)
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function vue() { return window.FWENG && FWENG.load('vue') ? window.Vue : null; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }

  // ---- template → render function, live
  var TPL = '<article class="card" :class="{ sold: !product.stock }">\n  <h3>{{ product.name }}</h3>\n  <p v-if="product.stock > 5">In stock</p>\n  <p v-else-if="product.stock">Only {{ product.stock }} left</p>\n  <p v-else>Sold out</p>\n  <ul><li v-for="t in product.tags" :key="t">{{ t }}</li></ul>\n  <button :disabled="!product.stock" @click="product.stock--">Buy one</button>\n</article>';
  add('vue-templates', 'fw-vue-template', 'Edit a template, see Vue render it and what it compiles to', 'How it works', function (host) {
    var w = box(host, '<p class="muted">Edit the template. <code>product</code> is reactive: <code>{ name: "Mug", stock: 3, tags: ["kitchen", "gift"] }</code>. Press <b>Buy one</b> to change it.</p><div class="fw-two"><textarea class="win fw-jsxin" rows="10" spellcheck="false"></textarea><div><h5 class="fw-h5">Rendered by real Vue</h5><div class="fw-stage fw-vtstage"></div><div class="row"><button type="button" class="fw-vtreset">Reset stock to 3</button></div></div></div><h5 class="fw-h5">The render function Vue\'s compiler generated</h5><pre class="fw-code fw-jsxout fw-vtout"></pre>');
    var ta = w.querySelector('textarea'), stage = w.querySelector('.fw-vtstage'), out = w.querySelector('.fw-vtout');
    ta.value = TPL;
    var V = vue(); if (!V) { out.textContent = 'Vue did not load.'; return; }
    var product = V.reactive({ name: 'Mug', stock: 3, tags: ['kitchen', 'gift'] }), app = null;
    w.querySelector('.fw-vtreset').addEventListener('click', function () { product.stock = 3; });
    function run() {
      var errs = [], fn;
      try { fn = V.compile(ta.value, { onError: function (e) { errs.push(e.message); } }); } catch (e) { errs.push(e.message); }
      if (errs.length || !fn) { out.textContent = 'Template error: ' + errs.join('\n'); return; }
      out.textContent = fn.toString().replace(/^function anonymous\([^)]*\) \{\n?/, '').replace(/\n?\}$/, '').trim();
      if (app) { try { app.unmount(); } catch (e) { /* ignore */ } }
      stage.innerHTML = '';
      var el = document.createElement('div'); stage.appendChild(el);
      app = V.createApp({ setup: function () { return { product: product }; }, render: fn });
      app.config.warnHandler = function () {};
      try { app.mount(el); } catch (e) { out.textContent = e.name + ': ' + e.message; }
    }
    var t; ta.addEventListener('input', function () { clearTimeout(t); t = setTimeout(run, 250); }); run();
  });

  // ---- lifecycle log
  add('vue-lifecycle', 'fw-vue-hooks', 'Watch the hooks fire', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><button type="button" class="primary fw-vhmount">Mount</button><button type="button" class="fw-vhupd">Change the prop</button><button type="button" class="fw-vhun">Unmount</button></div><div class="fw-two"><div class="fw-stage fw-vhstage"></div><pre class="fw-code fw-ops fw-vhlog"></pre></div>');
    var V = vue(), logEl = w.querySelector('.fw-vhlog'), stage = w.querySelector('.fw-vhstage'), lines = [];
    function log(t) { lines.push(t); logEl.textContent = lines.slice(-14).join('\n'); }
    logEl.textContent = 'Press Mount.';
    if (!V) return;
    var app = null, label = V.ref('Ana');
    var Clock = {
      props: ['name'],
      setup: function (props) {
        log('setup()            runs once; el ref is ' + 'null');
        var el = V.ref(null), ticks = V.ref(0), timer = null;
        V.onBeforeMount(function () { log('onBeforeMount      no DOM yet'); });
        V.onMounted(function () { log('onMounted          el = <' + el.value.tagName.toLowerCase() + '>, timer started'); timer = setInterval(function () { ticks.value++; }, 1000); });
        V.onBeforeUpdate(function () { log('onBeforeUpdate     name = ' + props.name + ' (DOM still old)'); });
        V.onUpdated(function () { log('onUpdated          DOM patched'); });
        V.onBeforeUnmount(function () { log('onBeforeUnmount    clearInterval(timer)'); clearInterval(timer); });
        V.onUnmounted(function () { log('onUnmounted        gone, no leaks'); });
        return { el: el, ticks: ticks };
      },
      template: '<section ref="el" class="fw-col"><b>Hello, {{ name }}</b><span class="muted">Timer running (not shown, so ticks do not re-render)</span></section>'
    };
    w.querySelector('.fw-vhmount').addEventListener('click', function () {
      if (app) return; lines = []; stage.innerHTML = ''; var el = document.createElement('div'); stage.appendChild(el);
      app = V.createApp({ components: { Clock: Clock }, setup: function () { return { label: label }; }, template: '<Clock :name="label" />' }); app.mount(el);
    });
    w.querySelector('.fw-vhupd').addEventListener('click', function () { if (!app) { log('(mount first)'); return; } label.value = label.value === 'Ana' ? 'Kofi' : 'Ana'; });
    w.querySelector('.fw-vhun').addEventListener('click', function () { if (!app) return; app.unmount(); app = null; stage.innerHTML = '<p class="muted">Unmounted.</p>'; });
  });

  // ---- options vs composition
  var OPT = "export default {\n  data: () => ({ items: PRODUCTS, query: '', page: 1 }),\n  computed: {\n    results() {                       // search\n      return this.items.filter(i => i.includes(this.query));\n    },\n    pageItems() {                     // pagination\n      return this.results.slice((this.page - 1) * 3, this.page * 3);\n    }\n  },\n  watch: {\n    query() { this.page = 1; }        // search + pagination\n  },\n  methods: {\n    next() { this.page++; }           // pagination\n  }\n}";
  var COMP = "// search: all in one place, reusable\nfunction useSearch(items) {\n  const query = ref('');\n  const results = computed(() => items.value.filter(i => i.includes(query.value)));\n  return { query, results };\n}\n// pagination: all in one place, reusable\nfunction usePagination(list, size) {\n  const page = ref(1);\n  const pageItems = computed(() => list.value.slice((page.value - 1) * size, page.value * size));\n  watch(list, () => { page.value = 1; });\n  return { page, pageItems, next: () => page.value++ };\n}\n// the component wires them together\nsetup() {\n  const items = ref(PRODUCTS);\n  const { query, results } = useSearch(items);\n  return { query, ...usePagination(results, 3) };\n}";
  add('vue-composition', 'fw-vue-apis', 'The same component, two APIs (both running)', 'How it works', function (host) {
    var w = box(host, '<div class="row fw-tabs"><button type="button" data-k="opt" class="primary">Options API</button><button type="button" data-k="comp">Composition API</button><label class="muted"><input type="checkbox" class="fw-vacol" checked> colour by feature</label></div><div class="fw-two fw-vawide"><pre class="fw-code fw-vacode"></pre><div><div class="fw-stage fw-vastage"></div><p class="muted fw-vanote"></p></div></div>');
    var V = vue(), pre = w.querySelector('.fw-vacode'), stage = w.querySelector('.fw-vastage'), note = w.querySelector('.fw-vanote'), col = w.querySelector('.fw-vacol'), cur = 'opt', app = null;
    var P = ['apple', 'apricot', 'banana', 'blueberry', 'cherry', 'grape', 'grapefruit', 'lemon', 'lime', 'mango'];
    var TEMPLATE = '<div class="fw-col"><input class="win" v-model="query" placeholder="filter fruit"><ul class="fw-keylist"><li v-for="i in pageItems" :key="i">{{ i }}</li></ul><button type="button" @click="next">Next page ({{ page }})</button></div>';
    function paint(src) {
      var h = src.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      if (!col.checked) return h;
      return h.split('\n').map(function (l) {
        var s = /search|query|results|filter/i.test(l), p = /page|pagination|slice|next/i.test(l);
        var c = s && p ? 'fw-mixl' : s ? 'fw-srchl' : p ? 'fw-pagel' : '';
        return c ? '<span class="' + c + '">' + l + '</span>' : l;
      }).join('\n');
    }
    function show() {
      w.querySelectorAll('[data-k]').forEach(function (b) { b.className = b.dataset.k === cur ? 'primary' : ''; });
      pre.innerHTML = paint(cur === 'opt' ? OPT : COMP);
      note.textContent = cur === 'opt' ? 'Search (teal) and pagination (plum) are split across data, computed, watch and methods, and mixed (rose) in the watch. Reusing search elsewhere means copying four places.' : 'Each feature is one function. useSearch can be imported by any component; the component itself is three lines.';
      if (!V) return;
      if (app) { app.unmount(); app = null; }
      stage.innerHTML = ''; var el = document.createElement('div'); stage.appendChild(el);
      var def;
      if (cur === 'opt') def = { data: function () { return { items: P, query: '', page: 1 }; }, computed: { results: function () { var q = this.query; return this.items.filter(function (i) { return i.indexOf(q) >= 0; }); }, pageItems: function () { return this.results.slice((this.page - 1) * 3, this.page * 3); } }, watch: { query: function () { this.page = 1; } }, methods: { next: function () { this.page++; } }, template: TEMPLATE };
      else def = { setup: function () {
        function useSearch(items) { var query = V.ref(''); return { query: query, results: V.computed(function () { return items.value.filter(function (i) { return i.indexOf(query.value) >= 0; }); }) }; }
        function usePagination(list, size) { var page = V.ref(1); V.watch(list, function () { page.value = 1; }); return { page: page, pageItems: V.computed(function () { return list.value.slice((page.value - 1) * size, page.value * size); }), next: function () { page.value++; } }; }
        var s = useSearch(V.ref(P)), pg = usePagination(s.results, 3);
        return { query: s.query, page: pg.page, pageItems: pg.pageItems, next: pg.next };
      }, template: TEMPLATE };
      app = V.createApp(def); app.mount(el);
    }
    w.querySelector('.fw-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) { cur = b.dataset.k; show(); } });
    col.addEventListener('change', function () { pre.innerHTML = paint(cur === 'opt' ? OPT : COMP); });
    show();
  });

  // ---- Pinia timeline
  add('vue-pinia', 'fw-pinia-timeline', 'A real Pinia store with an action timeline', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div><div class="fw-stage fw-pnstage"></div></div><div><h5 class="fw-h5">$onAction / $subscribe (what DevTools shows)</h5><pre class="fw-code fw-ops fw-pnlog"></pre></div></div><p class="muted">Two separate components (the header badge and the product list) use the same store. Neither passes props to the other.</p>');
    var V = vue(), logEl = w.querySelector('.fw-pnlog'), lines = [];
    function log(t) { lines.push(t); logEl.textContent = lines.slice(-12).join('\n'); }
    logEl.textContent = 'Add something to the cart.';
    if (!V || !window.Pinia) return;
    var P = window.Pinia, pinia = P.createPinia();
    var useCart = P.defineStore('cart-demo', function () {
      var items = V.ref([]);
      var count = V.computed(function () { return items.value.reduce(function (n, i) { return n + i.qty; }, 0); });
      var total = V.computed(function () { return items.value.reduce(function (s, i) { return s + i.qty * i.price; }, 0); });
      function add(p) { var f = items.value.find(function (i) { return i.id === p.id; }); if (f) f.qty++; else items.value.push({ id: p.id, price: p.price, qty: 1 }); }
      function clear() { items.value = []; }
      return { items: items, count: count, total: total, add: add, clear: clear };
    });
    var Badge = { setup: function () { var refs = P.storeToRefs(useCart()); return { count: refs.count, total: refs.total }; }, template: '<header class="fw-shop"><b>🛒 {{ count }}</b> <span>€{{ total }}</span></header>' };
    var List = { setup: function () { var cart = useCart(); return { add: cart.add, clear: cart.clear, products: [{ id: 'mug', price: 12 }, { id: 'lamp', price: 40 }, { id: 'pen', price: 3 }] }; }, template: '<div class="fw-col"><button v-for="p in products" :key="p.id" type="button" @click="add(p)">Add {{ p.id }} (€{{ p.price }})</button><button type="button" @click="clear">Clear</button></div>' };
    var app = V.createApp({ components: { Badge: Badge, List: List }, template: '<Badge /><List />' });
    app.use(pinia); app.mount(w.querySelector('.fw-pnstage'));
    var store = useCart(pinia);
    store.$onAction(function (ctx) {
      var t0 = Date.now();
      log('▶ action ' + ctx.name + '(' + (ctx.args[0] ? JSON.stringify(ctx.args[0].id) : '') + ')');
      ctx.after(function () { log('  ✓ done in ' + (Date.now() - t0) + ' ms · count=' + store.count + ', total=€' + store.total); });
    });
    store.$subscribe(function (m) { log('  • mutation (' + m.type + ')'); }, { flush: 'sync' });
  });

  // ---- Transition + Teleport
  add('vue-advanced', 'fw-vue-teleport', 'Transition and Teleport, running in real Vue', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div><div class="fw-clip"><b>A card with overflow: hidden</b><div class="fw-vtapp"></div></div></div><div><p class="muted">Toggle <b>Teleport</b> off and open the dialog: it is cut off by the card. Turn it on: the same component renders into a layer outside the card, but its props and events still work.</p><div class="fw-teleport-target fw-stage"></div></div></div>');
    var V = vue(); if (!V) return;
    var target = w.querySelector('.fw-teleport-target');
    var app = V.createApp({
      setup: function () { return { open: V.ref(false), saved: V.ref(false), useTp: V.ref(true), target: target }; },
      template: '<div class="fw-col"><label><input type="checkbox" v-model="useTp"> Teleport</label><button type="button" @click="open = true">Open dialog</button><button type="button" @click="saved = !saved">Toggle "Saved!" (Transition)</button>' +
        '<Transition name="fwfade"><p v-if="saved" class="fw-toast">Saved!</p></Transition>' +
        '<Teleport :to="target" :disabled="!useTp"><div v-if="open" class="fw-dialog" role="dialog"><b>Delete this order?</b><p>Rendered {{ useTp ? "outside the card" : "inside the clipped card" }}.</p><button type="button" @click="open = false">Close</button></div></Teleport></div>'
    });
    app.mount(w.querySelector('.fw-vtapp'));
  });
})();
