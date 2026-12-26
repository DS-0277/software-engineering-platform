/* Chapter 2: asking the right question. */
(function () {
  'use strict';
  var G = GREENHOUSE;
  BENCH.dials('sharpen-request', {
    controls: [
      { id: 'm', label: 'Measure', options: [['', 'open'], ['d', 'dollars, without returns'], ['p', 'pieces']] },
      { id: 'w', label: 'Who or what', options: [['', 'open'], ['a', 'everything'], ['s', 'the three shops']] },
      { id: 't', label: 'Time', options: [['', 'open'], ['q', 'April to June 2026'], ['m', 'last month']] },
      { id: 'c', label: 'Comparison', options: [['', 'open'], ['l', 'same months last year'], ['p', 'the months before']] },
      { id: 'r', label: 'Reason', options: [['', 'open'], ['o', 'to decide on longer opening hours']] }
    ],
    run: function (v) {
      var n = (v.m ? 1 : 4) * (v.w ? 1 : 5) * (v.t === 'q' ? 1 : v.t ? 2 : 6) * (v.c ? 1 : 4), what = v.m === 'd' ? 'dollars (without returns)' : v.m === 'p' ? 'pieces' : '<i>how many what?</i>', who = v.w === 'a' ? 'Fern & Field with all shops and Online' : v.w === 's' ? 'the three shops' : '<i>who?</i>', when = v.t === 'q' ? 'from April to June 2026' : v.t ? 'last month' : '<i>when?</i>', than = v.c === 'l' ? 'than in the same months last year' : v.c ? 'than in the months before' : '<i>than what?</i>';
      var note = !v.m && !v.w && !v.t && !v.c ? '"How are we doing?" Four people would now start four different analyses.' : v.t === 'm' ? '<b>"Last month"</b> is still open: the last 30 days, or May in the calendar? Two people can get two numbers.' : v.c === 'p' && v.t ? 'Careful: April to June is always better than January to March in a plant shop. This comparison says something about the season, not about you.' : n > 1 ? 'Every open gap multiplies the possible answers.' : v.r ? 'Now one answer is left, and you know what it is for. Somebody else would get the same number.' : 'One answer is left. But is the number high enough? Without the reason nobody can say.';
      return { html: '<h5>The question so far</h5><p>Did ' + who + ' sell more ' + what + ' ' + when + ' ' + than + (v.r ? ', so that longer opening hours make sense' : '') + '?</p>', cards: [['Different answers still possible', n, n > 20 ? 'red' : n > 1 ? 'mustard' : 'moss'], ['Gaps filled', ['m', 'w', 't', 'c', 'r'].filter(function (k) { return v[k]; }).length + ' of 5', 'lake']], say: note, tone: n === 1 && v.r && v.c === 'l' ? 'good' : '', n: n };
    },
    goals: [['Bring the possible answers down to one.', function (v, r) { return r.n === 1; }], ['Compare in a way that takes out the season, and name the reason.', function (v, r) { return r.n === 1 && v.c === 'l' && v.r; }]],
    tries: [{ m: 'd', w: 's', t: 'q', c: 'l', r: 'o' }]
  });
  BENCH.talk('manager-talk', { cases: [
    { title: 'Milo wants a table', who: 'Milo', intro: 'Milo runs the shop at Station Road and is in a hurry. Find out what the table is for.', end: 'The job shrank from 4,800 numbers to a list of ten products, and it will be used.', turns: [
      { say: 'Hi! I need the sales of every product per week, for the last two years. Can I have that by tomorrow?', best: 'Say yes to helping, and ask what it is for. That sounds like service, not like a refusal.', options: [['Sure, you\'ll have it tomorrow.', 'Great, thanks!', 0], ['Gladly. What are you deciding with it? Then I can leave out what you don\'t need.', 'I have to fill the small table by the door. Ten products fit on it.', 2], ['Why do you need that much data?', 'Well ... because I have to choose things for a table. Is that a problem?', 1]] },
      { say: 'So I want to see what sells best, and those go on the table.', best: 'The goal is not "best sellers". People find those anyway. The table should sell what they didn\'t come for.', options: [['I\'ll send you the ten best sellers.', 'Hm, those are the geraniums and the potting soil. People come for them anyway.', 1], ['What should the table do for you: sell more of the best, or make people take something extra?', 'Something extra! People stop there on the way to the till.', 2], ['I think a table by the door isn\'t a good idea.', 'I didn\'t ask you about the table.', 0]] },
      { say: 'Can you see in the data what people take on the way out?', best: 'Say what the data can do, and what it can\'t. A good stand-in is better than a no.', options: [['Not directly. But I can find products that are cheap and mostly bought together with something else.', 'That sounds right. Small cacti, I bet!', 2], ['Yes, no problem.', 'Super!', 0], ['No, the data doesn\'t show that.', 'Pity.', 1]] },
      { say: 'When can I have it?', best: 'Repeat what you will deliver, and ask what you can learn from it afterwards.', options: [['As soon as possible.', 'That could be anything ...', 0], ['Tomorrow at noon.', 'Perfect.', 1], ['Tomorrow at noon: ten products with a price and a reason for each. And in four weeks we look at what the table really sold.', 'Deal. That\'s even better than my table.', 2]] }
    ] },
    { title: 'Ida wants proof', who: 'Ida', intro: 'Ida does the marketing and has to defend the budget tomorrow. What do you do when somebody already knows the result?', end: 'Ida goes into the meeting with a smaller claim that nobody can take apart.', turns: [
      { say: 'I need a number that shows that Instagram works. Something nice and large, please.', best: 'Find out what the number is for, and don\'t promise a result before you have looked.', options: [['How about 73,000 dollars? That\'s what Instagram customers spent.', 'Wonderful, I\'ll take that!', 0], ['I can show you what Instagram brings. It may be good or bad. What is decided tomorrow?', 'Whether I keep the budget for the second half of the year.', 2], ['I can\'t do that. Numbers aren\'t advertising.', 'I only asked for help ...', 0]] },
      { say: 'And if the number is bad?', best: 'Both cases need a next step. Then the number loses its horror.', options: [['Then we don\'t mention it.', 'Hm. And if somebody asks?', 0], ['Then we say so, and suggest what we\'d do differently with the money.', 'All right. Better than being asked and not knowing.', 2], ['It won\'t be bad.', 'I hope you\'re right.', 0]] },
      { say: 'So what can we honestly say?', best: 'Sales alone say little. What was spent, and what came back later, is what a budget is about.', options: [['How many customers it brought, what each of them cost, and how much they spent within a year. Beside it, the same for the search adverts.', 'That is a fair comparison. And it fits on one slide.', 2], ['That it brought 73,000 dollars.', 'And if somebody asks what we would have sold without it?', 1], ['Nothing. We need a study first.', 'The meeting is tomorrow.', 0]] }
    ] }
  ] });

  var node = function (x, z, tint, tag, info) { return ['t_step', { x: x, z: z, tint: tint, tag: tag, tone: tint, s: 0.95, info: info }]; };
  KT3D.lab('question-tree-3d', {
    set: 'greenhouse', view: { dist: 13.6, pitch: 0.72, y: 0.5, z: 0.7 },
    actors: G.mix({
      top: node(0, -2.1, 'plum', 'sales −35%', ['The question', 'Station Road, March to May 2026 compared with 2025.']),
      a: node(-2.7, 0.1, 'teal', 'orders −41%', ['Number of orders', '411 orders last year, 242 this year.']), b: node(2.7, 0.1, 'mustard', 'amount +10%', ['Average amount', 'Orders are even a little larger than last year.']),
      a1: node(-4.4, 2.4, 'teal', 'visitors?', ['Visitors', 'How many people came into the shop.']), a2: node(-1.3, 2.4, 'teal', 'share that buys?', ['Share that buys', 'Of 100 visitors, how many leave with a plant?']),
      b1: node(1.5, 2.4, 'mustard', 'pieces?', ['Pieces per order', 'How many plants are in a basket.']), b2: node(4.4, 2.4, 'mustard', 'price?', ['Price per piece', 'Higher prices, or cheaper products?']),
      l1: ['road', { a: 'top', b: 'a', tint: 'oak' }], l2: ['road', { a: 'top', b: 'b', tint: 'oak' }], l3: ['road', { a: 'a', b: 'a1', tint: 'oak' }], l4: ['road', { a: 'a', b: 'a2', tint: 'oak' }], l5: ['road', { a: 'b', b: 'b1', tint: 'oak' }], l6: ['road', { a: 'b', b: 'b2', tint: 'oak' }],
      bee: ['t_bee', { x: 0, y: 0.7, z: -2.1, tint: 'mustard', s: 1.3, ry: -1.5, idle: 'bob', info: ['Your attention', 'It can only be in one place. The tree tells it where to go.'] }],
      flag: G.at('t_flag', -5.6, 1.5, 'persimmon', 'road closed on 2 March', ['The reason', 'The road in front of the shop was closed from 2 March to 22 May.'], { vis: 0 }), old: node(0.1, 3.9, 'grey', 'nobody looked here', ['The gap', 'Regular customers were not on the tree.'])
    }, {}),
    scenes: [
      { tab: 'Follow the numbers', set: { old: { vis: 0 } }, start: ['One big question', 'Why did Station Road sell less this spring? The tree splits it until one number can decide.'], steps: [
        { t: 'The first cut', p: 'Sales = orders × average amount. One of the two must have fallen.', do: { l1: { tint: 'teal' }, l2: { tint: 'mustard' }, a: { idle: 'glow' }, b: { idle: 'glow' } } },
        { t: 'One branch is off', p: 'The orders got a little larger, not smaller. The right side of the tree is finished, <b>with everything below it</b>.', do: { a: { idle: '' }, b: { idle: '', tint: 'grey', tone: 'grey' }, b1: { tint: 'grey', tone: 'grey', tag: '' }, b2: { tint: 'grey', tone: 'grey', tag: '' }, l2: { tint: 'grey' }, l5: { tint: 'grey' }, l6: { tint: 'grey' }, bee: { x: -2.7, z: 0.1, y: 0.7, hop: 0.6 } } },
        { t: 'The next cut', p: 'Fewer orders: did fewer people come, or did fewer of them buy? The counter at the door says 40% fewer visitors.', do: { a1: { tag: 'visitors −40%', idle: 'glow' }, a2: { tag: 'share that buys: the same', tint: 'grey', tone: 'grey' }, l4: { tint: 'grey' }, bee: { x: -4.4, z: 2.4, hop: 0.6 } } },
        { t: 'Now the question is small', p: 'Why did fewer people come, from 2 March on, at this shop only? Milo knows the answer at once.', do: { a1: { idle: '' }, flag: { vis: 1, hop: 0.6 } } }
      ] },
      { tab: 'A tree with a gap', set: { a: { tag: 'new customers' }, b: { tag: 'online orders' }, a1: { vis: 0 }, a2: { vis: 0 }, b1: { vis: 0 }, b2: { vis: 0 }, l3: { vis: 0 }, l4: { vis: 0 }, l5: { vis: 0 }, l6: { vis: 0 }, old: { vis: 0 } }, start: ['Branches that came to mind', 'Somebody drew "new customers" and "online orders". That sounds sensible.'], steps: [
        { t: 'Check the first branch', p: 'New customers: about as many as last year. Nothing to see.', do: { bee: { x: -2.7, z: 0.1, y: 0.7, hop: 0.6 }, a: { tint: 'grey', tone: 'grey' }, l1: { tint: 'grey' } } },
        { t: 'Check the second branch', p: 'Online orders have grown. Nothing to see here either.', do: { bee: { x: 2.7, z: 0.1, hop: 0.8 }, b: { tint: 'grey', tone: 'grey' }, l2: { tint: 'grey' } } },
        { t: 'And now?', p: 'All branches are checked, and nobody knows the reason. <b>Regular customers in the shop</b> were missing on the tree.', do: { old: { vis: 1, tint: 'red', tone: 'red', idle: 'shake' }, bee: { x: 0.1, z: 3.6, hop: 0.6 } }, pop: ['red', 'Flow broken: the parts don\'t make the whole', 'New customers and online orders together aren\'t all orders. The reason was in the part that nobody drew.', 0, 'Start with a cut that is always true'] }
      ] }
    ]
  });
  var PART = {
    d: { t: 'Decision', bad: 'Your colleague asks: "What happens with this? Can I start next month?"' }, q: { t: 'Question', bad: 'Your colleague compares June with May and reports a fall that comes every year.' }, s: { t: 'Definition', bad: 'Your colleague counts returned plants as sold. The total doesn\'t match the books of Tess.' }, n: { t: 'Not included', bad: 'Your colleague spends two days on Online, which nobody asked about.' }, w: { t: 'Done when', bad: 'Your colleague is still building charts in August.' }
  };
  BENCH.dials('write-the-brief', {
    controls: [
      { id: 'd', label: 'Decision', options: [['a', 'We want to know more about Saturdays'], ['b', 'Rosa decides on 10 July whether Harbour Street opens an hour longer on Saturdays']] },
      { id: 'q', label: 'Question', options: [['a', 'How do sales develop on Saturdays?'], ['b', 'How much did Harbour Street sell in the last hour of the Saturdays from April to June 2026, compared with the hours before?']] },
      { id: 's', label: 'Definition', options: [['a', 'Sales: the usual number'], ['b', 'Sales: dollars after discounts, without returned plants']] },
      { id: 'n', label: 'Not included', options: [['a', 'Leave this line out'], ['b', 'Other shops, Online, and the cost of the staff, which Tess works out']] },
      { id: 'w', label: 'Done when', options: [['a', 'When the analysis is complete'], ['b', 'Rosa can name the sales that one more hour must reach, by 8 July, in ten lines']] }
    ],
    run: function (v) {
      var open = Object.keys(PART).filter(function (k) { return v[k] !== 'b'; }), txt = { d: ['We want to know more about Saturdays.', 'Rosa decides on 10 July whether Harbour Street opens an hour longer on Saturdays.'], q: ['How do sales develop on Saturdays?', 'How much did Harbour Street sell in the last hour of the Saturdays from April to June 2026, compared with the hours before?'], s: ['Sales: the usual number.', 'Sales: dollars after discounts, without returned plants.'], n: ['', 'Other shops, Online, and the cost of the staff, which Tess works out.'], w: ['When the analysis is complete.', 'Rosa can name the sales that one more hour must reach, by 8 July, in ten lines.'] };
      return { open: open.length, html: '<h5>Brief: Saturdays at Harbour Street</h5>' + Object.keys(PART).map(function (k) { var x = txt[k][v[k] === 'b' ? 1 : 0]; return '<p><b>' + PART[k].t + '.</b> ' + (x || '<i>(nothing)</i>') + '</p>'; }).join(''), cards: [['Days of work this will cost', 1 + open.length * 1.5, open.length > 2 ? 'red' : open.length ? 'mustard' : 'moss'], ['Open to misunderstanding', open.length + ' of 5', open.length ? 'persimmon' : 'moss']], say: open.length ? PART[open[0]].bad : 'Your colleague reads it once and starts. No questions left.', tone: open.length ? 'bad' : 'good' };
    },
    goals: [['Write a brief that nobody can misunderstand.', function (v, r) { return !r.open; }]], tries: [{ d: 'b', q: 'b', s: 'b', n: 'b', w: 'b' }]
  });
})();
