/* Chapter 5: scope and requirements. */
(function () {
  'use strict';
  var S = SITE;
  BENCH.judge('what-does-fast-mean', { word: 'Sentence', items: [
    ['"The order list should load fast."', 1, ['It loads very fast.', '"Very" isn\'t a number.'], ['With 80 orders, it appears within 2 seconds.', 'How much, how long: anybody can check it.'], ['It uses a modern database.', 'That is a solution. It can still be slow.']],
    ['"The café should be cosy."', 2, ['It has warm colours.', 'Which ones, and how does anybody check "warm"?'], ['It is nicer than the café in Oakford.', 'According to whom?'], ['8 of 10 test guests say they would like to stay another half hour.', 'Even a feeling can be checked, if you ask people.']],
    ['"The chairs must be robust."', 0, ['They carry 130 kg and survive two winters outside.', 'Load and time. The supplier can say yes or no.'], ['They are of high quality.', 'Every catalogue says that.'], ['They are made of steel.', 'A solution. Good wood may do it as well.']],
    ['"Enough parking spaces."', 1, ['As many as possible.', 'Then the whole garden would be a car park.'], ['12 spaces, 2 of them for wheelchairs.', 'You can count that.'], ['More than now.', 'One more?']],
    ['"The app is secure."', 2, ['It meets the highest standards.', 'Which ones?'], ['It has a password.', 'A solution, and a weak one.'], ['Only the shop team can see phone numbers. An outside tester checks this before the start.', 'What is protected, from whom, and who checks it.']],
    ['"Delivery as soon as possible."', 0, ['By 12 March, 12:00, at the ramp on the left.', 'Date, time, place.'], ['Urgent!', 'It probably says that on every order.'], ['Within a reasonable time.', 'Lawyers live on this sentence.']],
    ['"Simple to use for older people."', 1, ['Large letters.', 'Helpful, but is it enough?'], ['4 of 5 people over 65 order a plant without help.', 'The goal is that they manage it. How, is open.'], ['Intuitive for every age.', 'An even vaguer word.']]
  ].map(function (r) { return { q: r[0] + ' Which version would you sign?', options: r.slice(2), answer: r[1] }; }), end: 'The trick is always the same: replace a word for a feeling with something that you can count, see or try out.' });
  var PART = [['1 Ground', 'pit', 'mustard'], ['2 Building', 'frame', 'teal'], ['3 Roof', 'roof', 'persimmon']];
  KT3D.lab('cafe-apart-3d', {
    set: 'cafesite', view: { dist: 15.8, pitch: 0.46, y: 1.2, z: 0.4 },
    actors: S.mix(S.cafe(0, -0.7, 0.9, 7), {
      oven: ['oven', { x: 3.6, z: 1.0, s: 0.8, vis: 0, info: ['2.2 Machines', 'One person is responsible: Omar.'] }], table: ['t_table', { x: -3.5, z: 1.5, s: 0.8, tint: 'teal', vis: 0, info: ['3.2 Tables and chairs', 'One person: Milo.'] }],
      tap: ['tap', { x: 2.4, z: 2.3, s: 1.1, vis: 0, info: ['2.1 Water', 'Easy to forget, because nobody sees it.'] }], n1: S.at('t_sticky', -5.0, 2.7, 'mustard', '', ['A work package', 'One result, one person, an honest estimate.'], { vis: 0, s: 0.9 }), n2: S.at('t_sticky', 0.2, 2.9, 'lake', '', ['A work package', 'One result, one person, an honest estimate.'], { vis: 0, s: 0.9 }), n3: S.at('t_sticky', 5.0, 2.7, 'moss', '', ['A work package', 'Project management is work too.'], { vis: 0, s: 0.9 }),
      omar: ['ben', { x: 5.1, z: 1.4, s: 0.76, ry: -0.6, tag: 'Omar', vis: 0 }]
    }),
    scenes: [
      { tab: 'Take it apart', start: ['The finished café', 'Nobody can estimate "a café". So take it apart, before it exists.'], steps: [
        { t: 'The building', p: 'Lift it off: <b>1.1 foundation, 1.2 frame and roof, 1.3 windows and doors</b>.', do: { roof: { y: 1.5, tag: '1.2 roof', tone: 'persimmon' }, sign: { y: 1.5 }, base: { tag: '1.1 foundation', tone: 'mustard' } } },
        { t: 'The kitchen', p: '<b>2.1 water and electricity, 2.2 machines, 2.3 safety check passed.</b> The last one isn\'t a thing, but a result that you can see on paper.', do: { oven: { vis: 1, hop: 0.6, tag: '2.2 machines', tone: 'teal' }, tap: { vis: 1, hop: 0.6, tag: '2.1 water', tone: 'lake' }, omar: { vis: 1 } } },
        { t: 'The guest room', p: '<b>3.1 floor and paint, 3.2 tables and chairs, 3.3 counter.</b>', do: { table: { vis: 1, hop: 0.6, tag: '3.2 tables', tone: 'teal' } } },
        { t: 'What nobody can see', p: 'Training, permits, handover, project management. <b>They are part of the 100%</b>, even if there is no stone in them.', do: { n1: { vis: 1, tag: '4.1 training', tone: 'mustard' }, n2: { vis: 1, tag: '1.4 permission', tone: 'lake' }, n3: { vis: 1, tag: '5 project', tone: 'moss' } } },
        { t: 'Put it together again', p: 'All pieces together are exactly the café. Nothing is missing, nothing is there twice.', do: { roof: { y: 0, tag: '' }, sign: { y: 0 }, base: { tag: '' }, oven: { x: 1.4, z: -0.6, vis: 0, tag: '' }, tap: { x: 1.0, z: -0.4, vis: 0, tag: '' }, table: { x: -0.8, z: -0.4, vis: 0, tag: '' }, omar: { idle: 'nod' } } }
      ] },
      { tab: 'One piece missing', start: ['A quick tree', 'Building, machines, tables. "That\'s all, isn\'t it?"'], steps: [
        { t: 'Everything is planned', p: 'Each box has a person, a price and a date. "Water" isn\'t written down anywhere.', do: { oven: { vis: 1, tag: 'planned', tone: 'moss' }, table: { vis: 1, tag: 'planned', tone: 'moss' }, omar: { vis: 1 } } },
        { t: 'The oven arrives', p: 'Omar wants to connect the machines and looks for the tap.', do: { omar: { x: 2.9, z: 2.0, idle: 'shake', tag: 'where is the water?', tone: 'red' }, oven: { idle: 'shake', tag: '' } } },
        { t: 'Everybody thought of somebody else', p: 'Tom thought that the plumber was Omar\'s. Omar thought that it was part of the building.', do: { tap: { vis: 1, tint: 'red', tag: 'in nobody\'s box', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: the parts were not the whole', 'What isn\'t in the tree isn\'t planned, isn\'t paid for and isn\'t done. Now the floor is opened again: 6 days, $3,100.', 0, 'Do it with the 100% rule'] }
      ] }
    ]
  });
  var YN = ['Accept', 'Accept with open points', 'Reject'];
  BENCH.judge('accept-or-reject', { word: 'Delivery', items: [
    [['30 chairs, oak', 'No chair wobbles', 'Delivered by 3 May'], ['30 are there', 'All stand firmly', '2 May'], 0, 'All three are met.', 'Which point would still be open?', 'There is no reason.'],
    [['Hot water at both sinks', 'All machines run at once', 'Safety check passed'], ['Yes', 'The fuse blows', 'Appointment tomorrow'], 2, 'Then you own a kitchen that goes dark at noon.', 'The fuse isn\'t a small point: with it, the safety check will fail tomorrow.', 'Two of three aren\'t met, and one of them is dangerous.'],
    [['Two coats of paint', 'No drips', 'The room is clean'], ['Yes', 'One drip behind the door', 'Yes'], 1, 'Then nobody will take care of the drip.', 'Small, visible, repaired in ten minutes, with a date.', 'For one drip behind the door?'],
    [['Menu with prices', 'Read by somebody who didn\'t write it', '50 copies'], ['Yes', '"No time, but I looked at it twice myself"', '50'], 2, 'The second criterion exists because the author doesn\'t see their own mistakes.', 'It can\'t be done afterwards: 50 copies are already printed.', 'On the menu it said "Cheese cake, $450".'],
    [['The list shows new orders within a minute', 'Ida can use it alone'], ['12 seconds', 'Ida: "Looks good, I\'d have to try it one day"'], 1, 'Has Ida really used it, or only looked at it?', 'Works. The open point is one real morning with Ida, and it has a date: Friday.', 'The essential part works.'],
    [['The sign is 2 metres wide', 'It can be read from the street'], ['1.95 metres', 'Yes, from 60 metres away'], 0, '5 cm. Say it to the supplier, and move on. What it is there for, it does.', 'What should they do, add 5 cm?', 'A criterion serves a purpose. The purpose is met.']
  ].map(function (r) { return { q: 'What do you say?', table: { head: ['Agreed', 'What you find'], rows: r[0].map(function (a, i) { return [a, r[1][i]]; }) }, options: YN.map(function (w, i) { return [w, r[3 + i]]; }), answer: r[2] }; }), end: 'Criteria help you to decide. They don\'t decide for you: ask each time what the criterion is there for.' });
  /* a small shop of wishes with a fixed budget */
  var W = [['Emergency exit', 3, 'must', 0], ['Toilet, accessible', 8, 'must', 0], ['Coffee machine', 7, 'must', 0], ['Kitchen, small', 14, 'must', 0], ['Tables and 30 chairs', 6, 'must', 0], ['Safety check', 1, 'must', 0], ['Dishwasher', 3, '', 9], ['Sign at the street', 1, '', 8], ['Awning for rain', 2, '', 7], ['Children\'s corner', 2, '', 6], ['Kitchen, large', 12, '', 5], ['Book shelf', 1, '', 5], ['Lights in the oak', 1, '', 4], ['Designer lamps', 4, '', 3], ['Heated floor', 11, '', 3], ['Stage for music', 14, '', 6]];
  KTLAB.custom('half-the-budget', function (box) {
    var on = {}, list = el('div', { class: 'pick-list' }), out = el('div', { class: 'bn', 'aria-live': 'polite' });
    W.forEach(function (w, i) { list.appendChild(el('button', { type: 'button', 'aria-pressed': 'false', onclick: function (e) { on[i] = !on[i]; e.currentTarget.setAttribute('aria-pressed', String(!!on[i])); show(); } }, [el('b', { text: w[0] }), el('span', { text: '$' + w[1] + ',000' })])); });
    function show() {
      var cost = 0, joy = 0, miss = []; W.forEach(function (w, i) { if (on[i]) { cost += w[1]; joy += w[3]; } else if (w[2]) miss.push(w[0]); });
      var ok = !miss.length && cost <= 60; out.replaceChildren(el('div', { class: 'bn-cards' }, [['Spent', '$' + cost + 'k of $60k', cost > 60 ? '#a83422' : '#146b66'], ['May it open?', miss.length ? 'No, ' + miss.length + ' missing' : 'Yes', miss.length ? '#a83422' : '#146b66'], ['What guests like', joy + ' points', '#a87a10']].map(function (c) { return el('div', { class: 'bn-card', style: '--c:' + c[2] }, [el('small', { text: c[0] }), el('b', { text: c[1] })]); })),
        el('div', { class: 'bn-say ' + (ok && joy >= 39 ? 'good' : cost > 60 ? 'bad' : ''), html: cost > 60 ? '<b>Too expensive.</b> What brings the least for its price?' : miss.length ? 'Before you choose what is nice: what does the café need in order to open? ' + (miss.length < 4 ? 'Still missing: ' + miss.join(', ') + '.' : '') : joy >= 39 ? '<b>Well chosen.</b> The large kitchen or the stage would have eaten the money for six other wishes.' : 'It may open. <b>Can you find more joy for the same money?</b> 39 points are possible.' }));
    }
    box.appendChild(list); box.appendChild(out); show();
  });
  BENCH.spot('spot-the-vague', { text: 'Five requirements for the moved storeroom. Three cells contain something that two people would understand differently.', head: ['No.', 'What', 'How much', 'By when'], rows: [['1', 'Shelves for heavy pots', '200 kg per shelf', '12 June'], ['2', 'Good lighting', '500 lux at the packing table', '12 June'], ['3', 'Ramp for the trolleys', 'not too steep', '20 June'], ['4', 'Lock on the back door', '4 keys', 'promptly'], ['5', 'Sufficient ventilation', 'as needed', '20 June']],
    wrong: { '2,2': 'Not too steep for whom? A clear version: "at most 6% slope".', '3,3': '"Promptly" is tomorrow for one person and August for another.', '4,2': 'Who decides when it is needed, and how much? "Sufficient" beside it has the same problem.' }, end: '"Good lighting" is fine here, because the next cell says what is meant: 500 lux.' });
})();
