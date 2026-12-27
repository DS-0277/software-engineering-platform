window.LESSONS.push({
  id: 'about-to-leave',
  title: 'Who is about to leave?',
  summary: 'Early signs, simple rules, checking that a rule works.',
  sections: [
    {
      heading: 'Seeing it earlier',
      html: `
<p>When somebody has cancelled, it is too late. But most people leave quietly first: they no longer look into their account, put a box on hold, open no more mail. Such <b>early signs</b> can be found in old data:</p>
<ol><li>Take the subscribers on 1 June, with what was known about them <b>on that day</b>.</li><li>Look at who left in June.</li><li>Compare: in what did the two groups differ <b>before</b>?</li><li>Make a simple rule of it. "Not seen for more than 30 days."</li><li><b>Test it on another month.</b></li></ol>
`
    },
    {
      heading: 'Two kinds of mistakes',
      html: `
<div class="tbl"><table><tr><th></th><th>left</th><th>stayed</th></tr><tr><td>light on</td><td>caught</td><td><b>false alarm</b></td></tr><tr><td>light off</td><td><b>missed</b></td><td>rightly left alone</td></tr></table></div>
<ul><li><b>Precision</b>: of those with a light, how many really left? If it is low, you annoy many people.</li><li><b>Recall</b>: of those who left, how many had a light? If it is low, you overlook many.</li></ul>
<p>You can't have both. A stricter limit makes the alarms more precise and lets more people slip through. What is worse? If the reaction is a friendly mail, false alarms cost nothing. If it is a voucher for $20, they do.</p>
`
    },
    {
      heading: 'Looking into the future by mistake',
      html: `
<p>The most common mistake with such rules: a sign that only exists <b>because</b> somebody has left. "All who leave have called the hotline", of course, that is where one cancels. This is called a <b>leak</b>. Ask for each sign: did we know this on 1 June?</p>
<p>And a prediction isn't a reason. Silence doesn't cause anyone to leave. Whoever forces people to log in hasn't kept anybody.</p>
`,
      tip: 'A rule that everyone understands ("silent for 30 days") often beats a complicated model, because somebody really uses it. Models come in the Data Science course.'
    }
  ],
  exercises: [
    {
      id: 'about-to-leave-1',
      title: 'Two rules against each other',
      instructions: `<p>240 subscribers, 28 left in June. Rule A: silent for at least 30 days. Rule B: silent for at least 30 days <b>and</b> at least one box on hold.</p>
<ol><li><code>B6:C6</code>: precision. <code>B7:C7</code>: recall.</li><li><code>B8:C8</code>: cost if everyone with a light gets a voucher of $5 (<code>B10</code>).</li><li><code>B9:C9</code>: cost per person caught.</li></ol>`,
      kind: 'sheet',
      sheet: ` | Rule A | Rule B
Lights on | 39 | 25
Of these, left | 24 | 19
Left in total | 28 | 28
.
Precision |
Recall |
Cost of the vouchers |
Cost per person caught |
Voucher | 5
!format B6:C7 0%
!format B8:C8 0
!format B9:C9 0.00
!width A 210
!input B6:C9`,
      goals: [
      { t: 'Precision', f: function (s, h) { return (h.is('B6', '=B3/B2') && h.is('C6', '=C3/C2')); } },
      { t: 'Recall', f: function (s, h) { return (h.is('B7', '=B3/B4') && h.is('C7', '=C3/C4')); } },
      { t: 'Cost', f: function (s, h) { return (h.is('B8', '=B2*B10') && h.is('C8', '=C2*B10') && h.is('B9', '=B2*B10/B3') && h.is('C9', '=C2*B10/C3')); } }
    ],
      ask: [
      { q: 'Which rule do you choose if instead of a voucher only a friendly mail is sent?', options: [['Rule A: it catches 5 more, and 15 false alarms do no harm', 'The reaction decides which mistake is worse.'], ['Rule B, it is more precise', 'That matters if each alarm costs something.'], ['Neither, both make mistakes', 'Without a rule, you catch nobody.']], answer: 0 }
    ],
      solution: `B6: =B3/B2
C6: =C3/C2
B7: =B3/B4
C7: =C3/C4
B8: =B2*$B$10
C8: =C2*$B$10
B9: =B8/B3
C9: =C8/C3`
    },
    {
      id: 'about-to-leave-2',
      title: 'Known on 1 June, or a leak?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Usable', 'Leak'],
      items: [
      { text: 'Days since the last visit to the account, on 1 June', bucket: 'Usable', why: 'Known on that day.' },
      { text: 'Number of mails with the subject "confirmation of cancellation"', bucket: 'Leak', why: 'They only exist because of the leaving.' },
      { text: 'Boxes put on hold between January and May', bucket: 'Usable', why: 'All before 1 June.' },
      { text: 'Total number of boxes received until December 2026', bucket: 'Leak', why: 'Lies in the future.' },
      { text: 'Channel through which the person came', bucket: 'Usable', why: 'Has been fixed since the first day.' },
      { text: 'Account closed: yes or no', bucket: 'Leak', why: 'That is the result itself.' }
    ]
    },
    {
      id: 'about-to-leave-3',
      title: '99% right',
      instructions: `<p>A colleague's rule is "99% right": of 10,000 customers, 100 leave every month, and the rule says for everybody "stays". What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It has a recall of 0%. With rare events, "share of right answers" is useless', why: 'Always look at precision and recall for the rare group.' },
      { text: '99% is too little', why: 'Even 99.9% could be useless.' },
      { text: 'One should ask more customers', why: 'The rule doesn\'t get better by that.' },
      { text: 'Excellent', why: 'It hasn\'t found a single one.' }
    ],
      answer: 0,
      explain: 'If something is rare, the lazy rule "never" is nearly always right.'
    }
  ],
  quiz: [
    { q: 'Precision is ...', options: ['the share of real cases among all alarms', 'the share of all cases that were caught', 'the share of right answers', 'the number of alarms'], answer: 0, explain: 'The second one is recall.' },
    { q: 'The rule catches more people if you lower the limit. What does this cost?', options: ['Nothing', 'More false alarms, so lower precision', 'Lower recall', 'More data'], answer: 1, explain: 'You only move along between the two mistakes.' },
    { q: '"Everyone who cancelled had called before." Why is this no good sign?', options: ['Too few calls', 'The call is the cancellation itself: a leak', 'Phones are out of date', 'It is a good sign'], answer: 1, explain: 'Ask what was known before.' }
  ],
  project:
  {
    id: 'about-to-leave-p',
    title: 'Does the sign hold for channels?',
    instructions: `<p>Another sign that is known from the first day: the channel. One row per <code>channel</code> with <code>subscriptions</code> (started up to <code>2026-04-01</code>), <code>left_90</code> (ended within 90 days after the start) and <code>rate</code> (percent, whole number). Sorted by rate, highest first.</p>`,
    kind: 'sql',
    start: "SELECT c.channel, s.started, s.ended,\n       JULIANDAY(s.ended) - JULIANDAY(s.started) AS days\nFROM subscriptions AS s\nJOIN customers AS c ON c.customer_id = s.customer_id\nLIMIT 10;", tables: ['subscriptions', 'customers'], chart: { type: 'bar', x: 'channel', y: 'rate' },
    goals: [
    { t: 'Early leavers per channel', sql: `SELECT c.channel,
       COUNT(*) AS subscriptions,
       SUM(CASE WHEN JULIANDAY(s.ended) - JULIANDAY(s.started) <= 90 THEN 1 ELSE 0 END) AS left_90,
       CAST(ROUND(100.0 * SUM(CASE WHEN JULIANDAY(s.ended) - JULIANDAY(s.started) <= 90 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS rate
FROM subscriptions AS s
JOIN customers AS c ON c.customer_id = s.customer_id
WHERE s.started <= '2026-04-01'
GROUP BY c.channel
ORDER BY 1.0 * SUM(CASE WHEN JULIANDAY(s.ended) - JULIANDAY(s.started) <= 90 THEN 1 ELSE 0 END) / COUNT(*) DESC;`, ordered: true }
  ],
    ask: [
    { q: 'Why are only subscriptions counted that started up to 1 April?', options: [['Whoever started later hasn\'t had 90 days yet. They would make the rate look too good', 'Everyone must have had the same chance to leave.'], ['Because of the season', 'A good thought, but not the reason here.'], ['The others are too few', 'There are nearly a hundred of them.']], answer: 0 }
  ],
    hint: '<code>JULIANDAY(ended) - JULIANDAY(started) &lt;= 90</code> isn\'t true for <code>NULL</code>, so running ones aren\'t counted.',
    solution: `SELECT c.channel,
       COUNT(*) AS subscriptions,
       SUM(CASE WHEN JULIANDAY(s.ended) - JULIANDAY(s.started) <= 90 THEN 1 ELSE 0 END) AS left_90,
       CAST(ROUND(100.0 * SUM(CASE WHEN JULIANDAY(s.ended) - JULIANDAY(s.started) <= 90 THEN 1 ELSE 0 END) / COUNT(*)) AS INTEGER) AS rate
FROM subscriptions AS s
JOIN customers AS c ON c.customer_id = s.customer_id
WHERE s.started <= '2026-04-01'
GROUP BY c.channel
ORDER BY 1.0 * SUM(CASE WHEN JULIANDAY(s.ended) - JULIANDAY(s.started) <= 90 THEN 1 ELSE 0 END) / COUNT(*) DESC;`
  }
});
