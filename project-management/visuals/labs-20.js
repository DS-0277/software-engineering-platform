/* Tools inside the lessons of chapter 20 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('borrowed-people', {
    kind: 'sim',
    meters: { work: ['Progress', 20], trust: ['Trust', 40], boss: ['Goodwill of his boss', 50] },
scenes: {
  a: { t: 'Monday', p: 'On Friday, Lee said he would come on Thursday. Now you hear from others that he\'s been sent to a different site. What do you do first?', c: [
    { a: 'Call his boss and complain.', e: 'boss-20 trust-20', r: '"He can\'t split himself in two." Lee hears about it in the afternoon.' },
    { a: 'Call Lee: "I hear you\'ve been moved. What\'s happened, and what would work for you?"', e: 'trust+20', f: 'talk', r: '"A water pipe has burst at the school. I could come on Wednesday evening, if the material\'s there."' },
    { a: 'Write an e-mail to everybody with the word "commitment".', e: 'trust-25 boss-10', r: 'Everybody has read it. Nobody has answered.' } ] },
  b: { t: 'Tuesday', p: 'What would make his work easier?', c: [
    { a: 'Send him the full plan of the building, 34 pages.', e: 'work+5', r: 'He opens it on his phone. And closes it again.' },
    { a: 'Mark the six sockets on the wall, have the material delivered, clear the way, put a parking place aside.', e: 'work+15 trust+15', r: 'With this, two hours of searching are gone.' },
    { a: 'Offer to pay him something privately.', e: 'boss-30 trust-10', r: 'You\'ve just brought him into an awkward position with his boss.' } ] },
  c: { t: 'Wednesday, 18:00', p: 'Lee is there. He sees that the cable runs through a damp wall. "That\'s not allowed. It has to go round, two hours more."', who: 'Lee', c: [
    { a: '"Rosa will be angry. Can\'t we leave it like that?"', e: 'trust-20 work+20', r: 'He puts down his pliers. "No."' },
    { a: '"Good that you saw it. You decide how. I\'ll tell Rosa."', e: 'trust+20 work+25', r: 'He works until nine. "Usually, I have to fight about something like this."' },
    { a: '"Then come again next week."', e: 'work-5', r: 'Next week he\'s at the school.' } ] },
  d: { t: 'Thursday', p: 'It\'s finished, a day earlier than planned. What do you do?', c: [
    { a: 'Write to Rosa: "I managed to get the electrics finished."', e: 'trust-25', r: 'Rosa forwards it to Lee with "Great!".' },
    { a: 'Write to his boss, copy to Lee: what he did, that he noticed the damp wall, what it saved us.', e: 'trust+20 boss+30', r: '"I hardly ever get mails like that," says the boss. Next time you need Lee, it takes one phone call.' },
    { a: 'Nothing, that\'s his job.', e: 'trust-5', r: 'True. And nobody would have noticed.' } ] },
  end: { t: 'Friday' }
},
ends: [
  [function (m) { return m.work >= 55 && m.trust >= 80; }, 'good', 'He\'ll come again', 'You gave no orders. You asked, prepared, trusted his knowledge, and said thank you in the right place.'],
  [function (m) { return m.work >= 40; }, 'mixed', 'Done, for this time', 'The sockets are in. Next time you\'ll have to begin at the beginning.'],
  [function () { return true; }, 'bad', 'No electrics, no electrician', 'Pressure works once at most, and only with people who can\'t get out of your way.']
],
    goals: [
      { t: 'Progress: 55 or more', f: function (s, h) { return (h.over && h.m.work >= 55); } },
      { t: 'Trust: 80 or more', f: function (s, h) { return (h.over && h.m.trust >= 80); } }
    ],
    solution: `2
2
2
2`
  });

  DESK.lab('two-good-engineers', {
    kind: 'sim',
    meters: { work: ['Progress', 40], rel: ['Working together', 30], days: ['Days', 0, '', 0, 15] },
scenes: {
  a: { t: 'Tuesday', p: 'You notice that they\'re only sending each other mails, with you in copy. What do you do first?', c: [
    { a: 'Wait. They\'re adults.', e: 'days+5 rel-15 work-15', r: 'By the following Tuesday, there are two versions. Both half finished.' },
    { a: 'Talk to each of them separately, 15 minutes: "Explain it to me. What are you worried about?"', e: 'days+1 rel+10', f: 'know', r: 'Mina: "If the network goes down, orders get lost." Sam: "If we build that in, we won\'t make 14 May." They\'re not quarrelling about the same thing.' },
    { a: 'In the team meeting: "What\'s going on with you two?"', e: 'days+1 rel-20', r: '"Nothing," both say. Five others look at the table.' } ] },
  b: { t: 'Wednesday', p: 'All three of you are sitting together. How do you begin?', c: [
    { a: '"Shake hands."', e: 'rel-5 days+1', r: 'They do. It\'s like with children, and they notice it too.' },
    { a: '"Mina, please say what Sam\'s worried about. Until he says: Exactly. Then the other way round."', e: 'rel+25 days+1', r: 'It takes four attempts. On the fourth, Sam says: "Exactly." And his shoulders come down.' },
    { a: '"Who was right last time?"', e: 'rel-20 days+1', r: 'Now they\'re quarrelling about March as well.' } ] },
  c: { t: 'Same day', p: 'Both concerns are on the wall: "No order gets lost" and "Ready by 14 May". What now?', c: [
    { a: 'You decide: Sam\'s version. Time is short.', e: 'work+15 rel-15', r: 'It goes forward. Mina does what\'s written there, and not a bit more.' },
    { a: 'Half and half.', e: 'work+5 rel+5', r: 'Half of the orders are safe. Which half?' },
    { a: '"What would be the smallest thing that does both?"', e: 'work+30 rel+20 days+1', r: 'Mina: "If the tablet simply keeps the order until the network\'s back ... that\'s only a day." Sam: "That\'s something I could test."' } ] },
  d: { t: 'Friday', p: 'It works. Do you leave it at that?', c: [
    { a: 'Yes, luckily it\'s over.', e: '', r: 'In June, the next question of this kind will come.' },
    { a: '"How do we do this next time, before it lasts a week?"', e: 'rel+15 work+5', r: 'They agree: if two disagree after a day, they fetch a third, and by the evening there\'s a decision. It\'s on the door today.' },
    { a: 'Praise Mina, it was her idea.', e: 'rel-15', r: 'Sam goes for lunch alone.' } ] },
  end: { t: 'The following week' }
},
ends: [
  [function (m) { return m.work >= 70 && m.rel >= 80; }, 'good', 'Better than either idea', 'There were two justified concerns, and they fitted into one solution. You just had to make them audible.'],
  [function (m) { return m.work >= 55; }, 'mixed', 'It works', 'The thing is running. Whether the two of them are, we\'ll see in June.'],
  [function () { return true; }, 'bad', 'Two versions', 'Conflicts that nobody touches don\'t go away. They only become more expensive.']
],
    goals: [
      { t: 'Progress: 70 or more', f: function (s, h) { return (h.over && h.m.work >= 70); } },
      { t: 'Working together: 80 or more', f: function (s, h) { return (h.over && h.m.rel >= 80); } }
    ],
    hint: 'First understand each alone, then let them understand each other, then solve it together.',
    solution: `2
2
3
2`
  });

  DESK.lab('borrow-a-designer', {
    kind: 'sim',
    meters: { deal: ['What you get', 0], rel: ['Relationship with Mr Holt', 50], cost: ['What it costs you', 0] },
scenes: {
  a: { t: 'Before the talk', p: 'You\'ve got half an hour. What do you prepare?', c: [
    { a: 'A good list of arguments for why your project is more important.', e: '', r: 'It\'s got nine points. He\'ll have nine too.' },
    { a: 'What you really need, what he could need, and what you\'ll do if he says no.', e: 'deal+10', f: 'batna', r: 'Really needed: the five main screens. Alternative: a freelancer, $1,800, from the 12th. You go in calmly.' },
    { a: 'Nothing, you get along well.', e: '', r: 'That\'s true. Up to now.' } ] },
  b: { t: 'The beginning', p: 'Mr Holt: "Two weeks? Impossible. I need her for the catalogue."', who: 'Mr Holt', c: [
    { a: '"Rosa said the project has priority."', e: 'rel-30 deal+10', r: '"Then Rosa can design the catalogue." He crosses his arms.' },
    { a: '"What exactly do you need her for on the catalogue, and when?"', e: 'rel+15 deal+10', f: 'asked', r: '"The cover and the layout have to go to the printer on the 20th. The other pages ... to be honest, anybody could fill those in."' },
    { a: '"One week, then?"', e: 'deal+10', r: '"Three days." Now you\'re haggling over the orange.' } ] },
  c: { t: 'Looking for options', p: 'You need five screens. He needs a cover and a layout by the 20th, and somebody for the pages.', c: [
    { a: '"Then she\'ll do both, she\'s quick."', e: 'rel-10 deal+20 cost+10', r: 'Yuna hears about it from the corridor. She\'d like to have been asked.' },
    { a: '"What if Yuna does the cover first, until the 9th? Then six days with us. And Noor fills in the pages for you, she\'s got time."', e: 'deal+45 rel+20 cost+15', r: 'He looks at the calendar. "Noor? The one with the festival poster? That would help me more than Yuna, actually."' },
    { a: '"I\'ll pay you $2,000."', e: 'deal+40 cost+50', r: 'He takes it. Next time it\'ll be $3,000.' } ] },
  d: { t: 'At the end', p: 'You agree. How do you close?', c: [
    { a: '"Great, thank you!"', e: 'deal-15', r: 'On the 9th, Yuna\'s still sitting at the catalogue. "I thought we meant the 9th of next month?"' },
    { a: 'Two sentences by mail, straight away: who, from when to when, for what, and what happens if the cover takes longer. And ask Yuna.', e: 'deal+20 rel+10', r: 'Yuna: "Cover until the 9th, and then your screens? With pleasure. Something different at last."' },
    { a: 'Have a contract signed.', e: 'rel-15 deal+10', r: '"Among colleagues?" He signs, but he doesn\'t smile.' } ] },
  end: { t: 'Afterwards' }
},
ends: [
  [function (m) { return m.deal >= 75 && m.rel >= 80 && m.cost <= 20; }, 'good', 'The whole orange, twice', 'You got the screens, he got the cover and somebody for the pages. And next time he\'ll call you.'],
  [function (m) { return m.deal >= 40; }, 'mixed', 'Half an orange', 'You got something. Either it was expensive, or he\'ll remember it.'],
  [function () { return true; }, 'bad', 'No Yuna', 'Two positions met. Nobody asked what they were for.']
],
    goals: [
      { t: 'What you get: 75 or more', f: function (s, h) { return (h.over && h.m.deal >= 75); } },
      { t: 'The relationship is better than before (80 or more), and it cost you little (20 at most)', f: function (s, h) { return (h.over && h.m.rel >= 80 && h.m.cost <= 20); } }
    ],
    solution: `2
2
2
2`
  });
})();
