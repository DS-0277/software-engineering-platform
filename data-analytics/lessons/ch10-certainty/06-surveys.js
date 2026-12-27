window.LESSONS.push({
  id: 'surveys',
  title: 'Reading surveys',
  summary: 'Who answered, how the question was put, scales and response rates.',
  sections: [
    {
      heading: 'Four questions before the result',
      html: `
<p>"78% of our customers are satisfied." Before you pass this on, ask:</p>
<ol><li><b>Who was asked?</b> All, a random sample, or whoever stood there?</li><li><b>Who answered?</b> Of 2,000 e-mails, 90 were answered. The <b>response rate</b> is 4.5%. What do the other 1,910 think?</li><li><b>What exactly was the question?</b> The wording makes a difference of 20 points without any effort.</li><li><b>What are the 78%?</b> "Very satisfied"? Or "very", "rather" and "partly" added together?</li></ol>
`
    },
    {
      heading: 'Questions that push',
      html: `
<div class="tbl"><table><tr><th>Bad</th><th>Problem</th><th>Better</th></tr><tr><td>"How much do you like our <b>friendly</b> service?"</td><td>gives the answer</td><td>"How was the service?"</td></tr><tr><td>"Are our shops clean <b>and</b> well stocked?"</td><td>two questions in one</td><td>ask twice</td></tr><tr><td>"Would you buy organic soil?"</td><td>everybody says yes</td><td>"What did you buy last time?"</td></tr><tr><td>"How often do you water per month?"</td><td>nobody knows</td><td>"When did you last water?"</td></tr><tr><td>"Do you agree that...?"</td><td>people like to agree</td><td>give both sides</td></tr></table></div>
<p>Good questions ask about something that <b>has happened</b>, not about something people would do. They have an answer for everybody, also "I don't know". And they were tried out on three people before.</p>
`
    },
    {
      heading: 'Scales and averages',
      html: `
<p>"4.1 of 5" hides more than it shows. 100 people all giving a 4 and 100 people of whom 75 give a 5 and 25 a 1 end up nearly the same. In the first case all is well. In the second, one in four is furious.</p>
<p>So show the <b>distribution</b>: how many gave which answer? For a single number, take the share of the top two ("4 or 5"), and always say that you did.</p>
`,
      tip: 'Compare a survey rather with the same survey half a year ago than with an ideal. Its mistakes are similar both times, so the change is often worth more than the value.'
    }
  ],
  exercises: [
    {
      id: 'surveys-1',
      title: 'What is behind 3.7?',
      instructions: `<p>Two shops asked their customers for a rating from 1 to 5. Both have nearly the same average.</p>
<ol><li><code>D2</code> and <code>D3</code> below the table (cells <code>B8</code> and <code>C8</code>): the average, weighted with the number of answers.</li><li><code>B9:C9</code>: the share of those who gave a <b>4 or 5</b>.</li><li><code>B10:C10</code>: the share of those who gave a <b>1</b>.</li><li><code>B11:C11</code>: the response rate. Mill Lane asked 400 customers, Harbour Street 1,500.</li></ol>`,
      kind: 'sheet',
      sheet: `Stars | Mill Lane | Harbour Street
1 | 3 | 28
2 | 8 | 5
3 | 38 | 7
4 | 46 | 12
5 | 15 | 58
Answers | =SUM(B2:B6) | =SUM(C2:C6)
Average
4 or 5 stars
1 star
Response rate
!format B8:C8 0.00
!format B9:C11 0%
!width A 150
!width C 130
!input B8:C11`,
      goals: [
      { t: 'The two averages', f: function (s, h) { return (h.is('B8', '=SUMPRODUCT(A2:A6,B2:B6)/SUM(B2:B6)') && h.is('C8', '=SUMPRODUCT(A2:A6,C2:C6)/SUM(C2:C6)')); } },
      { t: 'The share of 4 and 5 stars', f: function (s, h) { return (h.is('B9', '=(B5+B6)/SUM(B2:B6)') && h.is('C9', '=(C5+C6)/SUM(C2:C6)')); } },
      { t: 'The share of 1 star', f: function (s, h) { return (h.is('B10', '=B2/SUM(B2:B6)') && h.is('C10', '=C2/SUM(C2:C6)')); } },
      { t: 'The response rates', f: function (s, h) { return (h.is('B11', '=SUM(B2:B6)/400') && h.is('C11', '=SUM(C2:C6)/1500')); } }
    ],
      ask: [
      { q: 'Which shop needs help more urgently?', options: [['Neither, both have about 3.6.', 'The average hides it.'], ['Harbour Street: one in four gave a single star. Somebody should read these answers.', 'Two camps: delighted and furious.'], ['Mill Lane, since fewer gave 5 stars.', 'Most are quietly satisfied there.']], answer: 1 }
    ],
      hint: '<code>=SUMPRODUCT($A2:$A6, B2:B6) / B7</code>',
      solution: `B8: =SUMPRODUCT($A2:$A6,B2:B6)/B7
C8: =SUMPRODUCT($A2:$A6,C2:C6)/C7
B9: =(B5+B6)/B7
C9: =(C5+C6)/C7
B10: =B2/B7
C10: =C2/C7
B11: =B7/400
C11: =C7/1500`
    },
    {
      id: 'surveys-2',
      title: 'What is wrong with the question?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Pushes the answer', 'Two questions in one', 'Asks for the future', 'Good question'],
      items: [
      { text: '"How much did you enjoy your visit?"', bucket: 'Pushes the answer', why: 'It assumes that somebody enjoyed it.' },
      { text: '"Most people like the new logo. Do you?"', bucket: 'Pushes the answer', why: 'Nobody wants to be the odd one out.' },
      { text: '"Were delivery and packaging good?"', bucket: 'Two questions in one', why: 'And if only one of them was?' },
      { text: '"Is the shop cheap and friendly?"', bucket: 'Two questions in one', why: 'Two things, one answer.' },
      { text: '"Would you pay for a care advice service?"', bucket: 'Asks for the future', why: 'Saying yes costs nothing.' },
      { text: '"How many days ago did you last buy a plant from us?"', bucket: 'Good question', why: 'Something that happened, and can be remembered.' }
    ]
    }
  ],
  quiz: [
    { q: 'A survey was sent to 3,000 people, and 60 answered. What should be in the report first?', options: ['The result with one decimal', 'The response rate of 2%, and that the 60 may not be typical', 'The names of the 60', 'Nothing special'], answer: 1, explain: 'With 2%, the reasons for answering decide the result.' },
    { q: 'What is wrong with "Is our service quick and friendly?"', options: ['It is too short', 'It asks for two things at the same time', 'It has no scale', 'Nothing'], answer: 1, explain: 'Whoever found it friendly but slow can\'t answer.' },
    { q: 'Two surveys both give 3.5 stars. What do you look at?', options: ['The second decimal', 'The colour of the stars', 'The distribution: how many gave 1, how many gave 5?', 'Which is newer'], answer: 2, explain: 'All in the middle, or two camps?' }
  ],
  project:
  {
    id: 'surveys-p',
    title: 'A survey of five questions',
    instructions: `<p>Rosa wants to know why subscribers cancel. You may ask five questions by e-mail, to customers who have cancelled within the last six months.</p>
<p>Write the questions and say how you will read the answers.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your five questions, with the possible answers', placeholder: '1. ...', rows: 4 }, { label: 'Whom do you ask, and how many answers do you expect?', placeholder: '...', rows: 4 }, { label: 'What will you not be able to say?', placeholder: '...', rows: 4 }],
    checklist: ['The first question is easy and about something that happened', 'No question pushes in one direction, none contains two', 'There is one open field for their own words', '"None of these" or "I don\'t know" is possible', 'The response rate is estimated, and it says what a low one would mean'],
    model: `<p><b>Questions.</b></p>
<ol><li>How long did you have the subscription? (under 3 months, 3 to 12, longer, I don't remember)</li><li>What was the last box like for you? (very good, good, so-so, bad, very bad)</li><li>What was the main reason for cancelling? (too expensive, too many plants, plants arrived in bad condition, moved, didn't fit my home, another reason)</li><li>What have you done since then? (I buy in the shops, I buy elsewhere, I don't buy plants at the moment)</li><li>Is there something that you would like to tell us? (open field)</li></ol>
<p><b>Whom.</b> All who have cancelled since January: about 100 people. With a third answering, I expect 30 to 35. This is enough to see the two or three most frequent reasons, but not for exact percentages.</p>
<p><b>What I can't say.</b> How those think who don't answer. Whoever had a bad experience is more likely to write. And nobody of them could have been kept with certainty, just because we now know the reason.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
