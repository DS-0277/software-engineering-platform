window.LESSONS.push({
  id: 'doubt-bad-news',
  title: 'Doubt and bad news',
  summary: 'Saying how sure you are, unwelcome results, correcting your own mistake.',
  sections: [
    {
      heading: 'How sure are you?',
      html: `
<p>A result without a statement about its certainty is only half a result. But "p = 0.03" doesn't help Rosa, and "it might, under certain circumstances, possibly" doesn't either. Say it in plain words, with a reason:</p>
<div class="tbl"><table><tr><th>Instead of</th><th>Better</th></tr><tr><td>The forecast is 19,000.</td><td>Between 17,500 and 20,500. I would plan with 19,000.</td></tr><tr><td>The data suggests that possibly...</td><td>I am quite sure, because three sources say the same.</td></tr><tr><td>It is proven that...</td><td>It fits very well with the roadworks. I can't rule out something else, but have found nothing.</td></tr></table></div>
<p>Three levels are enough for most purposes: <b>sure</b> (checked with a second source), <b>likely</b> (fits, other explanations examined), <b>a guess</b> (one hint). And say <b>what would change your mind</b>: "If July is weak again, I was wrong about the roadworks."</p>
`
    },
    {
      heading: 'Bad news',
      html: `
<p>The number isn't what somebody hoped for. The campaign brought nothing, the shop makes a loss.</p>
<ol><li><b>Early.</b> Bad news doesn't get better with time. Better a "something looks odd, I'm checking" today than a certainty in two weeks.</li><li><b>In person first</b>, with the one it concerns. Then the rest.</li><li><b>Straight out.</b> No three sentences of wrapping. "The test showed no difference."</li><li><b>The matter, not the person.</b> "The mail brought no additional orders", not "your mail was a failure".</li><li><b>And then?</b> What did we learn, what is the next step.</li></ol>
<p>And don't sweeten: "no significant decrease could be ruled out" is a hiding place, not an answer.</p>
`
    },
    {
      heading: 'Your own mistake',
      html: `
<p>It will happen to you. A join doubled the rows, and the number in Rosa's hands is 9% too high. The rule is simple and uncomfortable: <b>report it yourself, at once, to everyone who got the number.</b></p>
<ol><li>What was wrong, and what is right. Both numbers.</li><li>What changes about the decision. If nothing: say that, too.</li><li>How it happened, in one sentence.</li><li>What will prevent it in the future.</li></ol>
<p>One apology is enough. Nobody expects that you never make mistakes. But everyone remembers whether they heard it from you or found it by themselves.</p>
`,
      tip: 'Write "corrected on 3 July, was 48,900 before" into the report itself. A number that changes silently destroys more trust than the mistake.'
    }
  ],
  exercises: [
    {
      id: 'doubt-bad-news-1',
      title: 'How wrong was it?',
      instructions: `<p>In your report, you counted some orders twice. Cell by cell, work out what you write in the correction.</p>
<ol><li><b>D2 to D5</b>: the right sales minus the reported ones</li><li><b>E2 to E5</b>: this difference as a share of the <b>right</b> value, as a percentage</li><li><b>B7</b> and <b>C7</b>: the totals of both columns, <b>E7</b>: by what percentage the total was too high</li><li><b>B9</b>: the shop with the largest deviation, by formula</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | Reported | Right | Difference | Too high by
Harbour Street | 5698 | 5698 | . | .
Mill Lane | 4076 | 4076 | . | .
Station Road | 2962 | 2962 | . | .
Online | 6806 | 5079 | . | .
.
Total | . | . | . | .
.
Largest deviation | .
!format B2:D7 $#,##0
!format E2:E7 0.0%
!input D2:E5
!input B7:C7
!input E7
!input B9
!width A 150`,
      goals: [
      { t: 'The differences are right', f: function (s, h) { return ([0, 0, 0, -1727].every((x, i) => h.v('D' + (i + 2)) === x && h.f('D' + (i + 2)))); } },
      { t: 'The deviation refers to the right value', f: function (s, h) { return (Math.abs(h.v('E5') - 1727 / 5079) < 0.0005 && h.v('E2') === 0); } },
      { t: 'The totals, and by how much too high', f: function (s, h) { return (h.v('B7') === 19542 && h.v('C7') === 17815 && Math.abs(h.v('E7') - 1727 / 17815) < 0.0005); } },
      { t: 'The shop is found by a formula', f: function (s, h) { return (h.v('B9') === 'Online' && !!h.f('B9')); } }
    ],
      ask: [
      { q: 'Which sentence belongs in the correction?', options: [['"Online was reported 34% too high: 5,079 is right, not 6,806. The three shops are unchanged."', 'Both numbers, and what stays.'], ['"The database had a problem."', 'You had the problem.'], ['"There were small deviations."', 'How small? Nobody can do anything with this.']], answer: 0 }
    ],
      hint: 'In E2: <code>(B2-C2)/C2</code>. For the name: <code>INDEX(A2:A5, MATCH(MAX(E2:E5), E2:E5, 0))</code>',
      solution: `D2: =C2-B2
fill D2 to D3:D5
E2: =(B2-C2)/C2
fill E2 to E3:E5
B7: =SUM(B2:B5)
C7: =SUM(C2:C5)
E7: =(B7-C7)/C7
B9: =INDEX(A2:A5,MATCH(MAX(E2:E5),E2:E5,0))`
    },
    {
      id: 'doubt-bad-news-2',
      title: 'An unwelcome result',
      instructions: `<p>Ida spent four weeks on a campaign. Your analysis: no effect. The team meeting is tomorrow at 10. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write "slightly positive tendency"', why: 'That would be a lie with a tie.' },
      { text: 'Leave it out of the slides', why: 'Then the next campaign is planned in the same way.' },
      { text: 'Say it in the meeting, everyone should hear it at the same time', why: 'Ida stands there without a chance to think.' },
      { text: 'Call Ida today, show her the numbers, and ask what you may have overlooked', why: 'Perhaps she knows something. And tomorrow she can present it herself.' }
    ],
      answer: 3,
      explain: 'In person first, early, and straight out.'
    }
  ],
  quiz: [
    { q: 'How do you say best how sure you are?', options: ['"p < 0.05"', 'In plain words, with a reason and a range', 'Not at all', '"One hundred per cent"'], answer: 1, explain: 'And with what would change your mind.' },
    { q: 'You find a mistake in a report that was sent last week. And?', options: ['Correct it silently in the file', 'Wait whether somebody notices', 'Tell everyone who got it: wrong and right number, and what it changes', 'Delete the report'], answer: 2, explain: 'Better they hear it from you.' },
    { q: 'Who hears bad news first?', options: ['Everyone at the same time', 'The one it concerns, in person', 'The boss of the boss', 'Nobody'], answer: 1, explain: 'Early, in person, straight out.' }
  ],
  project:
  {
    id: 'doubt-bad-news-p',
    title: 'The correction',
    instructions: `<p>Yesterday, you sent this mail to Rosa, Tess and Milo: "In June we made $19,500." Rosa already told the bank. Today you notice: cancelled orders and some duplicates were counted. The right number is $17,800. The target was $17,900.</p>
<p>Write the correction.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Subject', placeholder: '...', rows: 4 }, { label: 'The mail', placeholder: '...', rows: 4 }, { label: 'Whom do you call as well?', placeholder: '...', rows: 4 }],
    checklist: ['The right and the wrong number are both in the first two sentences', 'It says that the target was narrowly missed, not reached', 'The cause fits in one sentence', 'There is something that prevents it next time', 'One apology, not five'],
    model: `<p><b>Subject:</b> Correction: June sales are $17,800, not $19,500</p>
<p>Hello Rosa, Tess and Milo,</p>
<p>the number I sent you yesterday was wrong. In June, we made <b>$17,800</b>, not $19,500. So we narrowly missed the target of $17,900, instead of beating it clearly.</p>
<p>I had counted cancelled orders and some duplicates. The numbers of the months before are right, I checked them this morning. I'm sorry.</p>
<p>From now on, I compare each total with the till before I send it.</p>
<p><b>Call:</b> Rosa, at once, before the mail. She has to tell the bank.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
