// Chapter 21 · widgets: comparing mobile approaches, the lifecycle on iOS and Android, an offline outbox,
// and a staged rollout
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }

  // ---- 21.1 approaches
  var APPROACHES = [
    { k: 'native', name: 'Native (SwiftUI + Compose)', s: { share: 0, apis: 2, feel: 2, web: 0, kotlin: 1, speed: 0 } },
    { k: 'kmp', name: 'Kotlin Multiplatform', s: { share: 1, apis: 2, feel: 2, web: 0, kotlin: 2, speed: 1 } },
    { k: 'cmp', name: 'Compose Multiplatform', s: { share: 2, apis: 1, feel: 1, web: 0, kotlin: 2, speed: 2 } },
    { k: 'rn', name: 'React Native (Expo)', s: { share: 2, apis: 1, feel: 2, web: 2, kotlin: 0, speed: 2 } },
    { k: 'flutter', name: 'Flutter', s: { share: 2, apis: 1, feel: 1, web: 0, kotlin: 0, speed: 2 } },
    { k: 'pwa', name: 'PWA', s: { share: 2, apis: 0, feel: 0, web: 2, kotlin: 0, speed: 2 } }
  ];
  var NEEDS = [['share', 'One codebase for both phones'], ['apis', 'Deep device features (widgets, AR, Bluetooth)'], ['feel', 'Looks and feels exactly like the platform'], ['web', 'Our team knows React / web'], ['kotlin', 'Our team knows Kotlin'], ['speed', 'Ship fast with a small team']];
  add('mobileapproaches', 'fw-mobile-approach', 'Tick what matters to your app and team', 'How it works', function (host) {
    var w = box(host, '<div class="be-needs">' + NEEDS.map(function (n, i) { return '<label><input type="checkbox" data-n="' + n[0] + '"' + (i === 0 || i === 3 ? ' checked' : '') + '> ' + esc(n[1]) + '</label>'; }).join('') + '</div><table class="be-rt"><thead><tr><th>Approach</th>' + NEEDS.map(function (n) { return '<th title="' + esc(n[1]) + '">' + esc(n[1].split(' ').slice(0, 2).join(' ')) + '</th>'; }).join('') + '<th>Fit</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    var G = ['✗', '~', '✓'], CL = ['be-c0', 'be-c1', 'be-c2'];
    function run() {
      var on = {}; w.querySelectorAll('[data-n]').forEach(function (c) { on[c.getAttribute('data-n')] = c.checked; });
      var rows = APPROACHES.map(function (a) { var score = 0, n = 0; NEEDS.forEach(function (x) { if (on[x[0]]) { score += a.s[x[0]]; n += 2; } }); return { a: a, fit: n ? Math.round(score / n * 100) : 0 }; });
      var best = rows.slice().sort(function (x, y) { return y.fit - x.fit; })[0];
      w.querySelector('tbody').innerHTML = rows.map(function (r) { return '<tr' + (r === best ? ' style="background:#e6f1e3"' : '') + '><td><b>' + esc(r.a.name) + '</b></td>' + NEEDS.map(function (x) { return '<td class="' + CL[r.a.s[x[0]]] + '" style="' + (on[x[0]] ? '' : 'opacity:.35') + '">' + G[r.a.s[x[0]]] + '</td>'; }).join('') + '<td><b>' + r.fit + '%</b></td></tr>'; }).join('');
      w.querySelector('.be-sum').textContent = Object.keys(on).some(function (k) { return on[k]; }) ? 'Best fit: ' + best.a.name + '. Scores are a starting point for discussion, not a verdict: prototype the hardest screen before committing.' : 'Tick at least one need.';
    }
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 21.2 lifecycle states
  add('applifecycle', 'fw-lifecycle-states', 'Press the events and watch the lifecycle callbacks', 'How it works', function (host) {
    var w = box(host, '<div class="row"><button type="button" class="be-chip on" data-p="ios">iOS (SwiftUI)</button><button type="button" class="be-chip" data-p="and">Android (Activity)</button><label><input type="checkbox" class="be-save" checked> save the draft on background</label></div>' +
      '<div class="row be-ev"></div><div class="be-pipe be-states"></div><p><b>Draft in memory:</b> <span class="be-mem"></span> · <b>Saved on disk:</b> <span class="be-disk"></span></p><ol class="be-mwlist be-log"></ol>');
    var P = 'ios', st, mem, disk, log;
    var STATES = { ios: ['not running', 'active', 'inactive', 'background', 'suspended'], and: ['not running', 'resumed', 'paused', 'stopped', 'process killed'] };
    function reset() { st = 'not running'; mem = ''; disk = ''; log = []; }
    var EVENTS = {
      launch: ['Launch', function () { if (st !== 'not running' && st !== 'process killed') return 'already running'; var restored = disk; mem = restored; st = P === 'ios' ? 'active' : 'resumed'; return P === 'ios' ? 'scenePhase → .active' + (restored ? ' · restored draft "' + restored + '"' : '') : 'onCreate → onStart → onResume' + (restored ? ' · restored "' + restored + '" from saved state' : ''); }],
      type: ['Type "2 croissants"', function () { if (st !== 'active' && st !== 'resumed') return 'app not in the foreground'; mem = '2 croissants'; return 'user types; draft is in memory only'; }],
      call: ['Phone call', function () { if (st === 'active') { st = 'inactive'; return 'scenePhase → .inactive (still visible, not interactive)'; } if (st === 'resumed') { st = 'paused'; return 'onPause'; } return 'nothing happens'; }],
      back: ['Call ends', function () { if (st === 'inactive') { st = 'active'; return 'scenePhase → .active'; } if (st === 'paused') { st = 'resumed'; return 'onResume'; } return 'nothing happens'; }],
      home: ['Swipe home', function () { if (st === 'active' || st === 'inactive') { st = 'background'; if (w.querySelector('.be-save').checked) disk = mem; return 'scenePhase → .background' + (w.querySelector('.be-save').checked ? ' · draft saved' : ''); } if (st === 'resumed' || st === 'paused') { st = 'stopped'; if (w.querySelector('.be-save').checked) disk = mem; return 'onPause → onStop' + (w.querySelector('.be-save').checked ? ' · draft saved (SavedStateHandle)' : ''); } return 'nothing happens'; }],
      rotate: ['Rotate', function () { if (P === 'ios') return st === 'active' ? 'SwiftUI re-lays out; state is kept' : 'nothing happens'; if (st !== 'resumed') return 'nothing happens'; var keep = w.querySelector('.be-save').checked; if (!keep) mem = ''; return 'onPause → onStop → onDestroy → onCreate → onStart → onResume' + (keep ? ' · draft restored from saved state' : ' · draft LOST (kept only in the Activity)'); }],
      idle: ['Time passes', function () { if (st === 'background') { st = 'suspended'; return 'suspended: no code runs'; } return 'nothing happens'; }],
      kill: ['System needs memory', function () { if (st === 'suspended' || st === 'stopped' || st === 'background') { st = P === 'ios' ? 'not running' : 'process killed'; mem = ''; return 'terminated silently: no callback runs, memory is gone'; } return st === 'not running' || st === 'process killed' ? 'nothing to kill' : 'foreground apps are not killed first'; }],
      reopen: ['Reopen', function () { if (st === 'background' || st === 'suspended') { st = 'active'; return 'scenePhase → .active (memory intact)'; } if (st === 'stopped') { st = 'resumed'; return 'onRestart → onStart → onResume'; } if (st === 'not running' || st === 'process killed') return EVENTS.launch[1](); return 'already in the foreground'; }]
    };
    function draw() {
      w.querySelector('.be-ev').innerHTML = Object.keys(EVENTS).filter(function (k) { return !(k === 'idle' && P === 'and'); }).map(function (k) { return '<button type="button" data-e="' + k + '">' + esc(EVENTS[k][0]) + '</button>'; }).join('');
      w.querySelectorAll('[data-e]').forEach(function (b) { b.addEventListener('click', function () { log.unshift(EVENTS[b.getAttribute('data-e')][0] + ': ' + EVENTS[b.getAttribute('data-e')][1]()); show(); }); });
      show();
    }
    function show() {
      w.querySelector('.be-states').innerHTML = STATES[P].map(function (s, i) { return (i ? '<span class="be-arrow">·</span>' : '') + '<span class="be-stage' + (s === st ? ' ran' : '') + '">' + esc(s) + '</span>'; }).join('');
      w.querySelector('.be-mem').innerHTML = mem ? pill('ok', mem) : pill('', 'empty');
      w.querySelector('.be-disk').innerHTML = disk ? pill('ok', disk) : pill('', 'nothing');
      w.querySelector('.be-log').innerHTML = log.slice(0, 7).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
    }
    w.querySelectorAll('[data-p]').forEach(function (b) { b.addEventListener('click', function () { P = b.getAttribute('data-p'); w.querySelectorAll('[data-p]').forEach(function (x) { x.classList.toggle('on', x === b); }); reset(); draw(); }); });
    reset(); draw();
  });

  // ---- 21.3 offline outbox
  add('devicefeatures', 'fw-offline-outbox', 'Offline-first: write locally, sync later', 'How it works', function (host) {
    var w = box(host, '<div class="row"><button type="button" class="be-net be-chip on">Online</button><button type="button" data-add="Basket: +1 sourdough">Add sourdough</button><button type="button" data-add="Basket: +2 croissants">Add croissants</button><button type="button" data-add="Note: leave at door">Add a note</button><button type="button" class="be-sync primary">Sync now</button></div>' +
      '<div class="be-needs"><div><b>Local database</b><ol class="be-mwlist be-db"></ol></div><div><b>Outbox (pending changes)</b><ol class="be-mwlist be-out"></ol><b>Server</b><ol class="be-mwlist be-srv"></ol></div></div><p class="be-sum"></p>');
    var online = true, db = [], out = [], srv = [], n = 0, msg = '';
    function sync() {
      if (!online) { msg = 'Offline: changes stay in the outbox. The app still works from the local database.'; return; }
      if (!out.length) { msg = 'Nothing to sync.'; return; }
      var sent = out.length; out.forEach(function (c) { if (!srv.some(function (s) { return s.id === c.id; })) srv.push(c); }); out = [];
      msg = 'Uploaded ' + sent + ' change' + (sent > 1 ? 's' : '') + ' with their ids, so a retry never duplicates them.';
    }
    function show() {
      var li = function (x) { return '<li>' + esc(x.text) + ' <span class="muted">#' + x.id + '</span></li>'; };
      w.querySelector('.be-db').innerHTML = db.map(li).join('') || '<li class="muted">empty</li>';
      w.querySelector('.be-out').innerHTML = out.map(li).join('') || '<li class="muted">empty</li>';
      w.querySelector('.be-srv').innerHTML = srv.map(li).join('') || '<li class="muted">empty</li>';
      var b = w.querySelector('.be-net'); b.textContent = online ? 'Online' : 'Offline (in a tunnel)'; b.classList.toggle('on', online);
      w.querySelector('.be-sum').textContent = msg + (out.length ? ' Badge in the app: "' + out.length + ' waiting to upload".' : '');
    }
    w.querySelectorAll('[data-add]').forEach(function (b) { b.addEventListener('click', function () { var c = { id: ++n, text: b.getAttribute('data-add') }; db.push(c); out.push(c); msg = 'Saved to the local database instantly and queued.'; if (online) sync(); show(); }); });
    w.querySelector('.be-net').addEventListener('click', function () { online = !online; msg = online ? 'Back online: the background worker drains the outbox.' : 'Signal lost.'; if (online) sync(); show(); });
    w.querySelector('.be-sync').addEventListener('click', function () { sync(); show(); });
    show();
  });

  // ---- 21.4 staged rollout
  add('shipping', 'fw-staged-rollout', 'A staged rollout with a hidden bug', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label><input type="checkbox" class="be-bug" checked> this build has a login bug on Android 12</label><label>Active users <select class="be-users"><option>20000</option><option selected>200000</option><option>2000000</option></select></label></div>' +
      '<div class="row"><button type="button" class="primary be-next">Next stage</button><button type="button" class="be-halt">Halt rollout</button><button type="button" class="be-reset">Start over</button><button type="button" class="be-all">Release to 100% at once</button></div><div class="be-pipe be-stg"></div><table class="be-rt"><thead><tr><th>Stage</th><th>Users on new build</th><th>Crash-free users</th><th>Users hit by the bug</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    var STAGES = [1, 10, 50, 100], at = -1, halted = false, rows = [];
    function stat(pct) { var users = +w.querySelector('.be-users').value, on = Math.round(users * pct / 100), bug = w.querySelector('.be-bug').checked, hit = bug ? Math.round(on * 0.08) : 0; return { on: on, hit: hit, cf: bug ? (100 - 8 * pct / 100 * 1).toFixed(2) : '99.95' }; }
    function show() {
      w.querySelector('.be-stg').innerHTML = STAGES.map(function (p, i) { return (i ? '<span class="be-arrow">→</span>' : '') + '<span class="be-stage' + (i === at ? (halted ? ' stop' : ' ran') : '') + '">' + p + '%</span>'; }).join('');
      w.querySelector('tbody').innerHTML = rows.join('');
      var bug = w.querySelector('.be-bug').checked, s = at >= 0 ? stat(STAGES[at]) : null;
      w.querySelector('.be-sum').textContent = at < 0 ? 'Press Next stage to start at 1%.' : halted ? 'Halted at ' + STAGES[at] + '%: ' + s.hit.toLocaleString() + ' users affected instead of ' + stat(100).hit.toLocaleString() + '. Fix, bump the build number and roll out the new build.' : bug && STAGES[at] >= 10 ? 'Crash-free users dropped below 99.5%. This is the moment to halt.' : bug ? 'Tiny sample so far. Watch Crashlytics/Sentry before going further.' : STAGES[at] === 100 ? 'Everyone has the new build, and it was healthy at every stage.' : 'Healthy so far.';
    }
    function go(i) { at = i; var s = stat(STAGES[i]); rows.push('<tr><td>' + STAGES[i] + '%</td><td>' + s.on.toLocaleString() + '</td><td class="' + (+s.cf < 99.5 ? 'be-c0' : 'be-c2') + '">' + s.cf + '%</td><td class="' + (s.hit ? 'be-c0' : '') + '">' + s.hit.toLocaleString() + '</td></tr>'); }
    w.querySelector('.be-next').addEventListener('click', function () { if (halted || at >= STAGES.length - 1) return; go(at + 1); show(); });
    w.querySelector('.be-all').addEventListener('click', function () { if (halted) return; rows = []; go(STAGES.length - 1); show(); });
    w.querySelector('.be-halt').addEventListener('click', function () { if (at >= 0) halted = true; show(); });
    w.querySelector('.be-reset').addEventListener('click', function () { at = -1; halted = false; rows = []; show(); });
    w.querySelectorAll('select,.be-bug').forEach(function (x) { x.addEventListener('change', function () { at = -1; halted = false; rows = []; show(); }); });
    show();
  });
})();
