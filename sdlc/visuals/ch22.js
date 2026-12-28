/* Chapter 22: specialised and AI-assisted testing. */
(function () {
  'use strict';
  var S = STUDIO, at = S.at;
  /* 22.1 */
  var P = { api: at('t_rack', 3.0, -0.4, 'teal', 'API', ['The API', 'Answers questions from three programs.'], { s: 1.15 }), sock: at('t_socket', 1.5, 0.2, 'mustard', 'price', ['The socket', 'The shape of the answer: which fields, which kinds.'], { s: 1.35, ry: 1.0 }) };
  [['phone', 't_phone', 'rose', -1.1, 'phone app'], ['web', 't_window', 'lake', 0.2, 'web page'], ['desk', 't_monitor', 'moss', 1.6, 'front desk']].forEach(function (d) {
    P[d[0]] = at(d[1], -3.5, d[3], d[2], d[4], ['The ' + d[4], 'Needs: id, time' + (d[0] === 'desk' ? ' and name.' : ' and price.')], { s: d[0] === 'phone' ? 0.95 : 0.8 });
    P['p' + d[0]] = at('t_plug', -1.5, d[3] + 0.15, d[2], '', ['The plug of the ' + d[4], 'Fits only a certain socket.'], { s: 1.0 });
    P['l' + d[0]] = ['line', { a: 'p' + d[0], b: 'sock', tint: d[2] }];
  });
  P.paper = at('t_scroll', 0.2, 2.2, 'cream', '', ['The contract', 'phone: id, at, price. web: id, at, price. desk: id, at, name.'], { vis: 0, s: 1.05 });
  P.priya = ['cleo', { x: 3.4, z: 2.3, s: 1.05, tag: 'Priya', tone: 'plum', info: ['Priya', 'Builds the API.'] }];
  P.cross = at('t_cross', 1.6, 1.6, 'red', '', ['Pipeline: red', 'Stopped before the merge.'], { vis: 0, s: 1.1 });
  P.tick = at('t_tick', 1.6, 1.6, 'teal', '', ['Pipeline: green', 'All three still fit.'], { vis: 0, s: 1.1 });
  KT3D.lab('plug-and-socket', { set: 'workshop', view: { dist: 11, pitch: 0.36, y: 0.7, z: 0.6 }, actors: P, scenes: [
    { tab: 'Without a contract', start: ['Everything is plugged in', 'Three programs ask the API. The field with the price is called "price".'], steps: [
      { t: 'Priya makes it better', p: '"cents" is more exact than "price". The socket gets a new shape. Her own tests are green.', do: { sock: { tint: 'plum', tag: 'cents', tone: 'plum', hop: 0.3 }, priya: { idle: 'nod' } } },
      { t: 'The web page is changed too', p: 'She thinks of it, because it\'s in the next folder.', do: { pweb: { tint: 'plum' }, lweb: { tint: 'plum' }, web: { idle: 'nod' } } },
      { t: 'And the phones?', p: 'The new version is with the store. 400 people still have the old one.', do: { phone: { tag: 'costs NaN dollars', tone: 'red', idle: 'shake' }, pphone: { tint: 'red', x: -2.0 }, lphone: { vis: 0 }, priya: { idle: 'shake' } }, pop: ['red', 'Flow broken: the plug doesn\'t fit', 'Every side was green on its own. Nobody had checked that they still fit together. It was noticed by customers.', 1, 'Write down what fits'] }] },
    { tab: 'With a contract', start: ['Each one writes down what it needs', 'Only what it really uses. The front desk doesn\'t need the price at all.'], set: { paper: { vis: 1, tag: 'the contract', tone: 'dark' } }, steps: [
      { t: 'Priya changes the socket', p: 'Before the merge, the pipeline compares the new answer with the contract.', do: { sock: { tint: 'plum', tag: 'cents', tone: 'plum', hop: 0.3 }, paper: { hop: 0.2, idle: 'nod' } } },
      { t: 'Red, after 40 seconds', p: '"phone app and web page need price." Nothing has gone out yet.', do: { cross: { vis: 1, tag: 'needs "price"', tone: 'red', hop: 0.4 }, paper: { idle: '' }, phone: { idle: 'nod' } } },
      { t: 'Both fields for a while', p: 'The API sends <b>price and cents</b>. Old phones carry on, new ones use the better one.', do: { cross: { vis: 0 }, tick: { vis: 1, tag: 'all three fit', tone: 'teal', hop: 0.4 }, sock: { tint: 'mustard', tag: 'price + cents', tone: 'teal' }, phone: { idle: '' } } },
      { t: 'In November', p: 'The log says: nobody has asked for "price" for four weeks. Out of the contract, out of the code.', do: { sock: { tint: 'plum', tag: 'cents', tone: 'plum' }, pphone: { tint: 'plum' }, pweb: { tint: 'plum' }, priya: { idle: 'nod', hop: 0.3 } } }] }] });

  /* 22.2 */
  KTLAB.custom('what-moved', function (box) {
    var seen = {}, now = null, C = {
      date: ['no', 'It changes every day. Give the test a fixed date, and it\'ll never bother you again.'],
      pic: ['no', 'The photo of the day is a different one each day. Cover it with a grey box.'],
      green: ['no', 'Theo wanted it like that, it\'s in the ticket. Approve it, and this becomes the new baseline.'],
      price: ['yes', 'A visit for $2? A figure is missing. No test had looked at how it\'s shown.'],
      text: ['yes', 'Cut off in the middle of the sentence, and right in the rule about money.'],
      book: ['yes', 'The label no longer fits. "Book a vi" is what remains.'] }, N = Object.keys(C).length;
    function page(old) {
      function part(id, tag, text, cls) { var e = el(old ? tag : 'button', { class: 'wv ' + (cls || ''), text: text }); if (!old) { e.type = 'button'; e.dataset.id = id; e.addEventListener('click', function () { pick(id, e); }); } return e; }
      return el('div', { class: 'wm dark wv-page' }, [el('span', { class: 'wv-cap', text: old ? 'Yesterday, approved' : 'Today' }), part('title', 'div', 'Plant Clinic', 'wv-h'), part('date', 'div', old ? 'Monday, 19 April' : 'Tuesday, 20 April'), part('pic', 'div', old ? 'Photo of the day: a fern' : 'Photo of the day: a cactus', 'wv-pic ' + (old ? 'a' : 'b')), part('price', 'div', old ? '20 minutes, $25' : '20 minutes, $2'), part('text', 'div', old ? 'Free cancelling until 24 hours before.' : 'Free cancelling until 24 h'), part('green', 'div', 'Free: 9:20, 10:20', 'wv-free ' + (old ? 'a' : 'b')), part('book', 'div', old ? 'Book a visit' : 'Book a vi', 'wv-btn'), part('foot', 'div', 'Mill Lane 4, open Tue to Sat')]);
    }
    var count = el('p', { class: 'wv-n' }), say = el('div', { class: 'bn-say', 'aria-live': 'polite' }), ask = el('div', { class: 'bn-seg', role: 'group', 'aria-label': 'Fault or harmless?' });
    [['yes', 'It\'s a fault'], ['no', 'Harmless']].forEach(function (a) { ask.appendChild(KTLAB.btn(a[1], function () { answer(a[0]); }, 'small')); });
    function tell(t, tone) { say.className = 'bn-say ' + (tone || ''); say.innerHTML = t; }
    function pick(id, e) { [].forEach.call(box.querySelectorAll('.wv.on'), function (x) { x.classList.remove('on'); }); if (!C[id]) { now = null; tell('That\'s exactly the same as yesterday.'); return; } now = [id, e]; e.classList.add('on'); tell('Something\'s different here. <b>Fault or harmless?</b>'); }
    function answer(a) {
      if (!now) { tell('First click a part of today\'s page.'); return; }
      var c = C[now[0]], ok = c[0] === a; tell((ok ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + c[1], ok ? 'good' : 'bad'); if (ok) { seen[now[0]] = 1; now[1].classList.remove('on'); now[1].classList.add(a === 'yes' ? 'bad' : 'ok'); now = null; }
      var n = Object.keys(seen).length; count.textContent = n + ' of ' + N + ' differences decided'; if (n === N) tell('<b>All six.</b> Three faults, and three false alarms that you can prevent: freeze the date, cover the photo, approve what was on purpose.', 'good');
    }
    count.textContent = '0 of ' + N + ' differences decided'; tell('Compare both pages, then click a part of <b>today\'s</b> page.');
    box.appendChild(el('div', {}, [count, el('div', { class: 'wv-two' }, [page(true), page(false)]), ask, say]));
  });

  /* 22.4 */
  function monkey(v) {
    var seed = v.seed * 7919 + 13, rnd = function () { seed = (seed * 48271) % 2147483647; return seed / 2147483647; }, G = { home: ['Take a photo', 'Book', 'My plants', 'Log out'], photo: ['Shutter', 'Turn the phone', 'Back'], list: ['A fern', 'Back', 'Share'], book: ['9:20', '10:20', 'Pay', 'Back'], pay: ['Pay now', 'Back'] }, GO = { 'Take a photo': 'photo', Book: 'book', 'My plants': 'list', Pay: 'pay' }, at1 = 'home', log = [], dots = [], crash = {}, left = 0, load = 0, chosen = false, paid = 0;
    for (var i = 1; i <= v.taps; i++) {
      var x = rnd(), y = rnd(); if (dots.length < 160) dots.push([x, y]);
      if (rnd() < (v.way === 'smart' ? 0.05 : 0.6)) { if (load) load--; continue; }
      var a = G[at1][Math.floor(rnd() * G[at1].length)];
      if (a === 'Log out' || a === 'Share') { if (v.fence === 'yes') continue; left = i; log.push(a); break; }
      log.push(a);
      if (a === 'Shutter') load = 2; else if (a === 'Turn the phone' && load > 0) { crash.turn = crash.turn || [i, 'Shutter, then turn the phone at once']; at1 = 'home'; load = 0; continue; } else if (load) load--;
      if (a === 'Pay now') { paid++; if (paid === 2) { crash.pay = crash.pay || [i, 'Pay now, and once again while it\'s still paying']; at1 = 'home'; paid = 0; continue; } } else paid = 0;
      if (a === 'Back') at1 = 'home'; else if (GO[a]) at1 = GO[a];
    }
    return { left: left, crash: crash, n: Object.keys(crash).length, dots: dots, log: log, used: left || v.taps };
  }
  BENCH.dials('let-the-monkey-loose', { controls: [{ id: 'taps', label: 'Taps', min: 20, max: 600, step: 20, value: 60 }, { id: 'seed', label: 'Seed', min: 1, max: 20, step: 1, value: 3 }, { id: 'way', label: 'What kind of monkey?', options: [['wild', 'Taps anywhere'], ['smart', 'Prefers buttons']], value: 'wild' }, { id: 'fence', label: 'The fence', options: [['no', 'None'], ['yes', 'Stay in the app']], value: 'no' }], run: function (v) {
    var r = monkey(v), D = r.dots.map(function (d, i) { return '<circle cx="' + (14 + d[0] * 132).toFixed(1) + '" cy="' + (30 + d[1] * 190).toFixed(1) + '" r="5" fill="' + ['#c8553d', '#1f7a72', '#d9a441', '#6b5b95'][i % 4] + '" opacity=".55"/>'; }).join(''), L = [r.crash.turn, r.crash.pay].filter(Boolean);
    r.html = '<div class="mk"><svg viewBox="0 0 160 250" aria-label="Where the monkey tapped" role="img"><rect x="4" y="4" width="152" height="242" rx="18" fill="#4a3728"/><rect x="11" y="22" width="138" height="206" rx="6" fill="#f3e6c8"/>' + D + '</svg><div><b>Last taps</b><p>' + (r.log.slice(-7).join(', ') || 'none that hit anything') + '</p><b>Crashes</b><p>' + (L.length ? L.map(function (c) { return 'Tap ' + c[0] + ': ' + c[1]; }).join('<br>') : 'none yet') + '</p></div></div>';
    r.cards = [['Taps used', r.used + ' of ' + v.taps, r.left ? 'persimmon' : 'teal'], ['Different crashes', r.n + ' of 2', r.n === 2 ? 'teal' : 'mustard']]; r.tone = r.n === 2 && !r.left ? 'good' : r.left ? 'bad' : '';
    r.say = r.left ? 'After ' + r.left + ' taps it pressed "' + r.log[r.log.length - 1] + '" and was out. <b>The rest of the hour, it tapped on nothing.</b>' : r.n === 2 ? 'Both crashes. Write down seed ' + v.seed + ': with it, Jonas sees exactly the same thing. <b>And no, the monkey hasn\'t noticed whether the price is right.</b>' : r.n ? 'One crash. It\'ll come again with every run of seed ' + v.seed + '. The other one\'s still hiding.' : 'Nothing yet. More taps, another seed, or a monkey that prefers buttons?'; return r; },
    goals: [['See what happens without a fence', function (v, r) { return r.left > 0 && v.taps >= 100; }], ['Find both crashes in one run', function (v, r) { return r.n === 2 && !r.left; }]], tries: [{ taps: 600 }, { taps: 600, way: 'smart', fence: 'yes' }] });

  /* 22.5 */
  var PART = { mail: ['Email service', 'Confirmations go out later. They wait in the queue.', 97, 22], pay: ['Payment service', 'Nobody can pay. The page says so, and holds the time.', 41, 12], photo: ['Photo storage', 'Booking works, sending photos doesn\'t.', 88, 60], desk: ['Internet at the front desk', 'Paul carries on, his computer catches up later.', 98, 96] };
  BENCH.dials('switch-one-thing-off', { controls: [{ id: 'part', label: 'What do you break?', options: [['none', 'Nothing'], ['mail', 'Email'], ['pay', 'Payment'], ['photo', 'Photos'], ['desk', 'Internet at the desk']], value: 'none' }, { id: 'how', label: 'How?', options: [['off', 'Gone'], ['slow', '40 seconds slow']], value: 'off' }, { id: 'share', label: 'For how many customers? (%)', min: 5, max: 100, step: 5, value: 100 }, { id: 'guard', label: 'Protection', options: [['no', 'Wait for ever'], ['yes', 'Give up after 3 seconds']], value: 'no' }], run: function (v) {
    var p = PART[v.part], inside = !p ? 98 : v.how === 'off' || v.guard === 'yes' ? p[2] : p[3], ok = Math.round(98 * (1 - v.share / 100) + inside * v.share / 100), hurt = Math.round((98 - inside) * v.share / 100 * 4);
    return { ok: ok, hurt: hurt, inside: inside, chart: { type: 'column', data: [{ n: 'normal', v: 98 }, { n: 'the others', v: 98 }, { n: 'in the experiment', v: inside }], x: 'n', y: 'v', h: 210, legend: false, fy: function (x) { return Math.round(x) + '%'; } }, cards: [['Bookings that go through', ok + ' of 100', ok >= 95 ? 'teal' : 'persimmon'], ['People with trouble, out of 400', String(hurt), hurt > 30 ? 'persimmon' : 'teal']], tone: !p ? '' : inside >= 95 ? 'good' : 'bad',
      say: !p ? 'This is normal: 98 of 100 bookings go through. Write down your guess before you break something.' : v.how === 'slow' && v.guard === 'no' && v.part === 'mail' ? '<b>Who\'d have thought it?</b> Email gone is harmless. Email <i>slow</i> brings everything to a stop: each booking waits 40 seconds for a letter.' : v.how === 'slow' && v.guard === 'yes' ? 'After 3 seconds it gives up and carries on. Now "slow" is no worse than "gone": ' + p[1] : v.how === 'slow' && v.part !== 'desk' ? 'Everybody waits. Slow is worse than gone, because nobody notices that they should give up.' : p[1] }; },
    goals: [['Find something that\'s harmless when it\'s gone, but brings everything to a stop when it\'s slow', function (v) { return v.part === 'mail' && v.how === 'slow' && v.guard === 'no'; }], ['Try the same thing again so that at most 40 people have trouble', function (v, r) { return v.part === 'mail' && v.how === 'slow' && v.guard === 'no' && r.hurt <= 40; }], ['Repair it, and prove it: 95 of 100 with a slow email service, for everybody', function (v, r) { return v.part === 'mail' && v.how === 'slow' && v.share === 100 && r.ok >= 95; }]], tries: [{ part: 'mail', how: 'slow' }, { part: 'mail', how: 'slow', share: 10 }, { part: 'mail', how: 'slow', share: 100, guard: 'yes' }] });

  /* 22.6 */
  KTLAB.sort('keep-fix-delete', { bins: ['Keep', 'Fix', 'Delete'], items: [
    ['Cancelled 24 hours before: 2500 cents back', 0, 'Exactly on the edge, and just as agreed.'],
    ['Cancelled 23 hours before: 0 cents back', 0, 'The other side of the edge. Together with the first, a strong pair.'],
    ['refund() exists and is a function', 2, 'It would be there even if it gave everybody a million.'],
    ['Cancelled 24 hours before: 0 cents back', 1, 'The assistant read the code, and the code had a fault. The rule says: money back. So the test and the code need repairing.'],
    ['refund(visit) gives the same as refund(visit)', 2, 'Compares the function with itself. Always green.'],
    ['Cancelled one hour after the visit began: 0 cents back', 0, 'Nobody at the table had thought of that. A good idea from the helper.'],
    ['With the stand-in for refund(), which gives 2500: gives 2500', 2, 'It tests the stand-in. The real function never runs.'],
    ['Cancelled 5 days before: the result is not empty', 1, 'Good case, weak question. It should say: 2500.'],
    ['Cancelled 47 hours before, in the night when the clocks change: 2500 cents back', 0, 'An odd case that really happens, once a year.'],
    ['Cancelled "today at 10:00": passes only if it\'s now before 9:00', 1, 'Give it a fixed time, otherwise it\'s red every morning.']] });

  /* 22.8 */
  var W = [['refund', 'Refunds are sometimes paid out twice', 1, 'must'], ['old', 'Photo takes 20 seconds on very old phones', 3, 'know'], ['photo', 'Whoever guesses the address sees other people\'s photos', 0.5, 'must'], ['typo', '"Fern & Feild" at the top of the start page', 0.1, 'cheap'], ['grey', 'A grey is a shade too light on the page "About us"', 0.5, 'later'], ['back', 'Nobody has tried the way back yet', 0.5, 'must'], ['mail', 'The reminder arrives at 3 in the morning', 1, 'later'], ['sort', 'The list can\'t be sorted by plant', 2, 'later'], ['key', 'Booking doesn\'t work with the keyboard alone', 0.5, 'must'], ['load', 'Not tested with more than 500 visitors', 1.5, 'know'], ['desk', 'The desk program is called "test-build" in the menu', 0.1, 'cheap']], byId = function (i) { return W.filter(function (w) { return w[0] === i; })[0]; }, days = function (on) { return Math.round(on.reduce(function (a, i) { return a + byId(i)[2]; }, 0) * 10) / 10; }, musts = W.filter(function (w) { return w[3] === 'must'; }), has = function (on) { return musts.every(function (w) { return on.indexOf(w[0]) >= 0; }); };
  S.choose('the-release-meeting', { text: 'Three working days are left. Choose what will be done before 3 May. Everything else goes on Rosa\'s list, with a date.', items: W.map(function (w) { return [w[0], w[1] + ' (' + w[2] + (w[2] === 1 ? ' day)' : ' days)')]; }), goals: [['Whatever harms people, their money or their data is closed', has], ['And it all fits into three days, with the two tiny ones that everybody will see', function (on) { return has(on) && days(on) <= 3 && on.indexOf('typo') >= 0 && on.indexOf('desk') >= 0; }]], solve: ['refund', 'photo', 'back', 'key', 'typo', 'desk'],
    show: function (on) { var d = days(on), ok = has(on), left = W.filter(function (w) { return on.indexOf(w[0]) < 0; }); return { cards: [['Days needed', d + ' of 3', d > 3 ? 'persimmon' : 'teal'], ['Stays open', left.length + ' points', 'lake']], list: [['Money: no refund goes out twice', on.indexOf('refund') >= 0], ['Data: nobody sees other people\'s photos', on.indexOf('photo') >= 0], ['People: everybody can book, also without a mouse', on.indexOf('key') >= 0], ['Safety: the way back has been tried', on.indexOf('back') >= 0]], tone: ok && d <= 3 ? 'good' : d > 3 ? 'bad' : '', say: d > 3 ? 'That\'s more than three days. Which of these would hurt nobody if it came a week later?' : ok ? '<b>Go on 3 May, with ' + left.length + ' open points that Rosa knows about.</b> The old phones and the 500 visitors are in the page for Rosa, so that she isn\'t surprised.' : 'Ask of each point: who gets hurt, and how badly? Not: how annoying is it?' }; } });
})();
