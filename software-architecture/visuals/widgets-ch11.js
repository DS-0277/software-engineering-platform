/*
 * Software Architecture course, chapter 11 widgets (architecture interviews and career).
 * 3D scenes use DK.story in the warm, colourful style; 2D widgets use the warm .ww-* styles.
 */
(function () {
  'use strict';
  var C = { orange: 0xfb923c, teal: 0x2dd4bf, pink: 0xf472b6, amber: 0xfbbf24, blue: 0x60a5fa, green: 0x4ade80, violet: 0xa78bfa, red: 0xf87171, sky: 0x38bdf8, slate: 0x94a3b8 };

  /* -------------------------------------------------- 11.1 a strong answer, minute by minute */
  reg('interview-story', function (host) {
    var P = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];
    function upto(n) { return ['you', 'int'].concat(P.slice(0, n)); }
    function st(n) { var o = {}; P.slice(0, n - 1).forEach(function (p) { o[p] = 'pass'; }); o[P[n - 1]] = 'work'; return o; }
    function bd(extra) { var o = {}; P.forEach(function (p) { o[p] = ''; }); Object.keys(extra).forEach(function (k) { o[k] = extra[k]; }); return o; }
    function links(n) { var l = [0]; for (var i = 1; i <= n; i++) l.push(i); return l; }
    DK.story(host, {
      layout: 'screen', height: 380,
      zones: { clock: { label: '45 minutes', x: 3.2, z: -0.6, w: 17, d: 4.6, color: C.amber } },
      nodes: {
        int: { label: 'Interviewer', kind: 'crowd', x: -8, z: 2.8, scale: 0.35, color: C.violet },
        you: { label: 'You', x: -8, z: -1.6, color: C.orange, scale: 0.8 },
        p1: { label: 'Clarify', sub: '0-8 min', kind: 'box', x: -3.8, z: 0, color: C.sky, scale: 0.7 },
        p2: { label: 'Drivers', sub: '8-12', kind: 'box', x: -1, z: 0, color: C.teal, scale: 0.7 },
        p3: { label: 'Options', sub: '12-22', kind: 'box', x: 1.8, z: 0, color: C.blue, scale: 0.7 },
        p4: { label: 'Decide + draw', sub: '22-33', kind: 'box', x: 4.6, z: 0, color: C.orange, scale: 0.7 },
        p5: { label: 'Risks + evolve', sub: '33-41', kind: 'box', x: 7.4, z: 0, color: C.pink, scale: 0.7 },
        p6: { label: 'Summary', sub: '41-45', kind: 'box', x: 10.2, z: 0, color: C.green, scale: 0.7 }
      },
      links: [['int', 'you'], ['you', 'p1'], ['p1', 'p2', 'async'], ['p2', 'p3', 'async'], ['p3', 'p4', 'async'], ['p4', 'p5', 'async'], ['p5', 'p6', 'async']],
      stats: [{ id: 'min', label: 'Minute', icon: '⏱' }, { id: 'board', label: 'On the whiteboard', icon: '🖊' }, { id: 'signal', label: 'Interviewer notes', icon: '📝' }],
      steps: [
        { title: 'Clarify before drawing', tag: '0-8 MIN', show: upto(1), links: links(1), state: st(1), badges: bd({ p1: 'Where do teams block?', int: 'shared deploys' }),
          flows: [{ path: ['you', 'int'], kind: 'evt', rate: 1 }, { path: ['int', 'you'], kind: 'evt', rate: 0.8 }],
          stats: { min: '0-8', board: 'a few notes', signal: ['finds the real problem', 'ok'] },
          html: '<p>"Our monolith slows three teams down." The strong candidate announces a plan, then asks: how do teams block each other, how often do you deploy, who owns what, what is the timeline? Answer: shared deploys and one database schema. Nothing is drawn yet.</p>' },
        { title: 'Name the drivers', tag: '8-12 MIN', show: upto(2), links: links(2), state: st(2), badges: bd({ p2: 'autonomy · deployability · safe change', p1: '' }),
          stats: { min: '8-12', board: 'top 3 qualities', signal: ['ties design to goals', 'ok'] },
          html: '<p>"So the top three are team autonomy, independent deployment and changing safely while features keep shipping. Raw scale is not the problem." Writing down what does <b>not</b> matter scores as highly as what does.</p>' },
        { title: 'Compare real options', tag: '12-22 MIN', show: upto(3), links: links(3), state: st(3), badges: bd({ p3: 'modular monolith · services · split DB first' }),
          stats: { min: '12-22', board: '3 options, pros and cons', signal: ['honest trade-offs', 'ok'] },
          html: '<p>Three candidates: enforce modules inside the monolith with separate deploy pipelines; extract services for the most independent teams; or start by splitting the database schema per module. Each is judged against the three drivers, including team skills and migration cost.</p>' },
        { title: 'Decide, then draw', tag: '22-33 MIN', show: upto(4), links: links(4), state: st(4), badges: bd({ p4: 'modular monolith now, extract one service' }),
          flows: [{ path: ['you', 'p1', 'p2', 'p3', 'p4'], kind: 'evt', rate: 0.6 }],
          stats: { min: '22-33', board: 'context + containers', signal: ['commits to a choice', 'ok'] },
          html: '<p>"I would make module boundaries real first: one schema per module and a check in the pipeline. Then extract the Search team\'s module, which has different load." The candidate draws context and container diagrams and walks one deploy through them.</p>' },
        { title: 'Risks and evolution', tag: '33-41 MIN', show: upto(5), links: links(5), state: st(5), badges: bd({ p5: 'shared data · team skills · rollback' }),
          stats: { min: '33-41', board: 'risks + next steps', signal: ['knows the weak spots', 'ok'] },
          html: '<p>The candidate names the risks before being asked: splitting shared tables, teams new to running a service, and keeping a way back. Then how the design evolves over a year, and what evidence would trigger the next extraction.</p>' },
        { title: 'Summarise like an ADR', tag: '41-45 MIN', show: upto(6), links: links(6), state: st(6), badges: bd({ p6: 'decision in 2 sentences', int: 'strong hire' }),
          stats: { min: '41-45', board: 'the whole story', signal: ['clear, structured, owned', 'ok'] },
          html: '<p>"We keep one deployable but make modules real, with their own schemas and pipeline checks, so teams stop blocking each other. Search moves out first because its load differs; we revisit the rest in six months." Then: "What would you like me to go deeper on?"</p>' }
      ]
    });
  });

  /* -------------------------------------------------- 11.2 build a strong decision story (2D) */
  reg('decision-builder', function (host) {
    var PARTS = [
      { h: 'Context', weak: 'We had some performance issues with the database.', strong: 'Morning reports ran on our only database, and checkout p95 rose to 2.1 s from 8:00 to 9:30.' },
      { h: 'Options', weak: 'We decided to use a data warehouse.', strong: 'We looked at a read replica, a managed warehouse, and moving the jobs to the night.' },
      { h: 'Trade-offs and decision', weak: 'The warehouse was the best solution so we went with it.', strong: 'I proposed the warehouse: three weeks more work and a new tool, but reports would never touch the shop again. I wrote the ADR and paired with the data lead.' },
      { h: 'Outcome', weak: 'It worked well and everyone was happy.', strong: 'Morning checkout p95 fell to 400 ms and abandoned carts dropped from 12% to 7%.' },
      { h: 'Hindsight', weak: 'I would do exactly the same again.', strong: 'I would add the replica in week one, to stop the pain while we built the warehouse.' }
    ];
    var pick = {};
    var box = el('div'), out = el('div', { class: 'ww-panel' });
    host.appendChild(box); host.appendChild(out);
    function draw() {
      box.innerHTML = '';
      PARTS.forEach(function (p, i) {
        var row = el('div', { class: 'ww-panel', style: 'margin-top:8px' });
        row.appendChild(el('b', { text: (i + 1) + '. ' + p.h }));
        var ch = el('div', { class: 'ww-choices', style: 'margin-top:6px' });
        [['weak', p.weak], ['strong', p.strong]].forEach(function (o) {
          var on = pick[i] === o[0];
          ch.appendChild(el('button', { type: 'button', class: 'ww-choice' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false', style: 'text-align:left;border-radius:12px', text: o[1], onclick: function () { pick[i] = o[0]; draw(); } }));
        });
        row.appendChild(ch); box.appendChild(row);
      });
      var n = PARTS.filter(function (p, i) { return pick[i] === 'strong'; }).length, done = Object.keys(pick).length;
      var mood = done < PARTS.length ? 'Pick a version for every part.' : n === 5 ? '"Clear, measured, honest. I know exactly what you did." Strong signal.' : n >= 3 ? '"Good story, but some parts are vague. What exactly did you do, and how did you know it worked?"' : '"I\'m not sure what the problem was, what else you considered, or what you personally did."';
      out.innerHTML = '<div class="ww-bar"><span><b>Answer strength</b></span><div><i style="width:' + Math.max(4, n * 20) + '%;background:' + (n >= 4 ? '#3f9a5a' : n >= 2 ? '#e0a13c' : '#d9604f') + '"></i></div><b>' + n + ' / 5</b></div>' +
        '<p style="margin:6px 0 0"><b>Interviewer:</b> ' + esc(mood) + '</p>' +
        (done === PARTS.length ? '<p style="margin:8px 0 0;font-size:14px;color:#6b4423"><b>Your answer:</b> ' + PARTS.map(function (p, i) { return esc(pick[i] === 'strong' ? p.strong : p.weak); }).join(' ') + '</p>' : '');
    }
    draw();
  });

  /* -------------------------------------------------- 11.3 role-play a design review (2D) */
  reg('review-roleplay', function (host) {
    var Q = [
      { q: 'Why did you put live tracking on WebSockets instead of polling every 5 seconds?', a: [
        ['Because WebSockets are the modern way.', -15, 'A buzzword, not a reason.'],
        ['Couriers move every few seconds and 200,000 customers watch at dinner time; polling would be 40,000 requests a second mostly saying "no change". The cost is sticky connections at the gateway, which we tested.', 20, 'Numbers, a trade-off and evidence.'],
        ['I am not sure, the team chose it.', -10, 'You are presenting it; own it or say how you will find out.']] },
      { q: 'What happens if the tracking service goes down during the dinner peak?', a: [
        ['It will not go down; it runs on Kubernetes.', -20, 'Everything goes down sometimes.'],
        ['The app falls back to the last known position and the estimated time from Orders; orders and payments are unaffected. We lose live dots, not dinners.', 20, 'Graceful degradation, clearly bounded.'],
        ['Customers would see an error page.', -5, 'Honest, but it shows a design gap.']] },
      { q: 'You store every GPS point forever. Why?', a: [
        ['Storage is cheap.', -10, 'Ignores privacy and cost growth.'],
        ['Good catch. We only need 30 days for disputes; after that we keep one summary per trip. I\'ll update the ADR, which also reduces personal data we hold.', 25, 'Changing your mind gracefully scores highly.'],
        ['Data scientists might want it.', -5, 'A weak reason to keep personal location data.']] },
      { q: 'How would you know the design is working in production?', a: [
        ['Users will tell us.', -15, 'Too late.'],
        ['Dashboards for update lag p95 under 3 s, connection count per gateway, and an alert if more than 2% of active orders have no update for a minute.', 20, 'Measurable, tied to the quality goals.'],
        ['We will check the logs sometimes.', -5, 'Not a plan.']] },
      { q: 'If you had half the time, what would you cut?', a: [
        ['Nothing, all of it is essential.', -10, 'Unrealistic.'],
        ['Polling every 10 seconds for the first launch, with WebSockets after we see real load. Simpler, and the API stays the same for the app.', 20, 'Shows you know which parts are reversible.'],
        ['Testing.', -20, 'Red flag.']] }
    ];
    var i = 0, conf = 50, hist = [];
    var bar = el('div'), chat = el('div', { class: 'ww-panel' }), ans = el('div', { class: 'ww-choices', style: 'flex-direction:column;align-items:stretch;margin-top:8px' });
    host.appendChild(bar); host.appendChild(chat); host.appendChild(ans);
    function draw() {
      bar.innerHTML = '<div class="ww-bar"><span><b>Panel confidence</b></span><div><i style="width:' + conf + '%;background:' + (conf >= 70 ? '#3f9a5a' : conf >= 45 ? '#e0a13c' : '#d9604f') + '"></i></div><b>' + conf + '%</b></div>';
      chat.innerHTML = hist.map(function (h) {
        return '<p style="margin:4px 0"><span class="aw-pill warn">Reviewer</span> ' + esc(h.q) + '</p><p style="margin:4px 0 4px 24px"><span class="aw-pill ' + (h.d > 0 ? 'ok' : 'bad') + '">You</span> ' + esc(h.a) + '<br><small style="color:#6b4423">' + (h.d > 0 ? '+' : '') + h.d + ': ' + esc(h.why) + '</small></p>';
      }).join('') + (i < Q.length ? '<p style="margin:8px 0 0"><span class="aw-pill warn">Reviewer</span> <b>' + esc(Q[i].q) + '</b></p>' :
        '<p style="margin:8px 0 0"><b>' + (conf >= 80 ? 'The panel approves the design, with your GPS-retention change.' : conf >= 50 ? 'The panel asks for a follow-up session on the weak answers.' : 'The panel does not approve yet: too many answers were bluffs or buzzwords.') + '</b></p>');
      ans.innerHTML = '';
      if (i < Q.length) Q[i].a.forEach(function (a) {
        ans.appendChild(el('button', { type: 'button', class: 'ww-choice', style: 'text-align:left;border-radius:12px', text: a[0], onclick: function () { conf = Math.max(0, Math.min(100, conf + a[1])); hist.push({ q: Q[i].q, a: a[0], d: a[1], why: a[2] }); i++; draw(); } }));
      });
      else ans.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Start again', onclick: function () { i = 0; conf = 50; hist = []; draw(); } }));
    }
    draw();
  });

  /* -------------------------------------------------- 11.4 a timed mock interview (2D) */
  reg('mock-timer', function (host) {
    var MOCKS = {
      'Style choice': 'A ticketing start-up with 6 developers and monthly pivots. Choose an overall architecture style.',
      'Decomposition': 'A city library platform with Catalogue, Loans and Members teams. Decompose it into services.',
      'Migration': 'Move campaign emails off an expensive vendor without breaking any campaign.',
      'Quality trade-offs': 'Product pages must stay fast at 20× sale traffic on a fixed budget.'
    };
    var PH = [
      { n: 'Clarify', m: 8, p: ['Business goal and pain', 'Users, team, timeline', 'Constraints: budget, skills, existing systems'] },
      { n: 'Drivers', m: 4, p: ['Top three quality attributes', 'What does NOT matter now'] },
      { n: 'Options', m: 10, p: ['Two or three candidates', 'Trade-offs tied to the drivers'] },
      { n: 'Decide + draw', m: 11, p: ['State the decision in one sentence', 'Context and container diagram', 'Walk one scenario, including a failure'] },
      { n: 'Risks + evolve', m: 8, p: ['Top risks and mitigations', 'What would make you revisit'] },
      { n: 'Summary', m: 4, p: ['Decision in two sentences', 'Ask what to go deeper on'] }
    ];
    var mock = 'Style choice', ph = 0, left = PH[0].m * 60, run = false, short = false, tick = null, score = {};
    var tabs = el('div', { class: 'aw-tabs ww-tabs', role: 'tablist' }), brief = el('div', { class: 'ww-panel' }), clock = el('div', { class: 'ww-stats', style: 'margin-top:10px' }), lane = el('div'), prompts = el('div', { class: 'ww-panel' }), row = el('div', { class: 'w-row' }), scoreBox = el('div', { class: 'ww-panel' });
    Object.keys(MOCKS).forEach(function (k) { tabs.appendChild(el('button', { type: 'button', class: 'aw-tab', role: 'tab', text: k, onclick: function () { mock = k; reset(); } })); });
    var bStart = el('button', { type: 'button', class: 'btn small', onclick: function () { run = !run; draw(); } });
    row.appendChild(bStart);
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Next phase', onclick: function () { next(); } }));
    row.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Reset', onclick: function () { reset(); } }));
    var bShort = el('button', { type: 'button', class: 'btn small', onclick: function () { short = !short; reset(); } });
    row.appendChild(bShort);
    [tabs, brief, clock, lane, prompts, row, scoreBox].forEach(function (n) { host.appendChild(n); });
    function dur(i) { return PH[i].m * 60 * (short ? 1 / 3 : 1); }
    function reset() { ph = 0; left = dur(0); run = false; draw(); }
    function next() { if (ph < PH.length - 1) { ph++; left = dur(ph); } else { run = false; ph = PH.length; } draw(); }
    tick = setInterval(function () {
      if (!document.body.contains(host)) { clearInterval(tick); return; }
      if (!run || ph >= PH.length) return;
      left--; if (left <= 0) next(); else paintClock();
    }, 1000);
    function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    function paintClock() {
      var total = PH.reduce(function (a, p, i) { return a + dur(i); }, 0), used = PH.slice(0, Math.min(ph, PH.length)).reduce(function (a, p, i) { return a + dur(i); }, 0) + (ph < PH.length ? dur(ph) - left : 0);
      clock.innerHTML = '<span><small>Phase</small><b>' + (ph < PH.length ? PH[ph].n : 'Done') + '</b></span><span><small>Left in phase</small><b style="color:' + (ph < PH.length && left < 60 ? '#c2453a' : '#3b2a1a') + '">' + (ph < PH.length ? mmss(left) : '0:00') + '</b></span><span><small>Total</small><b>' + mmss(used) + ' / ' + mmss(total) + '</b></span>';
    }
    function draw() {
      tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.textContent === mock); b.setAttribute('aria-selected', b.textContent === mock); });
      brief.innerHTML = '<b>Question:</b> ' + esc(MOCKS[mock]) + ' <small>Then draw your design in this lesson\'s Practice tab.</small>';
      bStart.textContent = run ? 'Pause' : ph >= PH.length ? 'Finished' : 'Start';
      bShort.textContent = short ? 'Length: 15 min practice' : 'Length: full 45 min';
      paintClock();
      lane.innerHTML = '<div style="display:flex;gap:4px;margin-top:8px">' + PH.map(function (p, i) {
        var st = i < ph ? 'done' : i === ph ? 'now' : 'todo';
        return '<div style="flex:' + p.m + ';padding:6px 4px;border-radius:8px;text-align:center;font-size:12px;font-weight:800;color:' + (st === 'todo' ? '#6b4423' : '#fff') + ';background:' + (st === 'done' ? '#3f9a5a' : st === 'now' ? '#c8611f' : '#efdcbc') + '">' + p.n + '<br><small>' + Math.round(p.m * (short ? 1 / 3 : 1)) + ' min</small></div>';
      }).join('') + '</div>';
      prompts.innerHTML = ph < PH.length ? '<b>Cover now:</b><ul style="margin:4px 0 0">' + PH[ph].p.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<b>Time is up.</b> Score yourself below, then compare your canvas with the reference answer.';
      var AREAS = ['Clarifying', 'Options and trade-offs', 'Decision', 'Communication', 'Risks and evolution'];
      scoreBox.innerHTML = '<b>Self-score (1-5)</b>';
      AREAS.forEach(function (a) {
        var r = el('div', { style: 'display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap' }, [el('span', { text: a, style: 'min-width:200px' })]);
        [1, 2, 3, 4, 5].forEach(function (v) { r.appendChild(el('button', { type: 'button', class: 'ww-choice' + (score[a] === v ? ' on' : ''), 'aria-label': a + ' ' + v, text: String(v), onclick: function () { score[a] = v; draw(); } })); });
        scoreBox.appendChild(r);
      });
      var tot = AREAS.reduce(function (s, a) { return s + (score[a] || 0); }, 0), all = AREAS.every(function (a) { return score[a]; });
      if (all) {
        var low = AREAS.filter(function (a) { return score[a] <= 2; });
        scoreBox.appendChild(el('p', { style: 'margin:8px 0 0', html: '<b>Total ' + tot + ' / 25.</b> ' + (low.length ? 'Practise next: ' + esc(low.join(', ')) + '.' : tot >= 21 ? 'Interview ready on this type of question.' : 'Solid. Pick your lowest area for the next mock.') }));
      }
    }
    draw();
  });

  /* -------------------------------------------------- 11.5 the scope widens */
  reg('career-story', function (host) {
    DK.story(host, {
      layout: 'screen', height: 390,
      zones: {
        zc: { label: 'Your code', x: 1.2, z: 0, w: 5.6, d: 3, color: C.amber },
        zt: { label: 'Your team\'s system', x: 1.2, z: 0.1, w: 6.4, d: 7.6, color: C.orange },
        zs: { label: 'Several teams', x: 0.2, z: -0.6, w: 13.4, d: 10.8, color: C.teal },
        zo: { label: 'The organisation', x: 0.6, z: 0, w: 19.4, d: 11, color: C.violet }
      },
      nodes: {
        you: { label: 'You', x: 0, z: 0, color: C.orange, scale: 0.75 },
        svc: { label: 'Checkout service', kind: 'box', x: 2.6, z: 0, color: C.blue, scale: 0.7 },
        mates: { label: 'Your team', kind: 'crowd', x: 0, z: 2.6, scale: 0.4, color: C.sky },
        svc2: { label: 'Basket service', kind: 'box', x: 2.6, z: -2.6, color: C.green, scale: 0.7 },
        tB: { label: 'Payments team', kind: 'crowd', x: -4.8, z: -3, scale: 0.4, color: C.pink },
        tC: { label: 'Search team', kind: 'crowd', x: -4.8, z: 3, scale: 0.4, color: C.teal },
        plat: { label: 'Platform', x: 5.8, z: -3.2, color: C.violet, scale: 0.7 },
        lead: { label: 'Leadership', kind: 'tower', x: 7.6, z: 3, color: C.slate, scale: 0.6 },
        cust: { label: 'Customers + business', kind: 'crowd', x: -8.4, z: 0, scale: 0.5, color: C.amber }
      },
      links: [['you', 'svc'], ['you', 'mates'], ['you', 'svc2'], ['you', 'tB', 'async'], ['you', 'tC', 'async'], ['you', 'plat', 'async'], ['you', 'lead'], ['cust', 'you', 'async']],
      stats: [{ id: 'scope', label: 'Decisions you own', icon: '🧭' }, { id: 'code', label: 'Coding in a week', icon: '⌨' }, { id: 'tool', label: 'Main tools', icon: '🛠' }],
      steps: [
        { title: 'Senior engineer', tag: 'YEAR 0', show: ['you', 'svc'], links: [0], zones: ['zc'], minSpan: 11, state: { svc: 'work' }, badges: { svc: 'designs its internals' },
          flows: [{ path: ['you', 'svc'], rate: 1 }],
          stats: { scope: 'one service\'s internals', code: '≈ 80%', tool: 'code, tests, reviews' },
          html: '<p>You design the inside of the Checkout service well: clean modules, good tests, sensible trade-offs. Your decisions are easy to change and mostly affect your own code.</p>' },
        { title: 'Tech lead: your team\'s system', tag: 'YEAR 2', show: ['you', 'svc', 'svc2', 'mates'], links: [0, 1, 2], zones: ['zt'], state: { svc2: 'new' }, badges: { mates: 'you guide their designs', svc2: 'you designed the split' },
          flows: [{ path: ['you', 'mates'], kind: 'evt', rate: 0.8 }],
          stats: { scope: 'how the team\'s services fit', code: '≈ 50%', tool: '+ design docs, ADRs' },
          html: '<p>You lead the design for your team\'s services, split Basket out of Checkout, and write your first ADRs. You start keeping a personal decision log. More of your impact now comes through other people\'s code.</p>' },
        { title: 'Staff engineer or architect: across teams', tag: 'YEAR 4', show: ['you', 'svc', 'svc2', 'mates', 'tB', 'tC', 'plat'], links: [0, 1, 2, 3, 4, 5], zones: ['zs'], state: { tB: 'check', tC: 'check', plat: 'check' },
          badges: { tB: 'event contract', tC: 'reviews its design', plat: 'shared queue', mates: '', svc2: '' },
          flows: [{ path: ['you', 'tB'], kind: 'evt', rate: 0.7 }, { path: ['you', 'tC'], kind: 'evt', rate: 0.7 }, { path: ['you', 'plat'], kind: 'evt', rate: 0.7 }],
          stats: { scope: 'contracts and shared platforms', code: '≈ 25%: prototypes, pairing', tool: '+ reviews, forums, writing' },
          html: '<p>Now your decisions shape how several teams work together: event contracts, the shared queue, the migration nobody owned. You lead without authority: design reviews, written proposals, pairing on the hardest parts.</p>' },
        { title: 'Principal or enterprise architect', tag: 'YEAR 7+', show: ['you', 'mates', 'tB', 'tC', 'plat', 'lead', 'cust'], links: [1, 3, 4, 5, 6, 7], zones: ['zo'], state: { lead: 'work' },
          badges: { lead: 'technology strategy', cust: 'drivers come from here', plat: 'paved roads', tB: '', tC: '' },
          flows: [{ path: ['cust', 'you'], kind: 'evt', rate: 0.7 }, { path: ['you', 'lead'], rate: 0.6, reply: true }, { path: ['you', 'plat'], kind: 'evt', rate: 0.5 }],
          stats: { scope: 'direction for the organisation', code: 'some, to stay honest', tool: '+ strategy, standards, mentoring' },
          html: '<p>At the widest scope you connect business strategy to technology: which platforms to invest in, which standards to set, which risks to take. You still prototype and review code now and then, because judgement goes stale without it.</p>' }
      ]
    });
  });
})();
