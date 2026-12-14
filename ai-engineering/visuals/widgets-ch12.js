/*
 * AI Engineering course, chapter 12 widgets (Multimodal and Voice).
 */
(function () {
  'use strict';
  function animator(host) {
    var run = 0;
    return { start: function () { return ++run; }, alive: function (id) { return id === run && host.isConnected; }, stop: function () { run++; } };
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* -------------------------------------------------- 12.1 many inputs, one model (3D) */
  reg('multimodal-flow-3d', function (host) {
    var SCEN = [
      { name: 'Damage photo', srcs: ['photo'], tokens: { photo: 765, text: 60 },
        msg: 'A customer sends a photo of a scratched table top with "is this covered?". The image is resized and cut into tiles; the vision encoder turns them into about 765 image tokens, which sit in the context next to the 60 text tokens of the question.' },
      { name: 'Scanned invoice', srcs: ['page'], tokens: { page: 1105, text: 90 },
        msg: 'A scanned invoice page arrives. OCR finds words and their boxes, and the page image goes in as well, so the model sees both the text and the layout. Each extracted field keeps a link to its region on the page.' },
      { name: 'Voice message', srcs: ['voice'], tokens: { voice: 140, text: 40 },
        msg: 'A caller says "my order OL 1043 arrived with a scratch". Speech recognition turns 8 seconds of audio into a transcript (or a speech model encodes the audio directly). The transcript is what you log, guard and evaluate.' },
      { name: 'All three together', srcs: ['photo', 'page', 'voice'], tokens: { photo: 765, page: 1105, voice: 140, text: 120 },
        msg: 'One claim with a photo, the delivery note and a voice message. Encoded, they share one context window, so the model can relate them: the scratch in the photo, the item on the delivery note, the order id from the call.' }
    ];
    var COL = { photo: 0xe76f51, page: 0x7aa6c2, voice: 0x4caf7a, text: 0xe0a526 };
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' });
    host.appendChild(tabs); host.appendChild(ctl);
    var S = scene3d(host, { distance: 19, lookY: 0, height: 430, rotY: -0.18, rotX: 0.95, sway: false, hint: 'Drag to turn · coloured blocks are tokens entering the context window' });
    var legend = el('div', { class: 'ai-legend' });
    legend.innerHTML = '<span class="mm-p">image tokens</span><span class="mm-d">page tokens</span><span class="mm-v">audio or transcript tokens</span><span class="mm-t">text prompt</span>';
    var stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(legend); host.appendChild(stats); host.appendChild(note);
    var cur = 3, anim = animator(host);
    if (!S) return;
    var floor = S.box(22, 0.08, 13, 0xe9d3ad, 0.45); floor.position.set(0, -0.7, 0);
    var frame = S.box(1.6, 1.4, 0.2, 0xf4ead8); frame.position.set(-8.5, 0.3, -3.6);
    var pic = S.box(1.2, 1, 0.22, 0xe76f51, 0.85); pic.position.set(-8.5, 0.3, -3.6);
    S.label('Photo', [-8.5, 1.5, -3.6], 'ai-pt');
    var page = S.box(1.3, 1.7, 0.12, 0xd6e4ef); page.position.set(-8.5, 0.4, 0);
    S.label('Scanned page', [-8.5, 1.7, 0], 'ai-pt');
    var wave = [];
    for (var i = 0; i < 7; i++) { var b = S.box(0.18, 0.3 + Math.abs(Math.sin(i * 1.3)) * 1.1, 0.3, 0x4caf7a); b.position.set(-9.2 + i * 0.25, 0, 3.6); wave.push(b); }
    S.label('Voice', [-8.5, 1.5, 3.6], 'ai-pt');
    var encP = S.box(1.4, 1, 1.2, 0xc8693a); encP.position.set(-4.5, 0, -3.6); S.label('Vision encoder', [-4.5, 1.1, -3.6], 'ai-pt');
    var encD = S.box(1.4, 1, 1.2, 0x8a6a44); encD.position.set(-4.5, 0, 0); S.label('OCR + vision', [-4.5, 1.1, 0], 'ai-pt');
    var encV = S.box(1.4, 1, 1.2, 0x2a9d8f); encV.position.set(-4.5, 0, 3.6); S.label('Speech to text', [-4.5, 1.1, 3.6], 'ai-pt');
    var ctx = S.box(1.2, 0.3, 8, 0xf3e4c7, 0.6); ctx.position.set(0.6, -0.45, 0); S.label('Context window', [0.6, 0.2, -4.6], 'ai-pt');
    var model = S.sphere(1.3, 0xc8693a); model.position.set(5, 0.4, 0); S.label('Multimodal model', [5, 2.1, -0.4], 'ai-pt');
    var out = S.box(2.2, 0.9, 1.4, 0xfbf0dc); out.position.set(8.4, 0, 2.6); var outLab = S.label('Answer', [8.4, -0.2, 4], 'ai-pt');
    [[[-7.6, -0.5, -3.6], [-5.2, -0.5, -3.6]], [[-7.7, -0.5, 0], [-5.2, -0.5, 0]], [[-7.4, -0.5, 3.6], [-5.2, -0.5, 3.6]],
      [[-3.8, -0.5, -3.6], [0, -0.5, -2]], [[-3.8, -0.5, 0], [0, -0.5, 0]], [[-3.8, -0.5, 3.6], [0, -0.5, 2]], [[1.2, -0.5, 0], [3.7, -0.5, 0]], [[6.1, -0.5, 0.8], [7.6, -0.5, 2.2]]]
      .forEach(function (p) { S.line(p, 0xb59a74); });
    var SRC = { photo: { from: [-8.5, 0.3, -3.6], enc: [-4.5, 0.2, -3.6] }, page: { from: [-8.5, 0.4, 0], enc: [-4.5, 0.2, 0] }, voice: { from: [-8.5, 0.2, 3.6], enc: [-4.5, 0.2, 3.6] } };
    var pool = [], blocks = [];
    for (var k = 0; k < 40; k++) { var p = S.sphere(0.16, 0xffffff); p.visible = false; pool.push(p); }
    for (var j = 0; j < 40; j++) { var q = S.box(0.9, 0.16, 0.17, 0xffffff); q.visible = false; blocks.push(q); }
    function grab() { for (var i = 0; i < pool.length; i++) if (!pool[i].visible) { pool[i].visible = true; return pool[i]; } return null; }
    S.onFrame(function (t) { wave.forEach(function (b, i) { b.scale.y = 0.7 + 0.3 * Math.sin(t * 4 + i); }); model.rotation.y = t * 0.4; });
    function drawStats(sc, shown) {
      var total = 0, rows = [];
      Object.keys(sc.tokens).forEach(function (key) { total += sc.tokens[key]; });
      var names = { photo: 'Image tokens', page: 'Page tokens', voice: 'Transcript tokens', text: 'Text prompt' };
      Object.keys(sc.tokens).forEach(function (key) { rows.push([names[key], shown ? sc.tokens[key].toLocaleString() : '…']); });
      rows.push(['Context used', shown ? total.toLocaleString() + ' tokens' : '…', total > 2000 ? 'warn' : 'ok']);
      SD.stats(stats, rows);
    }
    async function run() {
      var id = anim.start(), sc = SCEN[cur];
      pool.forEach(function (p) { p.visible = false; }); blocks.forEach(function (b) { b.visible = false; });
      outLab.set('Answer'); out.material.color.setHex(0xfbf0dc);
      note.innerHTML = sc.msg; drawStats(sc, false);
      var all = [];
      Object.keys(sc.tokens).forEach(function (key) { all.push({ key: key, n: Math.max(2, Math.round(sc.tokens[key] / 90)) }); });
      var total = all.reduce(function (s, a) { return s + a.n; }, 0), slot = 0;
      var queue = [], left = all.map(function (a) { return a.n; });
      // interleave sources round-robin so they arrive together
      while (queue.length < total) all.forEach(function (a, i) { if (left[i]-- > 0) queue.push(a.key); });
      var jobs = queue.map(function (key, i) {
        return (async function () {
          await wait(i * 140);
          if (!anim.alive(id)) return;
          var p = grab(); if (!p) return;
          p.material.color.setHex(COL[key]);
          var src = key === 'text' ? { from: [-1.5, 2.5, 0], enc: [-0.5, 1.2, 0] } : SRC[key];
          p.position.set(src.from[0], src.from[1], src.from[2]);
          await S.moveTo(p, src.enc[0], src.enc[1], src.enc[2], 500);
          var z = -3.8 + (slot / Math.max(1, total - 1)) * 7.6, me = slot++;
          await S.moveTo(p, 0.6, -0.1, z, 600);
          p.visible = false;
          if (!anim.alive(id)) return;
          var b = blocks[me]; if (b) { b.visible = true; b.material.color.setHex(COL[key]); b.position.set(0.6, -0.15, z); }
        })();
      });
      await Promise.all(jobs);
      if (!anim.alive(id)) return;
      var pulse = grab();
      if (pulse) { pulse.material.color.setHex(0xc8693a); pulse.position.set(1.2, 0.2, 0); await S.moveTo(pulse, 4, 0.3, 0, 600); await S.moveTo(pulse, 8, 0.2, 2.4, 600); pulse.visible = false; }
      if (!anim.alive(id)) return;
      out.material.color.setHex(0xe3f0d8);
      outLab.set(cur === 0 ? 'Scratch, severity 1' : cur === 1 ? 'Fields + page regions' : cur === 2 ? 'Order OL-1043, damage' : 'Claim: OL-1043, scratch');
      drawStats(sc, true);
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: '↻ Replay', onclick: run }));
    SD.tabs(tabs, SCEN.map(function (s) { return s.name; }), function (i) { cur = i; run(); }, 3);
  });

  /* -------------------------------------------------- 12.2 field grounding */
  reg('field-grounding', function (host) {
    var WORDS = [
      { t: 'OAK LIVING LTD', x: 6, y: 6, w: 40, h: 7, k: 'supplier' },
      { t: 'Invoice', x: 70, y: 6, w: 22, h: 7 },
      { t: 'Date: 2026-12-09', x: 60, y: 16, w: 32, h: 5, k: 'date', conf: 0.95 },
      { t: 'PO: PO-7731', x: 60, y: 22, w: 26, h: 5, k: 'po', conf: 0.62 },
      { t: '2 × Oak dining chair  £298.00', x: 6, y: 38, w: 70, h: 5 },
      { t: '1 × Oak table  £735.33', x: 6, y: 45, w: 70, h: 5 },
      { t: 'Subtotal  £1,033.33', x: 50, y: 64, w: 42, h: 5, k: 'subtotal' },
      { t: 'VAT 20%  £206.67', x: 50, y: 71, w: 42, h: 5, k: 'vat' },
      { t: 'Total  £1,240.00', x: 50, y: 79, w: 42, h: 6, k: 'total' }
    ];
    var FIELDS = [
      { k: 'supplier', label: 'Supplier', v: 'Oak Living Ltd', found: true, conf: 0.99 },
      { k: 'date', label: 'Date', v: '2026-12-09', found: true, conf: 0.95 },
      { k: 'po', label: 'PO number', v: 'PO-7731', found: true, conf: 0.62 },
      { k: 'subtotal', label: 'Subtotal', v: '1,033.33', found: true, conf: 0.97 },
      { k: 'vat', label: 'VAT', v: '206.67', found: true, conf: 0.96 },
      { k: 'total', label: 'Total', v: '1,250.00', found: false, conf: null },
      { k: 'due', label: 'Due date', v: '2027-01-08', found: false, conf: null }
    ];
    var wrap = el('div', { class: 'ai-ground' }), pageEl = el('div', { class: 'pg' }), list = el('div', { class: 'fl' });
    wrap.appendChild(pageEl); wrap.appendChild(list);
    var ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(wrap); host.appendChild(ctl); host.appendChild(stats); host.appendChild(note);
    var boxes = {};
    WORDS.forEach(function (w) {
      var d = el('div', { class: 'w' + (w.k ? ' f' : ''), text: w.t });
      d.style.left = w.x + '%'; d.style.top = w.y + '%'; d.style.width = w.w + '%'; d.style.height = w.h + '%';
      pageEl.appendChild(d); if (w.k) boxes[w.k] = d;
    });
    var checked = false, rows = {};
    function show(f) {
      Object.keys(boxes).forEach(function (k) { boxes[k].classList.remove('on', 'lo'); });
      Object.keys(rows).forEach(function (k) { rows[k].classList.remove('sel'); });
      rows[f.k].classList.add('sel');
      if (f.found) {
        boxes[f.k].classList.add(f.conf < 0.85 ? 'lo' : 'on');
        note.innerHTML = '<b>' + esc(f.label) + '</b> = ' + esc(f.v) + ' is grounded: found on page 1 at the highlighted region' + (f.conf < 0.85 ? ', but OCR confidence is only ' + f.conf + ', so a person should glance at it.' : ' (OCR confidence ' + f.conf + ').');
      } else if (f.k === 'total') {
        boxes.total.classList.add('lo');
        note.innerHTML = '<b>Total</b> = 1,250.00 appears <b>nowhere</b> on the page. The page says £1,240.00 (highlighted). The model misread or invented it, and subtotal + VAT = 1,240.00 agrees with the page.';
      } else {
        note.innerHTML = '<b>Due date</b> = 2027-01-08 has <b>no evidence</b>: the invoice has no due date. The model probably computed "30 days after the date". Computed values must be labelled as such, not presented as extracted.';
      }
    }
    FIELDS.forEach(function (f) {
      var r = el('button', { type: 'button', class: 'r', onclick: function () { show(f); } }, [el('span', { text: f.label }), el('b', { text: f.v }), el('i', { text: '' })]);
      rows[f.k] = r; list.appendChild(r);
    });
    function runCheck() {
      checked = true;
      var bad = 0, low = 0;
      FIELDS.forEach(function (f) {
        var tag = rows[f.k].querySelector('i');
        rows[f.k].classList.remove('ok', 'warn', 'bad');
        if (!f.found) { tag.textContent = 'no evidence'; rows[f.k].classList.add('bad'); bad++; }
        else if (f.conf < 0.85) { tag.textContent = 'low conf'; rows[f.k].classList.add('warn'); low++; }
        else { tag.textContent = '✓ grounded'; rows[f.k].classList.add('ok'); }
      });
      SD.stats(stats, [['Grounded fields', (FIELDS.length - bad) + ' of ' + FIELDS.length, bad ? 'warn' : 'ok'], ['Low confidence', String(low), low ? 'warn' : 'ok'], ['Subtotal + VAT = total?', '1,240.00 ≠ 1,250.00', 'bad'], ['Decision', 'Send to review', 'bad']]);
      note.innerHTML = 'Two fields have no evidence on the page and one is low-confidence, and the arithmetic does not match the extracted total. The invoice goes to review, with the three problem fields highlighted. Click any field to see its region.';
    }
    ctl.appendChild(el('button', { type: 'button', class: 'btn small primary', text: 'Check every field', onclick: runCheck }));
    ctl.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reset', onclick: function () {
      checked = false;
      FIELDS.forEach(function (f) { rows[f.k].classList.remove('ok', 'warn', 'bad', 'sel'); rows[f.k].querySelector('i').textContent = ''; });
      Object.keys(boxes).forEach(function (k) { boxes[k].classList.remove('on', 'lo'); });
      SD.stats(stats, [['Grounded fields', '–'], ['Decision', '–']]);
      note.innerHTML = 'A model extracted seven fields from this scanned invoice. Click a field to find it on the page, or check them all.';
    } }));
    ctl.lastChild.click();
  });

  /* -------------------------------------------------- 12.3 voice turn timeline */
  reg('voice-turn-timeline', function (host) {
    var ARCH = [
      { name: 'Cascade, no streaming', stt: 400, llm: 1600, tts: 700,
        msg: 'Every stage waits for the previous one to finish completely: the full transcript, the full reply, then the whole reply synthesised before any audio plays.' },
      { name: 'Cascade, streaming', stt: 150, llm: 350, tts: 200,
        msg: 'Streaming STT has most of the transcript ready when the user stops; the model streams its first sentence; TTS starts speaking it while the model writes the rest.' },
      { name: 'Speech-to-speech', stt: 0, llm: 300, tts: 0,
        msg: 'One model hears the audio and speaks back. No separate transcription or synthesis hops, so the reply can start soonest. Keep a transcript of both sides for logs, guards and evals.' }
    ];
    var cur = 1, eot = 600, tool = false;
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:14px;margin:6px 0;flex-wrap:wrap' }), tl = el('div', { class: 'ai-turn' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(tl); host.appendChild(stats); host.appendChild(note);
    var legend = el('div', { class: 'ai-legend' });
    legend.innerHTML = '<span class="vt-u">user speaking</span><span class="vt-e">end-of-turn wait</span><span class="vt-s">final transcript</span><span class="vt-m">model first token</span><span class="vt-x">tool call</span><span class="vt-t">TTS first audio</span><span class="vt-a">assistant speaking</span>';
    host.insertBefore(legend, stats);
    function draw() {
      var a = ARCH[cur], toolMs = tool ? 900 : 0, bridge = tool && cur !== 0;
      var segs = [['u', 2000, 'User: "Can I move my delivery to Friday?"'], ['e', eot, 'wait ' + eot + ' ms']];
      if (a.stt) segs.push(['s', a.stt, 'STT']);
      if (tool && !bridge) segs.push(['x', toolMs, 'tool']);
      segs.push(['m', a.llm, 'model']);
      if (a.tts) segs.push(['t', a.tts, 'TTS']);
      var silence = segs.slice(1).reduce(function (s, x) { return s + x[1]; }, 0);
      if (bridge) segs.push(['x', toolMs, '"Let me check…" while the tool runs']);
      segs.push(['a', 2400, 'Assistant speaks the answer']);
      if (bridge) silence = eot + a.stt + a.llm + a.tts; // bridge phrase plays while the tool runs
      var total = segs.reduce(function (s, x) { return s + x[1]; }, 0);
      tl.innerHTML = '';
      var bar = el('div', { class: 'bar' });
      segs.forEach(function (s) {
        var d = el('div', { class: 'sg ' + s[0], title: s[2] + ' (' + s[1] + ' ms)' }, [el('span', { text: s[1] >= 500 ? s[2] : '' })]);
        d.style.width = (s[1] / total * 100) + '%'; bar.appendChild(d);
      });
      tl.appendChild(bar);
      var ruler = el('div', { class: 'ruler' }); ruler.innerHTML = '<span>0 s</span><span>' + (total / 1000).toFixed(1) + ' s</span>';
      tl.appendChild(ruler);
      var cut = eot < 300 ? 45 : eot < 500 ? 20 : eot < 800 ? 6 : 2;
      var tone = silence <= 900 ? 'ok' : silence <= 1600 ? 'warn' : 'bad';
      SD.stats(stats, [['Silence after user stops', silence.toLocaleString() + ' ms', tone], ['Callers cut off mid-sentence', '≈ ' + cut + '%', cut > 15 ? 'bad' : cut > 5 ? 'warn' : 'ok'], ['Feels', silence <= 900 ? 'natural' : silence <= 1600 ? 'a bit slow' : 'broken']]);
      note.innerHTML = a.msg + (tool ? (bridge ? ' The tool call (900 ms) runs while the assistant says a short bridge phrase, so it adds no silence.' : ' The tool call adds 900 ms of silence, because nothing can be said until the full reply is ready.') : '') + (eot < 400 ? ' <b>A very short end-of-turn wait cuts people off when they pause mid-sentence.</b>' : '');
    }
    SD.slider(ctl, { label: 'End-of-turn wait (ms)', min: 200, max: 1200, value: eot, step: 50 }, function (v) { eot = v; draw(); });
    var cb = el('label', { style: 'font-size:14px;cursor:pointer' }, [el('input', { type: 'checkbox', onchange: function (e) { tool = e.target.checked; draw(); } }), document.createTextNode(' Needs a tool call (look up the order)')]);
    ctl.appendChild(cb);
    SD.tabs(tabs, ARCH.map(function (a) { return a.name; }), function (i) { cur = i; draw(); }, 1);
  });

  /* -------------------------------------------------- 12.4 slice explorer */
  reg('slice-gate-mm', function (host) {
    var DATA = [
      { name: 'Invoice field accuracy', unit: '%', higher: true,
        slices: [['Digital PDF', 98, 99, 420], ['Clean scan', 93, 95, 310], ['Phone photo', 85, 87, 140], ['Rotated scan', 82, 71, 60], ['Fax', 74, 73, 25]],
        msg: 'The new prompt improves the big slices, so the average goes up. But rotated scans lose 11 points: the new prompt asks for page-region boxes, and the model gets them wrong on rotated pages. A gate on the worst slice catches it.' },
      { name: 'Voice word error rate', unit: '%', higher: false,
        slices: [['Irish English', 5.8, 5.1, 300], ['British English', 6.1, 5.5, 280], ['Scottish English', 9.4, 13.9, 90], ['Non-native speakers', 11.2, 10.8, 120], ['Noisy calls', 14.5, 13.8, 80]],
        msg: 'A new speech model lowers WER for most callers, but Scottish callers get much worse (9.4% → 13.9%). The average still improves. Without slices this ships and one group of customers is misheard far more often.' }
    ];
    var cur = 0, maxDrop = 3;
    var tabs = el('div'), ctl = el('div', { class: 'w-row', style: 'gap:8px;margin:6px 0' }), chart = el('div', { class: 'ai-slices' }), stats = el('div'), note = el('div', { class: 'ww-panel' });
    host.appendChild(tabs); host.appendChild(ctl); host.appendChild(chart); host.appendChild(stats); host.appendChild(note);
    var legend = el('div', { class: 'ai-legend' }); legend.innerHTML = '<span class="sl-b">baseline</span><span class="sl-c">candidate</span>';
    host.insertBefore(legend, chart);
    function draw() {
      var d = DATA[cur], max = d.higher ? 100 : 20, worst = null, n = 0, sb = 0, sc = 0;
      chart.innerHTML = '';
      d.slices.forEach(function (s) {
        n += s[3]; sb += s[1] * s[3]; sc += s[2] * s[3];
        var drop = d.higher ? s[1] - s[2] : s[2] - s[1];
        var fail = drop > maxDrop + 1e-9;
        if (!worst || drop > worst.drop) worst = { name: s[0], drop: drop };
        var row = el('div', { class: 'row' + (fail ? ' fail' : '') }, [
          el('span', { class: 'n', text: s[0] + ' (' + s[3] + ')' }),
          el('div', { class: 'bars' }, [el('i', { class: 'b', style: 'width:' + (s[1] / max * 100) + '%' }, [el('em', { text: s[1] + d.unit })]), el('i', { class: 'c', style: 'width:' + (s[2] / max * 100) + '%' }, [el('em', { text: s[2] + d.unit })])]),
          el('b', { class: 'st', text: fail ? '✗ ' + (d.higher ? '−' : '+') + drop.toFixed(1) : '✓' })
        ]);
        chart.appendChild(row);
      });
      var ab = sb / n, ac = sc / n, better = d.higher ? ac >= ab : ac <= ab;
      var anyFail = d.slices.some(function (s) { return (d.higher ? s[1] - s[2] : s[2] - s[1]) > maxDrop + 1e-9; });
      SD.stats(stats, [['Average, baseline', ab.toFixed(1) + d.unit], ['Average, candidate', ac.toFixed(1) + d.unit, better ? 'ok' : 'bad'], ['Worst slice', worst.drop > 0 ? worst.name : 'none', worst.drop > maxDrop ? 'bad' : 'ok'], ['Average-only gate', better ? 'ship' : 'block', better ? 'ok' : 'bad'], ['Slice gate', anyFail ? 'block' : 'ship', anyFail ? 'bad' : 'ok']]);
      note.innerHTML = d.msg;
    }
    SD.slider(ctl, { label: 'Allowed drop per slice (points)', min: 1, max: 12, value: maxDrop, step: 0.5 }, function (v) { maxDrop = v; draw(); });
    SD.tabs(tabs, DATA.map(function (d) { return d.name; }), function (i) { cur = i; draw(); });
  });
})();
