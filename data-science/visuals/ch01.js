/* Chapter 1: what a data scientist does. */
(function () {
  'use strict';
  var G = GREENHOUSE, H1 = [0.7, 0.85, 0.75], H2 = [1.05, 0.95, 1.15];
  function plants(x, z, vis) { return G.mix(G.row('w', 3, x - 0.45, z, 0.45, 't_bloom', function (i) { return { s: 0.7, sy: H1[i], tint: 'cream', vis: vis, info: ['A seedling', 'It grew under the white lamp.'] }; }), G.row('r', 3, x - 0.45, z + 0.75, 0.45, 't_bloom', function (i) { return { s: 0.7, sy: H2[i], tint: 'rose', vis: vis, info: ['A seedling', 'It grew under the red and blue lamp.'] }; })); }
  function move(x, z) { return G.mix(G.set('w', 3, function (i) { return { x: x - 0.45 + i * 0.45, z: z, hop: 0.9, wait: i * 0.05 }; }), G.set('r', 3, function (i) { return { x: x - 0.45 + i * 0.45, z: z + 0.75, hop: 0.9, wait: 0.15 + i * 0.05 }; })); }
  KT3D.lab('four-benches-3d', {
    set: 'trialgarden', view: { dist: 14, pitch: 0.55, y: 0.6, z: 0.3 },
    actors: G.mix({
      b1: G.at('t_board', -4.6, -1.7, 'lake', '1 describe', ['Describe', 'What happened? Proof: a correct count.'], { s: 0.9 }),
      b2: G.at('t_scale', -1.6, -1.6, 'mustard', '2 test', ['Test', 'Is it real? Proof: chance alone would hardly do this.'], { s: 0.95 }),
      b3: G.at('t_gate', 1.5, -1.6, 'persimmon', '3 cause', ['Cause', 'What would a change do? Proof: an experiment.'], { s: 0.9 }),
      b4: G.at('t_easel', 4.6, -1.7, 'moss', '4 predict', ['Predict', 'What comes next? Proof: being right about new cases.'], { s: 0.72 }),
      you: ['bot', { x: -5.2, z: 2.4, s: 0.75, ry: 0.5, tag: 'you', info: ['The data scientist', 'Carries the seedlings from bench to bench and asks a new question at each.'] }],
      seal: ['t_seal', { x: 0, z: 2.4, s: 0.9, tint: 'moss', vis: 0, tag: 'answer' }]
    }, plants(-4.6, 0.1, 1)),
    scenes: [
      { tab: 'The right bench', start: ['Six seedlings, two lamps', 'Light flowers grew under the white lamp, pink ones under the new lamp. What can you ask them?'], steps: [
        { t: 'Describe', p: 'Measure and count: <b>the pink ones are taller on average.</b> That is a fact about these six plants, and nothing more.', do: { b1: { idle: 'glow', tag: 'pink is taller' }, you: { x: -3.6, z: 2.2 } } },
        { t: 'Test', p: 'Could luck alone make this gap? With six plants, quite possibly. With 48, hardly.', do: G.mix(move(-1.6, 0.1), { b1: { idle: '' }, b2: { idle: 'glow', tag: 'more than luck?' }, you: { x: -0.6, z: 2.2 } }) },
        { t: 'Find the cause', p: 'Were the plants put under the lamps <b>at random</b>? Then only the lamp can be behind it. If Juno chose the strong ones for the new lamp, you can\'t tell.', do: G.mix(move(1.5, 0.1), { b2: { idle: '' }, b3: { idle: 'glow', tag: 'chosen at random?' }, you: { x: 2.5, z: 2.2 } }) },
        { t: 'Predict', p: 'How tall will <b>the next</b> plant be? The lamp is one sign of several. The proof comes with plants that nobody has measured yet.', do: G.mix(move(4.6, 0.1), { b3: { idle: '' }, b4: { idle: 'glow', tag: 'the next plant?' }, you: { x: 5.4, z: 2.3 }, seal: { vis: 1, x: 3.2, z: 2.2, tag: 'four questions, four proofs' } }) }
      ] },
      { tab: 'The wrong bench', start: ['A quick answer', 'Juno asks: "Does the new lamp make plants taller?" That is a question for bench 3.'], steps: [
        { t: 'Straight to bench 4', p: 'You build a model that predicts the height. It is right almost every time, because pink plants are taller.', do: G.mix(move(4.6, 0.1), { b4: { idle: 'glow', tag: 'very accurate' }, you: { x: 5.4, z: 2.3 } }) },
        { t: 'And answer question 3 with it', p: '"The model says so: the lamp works." Three more lamps are bought for $2,700.', do: { b4: { tag: 'so the lamp works?', tone: 'red' }, seal: { vis: 1, x: 3.2, z: 2.2, tint: 'red', tag: 'bought', tone: 'red' } } },
        { t: 'What nobody asked', p: 'Juno had put the strongest seedlings under the new lamp, to be kind to them. They would have been taller under any lamp.', do: { b3: { idle: 'shake', tag: 'not at random!', tone: 'red' }, r0: { idle: 'shake' }, r1: { idle: 'shake' }, r2: { idle: 'shake' } }, pop: ['red', 'Flow broken: a prediction taken for a cause', 'The model was right about the heights, and it never knew why. Only the way the plants were assigned can show a cause.', 0, 'To the right bench'] }
      ] }
    ]
  });
  KTINFO.sheet('project-loop', { title: 'The project loop', sub: 'Seven stations. At each one you hold something in your hand that others can read.', c: 'teal', blocks: [
    { n: 3, cards: [
      { op: '1', title: 'Decision', text: 'What will be done differently? <b>In your hand:</b> one sentence, and the border at which the plan changes.', c: 'persimmon' },
      { op: '2', title: 'Expectation', text: 'What do you think will come out? <b>In your hand:</b> a number with a date.', c: 'mustard' },
      { op: '3', title: 'Data', text: 'What does one row stand for, and who is missing? <b>In your hand:</b> a checked table.', c: 'lake' },
      { op: '4', title: 'Simple answer', text: 'A count or a rule that could already be enough. <b>In your hand:</b> the yardstick.', c: 'moss' },
      { op: '5', title: 'Method', text: 'A test, an experiment or a model, if the simple answer isn\'t enough. <b>In your hand:</b> a result with its uncertainty.', c: 'teal' },
      { op: '6', title: 'Attack', text: 'How could this be wrong? New data, other methods, a colleague. <b>In your hand:</b> a list of what you ruled out.', c: 'rose' }
    ] },
    { title: '7. Hand over and look again', c: 'plum', head: ['Who', 'Gets'], table: [['The person who decides', 'One sentence, one picture, one limit'], ['The next data scientist', 'A notebook that runs from top to bottom'], ['You, in three months', 'A date on which you check whether it worked']] },
    { title: 'The ways back', c: 'persimmon', head: ['You notice', 'Go back to'], table: [['The column means something else', '3 Data'], ['The data can\'t answer this', '1 Decision: agree on a smaller question'], ['The simple rule is just as good', '4 Simple answer, and stop there'], ['The result is far from what you expected', '3 Data first, then be surprised']] },
    { note: 'Going back is not failing. Going back late is what costs money.' }
  ] });
  BENCH.judge('model-rule-talk', { word: 'Request', items: [
    { q: 'Milo: "Two parcels to the same street came back this week. What is going on there?"', options: [['Talk: call the driver', 'Two cases, one phone call. Perhaps the bridge is closed.'], ['Count: returns by street', 'A table with a two in it doesn\'t say why.'], ['Model: predict returns by address', 'Two cases can\'t teach a model anything.']], answer: 0 },
    { q: 'Omar: "Tell me when a product is about to run out."', options: [['Model: a forecast for each product', 'Perhaps later. First see whether something simpler does it.'], ['Rule: warn when less than two weeks of usual sales are left', 'Clear, quick, and anyone can check it.'], ['Talk: ask the shops every Monday', 'That was the old way, and it is why things run out.']], answer: 1 },
    { q: 'Ida: "Which towns do our new customers come from?"', options: [['Count: new customers by town', 'One table, two minutes.'], ['Model: predict the town', 'The town is written in the customer list.'], ['Rule', 'There is nothing to decide by a rule.']], answer: 0 },
    { q: 'Tess: "Of 1,000 orders a day at Christmas, which ones look like fraud? Somebody can check 30 of them."', options: [['Talk: ask the customers', 'Fraudsters rarely admit it.'], ['Rule: check the 30 most expensive', 'A good start and a good yardstick. But many weak signs together find more.'], ['Model: many cases, many weak signs, past cases with the right answer, and 30 checks a day', 'All four conditions are met. Use the rule as the yardstick.']], answer: 2 },
    { q: 'Rosa: "Should we open a shop in Northcote?"', options: [['Model: predict the sales', 'We have opened three shops. Nobody learns much from three cases.'], ['Talk and count: who already orders from there, what does the rent cost, who could run it?', 'A decision made once, with few examples. That calls for people and simple numbers.'], ['Rule: open where there is no shop yet', 'Then there would be one in the lake as well.']], answer: 1 },
    { q: 'Juno: "Which of the 60 trays on the bench need water?"', options: [['Model: predict dryness from pictures', 'It would work, and cost a year\'s worth of water.'], ['Rule: water when the moisture meter is below 30', 'The meter costs $12, and the rule is one line.'], ['Talk: ask Juno', 'It is Juno who asks.']], answer: 1 },
    { q: 'Ida: "For 25,000 newsletter readers, which three products should each of them see?"', options: [['Count: show everybody the best sellers', 'That is the yardstick to beat, and it is a good one.'], ['Talk: ask the readers', '25,000 phone calls.'], ['Start with "bought together" counts, then a model if it beats them', 'Many decisions, every week, with clicks as the right answer. A model can be worth it, once the simple version exists.']], answer: 2 },
    { q: 'Rosa: "Sales fell by 20% in July. Use AI to find out why."', options: [['Count: compare with July of last year', 'They fall every July. Two numbers, and the question is gone.'], ['Model: explain the fall', 'It would explain very well that summer comes after spring.'], ['Talk: ask the shop managers', 'They would tell you about the heat. The comparison is quicker.']], answer: 0 }
  ], end: 'Five of eight needed no model at all. That is about right for real life, too.' });
})();
