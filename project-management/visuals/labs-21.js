/* Tools inside the lessons of chapter 21 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('plan-against-reality', {
    kind: 'plan',
    plan: `start 2027-03-08
deadline 2027-04-22
off 2027-03-26, 2027-03-29
A | Frame and roof | 10
B | Windows and door | 3 | A
C | Water and electricity | 6 | A
D | Floor and paint | 7 | B, C
E | Kitchen machines | 4 | D
F | Safety check | 1 | E
G | Tables and counter | 3 | D
H | Train the team | 5 | E
I | Opening | 0 | F, G, H`,
    can: ['days', 'links'], show: ['gantt', 'net'],
    goals: [
      { t: 'Enter reality: A 13 days, C 8 days', f: function (s, h) { return (h.t('A').d === 13 && h.t('C').d === 8); } },
      { t: 'Now win back some of it: the training can already begin after the floor, in the empty kitchen (H after D), and the floor takes 6 days with a second painter', f: function (s, h) { return (h.links('H') === 'D' && h.t('D').d === 6); } },
      { t: 'The forecast is no more than 1 day behind the baseline', f: function (s, h) { return (h.t('A').d === 13 && h.t('C').d === 8 && h.end <= 33); } }
    ],
    ask: [
      { q: 'The project is now 5 days late. What do you do with the baseline (22 April)?', options: [['Take it out of the plan, it\'s out of date', 'It\'s never out of date. It\'s a photo.'], ['Move it to 29 April, then everything\'s fine again', 'Then in three weeks nobody will know that you were late.'], ['Leave it, and show both: agreed on 22 April, forecast 29 April', 'The difference is the information. Rosa can only decide if she can see it.']], answer: 2 }
    ],
    hint: 'The finish in days is shown at the top. 32 was agreed.',
    solution: `days A 13
days C 8
links H = D
days D 6`
  });

  DESK.lab('the-weekly-report', {
    kind: 'doc',
    title: 'Garden café: status on 9 April 2027',
facts: '<b>What you know</b><ul><li>Agreed: opening on 14 May. Your forecast: 18 May. Last week it was 16 May.</li><li>Finished this week: windows fitted and tested, water connected.</li><li>The floor is delayed because the first delivery was broken. New tiles come on 14 April.</li><li>A second painter for three days ($900) would bring back the four days. For that, you need Rosa\'s yes by Tuesday, 13 April.</li><li>Money: $58,200 spent, forecast $88,900 of $90,000.</li></ul>',
parts: [
  { id: 'light', label: 'Traffic light, with half a sentence of reason', rows: 1, need: [[['amber', 'yellow', 'red'], 'Not green: the date is in danger'], [{ min: 4 }, 'With a reason']] },
  { id: 'where', label: 'Where do we stand? Date and money', rows: 2, need: [[['14 may'], 'What was agreed'], [['18 may'], 'The forecast'], [['16 may', 'last week', 'two days later', 'getting later', 'worse'], 'The trend'], [{ money: true }, 'The money']] },
  { id: 'done', label: 'What is finished?', rows: 1, need: [[['window', 'windows'], 'The windows'], [['water'], 'The water']] },
  { id: 'need', label: 'What do I need from you, and by when?', rows: 2, need: [[['painter'], 'The second painter'], [['900'], 'What it costs'], [['13 april', 'tuesday'], 'By when'], [['14 may', 'four days', '4 days', 'on time'], 'What it brings']] }
],
check: ['Would Rosa understand it in one minute, on her phone?', 'Is there anything in it that she doesn\'t need?'],
    solution: `light: Amber: the opening is in danger, but there is a way.
where: Agreed 14 May, forecast 18 May (last week 16 May, so it is getting later). Money: $58,200 spent, forecast $88,900 of $90,000.
done: The windows are in and tested. Water is connected.
need: Please a yes by Tuesday, 13 April, to a second painter for three days ($900). With that we open on 14 May after all.`
  });

  DESK.lab('clear-the-log', {
    kind: 'board',
    cards: `L1 | Tiles delivered broken | task | - | Open | | due=14 April; text=Tom has ordered new ones and is keeping an eye on it.
L2 | Windows don't close | task | - | Open | Lee | due=2 April; text=Repaired and tested on 6 April.
L3 | Broken tiles | task | - | Open | Tom | due=asap; text=Same as L1.
L4 | Price for the sign is unclear | task | - | Open | | due=20 April; text=Tess asks the printer.
L5 | Key for the electricity box missing | task | - | Open | Lee | due=8 April; text=Found. It was in Lee's jacket.
L6 | Neighbour complains about noise | task | - | Open | | due=12 April; text=Tom goes over with cake.`,
    columns: 'Open | Closed', can: ['move', 'edit', 'remove'], fields: [['who', ['', 'Tom', 'Tess', 'Lee', 'Rosa']]], extra: ['due'],
    goals: [
      { t: 'What\'s been done is closed', f: function (s, h) { return (['L2','L5'].every(i => h.has(i) && h.col(i) === 'Closed')); } },
      { t: 'The double entry is gone', f: function (s, h) { return (!h.has('L3') && h.has('L1')); } },
      { t: 'Every open entry has the right name', f: function (s, h) { return (h.card('L1').who === 'Tom' && h.card('L4').who === 'Tess' && h.card('L6').who === 'Tom'); } }
    ],
    ask: [
      { q: 'How do you prevent it from growing wild again?', options: [['Only you may write in it', 'Then nobody will tell you anything any more.'], ['With a better tool', 'It\'ll grow wild there, too, only in colour.'], ['Ten minutes every Friday: every open entry aloud, "finished, new date or decision?"', 'A list lives because somebody looks at it.']], answer: 2 }
    ],
    hint: 'Click on a card to open it, and set who looks after it.',
    solution: `move L2 to Closed
move L5 to Closed
remove L3
who L1 = Tom
who L4 = Tess
who L6 = Tom`
  });

  DESK.lab('the-new-law', {
    kind: 'sim',
    meters: { days: ['Days until ready', 21, '', 0, 40], money: ['Money left', 2800, '', 0, 4000, '$'], trust: ['Rosa\'s trust', 60] },
scenes: {
  a: { t: 'Monday, 9:00', p: 'The letter is lying in front of you. Tom: "We\'ll just do it quickly, I\'ll make the ramp longer." What do you say?', who: 'Tom', c: [
    { a: '"Good, go ahead."', e: 'days+4 money-900 trust-15', f: 'quick', r: 'On Wednesday it stands. It now ends in the middle of the flower bed, and Rosa hears about it from the gardener.' },
    { a: '"Wait an hour. What exactly does it say, and what depends on it?"', e: 'trust+5', f: 'look', r: 'Slope at most 6%. That means 5 metres instead of 3. The path, the flower bed and the drain depend on it.' },
    { a: '"That surely doesn\'t apply to us."', e: 'days+7 trust-10', r: 'It does. A week later a lady from the authority says so.' } ] },
  b: { t: 'Monday, 14:00', p: 'What do you bring to Rosa?', c: [
    { a: '"We\'ve got a problem."', e: 'trust-10', r: '"And?" She waits. You do, too.' },
    { a: 'Three ways: longer ramp ($1,500, 5 days); ramp with a turn ($1,900, 3 days, flower bed stays); a hired one until June ($400, 0 days, then build in peace).', e: 'trust+20', f: 'opt', r: '"The third. And in June properly, with the turn." It took four minutes.' },
    { a: 'The finished solution: longer ramp, $1,500.', e: 'trust-5 money-1500 days+5', r: '"And my flower bed?" You hadn\'t thought of that.' } ] },
  c: { t: 'Tuesday', p: 'Before you hire it: what do you check?', c: [
    { a: 'Nothing, time is short.', e: 'money-400', later: [1, 'days+4 trust-10', 'The hired ramp wasn\'t approved for public buildings. Start again.'], r: 'Ordered.' },
    { a: 'Call the authority: "Is a hired ramp allowed for six weeks?" And get it in writing.', e: 'money-400 days+0 trust+10', r: '"Yes, if it has handrails on both sides." The one in the catalogue has none. A different model, the same price.' } ] },
  d: { t: 'Wednesday', p: 'Decided and ordered. What\'s still missing?', c: [
    { a: 'Nothing. On to the next thing!', e: 'trust-5', r: 'In June, somebody asks: "Why is there $1,900 for a ramp here?"' },
    { a: 'Update plan and budget, five lines in the decision log, a message to Tom, Tess and Lee. And: which other rules change on 1 May?', e: 'trust+15 days-1', r: 'One: the sign for the emergency exit. Costs $30. Today. On 13 May it would have been a different story.' } ] },
  end: { t: 'Three weeks later' }
},
ends: [
  [function (m) { return m.days <= 21 && m.trust >= 90; }, 'good', 'Opened on time, with a ramp', 'You didn\'t do it at once, and you were faster because of it: understand, options, decision, tell everybody.'],
  [function (m) { return m.days <= 25; }, 'mixed', 'It just about worked', 'The ramp is there. What it cost, and who decided on it, will be a topic later.'],
  [function () { return true; }, 'bad', 'Opening postponed', 'A change nobody looked at has come back three times.']
],
    goals: [
      { t: 'Ready in 21 days or sooner', f: function (s, h) { return (h.over && h.m.days <= 21); } },
      { t: 'Rosa\'s trust: 90 or more', f: function (s, h) { return (h.over && h.m.trust >= 90); } }
    ],
    solution: `2
2
2
2`
  });

  DESK.lab('ten-minutes-with-the-owner', {
    kind: 'sim',
    meters: { time: ['Minutes left', 10, '', 0, 10], dec: ['Decisions', 0, '', 0, 2], trust: ['Trust', 60] },
scenes: {
  a: { t: 'Minute 0', p: 'Rosa looks at the clock. "Go ahead."', who: 'Rosa', c: [
    { a: '"Well, last week we first of all did the windows, and then ..."', e: 'time-4', r: 'She reads a message. You\'re still at Tuesday.' },
    { a: '"I need two decisions today: a painter and the terrace. The painter first."', e: 'time-1 trust+10', r: 'She puts her phone away.' },
    { a: '"Have you read my report?"', e: 'time-2 trust-10', r: 'She hasn\'t. Now it\'s awkward.' } ] },
  b: { t: 'The painter', p: 'How do you present it?', c: [
    { a: '"The painter costs $900."', e: 'time-2', r: '"Nine hundred? What for?" You explain it backwards.' },
    { a: '"With him, we open on the 14th, without him on the 18th. The festival is on the 15th. He costs $900, that\'s in the contingency. I recommend it."', e: 'time-1 dec+1 trust+10', r: '"Do it." Forty seconds.' },
    { a: '"What do you think, should we get a second painter?"', e: 'time-3', r: '"I don\'t know. You\'re the one who knows about this."' } ] },
  c: { t: 'The terrace', p: 'Rosa: "I want the terrace now!" You know: that costs $4,000 and two weeks.', who: 'Rosa', c: [
    { a: '"That won\'t work."', e: 'time-2 trust-10', r: '"Why not?" Now you\'re defending yourself.' },
    { a: '"Then we\'d open on 28 May, after the festival, and we\'d be $3,000 over. In autumn, it\'d cost the same, and you could pay for it from the summer takings. What\'s more important to you, the festival or the terrace?"', e: 'time-2 dec+1 trust+10', r: 'She\'s silent for three seconds. "The festival. Autumn, then."' },
    { a: '"We could think about it."', e: 'time-3', r: '"Yes, let\'s think about it." Until when? By whom?' } ] },
  d: { t: 'Nearly over', p: 'She\'s standing up already. What do you say?', c: [
    { a: '"Thank you, have a nice day!"', e: 'trust-5', r: 'In the evening she writes: "What did we say about the terrace?"' },
    { a: '"So: painter yes, from Monday. Terrace in autumn. You\'ll have it in writing in ten minutes."', e: 'trust+15', r: '"I wish everybody were like that," she says in the doorway.' },
    { a: '"Oh, and one more thing: the lamps ..."', e: 'time-3 trust-10', r: 'She\'s already in the car park.' } ] },
  end: { t: 'In the car park' }
},
ends: [
  [function (m) { return m.dec >= 2 && m.trust >= 90; }, 'good', 'Two decisions, with time to spare', 'Decision first, consequences in one sentence, a recommendation, and at the end a sentence that both have heard.'],
  [function (m) { return m.dec >= 1; }, 'mixed', 'One of two', 'You\'ll come again for the other one. She\'ll have an appointment.'],
  [function () { return true; }, 'bad', 'A nice chat', 'She knows what you did. You don\'t know what to do.']
],
    goals: [
      { t: 'Both decisions made', f: function (s, h) { return (h.over && h.m.dec === 2); } },
      { t: 'Trust: 90 or more', f: function (s, h) { return (h.over && h.m.trust >= 90); } }
    ],
    solution: `2
2
2
2`
  });

  DESK.lab('take-over-in-week-14', {
    kind: 'sim',
    meters: { real: ['Really finished', 30], trust: ['Rosa\'s trust', 30], team: ['Strength of the team', 30] },
scenes: {
  a: { t: 'Monday', p: 'The report says "90% finished". Rosa: "When can we open?" What do you say?', who: 'Rosa', c: [
    { a: '"In two weeks."', e: 'trust+15', later: [3, 'trust-35', 'The two weeks are over.'], r: 'She\'s relieved. You feel sick.' },
    { a: '"I don\'t know yet. On Thursday at ten I\'ll tell you what\'s really there, and what\'s possible."', e: 'trust+10', f: 'thu', r: '"Thursday. At ten." She writes it down. You\'ve got a first promise that you can keep.' },
    { a: '"That\'s the fault of the person before me."', e: 'trust-15 team-10', r: 'His friends are sitting in the next room.' } ] },
  b: { t: 'Tuesday', p: 'You stop new work for two days. What do you do with them?', c: [
    { a: 'Have everybody write a detailed report.', e: 'team-15', r: 'Eleven reports. All of them say: 90%.' },
    { a: 'Go through it with the team: "Show me." And 20 minutes with everyone alone.', e: 'real+10 team+20', r: 'Of 20 functions, 9 really work. And three people independently say: "The payment. Nobody dares to touch it."' },
    { a: 'Work on Saturdays from now on.', e: 'real+5 team-25', r: 'They\'ve been doing that for seven weeks.' } ] },
  c: { t: 'Thursday, 10:00', p: 'What do you tell Rosa?', c: [
    { a: '"9 of 20 work. For everything: 9 more weeks. Or: ordering and collecting without payment in 3 weeks, and then every two weeks something new."', e: 'trust+25', f: 'cut', r: 'It\'s quiet for a long time. "Nine? They told me ninety percent." Then: "Three weeks. Without payment. Do it."' },
    { a: '"It\'s difficult, but we\'ll manage it."', e: 'trust-15', r: 'She\'s heard that before. Word for word.' },
    { a: '"Give me four more people."', e: 'trust-5 team-10 real-5', r: 'They come. The two best now explain to them for three weeks how everything works.' } ] },
  d: { t: 'Week 16', p: 'The team works on the small version. A first piece is ready: customers can see the plants of the third shop.', c: [
    { a: 'Wait until everything\'s finished, then show it.', e: 'real+15', r: 'For Rosa, it\'s two weeks of silence again.' },
    { a: 'Put it live today, and Mina shows it to Rosa herself.', e: 'real+20 trust+20 team+25', r: '"It works?" Rosa taps on a fern. "It works." Mina goes back to the others, and her step is a different one.' } ] },
  e: { t: 'Week 17', p: 'It\'s live, on the day you promised. Three customers have already ordered. What now?', c: [
    { a: 'Full speed ahead with the payment!', e: 'real+10 team-10', r: 'The old mistakes are coming along, too.' },
    { a: 'First a retro: "What let it get so far, and how will we notice earlier next time?" Then the payment, in small steps.', e: 'real+15 team+20 trust+10', r: '"We said ninety because nobody wanted to hear nine." From now on, on Fridays: show, don\'t tell.' } ] },
  end: { t: 'Week 18' }
},
ends: [
  [function (m) { return m.real >= 70 && m.trust >= 85 && m.team >= 75; }, 'good', 'Back on its feet', 'You stopped, looked, cut, agreed anew, and delivered something small on the promised day. After that, everybody believed you.'],
  [function (m) { return m.trust >= 45; }, 'mixed', 'Still alive', 'It\'s moving again. But something about the old pattern is still there.'],
  [function () { return true; }, 'bad', 'Week 14, once again', 'New name on the door, the same sentences. The next person will take over in week 22.']
],
    goals: [
      { t: 'Really finished: 70 or more', f: function (s, h) { return (h.over && h.m.real >= 70); } },
      { t: 'Rosa\'s trust 85 or more, strength of the team 75 or more', f: function (s, h) { return (h.over && h.m.trust >= 85 && h.m.team >= 75); } }
    ],
    hint: 'First only promise what you can keep: a day on which you\'ll know more.',
    solution: `2
2
1
2
2`
  });
})();
