/* Chapter 25: Trust, privacy and sharing. */
(function () {
  'use strict';
  var G = window.GREENHOUSE;

  KT3D.lab('shop-window-3d', {
    set: 'plantshop', view: { dist: 13, pitch: 0.5, y: 0.6, z: 0.1 },
    actors: {
      lap: G.at('t_laptop', -4.1, 0.4, 'lake', 'you, building', ['Workshop', 'The workspace: drafts, attempts, the model.'], { s: 1 }),
      rep: ['t_easel', { x: -2.4, z: -1, s: 0.8, tint: 'cream', tag: 'draft', tone: 'mustard', info: ['The report', 'It looks finished here, but it isn\'t yet.'] }],
      win: ['t_clearpane', { x: 1.6, z: -1.1, s: 1.1, tint: 'lake', tag: 'the window (app)', tone: 'lake', info: ['Shop window', 'Only finished things, with clear names. Readers look, but don\'t change anything.'] }],
      rosa: ['bot', { x: 0.7, z: 1.9, s: 0.55, ry: 3, tag: 'Rosa', vis: 0 }], omar: ['ben', { x: 2.4, z: 1.9, s: 0.55, ry: 3.3, tag: 'Omar', vis: 0 }],
      store: G.at('t_tank', 4.2, -1.8, 'teal', 'database', ['Source', 'Here the numbers of the day arrive.'], { s: 0.75 }), van: G.at('t_van', 4.1, 0.9, 'moss', 'refresh', ['The refresh', 'Drives by itself, always at 6 in the morning.'], { s: 0.7, ry: 3.14, vis: 0 }), day: ['t_flag', { x: 3, z: -1, s: 0.7, tint: 'gold', tag: 'data as of today', tone: 'teal', vis: 0 }]
    },
    scenes: [
      { tab: 'The way out', start: ['The report is ready. For you.', 'It stands in your workshop. Nobody else can see it, and that is good.'], steps: [
        { t: 'Second pair of eyes', p: 'Before it goes out, somebody compares the total with another source.', do: { omar: { vis: 1, x: -1.2, z: 1.2, ry: 3.9, tag: 'Omar checks' }, rep: { idle: 'glow' } } },
        { t: 'Into the window', p: 'Now it moves into the <b>app</b>. The draft stays in the workshop, the readers get a copy.', do: { rep: { x: 1.6, z: -0.7, s: 0.8, hop: 1, idle: '', tag: 'half-year report', tone: 'teal' } } },
        { t: 'The readers come', p: 'Rosa and Omar open the app. They can filter, but they can\'t break anything.', do: { rosa: { vis: 1 }, omar: { x: 2.4, z: 1.9, ry: 3.3, tag: 'Omar' } } },
        { t: 'Every morning at 6', p: 'A van drives by itself: it brings the new numbers from the database to the report. The flag says <b>how fresh</b> they are.', do: { van: { vis: 1, x: 3.4, z: 0.6 }, day: { vis: 1, idle: 'glow' } } }
      ] },
      { tab: 'The van stays away', set: { rep: { x: 1.6, z: -0.7, tag: 'half-year report', tone: 'teal' }, rosa: { vis: 1 }, omar: { vis: 1 }, van: { vis: 1, x: 3.4, z: 0.6, idle: '' } }, start: ['It has worked for weeks', 'Nobody thinks of the van any more. There is no flag with the date either.'], steps: [
        { t: 'One night, the password expires', p: 'The van stands in front of a closed door. It doesn\'t call anybody.', do: { van: { x: 4.1, z: 1.2, tag: 'can\'t get in', tone: 'red', tint: 'red', idle: 'shake' }, store: { idle: 'shake' } } },
        { t: 'Rosa decides', p: 'She sees the page as always and orders for the weekend. With the numbers from last week.', do: { rosa: { idle: 'nod', tag: 'Rosa orders' } }, pop: ['red', 'Flow broken: old numbers, new decision', 'The report looked exactly as always. Nothing on it said that the data was seven days old.', 2, 'Protect it'] }
      ] },
      { tab: 'With a flag and a bell', set: { rep: { x: 1.6, z: -0.7, tag: 'half-year report', tone: 'teal' }, rosa: { vis: 1 }, omar: { vis: 1 }, van: { vis: 1, x: 4.1, z: 1.2, tag: 'can\'t get in', tone: 'red', tint: 'red', idle: 'shake' }, day: { vis: 1, tag: 'data as of 23 June', tone: 'red', idle: '' } }, start: ['The same night', 'But this time, two things are set up.'], steps: [
        { t: 'The bell rings', p: 'At 6:01, a mail goes to two people: "Refresh failed." One of them is always there.', do: { lap: { tag: 'mail: refresh failed', tone: 'red', idle: 'shake' } } },
        { t: 'The flag tells the truth', p: 'Rosa sees "data as of 23 June", and waits with the order.', do: { day: { idle: 'glow' }, rosa: { tag: 'Rosa waits' } } },
        { t: 'Repaired by 8:15', p: 'New password, van drives, flag is green again. <b>Failing is normal. Not noticing is the mistake.</b>', do: { van: { x: 3.4, z: 0.6, tint: 'moss', tone: 'moss', tag: 'refresh', idle: '' }, lap: { tag: 'you, building', tone: 'lake', idle: '' }, day: { tag: 'data as of today', tone: 'teal' }, rosa: { tag: 'Rosa orders' } } }
      ] }
    ]
  });

  KT3D.lab('one-well-3d', {
    set: 'greenhouse', view: { dist: 13, pitch: 0.52, y: 0.5, z: 0.1 },
    actors: {
      w1: G.at('t_can', -3.4, 0.1, 'rose', 'Ida: 18,008', ['Ida\'s number', 'With cancelled orders.'], { s: 0.85, tone: 'rose' }), w2: G.at('t_can', 0, 0.1, 'mustard', 'Omar: 17,814', ['Omar\'s number', 'Without cancelled orders.'], { s: 0.85, tone: 'mustard' }), w3: G.at('t_can', 3.4, 0.1, 'plum', 'Tess: 17,620', ['Tess\'s number', 'Without cancelled orders, and less the returns.'], { s: 0.85, tone: 'plum' }),
      p1: ['bot', { x: -3.4, z: 1.9, s: 0.55, ry: 3.1, tag: 'Ida' }], p2: ['ben', { x: 0, z: 2.1, s: 0.55, ry: 3.1, tag: 'Omar' }], p3: ['bot', { x: 3.4, z: 1.9, s: 0.55, ry: 3.1, tag: 'Tess' }],
      src: G.at('t_tank', 0, -2, 'lake', 'raw data', ['Raw data', 'Orders, lines, returns. Everything is in it, including what should be left out.'], { s: 0.9 }), model: G.at('t_tank', 0, -0.4, 'teal', 'shared model', ['The shared model', 'Here it is written down once what "sales" means.'], { s: 1, vis: 0 }), seal: G.at('t_seal', 1.6, -0.6, 'gold', 'certified', ['The seal', 'Checked by named people.'], { s: 0.9, vis: 0 }),
      l1: ['line', { a: 'src', b: 'w1', tint: 'oak' }], l2: ['line', { a: 'src', b: 'w2', tint: 'oak' }], l3: ['line', { a: 'src', b: 'w3', tint: 'oak' }]
    },
    scenes: [
      { tab: 'Everyone digs', start: ['Three gardeners, three wells', 'Each one draws from the raw data, and filters in their own way.'], steps: [
        { t: 'Ida counts everything', p: 'Cancelled orders are in it, too. It looks better, and she didn\'t notice.', do: { w1: { idle: 'glow' } } },
        { t: 'Tess takes the returns off', p: 'Right for the books. But nowhere does it say so.', do: { w1: { idle: '' }, w3: { idle: 'glow' } } },
        { t: 'The meeting', p: 'Three numbers for June lie on the table.', do: { w3: { idle: '' }, p1: { x: -1.5, z: 2.4, ry: 2.2, idle: 'shake' }, p3: { x: 1.5, z: 2.4, ry: 4, idle: 'shake' }, p2: { idle: 'shake' } }, pop: ['red', 'Flow broken: twenty minutes about the number', 'All three calculated carefully. And nobody talks about what should be done in July.', 1, 'Build one well'] }
      ] },
      { tab: 'One well', set: { model: { vis: 1 }, w1: { tag: 'Ida', tone: 'dark' }, w2: { tag: 'Omar', tone: 'dark', z: 1 }, w3: { tag: 'Tess', tone: 'dark' }, l1: { a: 'model', b: 'w1', tint: 'teal' }, l2: { a: 'model', b: 'w2', tint: 'teal' }, l3: { a: 'model', b: 'w3', tint: 'teal' } }, start: ['Clean once, draw often', 'Between the raw data and the people there is now a shared model, with names and definitions.'], steps: [
        { t: 'The same tap, the same number', p: 'Everybody takes <code>[Total sales]</code>. For June: 17,814, three times.', do: { w1: { tag: '17,814', tone: 'teal', tint: 'teal' }, w2: { tag: '17,814', tone: 'teal', tint: 'teal' }, w3: { tag: '17,814', tone: 'teal', tint: 'teal' } } },
        { t: 'Another question, another name', p: 'Tess needs the returns taken off. She gets a tap of its own: <code>[Net sales]</code>. Both exist, and nobody mixes them up.', do: { w3: { tag: 'Net sales: 17,620', tone: 'plum', tint: 'plum' } } },
        { t: 'The seal', p: 'Two named people have checked the model. Now everybody can see which well can be trusted.', do: { seal: { vis: 1, idle: 'glow' } } }
      ] }
    ]
  });

  var PPL = [[1998, 'Saltmarsh', 'nurse', 61], [2001, 'Saltmarsh', 'student', 24], [1987, 'Westbury', 'teacher', 118], [1995, 'Oakford', 'cook', 47], [2003, 'Oakford', 'student', 19], [1981, 'Elmhurst', 'driver', 83], [1958, 'Saltmarsh', 'retired', 210], [1969, 'Westbury', 'teacher', 145], [1972, 'Westbury', 'nurse', 96], [1958, 'Elmhurst', 'beekeeper', 402], [1949, 'Oakford', 'retired', 133], [1966, 'Oakford', 'driver', 71]];
  BENCH.dials('who-is-in-the-table', {
    controls: [{ id: 'b', label: 'Year of birth', value: 'year', options: [['year', 'exact'], ['dec', 'decade'], ['half', 'under or over 50'], ['no', 'removed']] }, { id: 't', label: 'Town', value: 'town', options: [['town', 'exact'], ['area', 'coast or inland'], ['no', 'removed']] }, { id: 'j', label: 'Profession', value: 'job', options: [['job', 'exact'], ['no', 'removed']] }],
    run: function (v) {
      var head = [], rows = PPL.map(function (p) { var r = []; if (v.b !== 'no') r.push(v.b === 'year' ? String(p[0]) : v.b === 'dec' ? Math.floor(p[0] / 10) * 10 + 's' : p[0] > 1976 ? 'under 50' : '50 and over'); if (v.t !== 'no') r.push(v.t === 'town' ? p[1] : /Salt|West/.test(p[1]) ? 'coast' : 'inland'); if (v.j !== 'no') r.push(p[2]); return r; });
      if (v.b !== 'no') head.push('Born'); if (v.t !== 'no') head.push('Town'); if (v.j !== 'no') head.push('Profession'); var n = {}; rows.forEach(function (r) { var k = r.join('|'); n[k] = (n[k] || 0) + 1; }); var size = rows.map(function (r) { return n[r.join('|')]; }), one = size.filter(function (s) { return s === 1; }).length, min = Math.min.apply(null, size);
      return { cards: [['Can be recognised', one + ' of 12', one ? 'red' : 'teal'], ['Smallest group', min, min >= 3 ? 'teal' : 'mustard'], ['Columns left', head.length, 'lake']], table: { h: 460, head: head.concat(['Spent', 'Alike']), rows: rows.map(function (r, i) { return r.concat(['$' + PPL[i][3], size[i] === 1 ? 'only one!' : size[i]]); }) }, one: one, min: min, cols: head.length,
        say: one ? (v.b === 'year' && v.t === 'town' ? 'A beekeeper born in 1958 in Elmhurst: the whole village knows who that is. And now also what they spend on plants.' : one + ' people are still the only ones of their kind.') : min >= 3 && head.length >= 2 ? 'Nobody stands alone any more, and one can still see that the over-50s spend more. <b>Coarser is often good enough.</b>' : head.length ? 'Nobody is alone. But a group of two is still thin: one of them knows the other.' : 'Safe, but also useless: only a list of amounts is left.', tone: !one && min >= 3 && head.length >= 2 ? 'good' : one ? 'bad' : '' };
    },
    goals: [['Remove a single column. Is everyone protected now?', function (v, r) { return r.cols === 2 && v.b !== 'half' && v.t !== 'area' && r.one > 0; }], ['Make it so coarse that each person has at least two others like them, and still keep two columns.', function (v, r) { return r.min >= 3 && r.cols >= 2; }]], tries: [{ j: 'no' }, { j: 'no', b: 'half', t: 'area' }]
  });

  BENCH.judge('five-hard-choices', { word: 'Choice', end: 'In none of these cases was a law needed to know the answer. Only a minute of thinking before saying yes.', items: [
    { q: 'Ida: "Take out the first week of the campaign. It was still warming up." Without this week, the campaign looks twice as good. What do you do?', answer: 2, options: [['Take it out, she knows her campaign', 'The rule came after the result.'], ['Refuse', 'Perhaps there is something in it. Ask.'], ['Show both, with and without, and say why', 'The reader can judge. And for the next campaign, you agree beforehand what counts.'], ['Take it out and mention it in the small print', 'Better than nothing. But whoever only reads the chart is misled.']] },
    { q: 'Milo asks you privately: "What do the other managers earn? You can see everything."', answer: 1, options: [['Tell him, he is a friend', 'You have access because of your work, not for your friends.'], ['"I can see it, and that is exactly why I can\'t tell you."', 'Friendly and clear. The trust in you is your most important tool.'], ['Give him a hint', 'A hint is an answer.'], ['Report him to Rosa', 'He only asked. A no is enough.']] },
    { q: 'You find out: customers from Elmhurst have to wait longer for their parcels, since the rule "large orders first" puts their small orders at the back. On average, everything is on time. What do you do?', answer: 0, options: [['Show it, with a suggestion: small orders wait three days at most', 'The average was hiding a group that pays for the rule.'], ['Nothing, the average is right', 'Not for those in Elmhurst.'], ['Mention it if somebody asks', 'Nobody will ask, because nobody knows.'], ['Change the rule yourself', 'It isn\'t yours to decide. But it is yours to show.']] },
    { q: 'Rosa wants to give discounts to customers "who will leave otherwise". Your list also shows who has just moved into a nursing home. What do you do?', answer: 3, options: [['Use it, it makes the forecast better', 'Health data for a voucher? No.'], ['Use it, but tell nobody', 'Even worse.'], ['Ask the customers', 'About a piece of information that you shouldn\'t have in the first place?'], ['Leave the column out, and ask why we have it at all', 'What isn\'t needed for the purpose doesn\'t belong in the list.']] },
    { q: 'Your own suggestion from spring turned out to be wrong: the second delivery day costs more than it brings. Nobody has noticed yet. What do you do?', answer: 1, options: [['Wait whether it improves', 'It has been costing money every week.'], ['Say so: "I was wrong. Here are the numbers, and this is what I suggest."', 'It hurts for a minute. After that, people believe your good numbers, too.'], ['Find a period in which it looks better', 'That is the way from a mistake to a lie.'], ['Quietly drop the topic', 'And the van goes on driving.']] }
  ] });

  BENCH.spot('the-final-check', { head: ['Line', 'Half-year report, page 1'], text: 'Compare the lines with each other, and with what you know about Fern & Field. Click the lines that can\'t be right.', rows: [
    ['Title', 'Sales grew by 21% in the first half of 2026'], ['Period', '1 January to 31 June 2026'], ['Total 2025', '$95,588'], ['Total 2026', '$106,097'], ['Harbour Street', '$34,442 (32%)'], ['Online', '$32,201 (30%)'], ['Mill Lane', '$26,018 (25%)'], ['Station Road', '$31,436 (13%)'], ['Sentence 1', 'Online has grown by 58%, from $20,387.'], ['Sentence 2', 'The campaign caused the growth of Online.'], ['Sentence 3', 'All four shops have grown.'], ['Returns', '2.5% of all lines in June'], ['Customers', '443 known customers in June, that is $5,698 per customer'], ['Source', '(empty)']], wrong: {
    '0,1': '95,588 to 106,097 is +11%, not 21%.', '1,1': 'June has 30 days.', '7,1': 'Digits swapped: $13,436. With 31,436, the parts are larger than the whole.', '9,1': 'At the same time, that is all one knows. Not that one caused the other.', '10,1': 'Station Road has lost 22%.', '12,1': '5,698 is the total of Harbour Street. Per known customer it is about $40 at most.', '13,1': 'Without source and date, nobody can check the page.' }, end: 'Seven mistakes on one page, and each one could be found without opening the database. Most of them by comparing two lines.' });
})();
