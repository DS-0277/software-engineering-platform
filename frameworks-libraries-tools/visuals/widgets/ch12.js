// Chapter 12 · widgets: Svelte's compiled output running live, and a weighted framework decision matrix
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }

  // ---- Svelte source vs compiled output, running
  var SRC = '<script>\n  let count = $state(0);\n  let double = $derived(count * 2);\n</script>\n\n<button onclick={() => count++}>\n  Clicked {count} times\n</button>\n{#if count >= 3}\n  <p>Double is {double}</p>\n{/if}';
  var OUT = "// simplified output of the Svelte 5 compiler\nimport * as $ from 'svelte/internal/client';\nvar root = $.template(`<button> </button> <!>`);   // static HTML, cloned once\n\nexport default function App(anchor) {\n  let count = $.state(0);                    // a signal\n  let double = $.derived(() => $.get(count) * 2);\n  var button = root();                        // clone the template\n  var text = button.firstChild;               // the one dynamic text node\n  button.onclick = () => $.update(count);\n  $.template_effect(() =>                     // re-runs only when count changes\n    $.set_text(text, `Clicked ${$.get(count)} times`));\n  $.if(button.nextSibling, () => $.get(count) >= 3, ($$anchor) => {\n    var p = $.template(`<p> </p>`)();\n    $.template_effect(() => $.set_text(p.firstChild, `Double is ${$.get(double)}`));\n  });\n  $.append(anchor, button);\n}";
  add('svelte', 'fw-svelte-out', 'Your component, the compiler\'s output, and the result', 'How it works', function (host) {
    var w = box(host, '<div class="fw-two"><div><h5 class="fw-h5">Counter.svelte</h5><pre class="fw-code fw-svsrc"></pre></div><div><h5 class="fw-h5">What ships to the browser</h5><pre class="fw-code fw-svout"></pre></div></div><div class="fw-two"><div class="fw-stage fw-svstage"></div><pre class="fw-code fw-ops fw-svlog"></pre></div>');
    w.querySelector('.fw-svsrc').textContent = SRC; w.querySelector('.fw-svout').textContent = OUT;
    var logEl = w.querySelector('.fw-svlog'), lines = [];
    function log(t) { lines.push(t); logEl.textContent = lines.slice(-9).join('\n'); }
    // a tiny runtime to run the "compiled" code for real
    var active = null;
    function state(v) { return { v: v, subs: new Set() }; }
    function get(s) { if (active) s.subs.add(active); return s.v; }
    function set(s, v) { s.v = v; Array.from(s.subs).forEach(function (f) { f(); }); }
    function effect(name, fn) { var run = function () { var p = active; active = run; fn(); active = p; log('  effect: ' + name); }; run(); }
    var stage = w.querySelector('.fw-svstage'), count = state(0);
    var button = document.createElement('button'); button.type = 'button';
    var text = document.createTextNode(''); button.appendChild(text);
    var anchor = document.createComment('if'), p = null;
    button.addEventListener('click', function () { log('click → count = ' + (count.v + 1)); set(count, count.v + 1); });
    var wrap = document.createElement('div'); wrap.className = 'fw-col'; wrap.appendChild(button); wrap.appendChild(anchor); stage.appendChild(wrap);
    effect('set_text(button)', function () { text.data = 'Clicked ' + get(count) + ' times'; });
    effect('if (count >= 3)', function () {
      var show = get(count) >= 3;
      if (show && !p) { p = document.createElement('p'); p.className = 'many'; anchor.after(p); effect('set_text(p)', function () { if (p) p.textContent = 'Double is ' + get(count) * 2; }); }
      else if (!show && p) { p.remove(); p = null; }
    });
    lines = ['mount: template cloned once, 2 effects created', 'Press the button: only these small effects run.']; logEl.textContent = lines.join('\n');
  });

  // ---- weighted decision matrix
  var OPTS = ['React (Next.js)', 'Vue (Nuxt)', 'Angular', 'SvelteKit', 'Solid'];
  var CRIT = [
    { k: 'team', label: 'Team already knows it', s: [5, 3, 3, 2, 2] },
    { k: 'hire', label: 'Hiring pool', s: [5, 3, 4, 2, 1] },
    { k: 'eco', label: 'Ecosystem and libraries', s: [5, 4, 4, 3, 2] },
    { k: 'mobile', label: 'Mobile code reuse', s: [5, 2, 2, 2, 2] },
    { k: 'perf', label: 'Small bundles / low-end devices', s: [3, 4, 3, 5, 5] },
    { k: 'struct', label: 'Built-in structure for many teams', s: [2, 3, 5, 3, 2] },
    { k: 'learn', label: 'Gentle learning curve', s: [3, 5, 2, 5, 3] }
  ];
  add('choosefw', 'fw-fw-matrix', 'A weighted decision matrix: set the weights for your project', 'How it works', function (host) {
    var w = box(host, '<p class="muted">Scores (1–5) are rough, general estimates; set the weights (0–5) to match your project, then challenge the scores for your own context.</p><div class="fw-two"><div class="fw-mxw"></div><div class="fw-mxres"></div></div>');
    var wEl = w.querySelector('.fw-mxw'), rEl = w.querySelector('.fw-mxres');
    var weights = { team: 5, hire: 3, eco: 3, mobile: 1, perf: 2, struct: 2, learn: 2 };
    wEl.innerHTML = CRIT.map(function (c) { return '<label class="fw-mxrow"><span>' + c.label + '</span><input type="range" min="0" max="5" value="' + weights[c.k] + '" data-k="' + c.k + '"><b>' + weights[c.k] + '</b></label>'; }).join('') +
      '<div class="row"><button type="button" data-p="startup">Startup, React devs, mobile later</button><button type="button" data-p="bank">Bank, 40 teams, forms</button><button type="button" data-p="widget">Embeddable widget</button></div>';
    var PRESETS = { startup: { team: 5, hire: 3, eco: 4, mobile: 5, perf: 2, struct: 1, learn: 2 }, bank: { team: 3, hire: 4, eco: 3, mobile: 0, perf: 1, struct: 5, learn: 1 }, widget: { team: 2, hire: 1, eco: 1, mobile: 0, perf: 5, struct: 0, learn: 3 } };
    function draw() {
      var totals = OPTS.map(function (o, i) { return { o: o, t: CRIT.reduce(function (s, c) { return s + weights[c.k] * c.s[i]; }, 0) }; });
      var max = Math.max.apply(null, totals.map(function (t) { return t.t; })) || 1;
      totals.sort(function (a, b) { return b.t - a.t; });
      rEl.innerHTML = totals.map(function (t, i) { return '<div class="fw-mxbar' + (i === 0 ? ' top' : '') + '"><span>' + t.o + '</span><i style="width:' + Math.round(t.t / max * 100) + '%"></i><b>' + t.t + '</b></div>'; }).join('') + '<p class="muted">A close result means: prototype the riskiest screen in the top two and decide with evidence.</p>';
    }
    wEl.addEventListener('input', function (e) { var k = e.target.dataset.k; if (!k) return; weights[k] = +e.target.value; e.target.nextElementSibling.textContent = e.target.value; draw(); });
    wEl.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; weights = Object.assign({}, PRESETS[b.dataset.p]); wEl.querySelectorAll('input').forEach(function (i) { i.value = weights[i.dataset.k]; i.nextElementSibling.textContent = i.value; }); draw(); });
    draw();
  });
})();
