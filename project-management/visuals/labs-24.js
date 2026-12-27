/* Tools inside the lessons of chapter 24 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('change-the-number', {
    kind: 'sim',
    meters: { honest: ['Honesty', 100], job: ['Relationship with your boss', 60], safe: ['Safety for the company', 50] },
scenes: {
  a: { t: '17:20', p: '"The café\'s going to cost $94,000. Write $89,000 in there. It\'s only for the bank, and next month we\'ll have made up for it anyway." What do you do?', who: 'Mr Falk', c: [
    { a: 'Change it. He\'s the boss.', e: 'honest-60 job+15 safe-20', f: 'fake', r: 'It\'s one digit. You sleep badly.' },
    { a: '"I can\'t write that, it isn\'t true. What are you worried about with the bank?"', e: 'job-5 safe+10', f: 'ask', r: 'He sits down. "That they\'ll say no if we\'re over budget."' },
    { a: '"That\'s fraud! I\'m going to Rosa!"', e: 'job-40 safe+10', r: 'You\'re right about it. But now he\'s fighting you instead of the problem.' } ] },
  b: { t: '17:30', p: 'What now?', c: [
    { a: 'Leave out the number, and write "within the planned range".', e: 'honest-35 safe-10', f: 'fog', r: 'Not a lie. But written so that the bank believes something untrue.' },
    { a: 'Write the true number, with the reason ($4,000 for tiles and overtime), and what you\'re doing about it (shelf wall in autumn, saves $4,300).', e: 'safe+25 job+10', r: '"That actually doesn\'t look so bad," says Mr Falk. "It looks as if we\'ve got it under control." You have.' },
    { a: '"Then write it yourself."', e: 'honest-10 job-10 safe-15', r: 'He does so. You know about it.' } ] },
  c: { t: '18:10', p: 'He hesitates: "And if the bank says no after all? Then it was your number."', who: 'Mr Falk', c: [
    { a: '"Then we\'d still rather have a no than a loan based on a wrong number. If they notice it later, they can demand everything back at once."', e: 'safe+20 job+10', r: 'He\'s silent. "Good. I\'ll come along tomorrow and explain it myself."' },
    { a: '"All right, then $91,000."', e: 'honest-40 safe-10', r: 'Half a lie. It\'s called a compromise, but it\'s the wrong topic for one.' },
    { a: '"Not my problem."', e: 'job-20', r: 'It is, though.' } ] },
  d: { t: '18:30', p: 'You\'re alone. What else do you do?', c: [
    { a: 'Nothing. Go home.', e: 'safe-5', r: 'Fair enough. But next time, the next person will sit here alone.' },
    { a: 'Note down briefly what was agreed, and suggest to him: reports to the bank are always read by a second person.', e: 'safe+15 job+5', r: '"Good idea," he says the next day. "Then nobody will ask me for something like that either."' },
    { a: 'Tell the team about it over lunch.', e: 'job-25', r: 'It\'s a good story. For everybody except you and him.' } ] },
  end: { t: 'Wednesday' }
},
ends: [
  [function (m) { return m.honest >= 95 && m.job >= 70 && m.safe >= 90; }, 'good', 'The bank says yes', '"We know about building cafés," says the lady from the bank. "The ones who are never over budget are the ones that worry us."'],
  [function (m) { return m.honest >= 60; }, 'mixed', 'Clean, but bumpy', 'You didn\'t lie. The path there could have been easier for everybody.'],
  [function () { return true; }, 'bad', 'One digit', 'The bank pays. In August it asks for the invoices. Then it\'s no longer about $5,000, but about whether anybody believes you.']
],
    goals: [
      { t: 'Honesty: 95 or more', f: function (s, h) { return (h.over && h.m.honest >= 95); } },
      { t: 'The relationship with your boss is better than before (70 or more), and the company\'s safer (90 or more)', f: function (s, h) { return (h.over && h.m.job >= 70 && h.m.safe >= 90); } }
    ],
    hint: 'Say no to the lie and yes to the person: ask what they\'re worried about.',
    solution: `2
2
1
2`
  });
})();
