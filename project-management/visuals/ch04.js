/* Chapter 4: stakeholders and communication. */
(function () {
  'use strict';
  var S = SITE;
  KT3D.lab('around-the-site-3d', {
    set: 'cafesite', view: { dist: 15.6, pitch: 0.46, y: 1.0, z: 0.4 },
    actors: S.mix(S.cafe(0.6, -0.6, 0.85, 4), {
      you: ['bot', { x: -4.9, z: 2.6, s: 0.72, ry: 0.5, tag: 'you' }],
      rosa: ['cleo', { x: -2.6, z: 2.7, s: 0.78, ry: 0.3, tag: 'Rosa', info: ['Rosa', 'Decides and pays. Everybody thinks of Rosa.'] }],
      tom: ['ben', { x: -1.0, z: 2.6, s: 0.78, ry: 0.2, tag: 'Tom', info: ['Tom', 'Does the work.'] }],
      berg: ['ben', { x: 5.2, z: -0.6, s: 0.78, ry: -0.8, vis: 0, info: ['Mr Berg', 'Lives behind the hedge. The coffee machine will be eight metres away from his bedroom.'] }],
      hedge: ['t_hedge', { x: 4.2, z: -1.3, sx: 1.3, sy: 1.1, tint: 'moss', info: ['The hedge', 'Behind it lives somebody.'] }],
      clean: ['ann', { x: 2.2, z: 2.5, s: 0.78, ry: -0.2, vis: 0, info: ['Kim, cleaning', 'Will be here every evening, long after the project is over.'] }],
      bucket: ['bucket', { x: 2.9, z: 2.9, s: 0.8, vis: 0 }],
      van: ['t_van', { x: -4.4, z: -1.6, s: 0.8, ry: 0.3, tint: 'mustard', vis: 0, info: ['The parcel van', 'It has parked here every morning for nine years.'] }],
      town: ['postie', { x: 3.9, z: 1.9, s: 0.78, ry: -0.5, vis: 0, info: ['Ms Lind, building office', 'Can stop everything with one letter.'] }],
      stop: ['t_barrier', { x: -0.8, z: 1.4, s: 0.9, tint: 'red', vis: 0 }]
    }),
    scenes: [
      { tab: 'Walk around it', start: ['Two names on the list', 'Rosa and Tom. Is that everybody?'], steps: [
        { t: 'Who decides besides Rosa?', p: 'The town gives the permission. In person: <b>Ms Lind</b>, building office.', do: { you: { x: 2.4, z: 3.2 }, town: { vis: 1, hop: 0.4, tag: 'Ms Lind, town', tone: 'lake' } } },
        { t: 'Who is disturbed?', p: 'Behind the hedge lives <b>Mr Berg</b>. Nobody has told him yet.', do: { you: { x: 4.6, z: 1.0 }, berg: { vis: 1, hop: 0.4, tag: 'Mr Berg, neighbour', tone: 'persimmon' } } },
        { t: 'Who loses something?', p: 'The <b>parcel van</b> parks every morning where the terrace will be.', do: { you: { x: -3.6, z: 0.6 }, van: { vis: 1, tag: 'parks here at 7:30', tone: 'mustard' } } },
        { t: 'Who lives with it every day?', p: '<b>Kim</b> cleans in the evening and asks: "Where do I get water?" There is no tap on the plan.', do: { you: { x: 0.9, z: 3.2 }, clean: { vis: 1, hop: 0.4, tag: 'Kim, cleaning', tone: 'teal' }, bucket: { vis: 1 } } },
        { t: 'From two to six', p: 'One walk, twenty minutes. Every one of these four would have come up anyway, only later.', do: { you: { x: -4.0, z: 2.8, idle: 'nod' }, clean: { idle: 'nod' }, town: { idle: 'nod' } } }
      ] },
      { tab: 'Stay in the office', start: ['The same list', 'Two names. You are busy, and the plan is good.'], steps: [
        { t: 'Building begins', p: 'The walls and the roof go up. Everything is on time.', do: S.mix(S.built(6), { you: { idle: 'nod' } }) },
        { t: 'Now they come', p: 'The van can\'t park. Mr Berg reads about the café in the newspaper. Kim needs water, and the walls are closed.', do: { van: { vis: 1, idle: 'shake', tag: 'where now?', tone: 'red' }, berg: { vis: 1, idle: 'shake', tag: 'letter to the town', tone: 'red' }, clean: { vis: 1, idle: 'shake', tag: 'no water', tone: 'red' }, bucket: { vis: 1 } } },
        { t: 'The letter', p: 'Ms Lind has a complaint on the desk and must check the permission again.', do: { town: { vis: 1, tag: 'stop', tone: 'red' }, stop: { vis: 1, tag: 'building stopped', tone: 'red' } }, pop: ['red', 'Flow broken: people were forgotten', 'Twelve days of standstill, and a wall that is opened again for a water pipe. None of the four wanted to harm the project. Nobody had asked them.', 0, 'Take the walk first'] }
      ] }
    ]
  });
  KTLAB.sort('place-the-people', { bins: ['Involve closely', 'Keep satisfied', 'Keep informed', 'Keep an eye on them'], items: [
    ['Rosa, sponsor', 'Involve closely', 'Much power, much interest.'], ['Ms Lind, building office, has an open question about parking', 'Involve closely', 'She can stop the building, and she is thinking about it right now.'], ['Tom, leads the building work', 'Involve closely', 'Without Tom nothing stands.'],
    ['The bank, wants a report every quarter', 'Keep satisfied', 'Much power, but quiet as long as the figures arrive.'], ['Tess, finance: "Just give me the bills on time"', 'Keep satisfied', 'Can stop payments, but has other things to do.'], ['The insurance company', 'Keep satisfied', 'It wants to know when something changes. Nothing else.'],
    ['The shop team on Mill Lane', 'Keep informed', 'Guests will ask them everything.'], ['Mr Berg, the neighbour', 'Keep informed', 'Little power alone, great interest. Watch out: he can grow into another field.'], ['The gardening club that wants to meet there', 'Keep informed', 'They will bring forty guests, if they know when.'],
    ['The parcel driver', 'Keep an eye on them', 'Needs one sentence: where to park from March on.'], ['The shop in Oakford, 30 km away', 'Keep an eye on them', 'Hardly affected.'], ['The company that delivers the drinks', 'Keep an eye on them', 'It becomes important three weeks before the opening.']
  ] });
  BENCH.dials('repair-the-meeting', {
    controls: [
      { id: 'why', label: 'Purpose', options: [['none', '"Status"'], ['yes', '"Decide what has to change this week"']] },
      { id: 'who', label: 'People', options: [[14, 'All 14'], [6, 'The 6 who decide or do'], [2, 'Only Tom and you']] },
      { id: 'len', label: 'Minutes', min: 15, max: 90, step: 15, value: 90 },
      { id: 'read', label: 'The status', options: [['aloud', 'Everybody reads theirs aloud'], ['before', 'Written, one day before']] },
      { id: 'end', label: 'The last five minutes', options: [['none', '"Any other business?"'], ['who', 'Who does what until when']] }
    ],
    run: function (v) {
      var cost = Math.round(v.who * v.len / 60 * 55), need = (v.read === 'aloud' ? v.who * 4 : 0) + (v.why === 'yes' ? 20 : 30) + (v.end === 'who' ? 5 : 0), res = (v.why === 'yes' ? 35 : 8) + (v.who === 6 ? 25 : v.who === 14 ? 12 : 5) + (v.end === 'who' ? 25 : 3) + (v.read === 'before' ? 15 : 4), short = need - v.len;
      if (short > 0) res -= short; res = Math.max(0, Math.min(100, res));
      return { res: res, cost: cost, cards: [['Costs every Monday', '$' + cost, cost > 500 ? 'persimmon' : 'teal'], ['Needs about', need + ' minutes', 'lake'], ['Useful results', res + ' of 100', res >= 80 ? 'teal' : 'persimmon']], tone: res >= 80 ? 'good' : 'bad', say: res >= 80 ? '<b>People come on time again.</b> The rest of the 14 get three lines afterwards and are grateful.' : short > 10 ? 'The time isn\'t enough for what you want to do. <b>Take something out</b> before you make it longer.' : v.why === 'none' ? '"Status" isn\'t a purpose. Nobody knows when the meeting has reached its goal, so it goes on until the time is up.' : v.end === 'none' ? 'A good talk, but on Tuesday nobody knows who does what.' : v.who === 2 ? 'Quick, but the people who have to change something this week aren\'t there.' : 'Better. What still takes time without leading to a decision?' };
    },
    goals: [['Useful results of at least 80', function (v, r) { return r.res >= 80; }], ['... and it costs less than $200', function (v, r) { return r.res >= 80 && r.cost < 200; }]], tries: [{ why: 'yes', who: 6, len: 30, read: 'before', end: 'who' }]
  });
})();
