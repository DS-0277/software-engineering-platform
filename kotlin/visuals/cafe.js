/*
 * Café Kotlin · the 3D lab of lesson 10.1.
 * The room is modelled and lit in Blender (light baked into textures); the people, cups and machines move live.
 * simulate(mode) is a small single-thread coroutine scheduler: every time shown on screen comes from it.
 */
(function () {
  'use strict';
  var THREE = window.THREE;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------ the scheduler */
  var WORK = 400;
  var ORDERS = [
    { id: 'E', name: 'Espresso', wait: 1500, mx: -3.6, sx: -2.75, who: 'custE', item: 'espresso', c: '#d9622b' },
    { id: 'T', name: 'Tea', wait: 3000, mx: 0, sx: 0.85, who: 'custT', item: 'tea', c: '#17807a' },
    { id: 'O', name: 'Toast', wait: 2200, mx: 3.6, sx: 4.4, who: 'custO', item: 'toast', c: '#d99a12' }
  ];
  function simulate(mode) {
    var t = 0, segs = [], thread = [], ready = ORDERS.map(function (o) { return { o: o, stage: 'start', at: 0 }; }), timers = [], done = {}, cancelled = null;
    if (mode === 'cancel') timers.push({ main: true, at: 2000 });
    function seg(o, kind, a, b) { segs.push({ id: o.id, kind: kind, a: a, b: b }); }
    while (ready.length || timers.length) {
      timers.sort(function (x, y) { return x.at - y.at; });
      while (timers.length && timers[0].at <= t) ready.push(timers.shift());
      if (!ready.length) { thread.push({ kind: 'idle', a: t, b: timers[0].at }); t = timers[0].at; continue; }
      var job = ready.shift();
      if (job.main) {
        timers = timers.filter(function (x) { return x.o.id !== 'T'; });
        segs.forEach(function (s) { if (s.id === 'T' && s.kind === 'suspend') s.b = t; });
        cancelled = t; done.T = t; continue;
      }
      var o = job.o;
      if (t > job.at) seg(o, 'queued', job.at, t);
      seg(o, 'run', t, t + WORK); thread.push({ kind: 'run', id: o.id, stage: job.stage, a: t, b: t + WORK }); t += WORK;
      if (job.stage === 'serve') { done[o.id] = t; continue; }
      if (mode === 'block') {
        seg(o, 'block', t, t + o.wait); thread.push({ kind: 'block', id: o.id, a: t, b: t + o.wait }); t += o.wait;
        seg(o, 'run', t, t + WORK); thread.push({ kind: 'run', id: o.id, stage: 'serve', a: t, b: t + WORK }); t += WORK; done[o.id] = t;
      } else { seg(o, 'suspend', t, t + o.wait); timers.push({ o: o, stage: 'serve', at: t + o.wait }); }
    }
    return { mode: mode, end: t, segs: segs, thread: thread, done: done, cancelled: cancelled };
  }

  /* ------------------------------------------------------------ what each mode shows */
  var CODE_TOP = ['import kotlinx.coroutines.*', ''];
  var MODES = {
    suspend: { label: 'delay()', sub: 'suspends', code: CODE_TOP.concat([
      'fun main() = runBlocking {', '    launch { make("Espresso", 1500) }', '    launch { make("Tea", 3000) }', '    launch { make("Toast", 2200) }', '}', '',
      'suspend fun make(item: String, wait: Long) {', '    start(item)   // 400 ms of work', '    delay(wait)   // suspend, thread is free', '    serve(item)   // resume, 400 ms of work', '}']),
      L: { launch: { E: 3, T: 4, O: 5 }, start: 9, wait: 10, serve: 11 },
      steps: [
        [0, 'Three coroutines, one thread', 'launch starts three coroutines. The barista is the only thread, so espresso goes first.'],
        [400, 'delay() suspends, it does not wait', 'Espresso reaches delay(1500). A timer takes over and the barista walks away, free to work.'],
        [800, 'The same thread starts the next order', 'Tea is suspended too. The barista is already at the toaster.'],
        [1200, 'Nobody is blocked', 'All three orders are suspended. The thread is idle, and it could run anything else.'],
        [1900, 'The timer fires, espresso resumes', 'The coroutine continues on the line after delay(), with its local variables intact.'],
        [3400, 'Toast is ready', 'Toast finishes before tea, although it was launched later. The shortest wait resumes first.'],
        [3800, 'Tea resumes last', 'Tea resumes as soon as the thread is free again.'],
        [4200, 'Done in 4.2 seconds', 'runBlocking returns because every child has finished. The waits overlapped, so 6.7 s of waiting cost far less.']] },
    block: { label: 'Thread.sleep()', sub: 'blocks', code: CODE_TOP.concat([
      'fun main() = runBlocking {', '    launch { make("Espresso", 1500) }', '    launch { make("Tea", 3000) }', '    launch { make("Toast", 2200) }', '}', '',
      'fun make(item: String, wait: Long) {', '    start(item)         // 400 ms of work', '    Thread.sleep(wait)  // holds the thread', '    serve(item)         // 400 ms of work', '}']),
      L: { launch: { E: 3, T: 4, O: 5 }, start: 9, wait: 10, serve: 11 }, bad: [10],
      steps: [
        [0, 'The same three orders', 'Only one line changed: delay(wait) became Thread.sleep(wait).'],
        [400, 'The barista is frozen', 'Thread.sleep() keeps the thread. The barista stares at the machine for 1.5 seconds.'],
        [1900, 'Espresso is served', 'Tea and toast have not even started. They are waiting for a thread.'],
        [2700, 'Frozen again', 'Three more seconds holding the thread while the kettle boils.'],
        [6500, 'And again', 'Toast has waited more than six seconds before anyone looked at it.'],
        [9100, 'Done in 9.1 seconds', 'The waits ran one after another. On Android this would freeze the screen.']] },
    cancel: { label: 'cancel()', sub: 'stops one', code: CODE_TOP.concat([
      'fun main() = runBlocking {', '    launch { make("Espresso", 1500) }', '    val tea = launch { make("Tea", 3000) }', '    launch { make("Toast", 2200) }', '    delay(2000)', '    tea.cancel()', '}', '',
      'suspend fun make(item: String, wait: Long) {', '    start(item)   // 400 ms of work', '    delay(wait)   // can be cancelled here', '    serve(item)   // 400 ms of work', '}']),
      L: { launch: { E: 3, T: 4, O: 5 }, start: 11, wait: 12, serve: 13, cancel: 7 },
      steps: [
        [0, 'Keep a handle to the job', 'launch returns a Job. This time we keep the one for tea.'],
        [1200, 'All three are suspended', 'main is suspended as well, in its own delay(2000).'],
        [2000, 'main wants to continue', 'Its timer fired, but the barista is serving espresso. main waits for its turn.'],
        [2300, 'tea.cancel()', 'The suspended delay() throws CancellationException, so serve("Tea") never runs.'],
        [3400, 'The others are untouched', 'Cancelling one child does not disturb its siblings.'],
        [3800, 'Done in 3.8 seconds', 'runBlocking returns: every child has either finished or been cancelled.']] }
  };
  var INFO = {
    barista: ['The barista is the thread', 'There is only one. It can run one coroutine at a time, and it is precious: while it is blocked, nothing else moves.'],
    E: ['launch { make("Espresso", 1500) }', 'A coroutine: a piece of work that can pause and continue later. Thousands of them can share one thread.'],
    T: ['launch { make("Tea", 3000) }', 'The longest wait. While the kettle heats, the coroutine is only a small object in memory. It holds no thread.'],
    O: ['launch { make("Toast", 2200) }', 'Launched last, finished second. Coroutines resume when their wait ends, not in launch order.'],
    machine: ['The machine is the timer', 'delay() hands the wait to a timer and gives the thread back. When it rings, the coroutine queues up to resume.']
  };

  var HTML = "<div class=\"cf-modes\" role=\"group\" aria-label=\"How an order waits\"><button type=\"button\" data-mode=\"suspend\">delay()<span>suspends</span></button><button type=\"button\" data-mode=\"block\">Thread.sleep()<span>blocks</span></button><button type=\"button\" data-mode=\"cancel\">cancel()<span>stops one</span></button><div class=\"cf-total\" data-id=\"total\"></div></div><div class=\"cf-stage\" data-id=\"stage\"><canvas data-id=\"gl\" aria-label=\"3D café with a robot barista, an espresso machine, a kettle, a toaster and three guests\"></canvas><div class=\"cf-tags\" data-id=\"tags\"></div><div class=\"cf-pop\" data-id=\"pop\" role=\"status\" hidden><b data-id=\"popT\"></b><p data-id=\"popP\"></p><button type=\"button\" class=\"cf-fix\" data-id=\"popFix\">Use delay() instead</button><button type=\"button\" class=\"cf-x\" data-id=\"popX\" aria-label=\"Close\">×</button></div><div class=\"cf-card\" data-id=\"card\" hidden><b data-id=\"cardT\"></b><p data-id=\"cardP\"></p><button type=\"button\" class=\"cf-x\" data-id=\"cardX\" aria-label=\"Close\">×</button></div></div><div class=\"cf-bar\"><button type=\"button\" data-id=\"prev\" aria-label=\"Previous step\">◀</button><button type=\"button\" data-id=\"play\" class=\"cf-play\">Pause</button><button type=\"button\" data-id=\"next\" aria-label=\"Next step\">▶</button><button type=\"button\" data-id=\"speed\" aria-label=\"Speed\">1×</button><output data-id=\"now\">0.0 s</output><button type=\"button\" class=\"cf-gap\" data-view=\"room\">Whole café</button><button type=\"button\" data-view=\"barista\">Follow barista</button><button type=\"button\" data-view=\"seat\">Guest seat</button><button type=\"button\" data-id=\"names\" aria-pressed=\"true\">Name tags</button></div><div class=\"cf-two\"><pre class=\"cf-code\" data-id=\"code\"></pre><section class=\"cf-step\" aria-live=\"polite\"><small data-id=\"stepNo\"></small><h4 data-id=\"stepT\"></h4><p data-id=\"stepP\"></p><dl><dt>Barista</dt><dd>the main thread, the only one</dd><dt>Order</dt><dd>a coroutine, started by launch</dd><dt>Machine</dt><dd>the timer behind delay()</dd></dl><div class=\"cf-legend\"><span style=\"--b:#8c6a4a\">running</span><span style=\"--b:repeating-linear-gradient(135deg,#c9a98a 0 4px,#efe3cc 4px 8px)\">suspended</span><span style=\"--b:#b23a28\">blocking</span><span style=\"--b:transparent\">waiting for the thread</span></div></section></div><div class=\"cf-time\"><div class=\"cf-inner\"><div data-id=\"lanes\"></div><div class=\"cf-head\" data-id=\"head\"></div></div><input data-id=\"scrub\" class=\"cf-scrub\" type=\"range\" min=\"0\" max=\"9100\" step=\"10\" value=\"0\" aria-label=\"Time in the café\"></div>";
  window.KTCAFE = { simulate: simulate, modes: MODES };

  window.reg('cafe-kotlin', function (host) {
    host.classList.add('cafe-host');
    host.innerHTML = '<div class="cafe">' + HTML + '</div>';
    var $ = function (id) { return host.querySelector('[data-id="' + id + '"]'); }, open = $('stage'), sign = document.createElement('div');
    sign.className = 'k3-load'; sign.textContent = 'Opening the café…'; open.appendChild(sign);
    function start() {
      window.KT3D.load('cafe').then(function () { mount(host, $, window.KT_CAFE_PARTS); sign.remove(); host.dataset.ready = '1'; })
        .catch(function (e) { sign.textContent = 'The 3D room could not load here. The lesson explains the same in words.'; if (window.console) console.warn('Café: ' + e.message); });
    }
    if (window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { io.disconnect(); start(); } }, { rootMargin: '500px' }); io.observe(open); } else start();
  });

  function mount(host, $, PARTS) {
    var DATA = { stat: window.KT_SETS.cafe, dyn: PARTS };
    /* ------------------------------------------------------------ load Blender geometry */
    function bytes(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; }
    function toLin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    var stage = $('stage'), canvas = $('gl');
    var R = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true });
    R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    var S = new THREE.Scene(); S.background = new THREE.Color(0xd9c4a0); S.fog = new THREE.Fog(0xd9c4a0, 22, 40);
    var C = new THREE.PerspectiveCamera(32, 1.6, 0.1, 80);
    var hits = [];
    Object.keys(DATA.stat).forEach(function (k) {
      var d = DATA.stat[k], g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bytes(d.p)), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bytes(d.u)), 2, true));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes(d.i)), 1));
      var tx = new THREE.TextureLoader().load(d.img, function () { dirty = true; }); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
      S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tx, side: k === 'props' ? THREE.DoubleSide : THREE.FrontSide })));
    });
    function dyn(name) {
      var d = DATA.dyn[name], g = new THREE.BufferGeometry(), c = new Uint8Array(bytes(d.c)), f = new Float32Array(c.length);
      for (var i = 0; i < c.length; i++) f[i] = toLin(c[i]);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bytes(d.p)), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(bytes(d.n)), 3, true));
      g.setAttribute('color', new THREE.BufferAttribute(f, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes(d.i)), 1));
      var m = new THREE.Mesh(g, name === 'eyes' ? new THREE.MeshBasicMaterial({ color: 0xffd98a }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }));
      m.castShadow = true; m.receiveShadow = name !== 'eyes'; return m;
    }
    S.add(new THREE.HemisphereLight(0xfff0d8, 0xb98a5c, 0.72));
    var sun = new THREE.DirectionalLight(0xffdfb4, 0.95); sun.position.set(-9, 10, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 30 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5; S.add(sun);
    [-2.1, 2.1].forEach(function (x) { var l = new THREE.PointLight(0xffc983, 0.5, 6, 1.6); l.position.set(x, 3.9, -0.4); S.add(l); });
    function catcher(w, d, x, y, z, o) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.ShadowMaterial({ color: 0x3a2010, opacity: o })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; S.add(m); }
    catcher(14, 9, 0, 0.042, 0.5, 0.3); catcher(12.1, 1.1, 0, 1.226, 0.15, 0.32); catcher(12.2, 1.35, 0, 1.275, -3.16, 0.28);

    /* actors */
    var barista = new THREE.Group(), body = dyn('barista'), head = new THREE.Group(), armL = dyn('armL'), armR = dyn('armR'), eyes = dyn('eyes');
    head.add(dyn('head'), eyes); head.position.y = 1.62; armL.position.set(-0.42, 1.3, 0); armR.position.set(0.42, 1.3, 0); barista.add(body, head, armL, armR); S.add(barista);
    var cust = {}, items = {}, slices = dyn('slices'); S.add(slices);
    ORDERS.forEach(function (o) { cust[o.id] = dyn(o.who); items[o.id] = dyn(o.item); S.add(cust[o.id], items[o.id]); });
    function tagHit(obj, key) { obj.traverse(function (m) { if (m.isMesh) { m.userData.key = key; hits.push(m); } }); }
    tagHit(barista, 'barista'); ORDERS.forEach(function (o) {
      tagHit(cust[o.id], o.id);
      var h = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.5, 0.9), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(o.mx, 2, -3.15); h.userData.key = 'machine'; S.add(h); hits.push(h);
    });
    /* soft sprites: steam, glow, sun dust */
    function dot(stops) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
    var puffT = dot([[0, 'rgba(255,248,235,.75)'], [0.5, 'rgba(255,246,230,.28)'], [1, 'rgba(255,246,230,0)']]), glowT = dot([[0, 'rgba(255,190,90,.95)'], [0.4, 'rgba(255,150,50,.35)'], [1, 'rgba(255,140,40,0)']]);
    var steam = [];
    [['E', -3.6, 1.95, -2.75], ['T', -0.74, 2.12, -3.15], ['O', 3.6, 2.3, -3.2]].forEach(function (s) {
      for (var i = 0; i < 9; i++) { var p = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); p.userData = { id: s[0], x: s[1], y: s[2], z: s[3], k: i / 9 }; S.add(p); steam.push(p); }
    });
    var glow = {}; ORDERS.forEach(function (o) { var g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); g.position.set(o.mx, o.id === 'T' ? 1.42 : 1.75, -2.62); g.scale.setScalar(1.7); S.add(g); glow[o.id] = g; });
    [-2.1, 2.1].forEach(function (x) { var g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })); g.position.set(x, 4.02, -0.1); g.scale.setScalar(2.1); S.add(g); });
    var motes = new THREE.BufferGeometry(), mp = []; for (var i = 0; i < 90; i++) mp.push(Math.random(), Math.random(), Math.random()); motes.setAttribute('position', new THREE.Float32BufferAttribute(new Array(270).fill(0), 3));
    var dust = new THREE.Points(motes, new THREE.PointsMaterial({ map: puffT, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false })); dust.frustumCulled = false; S.add(dust);
    /* a wedge of sunlight falling through the window */
    (function () {
      var g = new THREE.BufferGeometry(), v = [], c = [], ix = [], n = 0;
      [[-1.9, 1.7], [0, 1.7], [1.85, 1.7]].forEach(function (w) {
        [[w[0] - w[1] / 2], [w[0] + w[1] / 2]].forEach(function (e, s) { var z = -e[0]; v.push(-6.95, 4.75, z, -6.95, 1.65, z, -6.95 + 5.2, 0.05, z - 1.6, -6.95 + 2.0, 0.05, z - .7); [.3, .3, 0, 0].forEach(function (a) { c.push(1, .82, .52, a); }); ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; });
      });
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setIndex(ix);
      S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
    })();

    /* ------------------------------------------------------------ state at time t */
    var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, mix = function (a, b, k) { return a + (b - a) * k; };
    var AISLE = -1.75, HOME = 1.6;
    function order(id) { return ORDERS.filter(function (o) { return o.id === id; })[0]; }
    /* where the barista stands over time: [t, x, z, turn], turn 0 = faces the guests, PI = faces the machines */
    function path(sim) {
      var k = [[0, HOME, AISLE, 0]], last = function () { return k[k.length - 1]; };
      sim.thread.forEach(function (s) {
        var o = s.id && order(s.id), p = last();
        if (s.kind === 'run' && s.stage === 'start') { k.push([s.a, p[1], p[2], p[3]], [s.a + 190, o.mx + 0.35, -2.05, Math.PI], [s.b, o.mx + 0.35, -2.05, Math.PI]); }
        if (s.kind === 'run' && s.stage === 'serve') { k.push([s.a, p[1], p[2], p[3]], [s.a + 130, o.mx + 0.35, -2.05, Math.PI], [s.a + 190, o.mx + 0.35, -2.05, Math.PI], [s.a + 310, o.sx, -1.2, 0], [s.b, o.sx, -1.2, 0]); }
        if (s.kind === 'idle') { k.push([s.a, p[1], p[2], p[3]], [Math.min(s.b, s.a + 260), HOME + 0.2, AISLE, 0]); }
      });
      return k;
    }
    function at(k, t) { for (var i = k.length - 1; i > 0; i--) if (t >= k[i - 1][0]) { var a = k[i - 1], b = k[i], d = b[0] - a[0], q = t >= b[0] ? 1 : ease(d ? (t - a[0]) / d : 1); return { x: mix(a[1], b[1], q), z: mix(a[2], b[2], q), r: mix(a[3], b[3], q), v: t < b[0] && (a[1] !== b[1]) ? Math.sign(b[1] - a[1]) * Math.sin(Math.PI * (t - a[0]) / d) : 0 }; } var f = k[0]; return { x: f[1], z: f[2], r: f[3], v: 0 }; }
    function find(list, t, id) { for (var i = list.length - 1; i >= 0; i--) { var s = list[i]; if ((!id || s.id === id) && t >= s.a && t < s.b) return s; } return null; }

    var mode = 'suspend', sim, track, T = 0, playing = false, speed = 1, dirty = true, dismissed = false, clock = 0, view = 'room';
    var orbit = { yaw: 0.1, pitch: 0.47, dist: 17.6, x: 0.15, y: 1.5, z: -0.55 }, want = Object.assign({}, orbit);
    if (!calm) orbit = { yaw: -0.5, pitch: 0.24, dist: 25, x: 0, y: 1.6, z: -0.6 };

    function pose(now) {
      var th = find(sim.thread, T), b = at(track, T), blocked = th && th.kind === 'block', busy = th && th.kind === 'run', idle = !th || th.kind === 'idle';
      var walk = Math.abs(b.v), bob = Math.abs(Math.sin(T / 34)) * 0.09 * Math.min(1, walk * 2);
      barista.position.set(b.x, bob, b.z); barista.rotation.y = b.r + b.v * (b.r > 1.5 ? -0.7 : 0.7);
      barista.rotation.z = Math.sin(T / 34) * 0.05 * Math.min(1, walk * 2);
      var carry = 0, carryId = null; if (busy && th.stage === 'serve') { var q = T - th.a; if (q > 150 && q < 350) carryId = th.id; carry = ease((q - 120) / 50) * (1 - ease((q - 350) / 45)); }
      var fix = busy && th.stage === 'start' && T - th.a > 170 ? 1 : 0;
      armL.rotation.x = -1.15 * carry - fix * (0.9 + 0.35 * Math.sin(T / 16)) - (walk > 0.1 && !carry ? 0.5 * Math.sin(T / 34) : 0); armR.rotation.x = -1.15 * carry - fix * (0.9 + 0.35 * Math.cos(T / 16)) + (walk > 0.1 && !carry ? 0.5 * Math.sin(T / 34) : 0);
      armR.rotation.z = idle ? 2.3 + 0.3 * Math.sin(now * 5) : 0; armL.rotation.z = 0;
      head.rotation.x = blocked ? 0.12 : 0; head.rotation.y = blocked ? 0.05 * Math.sin(now * 22) : idle ? 0.25 * Math.sin(now * 1.3) : 0; head.position.y = 1.62 + 0.015 * Math.sin(now * 2.4);
      eyes.material.color.set(blocked ? 0xff5a3c : idle ? 0x9fe08a : 0xffd98a); eyes.scale.y = (now % 3.4) < 0.12 ? 0.12 : 1; eyes.position.y = eyes.scale.y < 1 ? 0.33 : 0;
      ORDERS.forEach(function (o, n) {
        var c = cust[o.id], end = sim.done[o.id], gone = sim.mode === 'cancel' && o.id === 'T' && T >= end, served = T >= end && !gone, it = items[o.id], hop = served ? Math.max(0, Math.sin((T - end) / 55)) * 0.22 * Math.max(0, 1 - (T - end) / 700) : 0;
        var cross = sim.mode === 'block' && !served && T > 1400 + n * 200;
        c.position.set(o.mx, 0.98 + hop, 1.75); c.rotation.set(0, (cross ? 0.16 * Math.sin(now * 9 + n) : 0.1 * Math.sin(now * 1.1 + n * 2)) + (served ? -0.3 : 0), cross ? 0.05 * Math.sin(now * 13 + n) : 0); c.visible = true;
        if (gone) { var w = ease((T - end) / 700); c.position.set(mix(o.mx, 2.4, w), 0.98 - 0.94 * ease((T - end) / 180) + 0.06 * Math.abs(Math.sin((T - end) / 40)), 1.75 + 3 * w); c.rotation.y = mix(0, 2.6, ease((T - end) / 250)); c.visible = w < 0.995; c.scale.setScalar(1 - 0.3 * w); } else c.scale.setScalar(1);
        var starts = sim.segs.filter(function (s) { return s.id === o.id && s.kind === 'run'; }), s0 = starts[0], s1 = starts[1];
        it.visible = T > s0.a + 190 && !gone && !(o.id === 'O' && !(s1 && T > s1.a + 150));
        if (served || (s1 && T > s1.a + 340)) it.position.set(o.sx, 1.225, 0.2);
        else if (carryId === o.id) { var f = new THREE.Vector3(0, 1.42, 0.62).applyAxisAngle(new THREE.Vector3(0, 1, 0), barista.rotation.y); it.position.copy(barista.position).add(f); }
        else it.position.set(o.id === 'E' ? -3.6 : 0.88, o.id === 'E' ? 1.52 : 1.275, o.id === 'E' ? -2.85 : -2.85);
        var wait = find(sim.segs, T, o.id), on = wait && (wait.kind === 'suspend' || wait.kind === 'block'); glow[o.id].material.opacity = on ? 0.5 + 0.12 * Math.sin(now * 6) : 0;
        if (o.id === 'O') { var down = T > s0.a + 260 && s1 && T < s1.a - 20; slices.visible = T > s0.a + 200 && s1 && T < s1.a + 150 || T <= s0.a; slices.position.set(3.6, down ? 1.83 : 2.13 + (s1 && T > s1.a - 20 ? 0.12 * Math.max(0, 1 - Math.abs(T - s1.a - 40) / 60) : 0), -3.2); if (T <= s0.a) slices.visible = false; }
      });
      steam.forEach(function (p) {
        var u = p.userData, s = find(sim.segs, T, u.id), on = s && (s.kind === 'suspend' || s.kind === 'block'), k = (u.k + now * 0.28) % 1;
        p.visible = !!on; p.position.set(u.x + 0.12 * Math.sin(now * 1.7 + u.k * 20) * k, u.y + k * 1.15, u.z); p.scale.setScalar(0.16 + 0.5 * k); p.material.opacity = (u.id === 'O' ? 0.4 : 0.85) * Math.sin(Math.PI * k);
      });
      var a = motes.attributes.position; for (var i = 0; i < 90; i++) { var q = (mp[i * 3 + 1] + now * 0.012) % 1; a.setXYZ(i, -6.6 + 5 * mp[i * 3] + 0.2 * Math.sin(now * 0.3 + i), 0.3 + 3.6 * q, -2.6 + 5 * mp[i * 3 + 2]); } a.needsUpdate = true;
    }

    /* ------------------------------------------------------------ labels, code, timeline */
    var tags = {}, layer = $('tags');
    function mkTag(k, cls) { var e = document.createElement('div'); e.className = 'cf-tag ' + cls; layer.appendChild(e); tags[k] = e; return e; }
    mkTag('barista', 'thread'); ORDERS.forEach(function (o) { var e = mkTag(o.id, 'co'); e.style.setProperty('--c', o.c); });
    var SMALL = { get matches() { return stage.clientWidth < 860; } };
    var WORDS = { run: 'running', suspend: 'suspended', block: 'blocking', queued: 'waiting for the thread', done: 'done', cancelled: 'cancelled' };
    function setTag(e, html, v, below) {
      if (e._h !== html) { e.innerHTML = html; e._h = html; }
      var p = v.clone().project(C), w = stage.clientWidth, h = stage.clientHeight, half = e.offsetWidth / 2 + 4; var tx = Math.max(half, Math.min(w - half, (p.x * 0.5 + 0.5) * w)), ty = Math.max(e.offsetHeight + 4, (-p.y * 0.5 + 0.5) * h);
      // a sign that would cover an earlier one goes below it
      (below || []).forEach(function (q) { if (q.style.display !== 'none' && Math.abs(q._x - tx) < half + q.offsetWidth / 2 && ty > q._y - q.offsetHeight - 4 && ty - e.offsetHeight < q._y + 4) ty = q._y + e.offsetHeight + 6; });
      e._x = tx; e._y = ty; e.style.transform = 'translate(-50%,-100%) translate(' + tx + 'px,' + ty + 'px)'; e.style.display = p.z < 1 && Math.abs(p.x) < 1.05 ? '' : 'none';
    }
    function sec(ms) { return (ms / 1000).toFixed(1) + ' s'; }
    function hud() {
      var th = find(sim.thread, T), st = !th || th.kind === 'idle' ? (T >= sim.end ? 'finished' : 'free') : th.kind === 'block' ? 'blocked' : 'working';
            ORDERS.forEach(function (o) {
        var s = find(sim.segs, T, o.id), k = s ? s.kind : T >= sim.done[o.id] ? (sim.mode === 'cancel' && o.id === 'T' ? 'cancelled' : 'done') : 'queued', left = s && (k === 'suspend' || k === 'block') ? ' ' + sec(s.b - T) : '';
        if (sim.mode === 'cancel' && o.id === 'T' && k === 'suspend') left = ' ' + sec(3800 - T);
        var pc = s && (k === 'suspend' || k === 'block') ? (T - s.a) / o.wait * 100 : k === 'done' ? 100 : 0;
        tags[o.id].className = 'cf-tag co ' + k; setTag(tags[o.id], '<b>' + o.name + '</b><i>' + (SMALL.matches && k === 'queued' ? 'waiting' : WORDS[k]) + left + '</i><u style="--p:' + pc.toFixed(0) + '%"></u>', new THREE.Vector3(o.mx, 3.72, -3.0));
      });
      tags.barista.className = 'cf-tag thread ' + st; setTag(tags.barista, '<b>main thread</b><i>' + st + '</i>', new THREE.Vector3(barista.position.x, 2.95, barista.position.z), ORDERS.map(function (o) { return tags[o.id]; }));
      var steps = MODES[mode].steps, n = 0; steps.forEach(function (s, i) { if (T >= s[0] - 0.5) n = i; });
      if (hud.n !== n || hud.m !== mode) { hud.n = n; hud.m = mode; $('stepNo').textContent = 'Step ' + (n + 1) + ' of ' + steps.length; $('stepT').textContent = steps[n][1]; $('stepP').textContent = steps[n][2]; }
      $('now').textContent = sec(T); $('scrub').value = T; $('head').style.left = 'calc(var(--lane) + (100% - var(--lane)) * ' + T / 9100 + ')';
      var L = MODES[mode].L, hot = []; if (th && th.kind === 'run') hot = [L[th.stage], L.launch[th.id]]; if (th && th.kind === 'block') hot = [L.wait, L.launch[th.id]]; if (th && th.kind === 'idle') hot = [L.wait];
      if (sim.cancelled && T >= sim.cancelled && T < sim.cancelled + 350) hot = [L.cancel];
      var hk = mode + hot; if (hud.h !== hk) { hud.h = hk; [].forEach.call($('code').children, function (e, i) { e.classList.toggle('on', hot.indexOf(i) >= 0); }); }
      var pop = $('pop'), show = null;
      if (mode === 'block' && T >= 700 && T < sim.end) show = ['red', 'Flow broken', 'Thread.sleep() keeps the barista at one machine. ' + ORDERS.filter(function (o) { return T < sim.segs.filter(function (s) { return s.id === o.id && s.kind === 'run'; })[0].a; }).map(function (o) { return o.name; }).join(' and ') + ' cannot start.', 1];
      if (show && T >= 6100) show[2] = 'Every wait held the only thread, so the orders ran one after another.';
      if (mode === 'cancel' && T >= 2300 && T < 3400) show = ['amber', 'Tea cancelled', 'Only this coroutine stops. Espresso and toast carry on.', 0];
      pop.hidden = !show || dismissed; if (show && hud.p !== show[2]) { hud.p = show[2]; pop.className = 'cf-pop ' + show[0]; $('popT').textContent = show[1]; $('popP').textContent = show[2]; $('popFix').hidden = !show[3]; }
    }
    function paint(l) { return window.highlightCode(l, 'kotlin'); }
    function setMode(m, keep) {
      mode = m; sim = simulate(m); track = path(sim); T = 0; dismissed = false; playing = !keep; dirty = true;
      [].forEach.call(host.querySelectorAll('[data-mode]'), function (b) { b.setAttribute('aria-pressed', b.dataset.mode === m); });
      $('code').innerHTML = MODES[m].code.map(function (l, i) { return '<span class="ln' + ((MODES[m].bad || []).indexOf(i) >= 0 ? ' bad' : '') + '">' + (paint(l) || ' ') + '</span>'; }).join('');
       var lanes = [['main thread', sim.thread, null]].concat(ORDERS.map(function (o) { return [o.name, sim.segs.filter(function (s) { return s.id === o.id; }), o.c]; }));
      $('lanes').innerHTML = lanes.map(function (l) { return '<div class="cf-lane"><span>' + l[0] + '</span><div>' + l[1].map(function (s) { var c = s.id ? order(s.id).c : ''; return '<em class="' + s.kind + '" style="left:' + s.a / 91 + '%;width:' + (s.b - s.a) / 91 + '%;--c:' + c + '" title="' + (s.kind === 'idle' ? 'free' : WORDS[s.kind]) + ', ' + sec(s.b - s.a) + '"></em>'; }).join('') + (sim.cancelled && l[0] === 'Tea' ? '<em class="x" style="left:' + sim.cancelled / 91 + '%">✕</em>' : '') + '</div></div>'; }).join('');
      $('total').innerHTML = 'Total <b>' + sec(sim.end) + '</b>'; $('total').className = 'cf-total ' + m; btn(); hud.p = null;
    }
    function btn() { $('play').textContent = playing ? 'Pause' : T >= sim.end ? 'Replay' : 'Play'; }
    function jump(d) { var s = MODES[mode].steps.map(function (x) { return x[0]; }), n = hud.n + d; T = Math.min(sim.end, s[Math.max(0, Math.min(s.length - 1, n))] + (d ? 1 : 0)); playing = false; dirty = true; btn(); }

    /* ------------------------------------------------------------ camera and input */
    var VIEWS = { room: { yaw: 0.1, pitch: 0.47, dist: 17.6, x: 0.15, y: 1.5, z: -0.55 }, seat: { yaw: 0.12, pitch: 0.24, dist: 8.6, x: 0.7, y: 1.95, z: -1.3 }, barista: { yaw: -0.24, pitch: 0.36, dist: 9.4, x: 0, y: 1.6, z: -1.7 } };
    function setView(v) { view = v; Object.assign(want, VIEWS[v]); fit(); [].forEach.call(host.querySelectorAll('[data-view]'), function (b) { b.setAttribute('aria-pressed', b.dataset.view === v); }); dirty = true; }
    function fit() { var small = stage.clientWidth < 560; if (small && view === 'barista') want.dist = 12.5; var a = stage.clientWidth / Math.max(1, stage.clientHeight); if (view === 'room') want.dist = 17.6 * Math.max(1, 1.6 / a); }
    function camera(k) {
      if (view === 'barista') want.x = barista.position.x; Object.keys(want).forEach(function (n) { orbit[n] = mix(orbit[n], want[n], k); });
      S.fog.near = orbit.dist + 7; S.fog.far = orbit.dist + 26; var c = Math.cos(orbit.pitch); C.position.set(orbit.x + orbit.dist * Math.sin(orbit.yaw) * c, orbit.y + orbit.dist * Math.sin(orbit.pitch), orbit.z + orbit.dist * Math.cos(orbit.yaw) * c); C.lookAt(orbit.x, orbit.y, orbit.z); C.updateMatrixWorld();
    }
    var ptr = {}, moved = 0, pinch = 0;
    canvas.addEventListener('pointerdown', function (e) { ptr[e.pointerId] = [e.clientX, e.clientY]; moved = 0; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      var p = ptr[e.pointerId]; if (!p) return; var dx = e.clientX - p[0], dy = e.clientY - p[1], ids = Object.keys(ptr); ptr[e.pointerId] = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      if (ids.length === 2) { var a = ptr[ids[0]], b = ptr[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) want.dist = Math.max(6, Math.min(24, want.dist * pinch / d)); pinch = d; return; }
      want.yaw = Math.max(-0.75, Math.min(0.85, want.yaw - dx * 0.005)); want.pitch = Math.max(0.12, Math.min(1.1, want.pitch + dy * 0.004));
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function (e) { delete ptr[e.pointerId]; pinch = 0; if (n === 'pointerup' && moved < 6) pick(e); }); });
    canvas.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); want.dist = Math.max(6, Math.min(24, want.dist * (1 + e.deltaY * 0.002))); }, { passive: false });
    function pick(e) {
      var r = canvas.getBoundingClientRect(), ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), C);
      var h = ray.intersectObjects(hits, false).filter(function (x) { return x.object.visible; })[0], card = $('card'); if (!h) { card.hidden = true; return; } var i = INFO[h.object.userData.key]; $('cardT').textContent = i[0]; $('cardP').textContent = i[1]; card.hidden = false;
    }
    $('cardX').onclick = function () { $('card').hidden = true; }; $('popX').onclick = function () { dismissed = true; hud(); };
    $('popFix').onclick = function () { setMode('suspend'); };
    [].forEach.call(host.querySelectorAll('[data-mode]'), function (b) { b.onclick = function () { setMode(b.dataset.mode); }; });
    [].forEach.call(host.querySelectorAll('[data-view]'), function (b) { b.onclick = function () { setView(b.dataset.view); }; });
    $('play').onclick = function () { if (T >= sim.end) { T = 0; dismissed = false; } playing = !playing; btn(); };
    $('prev').onclick = function () { jump(-1); }; $('next').onclick = function () { jump(1); };
    $('scrub').oninput = function () { T = Math.min(sim.end, +this.value); playing = false; btn(); };
    $('speed').onclick = function () { speed = speed === 1 ? 2 : speed === 2 ? 0.5 : 1; this.textContent = speed + '×'; };
    $('names').onclick = function () { var on = layer.hidden; layer.hidden = !on; this.setAttribute('aria-pressed', on); };
    function size() { var w = stage.clientWidth, h = stage.clientHeight; R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); fit(); }
    new ResizeObserver(size).observe(stage);
    var seen = true; if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(stage);
    function draw(k) { pose(clock); camera(k); hud(); R.render(S, C); }
    var prev = 0, stopped = false;
    function loop(ms) { if (stopped) return; if (!host.isConnected) { R.dispose(); if (R.forceContextLoss) R.forceContextLoss(); return; } requestAnimationFrame(loop); ms = ms || 0; var dt = Math.min(0.05, (ms - prev) / 1000); prev = ms; if (!seen) return; clock += calm ? 0 : dt; if (playing) { T += dt * 1000 / 4.2 * speed; if (T >= sim.end) { T = sim.end; playing = false; btn(); } } draw(1 - Math.exp(-dt * 3.2)); }
    setMode('suspend', calm); setView(stage.clientWidth < 560 ? 'barista' : 'room'); size();
    host.cafe = { screen: function () { var p = new THREE.Vector3(barista.position.x, 1.2, barista.position.z).project(C); return { x: (p.x + 1) / 2 * stage.clientWidth, y: (1 - p.y) / 2 * stage.clientHeight }; }, simulate: simulate, stop: function () { stopped = true; }, show: function (m, t, v, c) { stopped = true; if (m !== mode) setMode(m, true); T = t; clock = c || 1; if (v) setView(v); size(); draw(1); } };
    requestAnimationFrame(loop);
  }
})();
