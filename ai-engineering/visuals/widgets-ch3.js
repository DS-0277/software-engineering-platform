/*
 * AI Engineering course, chapter 3 widgets (Calling Models through APIs).
 * Uses window.AIKIT (the same toy kit learners use as AI in code).
 */
(function () {
  'use strict';
  function NAME(w) { return window.LANGUAGES ? window.LANGUAGES.word(w) : w; }   // a kit name as the chosen language writes it
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };
  function btn(text, fn, primary) { return el('button', { type: 'button', class: 'btn small' + (primary ? ' primary' : ''), text: text, onclick: fn }); }
  function money(x) { return x >= 100 ? '$' + Math.round(x).toLocaleString('en-GB') : x >= 1 ? '$' + x.toFixed(2) : '$' + x.toFixed(4); }
  // A runner for timed animations that stops by itself when the widget leaves the page.
  function animator(host) {
    var run = 0;
    return {
      start: function () { return ++run; },
      alive: function (id) { return id === run && host.isConnected; },
      stop: function () { run++; }
    };
  }

  /* -------------------------------------------------- 3.1 request builder (2D) */
  reg('request-builder', function (host) {
    var K = window.AIKIT;
    var DOC = '[RET-01] Unworn shoes can be returned within 30 days for a full refund.';
    var PRESETS = [
      ['Grounded question', { system: 'You are a support assistant for an online shop. Answer only from the documents and cite the id.\n' + DOC, user: 'Can I return unworn shoes?', max: 300 }],
      ['No documents', { system: 'You are a support assistant for an online shop.', user: 'Can I return unworn shoes?', max: 300 }],
      ['Tiny max_tokens', { system: 'You are a support assistant for an online shop. Answer only from the documents and cite the id.\n' + DOC, user: 'Can I return unworn shoes?', max: 5 }],
      ['Empty message', { system: 'You are a support assistant for an online shop.', user: '', max: 300 }]
    ];
    var cfg = null;
    var tabs = el('div'), sys = el('textarea', { class: 'ai-textarea', 'aria-label': 'System prompt' }), usr = el('input', { type: 'text', class: 'ai-textarea', style: 'min-height:0', 'aria-label': 'User message' });
    var ctl = el('div'), cols = el('div', { class: 'ai-cards' }), req = el('pre', { class: 'w-code', style: 'white-space:pre-wrap;margin:0' }), res = el('pre', { class: 'w-code', style: 'white-space:pre-wrap;margin:0' }), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs);
    host.appendChild(el('div', { class: 'w-label', text: 'system' })); host.appendChild(sys);
    host.appendChild(el('div', { class: 'w-label', text: 'user message' })); host.appendChild(usr);
    host.appendChild(ctl);
    var a = el('div', { class: 'ai-card' }), b = el('div', { class: 'ai-card' });
    a.appendChild(el('b', { text: 'Request (POST /v1/messages)' })); a.appendChild(req);
    b.appendChild(el('b', { text: 'Response' })); b.appendChild(res);
    cols.appendChild(a); cols.appendChild(b); host.appendChild(cols); host.appendChild(note);
    var max = SD.slider(ctl, { label: 'max_tokens', min: 1, max: 600, value: 300 }, function (v) { if (cfg) { cfg.max = v; draw(); } });
    function draw() {
      cfg.system = sys.value; cfg.user = usr.value;
      var messages = cfg.user.trim() ? [{ role: 'user', content: cfg.user }] : [];
      req.textContent = JSON.stringify({ model: 'balanced-m', max_tokens: cfg.max, system: cfg.system, messages: messages }, null, 2);
      K.chat({ model: 'balanced-m', system: cfg.system, messages: messages, maxTokens: cfg.max }).then(function (r) {
        res.textContent = JSON.stringify({ id: 'msg_01' + (r.usage.input * 7919 % 100000), model: r.model, content: [{ type: 'text', text: r.text }], stop_reason: r.stopReason === 'end' ? 'end_turn' : 'max_tokens', usage: { input_tokens: r.usage.input, output_tokens: r.usage.output } }, null, 2);
        b.className = 'ai-card ' + (r.stopReason === 'end' ? (/\[RET-01\]/.test(r.text) ? 'ok' : 'warn') : 'warn');
        note.innerHTML = r.stopReason === 'max_tokens'
          ? '<b>Cut off.</b> stop_reason is <code>max_tokens</code>: the answer is incomplete. Raise the limit, or tell the user it was truncated.'
          : /\[RET-01\]/.test(r.text)
            ? '<b>Complete and grounded.</b> stop_reason is <code>end_turn</code>, and the answer cites a document we sent. Log the usage: ' + r.usage.input + ' tokens in, ' + r.usage.output + ' out.'
            : '<b>Complete, but ungrounded.</b> With no documents the toy model makes up a policy. The request was valid; the content is not trustworthy.';
      }, function (e) {
        res.textContent = JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: e.message.replace(/^400 /, '') } }, null, 2);
        b.className = 'ai-card bad';
        note.innerHTML = '<b>HTTP 400.</b> The request itself is wrong, so retrying would fail the same way. Fix the request: here, the messages list is empty.';
      });
    }
    SD.tabs(tabs, PRESETS.map(function (p) { return p[0]; }), function (i) {
      cfg = { system: PRESETS[i][1].system, user: PRESETS[i][1].user, max: PRESETS[i][1].max };
      sys.value = cfg.system; usr.value = cfg.user; max.set(cfg.max); draw();
    });
    sys.addEventListener('input', draw); usr.addEventListener('input', draw);
  });

  /* -------------------------------------------------- 3.2 conversation growth (2D) */
  reg('conversation-growth', function (host) {
    var K = window.AIKIT;
    var SYSTEM = 'You are Ava, the assistant for Oak & Linen, a furniture shop. Answer in at most three sentences. Never promise refunds over £200.';
    var SCRIPT = [
      ['user', 'Hi, I ordered a sofa last week, order A-2231.'],
      ['assistant', 'Thanks! I can see order A-2231, a three-seat linen sofa. How can I help?'],
      ['user', 'It arrived with a torn cushion. Can I get a new cushion?'],
      ['assistant', 'Sorry about that. We can send a replacement cushion free of charge; it usually arrives in 5 working days.'],
      ['user', 'Great. Could it come before Saturday? We have guests.'],
      ['assistant', 'Express delivery is possible for £12, arriving Friday. Shall I arrange it?'],
      ['user', 'Yes please, and can you waive the £12?'],
      ['assistant', 'I have arranged express delivery and waived the fee as an apology. You will get a confirmation email shortly.'],
      ['user', 'Perfect. Also, what was my order number again?']
    ];
    var shown = 1, windowed = false;
    var ctl = el('div', { class: 'w-row', style: 'gap:8px;flex-wrap:wrap;margin:6px 0' }), msgs = el('div', { class: 'ai-cards', style: 'grid-template-columns:1fr' }), bars = el('div', { class: 'ai-bars' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    var wbtn = el('button', { type: 'button', class: 'ww-choice', text: 'Send only the last 4 messages', onclick: function () { windowed = !windowed; wbtn.classList.toggle('on', windowed); draw(); } });
    ctl.appendChild(btn('Next turn', function () { if (shown < SCRIPT.length) { shown += shown === 1 ? 2 : 2; if (shown > SCRIPT.length) shown = SCRIPT.length; draw(); } }, true));
    ctl.appendChild(btn('Start again', function () { shown = 1; draw(); }));
    ctl.appendChild(wbtn);
    host.appendChild(ctl); host.appendChild(msgs);
    host.appendChild(el('div', { class: 'w-label', text: 'Input tokens sent on each call' })); host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    function sentAt(n) { var all = SCRIPT.slice(0, n); return windowed ? all.slice(-4) : all; }
    function tokensAt(n) { return K.countTokens(SYSTEM) + sentAt(n).reduce(function (s, m) { return s + K.countTokens(m[1]) + 4; }, 0); }
    function draw() {
      var sent = sentAt(shown), first = shown - sent.length;
      msgs.innerHTML = '<div class="ai-card" style="background:#efe3f7;border-color:#b9a2dc"><b>system</b>' + esc(SYSTEM) + '</div>' + SCRIPT.slice(0, shown).map(function (m, i) {
        var off = i < first;
        return '<div class="ai-card" style="' + (m[0] === 'user' ? 'background:#dcebf7;border-color:#8fb5d9' : 'background:#f9e6c4;border-color:#e0a64f') + (off ? ';opacity:.35;text-decoration:line-through' : '') + '"><b>' + m[0] + (i === shown - 1 ? ' (new)' : '') + '</b>' + esc(m[1]) + '</div>';
      }).join('');
      var calls = [], total = 0;
      for (var n = 1; n <= shown; n += 2) { var t = tokensAt(n); calls.push(t); total += t; }
      var top = Math.max.apply(null, calls.concat([tokensAt(SCRIPT.length)]));
      bars.innerHTML = calls.map(function (t, i) { return '<div class="ai-bar' + (i === calls.length - 1 ? ' pick' : '') + '"><code>call ' + (i + 1) + '</code><div class="track"><div class="fill" style="width:' + (t / top * 100) + '%"></div></div><b>' + t + '</b></div>'; }).join('');
      SD.stats(stats, [['Messages sent this call', sent.length + ' + system'], ['Input tokens this call', calls[calls.length - 1]], ['Input tokens so far', total], ['Cost so far (balanced-m)', '$' + (total / 1e6).toFixed(5)]]);
      var lastQ = shown === SCRIPT.length;
      note.innerHTML = lastQ && windowed
        ? '<b>Forgotten.</b> The message with order A-2231 was not sent, so the model cannot answer "what was my order number?". Windowing saves tokens but loses facts: pin them (Lesson 2.6).'
        : lastQ
          ? 'All earlier turns were sent, so the model can see order <b>A-2231</b> in the first message. But each call re-sent everything before it, so input grew every turn.'
          : 'Each call sends the system prompt and <b>every</b> earlier message again. The model remembers nothing between calls; your code does.';
    }
    draw();
  });

  /* -------------------------------------------------- 3.3 streaming race (2D) */
  reg('stream-race', function (host) {
    var K = window.AIKIT;
    var ANSWER = 'Yes. Unworn shoes can be returned within 30 days for a full refund. Pack them in the original box, print the free returns label from your account page, and drop the parcel at any post office. Your refund goes back to the original payment method within 5 working days of the warehouse receiving it. If the shoes were a gift, we can refund to a gift card instead.';
    var toks = K.tokenize(ANSWER), SLOW = 3;
    var mi = 1, anim = animator(host);
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), lanes = el('div', { class: 'ai-cards' }), stats = el('div'), note = el('div', { class: 'w-note' });
    var A = el('div', { class: 'ai-card' }), B = el('div', { class: 'ai-card' });
    A.innerHTML = '<b>Without streaming</b><div class="ta" style="min-height:120px"></div><small class="tm"></small>';
    B.innerHTML = '<b>With streaming</b><div class="ta" style="min-height:120px"></div><small class="tm"></small>';
    lanes.appendChild(A); lanes.appendChild(B);
    ctl.appendChild(btn('▶ Send the question', play, true));
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(lanes); host.appendChild(stats); host.appendChild(note);
    note.textContent = 'Shown at 1/' + SLOW + ' speed so you can watch. The answer is ' + toks.length + ' tokens.';
    function idle() {
      var m = K.models[mi];
      [A, B].forEach(function (c) { c.querySelector('.ta').innerHTML = '<span style="color:#9c7b55">Waiting for you to send…</span>'; c.querySelector('.tm').textContent = ''; c.className = 'ai-card'; });
      var total = m.ttftMs + toks.length * 1000 / m.speed;
      SD.stats(stats, [['Model', m.id], ['Time to first token', m.ttftMs + ' ms'], ['Speed', m.speed + ' tokens/s'], ['Last token at', (total / 1000).toFixed(2) + ' s']]);
    }
    function play() {
      var id = anim.start(), m = K.models[mi], t0 = performance.now();
      var total = m.ttftMs + toks.length * 1000 / m.speed;
      var ta = A.querySelector('.ta'), tb = B.querySelector('.ta');
      ta.innerHTML = tb.innerHTML = '<span style="color:#9c7b55">⏳ waiting…</span>';
      A.className = B.className = 'ai-card';
      function tick() {
        if (!anim.alive(id)) return;
        var t = (performance.now() - t0) / SLOW;
        var n = t < m.ttftMs ? 0 : Math.min(toks.length, 1 + Math.floor((t - m.ttftMs) * m.speed / 1000));
        if (n > 0) { tb.textContent = toks.slice(0, n).join(''); B.querySelector('.tm').textContent = 'first words after ' + m.ttftMs + ' ms · ' + n + ' / ' + toks.length + ' tokens'; B.className = 'ai-card ok'; }
        else B.querySelector('.tm').textContent = (t / 1000).toFixed(2) + ' s';
        if (n >= toks.length) { ta.textContent = ANSWER; A.className = 'ai-card ok'; A.querySelector('.tm').textContent = 'everything at once after ' + (total / 1000).toFixed(2) + ' s'; return; }
        A.querySelector('.tm').textContent = (t / 1000).toFixed(2) + ' s of spinner';
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    SD.tabs(tabs, K.models.slice(0, 3).map(function (m) { return m.id + ' (' + m.speed + ' tok/s)'; }), function (i) { anim.stop(); mi = i; idle(); }, 1);
  });

  /* -------------------------------------------------- 3.3 streaming on the wire (3D story) */
  reg('sse-story', function (host) {
    var A = ['user', 'app', 'srv', 'api', 'gpu'];
    DK.story(host, {
      layout: 'screen', height: 360,
      nodes: {
        user: { label: 'Browser', kind: 'crowd', x: -8.5, z: 0, scale: 0.45 },
        app: { label: 'Chat UI', kind: 'box', x: -5, z: 0, color: C.sky, scale: 0.6 },
        srv: { label: 'Your server', kind: 'hex', x: -1, z: 0, color: C.violet, scale: 0.75 },
        api: { label: 'Provider API', kind: 'lb', x: 3.4, z: 0, color: C.amber, scale: 0.75 },
        gpu: { label: 'Model on GPUs', kind: 'tower', x: 7.6, z: 0, color: C.orange, scale: 0.7 }
      },
      links: [['user', 'app'], ['app', 'srv'], ['srv', 'api'], ['api', 'gpu']],
      stats: [{ id: 'evt', label: 'Event on the wire', icon: '📨' }, { id: 'screen', label: 'On screen', icon: '🖥️' }, { id: 'clock', label: 'Time', icon: '⏱️' }],
      steps: [
        { title: 'Ask for a stream', tag: 'REQUEST', show: A, state: { srv: 'work', api: 'dim', gpu: 'dim' },
          badges: { srv: 'stream: true', app: 'POST /chat' }, flows: [{ path: ['user', 'app', 'srv', 'api'], rate: 1 }],
          stats: { evt: 'HTTP request with "stream": true', screen: '"Thinking…"', clock: '0 ms' },
          html: '<p>The browser asks <b>your</b> server, which adds the secret key and sends the request to the provider with streaming switched on. The HTTP connection stays open.</p>' },
        { title: 'message_start', tag: 'EVENT', show: A, state: { api: 'work', gpu: 'work' },
          badges: { api: 'message_start', gpu: 'reading the prompt' }, flows: [{ path: ['api', 'srv'], rate: 0.6, kind: 'evt' }],
          stats: { evt: 'message_start (model, input tokens)', screen: '"Thinking…"', clock: ['≈ time to first token', 'warn'] },
          html: '<p>The model processes the whole prompt first. That is the <b>time to first token</b>; long prompts make it longer, caching makes it shorter.</p>' },
        { title: 'Text deltas, one after another', tag: 'EVENTS', show: A, state: { api: 'work', gpu: 'work', app: 'pass', user: 'pass' },
          badges: { api: 'content_block_delta ×120', app: 'appending text' }, flows: [{ path: ['gpu', 'api', 'srv', 'app', 'user'], rate: 1.6, kind: 'evt' }],
          stats: { evt: 'data: {"delta": {"text": " shoes can"}}', screen: ['words appear as they are written', 'ok'], clock: 'first words after ~0.5 s' },
          html: '<p>Each new piece of text arrives as a small <code>data:</code> line. Your server forwards it, and the UI appends it. The user starts reading while the model is still writing.</p>' },
        { title: 'message_stop', tag: 'EVENT', show: A, state: { api: 'pass', gpu: 'pass', srv: 'pass', app: 'pass', user: 'pass' },
          badges: { api: 'stop_reason: end_turn', srv: 'log usage' }, flows: [{ path: ['api', 'srv', 'app'], rate: 0.6, kind: 'evt' }],
          stats: { evt: 'message_delta (stop reason, output tokens) then message_stop', screen: ['complete answer', 'ok'], clock: 'same total time as without streaming' },
          html: '<p>The last events carry the stop reason and the output token count. Only now do you know the answer is complete. Store it in the history and log the usage.</p>' },
        { title: 'The user clicks Stop', tag: 'CANCEL', show: A, state: { user: 'hot', app: 'hot', srv: 'work', api: 'down', gpu: 'down' },
          badges: { app: 'Stop generating', api: 'connection closed' }, flows: [{ path: ['user', 'app', 'srv'], rate: 1, kind: 'fail' }],
          stats: { evt: 'abort: the HTTP request is closed', screen: 'partial answer, marked as stopped', clock: ['no more output tokens billed', 'ok'] },
          html: '<p>Closing the stream tells the provider to stop generating, so you stop paying for tokens nobody will read. Keep the partial text marked as stopped, or drop it.</p>' },
        { title: 'Or it breaks halfway', tag: 'ERROR', show: A, state: { api: 'bad', gpu: 'down', app: 'hot' },
          badges: { api: 'event: error (overloaded)', app: 'interrupted' }, flows: [{ path: ['api', 'srv', 'app'], rate: 0.8, kind: 'fail' }],
          stats: { evt: 'error event, or the connection drops with no message_stop', screen: ['half an answer + "Try again"', 'warn'], clock: 'retry only if nothing was shown yet' },
          html: '<p>A stream can fail after text is on screen. Do not glue a retried answer onto the first half: show what arrived, mark it as interrupted, and offer to try again.</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 3.4 retry storm (3D) */
  reg('retry-storm-3d', function (host) {
    var K = window.AIKIT;
    var MODES = ['Retry at once', 'Exponential backoff', 'Backoff + jitter', 'Jitter + fallback'];
    var N = 24, CAP = 6, OVER = 12, BACKUP = 6, MAXT = 40;
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 17, lookY: 0.2, height: 400, rotY: -0.12, rotX: 0.3, hint: 'Drag to turn · 24 clients all hit an overloaded provider at the same moment' });
    var chart = el('div', { class: 'ai-storm' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(el('div', { class: 'w-label', text: 'Requests arriving per tick (the dashed line is what the provider can serve)' }));
    host.appendChild(chart); host.appendChild(stats); host.appendChild(note);
    if (!S) return;
    var THREE = S.THREE, mode = 0, anim = animator(host), packets = [];
    var clients = [];
    for (var i = 0; i < N; i++) {
      var row = Math.floor(i / 6), col = i % 6;
      var s = S.sphere(0.34, 0xd9c3a0);
      s.position.set(-10 + col * 1.05, 2.6 - row * 1.15, (row % 2) * 0.5);
      clients.push(s);
    }
    S.label('24 CLIENTS', [-7.4, 3.7, 0], 'ai-pt grp');
    var prov = S.box(2.4, 2.4, 2.4, 0xe9b872); prov.position.set(5, 0.8, 0);
    var back = S.box(1.8, 1.8, 1.8, 0x9fc6e6); back.position.set(5, -2, 2.6); back.visible = false;
    var provLab = S.label('Provider (serves 6 per tick)', [5, 2.7, 0], 'ai-pt');
    var backLab = S.label('Backup provider', [5, -0.4, 2.6], 'ai-pt'); backLab.node.style.visibility = 'hidden';
    var floor = S.box(18, 0.05, 11, 0xe9d3ad, 0.35); floor.position.set(-2, -3.6, 0.8);

    function simulate(m) {
      var rnd = K.rng(11), next = [], fails = [], done = [], ticks = [];
      for (var c = 0; c < N; c++) { next.push(0); fails.push(0); done.push(false); }
      var sent = 0, rejected = 0;
      for (var t = 0; t < MAXT; t++) {
        var toMain = [], toBack = [];
        for (c = 0; c < N; c++) if (!done[c] && next[c] === t) (m === 3 && fails[c] >= 1 && c % 2 === 0 ? toBack : toMain).push(c);
        var cap = toMain.length > OVER ? 2 : CAP;
        var order = toMain.slice().sort(function () { return rnd() - 0.5; });
        var res = [];
        order.forEach(function (c2, k) { res.push({ c: c2, to: 'main', ok: k < cap }); });
        toBack.forEach(function (c2, k) { res.push({ c: c2, to: 'back', ok: k < BACKUP }); });
        res.forEach(function (r) {
          sent++;
          if (r.ok) { done[r.c] = true; return; }
          rejected++; fails[r.c]++;
          var f = Math.min(fails[r.c], 4), wait;
          if (m === 0) wait = 1;
          else if (m === 1) wait = Math.min(4, Math.pow(2, f - 1));
          else wait = 1 + Math.floor(rnd() * Math.pow(2, f));
          next[r.c] = t + wait;
        });
        ticks.push({ load: toMain.length, back: toBack.length, res: res, overloaded: toMain.length > OVER });
        if (done.every(Boolean)) break;
      }
      return { ticks: ticks, sent: sent, rejected: rejected, finished: done.filter(Boolean).length };
    }

    var DESC = ['Every client that fails retries on the very next tick. Watch the load stay above what the provider can handle.', 'Failed clients wait 2, 4, 8 ticks… but they all failed together, so they come back together in waves.', 'Each client waits a random time up to its backoff limit, so retries spread out and the provider can keep up.', 'Same as jitter, but after a failure half the clients switch to a backup provider.'];
    function clearPackets() { packets.forEach(function (p) { S.root.remove(p); }); packets = []; }
    function reset() {
      anim.stop(); clearPackets();
      clients.forEach(function (c) { c.material.color.setHex(0xd9c3a0); c.scale.set(1, 1, 1); });
      prov.material.color.setHex(0xe9b872);
      backLab.node.style.visibility = mode === 3 ? '' : 'hidden';
      back.visible = mode === 3;
      var sim = simulate(mode);
      drawChart(sim, -1);
      SD.stats(stats, [['Requests sent', '–'], ['Rejected (429 / overloaded)', '–'], ['Clients served', '0 / ' + N], ['Ticks until all served', '–']]);
      note.innerHTML = DESC[mode] + ' Press <b>Run</b>.';
      return sim;
    }
    function drawChart(sim, upto) {
      var top = Math.max(N, 1), n = sim.ticks.length;
      chart.innerHTML = '<div class="cap" style="bottom:' + (CAP / top * 100) + '%"></div>' + sim.ticks.map(function (tk, i) {
        var on = i <= upto;
        return '<span title="tick ' + i + ': ' + tk.load + ' requests" style="height:' + Math.max(2, tk.load / top * 100) + '%;' + (tk.overloaded ? 'background:#d9826c;' : '') + (on ? '' : 'opacity:.08;') + '"></span>';
      }).join('') + (n < 18 ? new Array(18 - n + 1).join('<span style="height:0"></span>') : '');
    }
    function run() {
      var sim = reset(), id = anim.start(), t = 0;
      note.innerHTML = DESC[mode];
      function step() {
        if (!anim.alive(id)) return;
        if (t >= sim.ticks.length) {
          SD.stats(stats, [['Requests sent', sim.sent, sim.sent > 60 ? 'bad' : sim.sent > 35 ? 'warn' : 'ok'], ['Rejected (429 / overloaded)', sim.rejected, sim.rejected > 30 ? 'bad' : 'ok'], ['Clients served', sim.finished + ' / ' + N, sim.finished < N ? 'bad' : 'ok'], ['Ticks until all served', sim.finished < N ? 'more than ' + MAXT : sim.ticks.length, sim.ticks.length > 12 ? 'warn' : 'ok']]);
          note.innerHTML = ['<b>A retry storm.</b> Immediate retries keep the provider overloaded (red bars), so it serves only a third of its capacity, and most requests are wasted.', '<b>Waves.</b> Clients that failed together wait the same time and retry together, so every wave overloads the provider again. Just as many wasted requests, spread over three times as long.', '<b>Smooth.</b> Random waits spread the retries out. After the first burst the provider stays healthy, and the job needs less than half the requests of the retry storm.', '<b>Fastest.</b> Jitter keeps the main provider healthy and the backup takes half the retries, so everyone is served sooner.'][mode];
          return;
        }
        var tk = sim.ticks[t];
        prov.material.color.setHex(tk.overloaded ? 0xd9826c : 0xe9b872);
        tk.res.forEach(function (r) {
          var p = S.sphere(0.16, 0xfff2dc), from = clients[r.c].position, dest = r.to === 'back' ? back.position : prov.position;
          p.position.copy(from); packets.push(p);
          S.moveTo(p, dest.x - 1.2, dest.y + (Math.random() - 0.5), dest.z + (Math.random() - 0.5), 380).then(function () {
            if (!anim.alive(id)) return;
            p.material.color.setHex(r.ok ? 0x3f9a5a : 0xc2453a);
            if (r.ok) { clients[r.c].material.color.setHex(0x3f9a5a); clients[r.c].scale.set(1.15, 1.15, 1.15); }
            else clients[r.c].material.color.setHex(0xe08a6c);
            return S.moveTo(p, from.x, from.y, from.z, 380);
          }).then(function () { S.root.remove(p); packets.splice(packets.indexOf(p), 1); });
        });
        drawChart(sim, t);
        SD.stats(stats, [['Tick', t], ['Arriving now', tk.load + (tk.back ? ' + ' + tk.back + ' to backup' : ''), tk.overloaded ? 'bad' : 'ok'], ['Clients served', tk.res.filter(function (r) { return r.ok; }).length ? sim.ticks.slice(0, t + 1).reduce(function (s, x) { return s + x.res.filter(function (r) { return r.ok; }).length; }, 0) + ' / ' + N : '…'], ['Provider', tk.overloaded ? 'overloaded: serves 2' : 'healthy: serves 6', tk.overloaded ? 'bad' : 'ok']]);
        t++;
        setTimeout(step, tk.load + tk.back ? 900 : 250);
      }
      step();
    }
    ctl.appendChild(btn('▶ Run', run, true));
    ctl.appendChild(btn('Reset', reset));
    SD.tabs(tabs, MODES, function (i) { mode = i; reset(); });
  });

  /* -------------------------------------------------- 3.5 cost calculator (2D) */
  reg('cost-calculator', function (host) {
    var K = window.AIKIT;
    var cfg = { req: 20000, inTok: 2500, outTok: 300, cache: 0, batch: false, q: 75 };
    var ctl = el('div'), opts = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0;flex-wrap:wrap' }), bars = el('div', { class: 'ai-bars' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(ctl); host.appendChild(opts); host.appendChild(bars); host.appendChild(stats); host.appendChild(note);
    SD.slider(ctl, { label: 'Requests per day', min: 1000, max: 500000, step: 1000, value: cfg.req, fmt: SD.fmt }, function (v) { cfg.req = v; draw(); });
    SD.slider(ctl, { label: 'Input tokens per request', min: 100, max: 30000, step: 100, value: cfg.inTok, fmt: SD.fmt }, function (v) { cfg.inTok = v; draw(); });
    SD.slider(ctl, { label: 'Output tokens per request', min: 20, max: 4000, step: 20, value: cfg.outTok, fmt: SD.fmt }, function (v) { cfg.outTok = v; draw(); });
    SD.slider(ctl, { label: 'Share of input read from cache', min: 0, max: 90, step: 5, value: cfg.cache, fmt: function (v) { return v + '%'; } }, function (v) { cfg.cache = v; draw(); });
    SD.slider(ctl, { label: 'Minimum quality on your eval', min: 50, max: 95, value: cfg.q }, function (v) { cfg.q = v; draw(); });
    var bb = el('button', { type: 'button', class: 'ww-choice', text: 'Batch API (50% off, answers within hours)', onclick: function () { cfg.batch = !cfg.batch; bb.classList.toggle('on', cfg.batch); draw(); } });
    opts.appendChild(bb);
    function monthly(m) {
      var month = cfg.req * 30, cached = cfg.inTok * cfg.cache / 100;
      var perCall = K.cost(m.id, { input: cfg.inTok, cachedInput: cached, output: cfg.outTok });
      return { total: perCall * month * (cfg.batch ? 0.5 : 1), inPart: K.cost(m.id, { input: cfg.inTok, cachedInput: cached, output: 0 }) * month * (cfg.batch ? 0.5 : 1) };
    }
    function draw() {
      var rows = K.models.map(function (m) { var c = monthly(m); return { m: m, c: c.total, inPart: c.inPart, ok: m.quality >= cfg.q }; });
      var top = Math.max.apply(null, rows.map(function (r) { return r.c; }));
      var best = rows.filter(function (r) { return r.ok; }).sort(function (a, b) { return a.c - b.c; })[0];
      bars.innerHTML = rows.map(function (r) {
        return '<div class="ai-bar' + (r === best ? ' pick' : '') + (r.ok ? '' : ' cut') + '" style="grid-template-columns:110px 1fr 110px"><code>' + r.m.id + '</code><div class="track"><div class="fill" style="width:' + (r.c / top * 100) + '%"></div></div><b>' + money(r.c) + '/mo</b></div>';
      }).join('');
      if (!best) { SD.stats(stats, [['Cheapest that passes', 'none', 'bad']]); note.innerHTML = 'No model reaches that quality. Lower the bar, or improve the prompt and context first.'; return; }
      var share = best.inPart / best.c;
      SD.stats(stats, [['Cheapest that passes', best.m.id, 'ok'], ['Per month', money(best.c)], ['Per request', money(best.c / cfg.req / 30)], ['Input share of the bill', Math.round(share * 100) + '%', share > 0.7 ? 'warn' : 'ok']]);
      note.innerHTML = share > 0.7
        ? 'Most of this bill is <b>input</b>. The big levers are shorter context, retrieval instead of whole documents, and caching a repeated prefix.'
        : 'Output is a large share. Ask for shorter answers, use structured output instead of prose, and set a sensible max_tokens.';
    }
    draw();
  });

  /* -------------------------------------------------- 3.6 adapter translation (2D) */
  reg('adapter-translate', function (host) {
    var K = window.AIKIT;
    var STYLES = ['Blocks style', 'Choices style', 'Parts style'];
    var cfg = { s: 0, cut: false };
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), grid = el('div', { class: 'ai-cards' }), note = el('div', { class: 'w-note' });
    var mine = el('div', { class: 'ai-card' }), wireReq = el('div', { class: 'ai-card' }), wireRes = el('div', { class: 'ai-card' }), back = el('div', { class: 'ai-card ok' });
    [mine, wireReq, wireRes, back].forEach(function (c) { grid.appendChild(c); });
    var cb = el('button', { type: 'button', class: 'ww-choice', text: 'Make the answer hit max_tokens', onclick: function () { cfg.cut = !cfg.cut; cb.classList.toggle('on', cfg.cut); draw(); } });
    ctl.appendChild(cb);
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(grid); host.appendChild(note);
    var REQ = { system: 'Be brief.', messages: [{ role: 'user', content: 'Hello' }], maxTokens: 300 };
    function pre(o) { return '<pre class="w-code" style="white-space:pre-wrap;margin:4px 0 0;font-size:12.5px">' + esc(JSON.stringify(o, null, 2)) + '</pre>'; }
    function draw() {
      var req = { system: REQ.system, messages: REQ.messages, maxTokens: cfg.cut ? 3 : 300 };
      K.chat(req).then(function (r) {
        var text = r.text, cut = r.stopReason === 'max_tokens', wq, wr;
        if (cfg.s === 0) {
          wq = { model: 'model-a', system: req.system, messages: req.messages, max_tokens: req.maxTokens };
          wr = { content: [{ type: 'text', text: text }], stop_reason: cut ? 'max_tokens' : 'end_turn', usage: { input_tokens: r.usage.input, output_tokens: r.usage.output } };
        } else if (cfg.s === 1) {
          wq = { model: 'model-b', messages: [{ role: 'system', content: req.system }].concat(req.messages), max_tokens: req.maxTokens };
          wr = { choices: [{ message: { role: 'assistant', content: text }, finish_reason: cut ? 'length' : 'stop' }], usage: { prompt_tokens: r.usage.input, completion_tokens: r.usage.output } };
        } else {
          wq = { systemInstruction: { parts: [{ text: req.system }] }, contents: req.messages.map(function (m) { return { role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }; }), generationConfig: { maxOutputTokens: req.maxTokens } };
          wr = { candidates: [{ content: { parts: [{ text: text }] }, finishReason: cut ? 'MAX_TOKENS' : 'STOP' }], usageMetadata: { promptTokenCount: r.usage.input, candidatesTokenCount: r.usage.output } };
        }
        var own = { system: req.system, messages: req.messages }, reply = { text: text };
        own[NAME('maxTokens')] = req.maxTokens;
        reply[NAME('stopReason')] = cut ? 'max_tokens' : 'end';
        reply.usage = r.usage;
        mine.innerHTML = '<b>1. Your app\'s request</b>' + pre(own);
        wireReq.innerHTML = '<b>2. Adapter → provider</b>' + pre(wq);
        wireRes.innerHTML = '<b>3. Provider → adapter</b>' + pre(wr);
        back.innerHTML = '<b>4. Your app\'s reply</b>' + pre(reply);
        note.innerHTML = 'Boxes 1 and 4 never change when you switch provider style; only the adapter (boxes 2 and 3) does. The field names here are simplified versions of real styles; check each provider\'s reference.';
      });
    }
    SD.tabs(tabs, STYLES, function (i) { cfg.s = i; draw(); });
  });

  /* -------------------------------------------------- 3.6 routing (3D story) */
  reg('router-story', function (host) {
    var A = ['req', 'router', 'small', 'mid', 'large', 'check', 'backup'];
    DK.story(host, {
      layout: 'screen', height: 400,
      nodes: {
        req: { label: 'Requests', kind: 'crowd', x: -9, z: 0, scale: 0.45 },
        router: { label: 'Model client + router', kind: 'lb', x: -4.6, z: 0, color: C.violet, scale: 0.8 },
        small: { label: 'fast-s', kind: 'chip', x: 0.6, z: -3.6, color: C.green, scale: 0.65 },
        mid: { label: 'balanced-m', kind: 'hex', x: 0.6, z: 0, color: C.sky, scale: 0.7 },
        large: { label: 'frontier-xl', kind: 'tower', x: 0.6, z: 3.8, color: C.orange, scale: 0.7 },
        check: { label: 'Check output', kind: 'box', x: 5, z: -3.6, color: C.amber, scale: 0.55 },
        backup: { label: 'Backup provider', kind: 'db', x: 6, z: 2, color: C.slate, scale: 0.6 }
      },
      links: [['req', 'router'], ['router', 'small'], ['router', 'mid'], ['router', 'large'], ['small', 'check'], ['router', 'backup']],
      stats: [{ id: 'rule', label: 'How the route is chosen', icon: '🧭' }, { id: 'cost', label: 'Average cost per request', icon: '💸' }, { id: 'risk', label: 'Watch out for', icon: '⚠️' }],
      steps: [
        { title: 'One door for every call', tag: 'ADAPTER', show: A, state: { router: 'work', small: 'dim', mid: 'dim', large: 'dim', check: 'dim', backup: 'dim' },
          badges: { router: 'complete({ system, messages })' }, flows: [{ path: ['req', 'router'], rate: 1.4 }],
          stats: { rule: 'not yet: everything goes to one model', cost: '$0.0040', risk: 'one provider outage takes the app down' },
          html: '<p>All features call one internal function. Behind it sit adapters for each provider, logging, retries and budgets. Now routing is a configuration change, not a rewrite.</p>' },
        { title: 'Per-feature configuration', tag: 'CONFIG', show: A, state: { router: 'work', small: 'pass', mid: 'pass', large: 'pass', check: 'dim', backup: 'dim' },
          badges: { small: 'classify, titles', mid: 'chat', large: 'weekly report' },
          flows: [{ path: ['req', 'router', 'small'], rate: 1.2 }, { path: ['req', 'router', 'mid'], rate: 1 }, { path: ['req', 'router', 'large'], rate: 0.3 }],
          stats: { rule: 'a table: feature → model list', cost: ['$0.0016', 'ok'], risk: 'each route needs its own evaluation' },
          html: '<p>The simplest routing: each feature has its own model in config. Small jobs go to the small model; the rare, hard one goes to the frontier model.</p>' },
        { title: 'A cascade: cheap first, then escalate', tag: 'CASCADE', show: A, state: { router: 'work', small: 'work', check: 'work', large: 'hot', mid: 'dim', backup: 'dim' },
          badges: { small: 'try first', check: '15% fail → escalate', large: 'only the hard 15%' },
          flows: [{ path: ['req', 'router', 'small', 'check'], rate: 1.3 }, { path: ['router', 'large'], rate: 0.4, kind: 'evt' }],
          stats: { rule: 'a check on the cheap answer (valid JSON, tests, confidence)', cost: ['$0.0040 instead of $0.0200', 'ok'], risk: 'escalated requests are slower (two calls)' },
          html: '<p>Every request tries the cheap model. A check (schema validation, a unit test, a confidence score) decides whether to accept it. Only failures go to the big model, so the average cost stays close to the cheap one.</p>' },
        { title: 'Fallback when a provider is down', tag: 'FALLBACK', show: A, state: { router: 'work', mid: 'down', backup: 'pass', small: 'dim', large: 'dim', check: 'dim' },
          badges: { mid: '529 overloaded', backup: 'serving chat' },
          flows: [{ path: ['req', 'router', 'mid'], rate: 0.6, kind: 'fail' }, { path: ['router', 'backup'], rate: 1.2 }],
          stats: { rule: 'next model in the list after retries fail', cost: 'about the same', risk: ['prompts may behave differently on the backup', 'warn'] },
          html: '<p>When the main model is overloaded and retries run out, the router moves to the next model in the list, possibly another provider. A circuit breaker skips the failing one for a while.</p>' },
        { title: 'Log the route of every call', tag: 'OBSERVE', show: A, state: { router: 'pass', small: 'pass', mid: 'pass', large: 'pass', check: 'pass', backup: 'pass' },
          badges: { router: 'feature, model, cost, latency' },
          flows: [{ path: ['req', 'router', 'small'], rate: 1 }, { path: ['req', 'router', 'mid'], rate: 0.8 }, { path: ['req', 'router', 'large'], rate: 0.2 }],
          stats: { rule: 'measured, not guessed', cost: 'visible per feature and model', risk: 'a router that costs more than it saves' },
          html: '<p>Record which model served each request, its cost and quality signals. Without it you cannot tell whether routing saves money or quietly hurts quality.</p>' }
      ]
    });
  });
})();
