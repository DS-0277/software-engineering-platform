/* Chapter 14: designing experiments. */
(function () {
  'use strict';
  var G = GREENHOUSE, H = [9, 4, 7, 3, 8, 5, 10, 4, 6, 9, 3, 7], a = {}, W = function (i) { return { x: -4.1 + i * .745, z: 2.3 }; };
  H.forEach(function (h, i) { a['p' + i] = ['t_bloom', Object.assign({ s: .72, tint: 'moss', info: ['Plant ' + (i + 1), 'From the outside it looks like the others. How strong its roots are, nobody knows.'] }, W(i))]; });
  a.bn = ['t_bed', { x: -2.4, z: -.4, s: 1.1, tint: 'plum' }]; a.bo = ['t_bed', { x: 2.4, z: -.4, s: 1.1, tint: 'mustard' }];
  a.tn = ['t_board', { x: -2.4, z: -3.3, s: .9, tag: 'new feed', tagY: 2.9 }]; a.to = ['t_board', { x: 2.4, z: -3.3, s: .9, tag: 'old feed', tagY: 2.9 }];
  function put(L) { var n = 0, o = 0, r = {}; H.forEach(function (h, i) { var w = L.indexOf(i) >= 0, k = w ? n++ : o++; r['p' + i] = { x: (w ? -3.6 : 1.2) + (k % 3) * 1.2, z: -1.05 + Math.floor(k / 3) * 1.1, y: .3, hop: .8 }; }); return r; }
  function home() { var r = {}; H.forEach(function (h, i) { r['p' + i] = Object.assign({ y: 0, tint: 'moss', hop: .6 }, W(i)); }); return r; }
  function see() { var r = {}; H.forEach(function (h, i) { r['p' + i] = { tint: h >= 8 ? 'teal' : h >= 5 ? 'mustard' : 'red' }; }); return r; }
  function m(L, w) { var s = H.filter(function (h, i) { return (L.indexOf(i) >= 0) === w; }); return ST.mean(s).toFixed(1); }
  function boards(L, bad) { return { tn: { tag: 'roots: ' + m(L, true), tone: bad ? 'red' : 'dark' }, to: { tag: 'roots: ' + m(L, false), tone: bad ? 'red' : 'dark' } }; }
  var JU = [1, 3, 5, 7, 10, 8], D1 = [0, 3, 4, 7, 8, 11], D2 = [1, 2, 4, 6, 7, 9], blank = { tn: { tag: 'new feed', tone: 'dark' }, to: { tag: 'old feed', tone: 'dark' } };
  KT3D.lab('which-bed-3d', {
    set: 'trialgarden', view: { dist: 11.4, pitch: .66, y: .5, z: -.2 }, actors: a,
    scenes: [
      { tab: 'Let the dice choose', start: ['Twelve plants', 'Six should get the new feed. Some have weak roots, but nobody can see that. We can: later.'], steps: [
        { t: 'Lots decide', p: 'Twelve slips of paper, six of them say "new". Nobody has a say in it.', do: put(D1) },
        { t: 'Look at the roots', p: 'Teal: strong, yellow: medium, red: weak. Both beds have some of each. The means are close together, although nobody knew about the roots.', do: G.mix(see(), boards(D1)) },
        { t: 'Draw again', p: 'Another draw, other plants. The means differ a little by chance, now in one direction, now in the other. The p-value calculates with exactly that.', do: G.mix(put(D2), boards(D2)) }
      ] },
      { tab: 'Let Juno choose', start: ['Juno knows the plants', 'Juno only wants to help: "The new feed for those that need it most."'], steps: [
        { t: 'Juno picks six', p: 'They take the ones that seem a bit limp to them.', do: put(JU) },
        { t: 'Look at the roots', p: 'All the weak ones have landed in the same bed. The old feed gets the strong ones.', do: G.mix(see(), boards(JU, true)) },
        { t: 'Four weeks later', p: 'The plants with the new feed are smaller. "It does harm!"', do: G.mix(G.set('p', 12, function (i) { return { s: .4 + H[i] * .055 }; }), { tn: { tag: 'smaller', tone: 'red', idle: 'shake' } }), pop: ['red', 'Flow broken: chosen by a person', 'The difference was there before the first drop of feed. No calculation can tell you, because nobody measured the roots.', 0, 'Draw lots'] }
      ] }
    ]
  });
  BENCH.judge('choose-unit', { word: 'Trial', items: [
    { q: 'A new photo on the product page. Customers often come back several times before they buy.', options: [['Each page view', 'The same person would see the old photo now and the new one a minute later. Which one worked?'], ['Each visitor', 'They always see the same version, and the purchase clearly belongs to it.'], ['Each day', 'Possible, but you would only have a few units, and Mondays differ from Sundays.']], answer: 1 },
    { q: 'New lamps. One lamp always lights a whole tray with 30 seedlings.', options: [['Each seedling', 'You can\'t give a single seedling another lamp. All 30 share the luck of the tray.'], ['Each tray', 'Right. And n is the number of trays, however many seedlings are in them.'], ['Each species', 'Then you would compare basil with tomatoes.']], answer: 1 },
    { q: 'Rosa is trying out a new greeting in the shop: "Shall I show you something?"', options: [['Each customer', 'The staff would have to toss a coin for each one, and would soon choose for themselves.'], ['Each day in each shop, by lot', 'Easy to keep to, and each shop is compared with itself.'], ['One shop with it, two without', 'n = 1. This shop was already different before.']], answer: 1 },
    { q: 'A discount code that customers like to pass on to their friends in the same town.', options: [['Each customer', 'Those without a code get one from their friends. The groups mix.'], ['Each town', 'Friends mostly live in the same town. The groups remain separate.'], ['Each order', 'The same person would sometimes have a discount and sometimes not.']], answer: 1 },
    { q: 'The colour of the "Send" button in the contact form. Hardly anybody fills it in twice.', options: [['Each visitor', 'Simple, and there are plenty of units.'], ['Each week', 'That gives only a handful of units for a harmless question.'], ['Each town', 'Not necessary: a button colour isn\'t passed on.']], answer: 0 },
    { q: 'New feed for tomatoes. Four plants always stand in one box, and share the water.', options: [['Each plant', 'The feed dissolves in the shared water. The neighbours get some of it.'], ['Each leaf', 'Leaves belong to the same plant.'], ['Each box', 'Right. One mean for each box.']], answer: 2 }
  ], end: 'The rule behind all six: the smallest unit that can\'t notice the other version and doesn\'t influence its neighbours.' });
  BENCH.judge('pick-three', { word: 'Decision', items: [
    { q: '<b>New checkout page.</b> The main metric?', options: [['Clicks on "Continue"', 'You can win those with a larger button, without a single extra order.'], ['Completed orders per assigned visitor', 'Close to the goal, and nobody is left out.'], ['Mean basket of the buyers', 'The page itself decides who becomes a buyer. That isn\'t a fair comparison.']], answer: 1 },
    { q: '<b>New checkout page.</b> The guardrail?', options: [['Payment errors per visitor', 'Exactly what a new checkout can break.'], ['Number of newsletter readers', 'Has nothing to do with it.'], ['Completed orders', 'That is already the main metric.']], answer: 0 },
    { q: '<b>Free delivery from $30.</b> The main metric?', options: [['Orders per visitor', 'They will almost certainly rise. The question is whether it is worth it.'], ['Share of visitors who read the banner', 'Reading isn\'t earning.'], ['Margin per visitor, after delivery costs', 'This contains both: more orders and what they cost.']], answer: 2 },
    { q: '<b>Free delivery from $30.</b> The guardrail?', options: [['Returned items', 'Those who fill up their basket to reach $30 like to send something back.'], ['Weather', 'You can\'t influence it, and it is the same for both groups.'], ['Page colour', 'Isn\'t a metric.']], answer: 0 },
    { q: '<b>Welcome call for new subscribers.</b> What counts is who is still there after two years. What do you choose for a test of three months?', options: [['Still subscribed after two years', 'The right goal, but you would wait two years.'], ['Has ordered the third box', 'Reached within three months. Earlier data shows: whoever takes the third box usually stays.'], ['Length of the call', 'Long calls can also be long complaints.']], answer: 1 },
    { q: '<b>Welcome call.</b> What had you better leave out?', options: [['Complaints about the call', 'A sensible guardrail: some people don\'t like to be called.'], ['Cost of the calls per subscriber', 'Belongs to the decision.'], ['Satisfaction of those who picked up the phone', 'Only the friendly ones pick up. In the other group nobody was asked at all.']], answer: 2 }
  ], end: 'Main metric: the goal itself, or the closest thing you can measure in time. Guardrail: whatever this change might break.' });
  BENCH.dials('sample-dial', {
    controls: [{ id: 'p', label: 'Buy today', min: 1, max: 20, step: 1, value: 5, fmt: function (x) { return x + '%'; } }, { id: 'l', label: 'Improvement worth having', min: 2, max: 40, step: 1, value: 5, fmt: function (x) { return '+' + x + '%'; } }, { id: 't', label: 'Visitors per week', options: [[2000, '2,000'], [10000, '10,000'], [50000, '50,000'], [200000, '200,000']], value: 10000 }, { id: 'w', label: 'Power', options: [[.8, '80%'], [.9, '90%']], value: .8 }],
    run: function (v) {
      var p = v.p / 100, z = Math.pow(1.96 + ST.inv(+v.w), 2), N = function (l) { var q = p * (1 + l / 100), d = q - p; return z * (p * (1 - p) + q * (1 - q)) / (d * d); }, n = N(v.l), wk = Math.max(2, Math.ceil(2 * n / v.t)), C = ST.curve(function (l) { return Math.min(2 * N(l) / v.t, 60); }, 2, 40, 160), num = function (x) { return x >= 1e6 ? (x / 1e6).toFixed(1) + ' million' : Math.round(x).toLocaleString('en-US'); };
      return { wk: wk, html: PLOT({ x: [2, 40], y: [0, 26], yl: 'weeks', xl: 'smallest improvement you want to find', fx: function (x) { return '+' + x + '%'; }, h: 270, label: 'Weeks needed' }, [{ rect: [2, 40, 0, 8], c: 'moss', o: .12 }, { text: [35, 6.4, 'up to 8 weeks'], c: 'moss' }, { line: C, c: 'teal' }, { dots: [[v.l, Math.min(25.4, 2 * n / v.t)]], c: 'persimmon', r: 8, o: 1 }]),
        cards: [['from … to', v.p + '% → ' + (v.p * (1 + v.l / 100)).toFixed(2) + '%', 'lake'], ['visitors per group', num(n), 'plum'], ['duration', wk > 104 ? 'over two years' : wk + ' weeks', wk <= 8 ? 'moss' : 'red']],
        say: wk > 26 ? '<b>Not worth starting.</b> Try a bolder change, take another metric, or decide without a test.' : wk > 8 ? 'Possible, but long. By then the season has changed, and some visitors have deleted their cookies.' : wk === 2 ? '<b>Go ahead.</b> Even if the numbers were enough sooner: let it run for two full weeks.' : '<b>A plan that works.</b>', tone: wk > 26 ? 'bad' : wk <= 8 ? 'good' : '' };
    },
    goals: [['5% buy, 10,000 visitors a week: find an improvement that you can test within 8 weeks.', function (v, r) { return v.p === 5 && +v.t === 10000 && r.wk <= 8; }], ['5% buy, 50,000 visitors a week: ask for +10% instead of +5%, and watch how the number of visitors falls to about a quarter.', function (v, r) { return v.p === 5 && +v.t === 50000 && v.l >= 10; }], ['A shop with 2,000 visitors: what is still possible within 8 weeks?', function (v, r) { return +v.t === 2000 && r.wk <= 8; }]], tries: [{ l: 20 }, { t: 50000, l: 10 }, { t: 2000, p: 20, l: 25 }]
  });
  // sunny side, shady side
  var b = {}, SX = function (i) { return (i < 8 ? -4.1 : .95) + (i % 4) * 1.05; }, SZ = function (i) { return -1.7 + Math.floor(i % 8 / 4) * 2; }, g = ST.rng(77), NO = ST.seq(16, function () { return g.n(0, 1.6); });
  ST.seq(16).forEach(function (i) { b['p' + i] = ['t_bloom', { x: SX(i), z: SZ(i), s: .62, tint: 'moss', info: ['Plant ' + (i + 1), i < 8 ? 'Sunny side.' : 'Shady side.'] }]; b['l' + i] = ['t_mark', { x: SX(i), z: SZ(i) + .85, s: .55, tint: 'oak' }]; });
  b.s = ['t_mark', { x: -2.5, z: 2.75, s: .85, tint: 'mustard', tag: 'sunny side' }]; b.h = ['t_mark', { x: 2.5, z: 2.75, s: .85, tint: 'lake', tag: 'shady side' }]; b.w = ['t_board', { x: 0, z: -3.6, s: 1.1, tag: '16 plants', tagY: 3.1 }]; b.c = ['t_cloud', { x: 2.7, z: -2.6, y: 3.1, s: 1, tint: 'grey' }];
  var U = [0, 1, 2, 4, 6, 7, 10, 13], B = [0, 3, 5, 6, 9, 10, 12, 15], cm = function (i, L) { return 20 + (i < 8 ? 8 : 0) + (L.indexOf(i) >= 0 ? 2 : 0) + NO[i]; };
  function lots(L) { return G.set('l', 16, function (i) { return { tint: L.indexOf(i) >= 0 ? 'plum' : 'mustard', hop: .5 }; }); }
  function grow(L) { return G.set('p', 16, function (i) { return { s: .62 + (cm(i, L) - 20) * .045 }; }); }
  function eff(L, f, t) { var x = [], y = []; for (var i = f; i < t; i++) (L.indexOf(i) >= 0 ? x : y).push(cm(i, L)); return ST.mean(x) - ST.mean(y); }
  var pl = function (x) { return (x > 0 ? '+' : '−') + Math.abs(x).toFixed(1) + ' cm'; }, uS = U.filter(function (i) { return i < 8; }).length;
  KT3D.lab('sunny-shady-3d', {
    set: 'trialgarden', view: { dist: 11.6, pitch: .64, y: .55, z: -.2 }, actors: b,
    scenes: [
      { tab: 'Lots over everything', start: ['Half sun, half shade', 'The new feed really brings 2 cm. The sun brings 8. Will we find the 2 cm?'], steps: [
        { t: 'Draw lots over all 16', p: 'Plum labels: new feed. This time chance put ' + uS + ' of the 8 on the sunny side. That happens.', do: lots(U) },
        { t: 'Four weeks later', p: 'Everything grows, on the sunny side more.', do: grow(U) },
        { t: 'New minus old', p: 'We measure ' + pl(eff(U, 0, 16)) + '. Most of it is sunshine.', do: { w: { tag: 'measured: ' + pl(eff(U, 0, 16)), tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: known, but left to chance', 'The draw was fair, only unlucky. You knew about the sun beforehand. So don\'t leave it to chance.', 1, 'Draw within each side'] }
      ] },
      { tab: 'Lots within each side', start: ['Two blocks', 'The same plants, the same sun. Now each side gets its own draw.'], steps: [
        { t: 'Four of eight in the sun', p: 'Exactly half of the sunny side gets the new feed.', do: G.set(B.filter(function (i) { return i < 8; }).map(function (i) { return 'l' + i; }).concat(ST.seq(8).filter(function (i) { return B.indexOf(i) < 0; }).map(function (i) { return 'l' + i; })), function (k, n) { return { tint: B.indexOf(+n.slice(1)) >= 0 ? 'plum' : 'mustard', hop: .5 }; }) },
        { t: 'Four of eight in the shade', p: 'The same on the other side. The sun can no longer favour anyone.', do: lots(B) },
        { t: 'Four weeks later', p: 'Compare sun with sun: ' + pl(eff(B, 0, 8)) + '. Shade with shade: ' + pl(eff(B, 8, 16)) + '.', do: G.mix(grow(B), { s: { tag: 'sun: ' + pl(eff(B, 0, 8)) }, h: { tag: 'shade: ' + pl(eff(B, 8, 16)) } }) },
        { t: 'The mean of both blocks', p: 'We measure ' + pl(eff(B, 0, 16)) + '. The truth was 2. Block what you can, randomise what you can\'t.', do: { w: { tag: 'measured: ' + pl(eff(B, 0, 16)), tone: 'green', idle: 'glow' } } }
      ] }
    ]
  });
  var OK = { c: 'why', m: 'margin', g: 'both', n: 'n', d: 'rule' }, SAY = {
    c: { any: 'A claim without a reason. Whatever comes out, you will learn nothing for the next idea.', why: '' }, m: { many: 'Five main metrics: one of them will "win" by chance.', orders: 'Orders will rise with free delivery almost for sure. Only the margin tells you whether it is worth it.', margin: '' },
    g: { none: 'Nobody is watching out for harm.', all: 'Forty guardrails: one of them always rings the bell.', both: '' }, n: { sig: 'Stopping at the first p < 0.05 gives false alarms (Lesson 15.4).', week: 'One week is too short for the smallest effect worth finding.', n: '' }, d: { see: '"We will see" means: everyone sees what they like.', rule: '' } };
  BENCH.dials('write-plan', {
    controls: [{ id: 'c', label: 'Claim', options: [['any', '"It will get better"'], ['why', '"More will buy, because the delivery fee puts them off at the end"']], value: 'any' }, { id: 'm', label: 'Main metric', options: [['many', 'clicks, orders, spend, time, visits'], ['orders', 'orders per visitor'], ['margin', 'margin per assigned visitor, 14 days']], value: 'many' }, { id: 'g', label: 'Guardrails', options: [['none', 'none'], ['both', 'returns and late deliveries, with limits'], ['all', 'everything on the dashboard']], value: 'none' }, { id: 'n', label: 'Duration', options: [['week', 'one week'], ['sig', 'until it is significant'], ['n', '3 full weeks, 15,000 per group']], value: 'week' }, { id: 'd', label: 'Decision', options: [['see', 'we will see'], ['rule', 'a table: interval → action']], value: 'see' }],
    run: function (v) {
      var L = ['c', 'm', 'g', 'n', 'd'], T = { c: 'Claim', m: 'Main metric', g: 'Guardrails', n: 'Duration', d: 'Decision' }, bad = L.filter(function (k) { return v[k] !== OK[k]; }), good = 5 - bad.length;
      return { good: good, html: '<div style="display:grid;gap:7px">' + L.map(function (k) { var ok = v[k] === OK[k]; return '<div style="padding:9px 12px;border-radius:9px;background:' + (ok ? '#dfe8cd' : '#f3d9c8') + ';color:#3a2f25;line-height:1.45"><b>' + (ok ? '✓ ' : '✗ ') + T[k] + '.</b> ' + (ok ? 'Agreed.' : SAY[k][v[k]]) + '</div>'; }).join('') + '</div>', cards: [['settled', good + ' of 5', good === 5 ? 'moss' : 'mustard'], ['ways to "find" something', good === 5 ? '1' : String([1, 3, 8, 20, 50, 120][bad.length]) + ' or so', good === 5 ? 'moss' : 'red']],
        say: good === 5 ? '<b>Sign and date.</b> Whatever comes out, everybody already knows what happens then.' : 'Every open point is a fork in the path. Later on, someone will take the one that leads to a nice result.', tone: good === 5 ? 'good' : good < 2 ? 'bad' : '' };
    },
    goals: [['Settle all five points of the free-delivery test.', function (v, r) { return r.good === 5; }]], tries: [{ c: 'why', m: 'margin', g: 'both', n: 'n', d: 'rule' }]
  });
  var RQ = function (q, ans, w) { return { q: q, options: [['Run it', w[0]], ['Run it, but differently', w[1]], ['Refuse', w[2]]], answer: ans }; };
  BENCH.judge('five-requests', { word: 'Request', items: [
    RQ('<b>Ida:</b> "Two layouts for the plant care page. Which one helps people to find the watering tips faster?"', 0, ['Right. No one is harmed, and everybody would expect it.', 'There is hardly anything to improve here. Just run it.', 'On what grounds? The worst that can happen: someone searches a little longer.']),
    RQ('<b>Omar:</b> "Let\'s see how much people pay for the same fern. Everyone gets a random price between $15 and $40."', 1, ['Two neighbours compare their receipts, and Rosa has a problem. In some countries it is also a legal one.', 'Yes: the same price for everyone in a given week, or discounts of different sizes. Nobody pays more than the listed price.', 'The question is a good one, and there is a fair way to answer it.']),
    RQ('<b>Tess:</b> "We hide the cancel button in one group. How many fewer will leave?"', 2, ['It will "work". But against the people you are testing on, and in many places it is illegal.', 'There is no nice way of locking someone in. Test a better reason to stay instead.', 'Right. The test would only measure how well we can annoy people.']),
    RQ('<b>Juno:</b> "A stronger plant protection product: half of the customers get plants treated with it. We\'ll tell them afterwards."', 2, ['Somebody has a cat, a baby or an allergy.', 'Not with customers. First in the trial garden, with experts, and never without telling people.', 'Right. A risk to health, and nobody was asked.']),
    RQ('<b>Milo:</b> "A reminder by text message at 6 in the morning: \'Your plants are thirsty!\' To everybody."', 1, ['6 in the morning, without asking? The first to answer will be the angry ones.', 'Yes: only to those who have ticked "reminders", at a decent hour, with an easy way out. Guardrail: unsubscriptions.', 'The idea itself is nice. Many people would be grateful for it.'])
  ], end: 'Ask yourself each time: would I tell the people in the test about it, and look them in the eye?' });
})();
