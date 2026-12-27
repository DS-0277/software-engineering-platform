window.LESSONS.push({
  id: 'kinds-of-data',
  title: 'Kinds of data',
  summary: 'Amounts, categories, ordered categories, dates and identifiers, and what each of them allows.',
  sections: [
    {
      heading: 'Not every number is a number',
      html: `
<p>The order number 10412 consists of digits. But 10412 plus 10413 is nothing. It is a name that happens to be written with digits. Before you calculate, ask what a column <b>is</b>, not how it is written:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Example</th><th>You may</th></tr><tr><td>Amount</td><td>pieces, sales, weight</td><td>add, average, compare</td></tr><tr><td>Category</td><td>shop, colour, channel</td><td>count, group</td></tr><tr><td>Ordered category</td><td>small, medium, large; 1 to 5 stars</td><td>count, group, sort, find the middle</td></tr><tr><td>Date and time</td><td>order date</td><td>sort, subtract, group by month</td></tr><tr><td>Identifier</td><td>order number, postcode, phone number</td><td>look up, count different ones</td></tr></table></div>
<p>A postcode is the classic trap. A program sees digits, makes a number of it, and <code>01067</code> turns into <code>1067</code>. The letter comes back.</p>
`
    },
    {
      heading: 'Order without distance',
      html: `
<p>Customers rate their delivery with "bad", "okay", "good" or "great". There is an order. But is the step from bad to okay as large as the step from good to great? Nobody knows.</p>
<p>That is why "the average rating is 3.4" is a weak statement. It pretends that all steps are equal. Safer:</p>
<ul><li>the share of each answer ("62% good or great"),</li><li>the middle answer, if you line them all up.</li></ul>
<p>Companies average stars all the time anyway. You may do it to compare two products with each other. But show the shares beside it: 3.0 stars can mean "everybody finds it okay" or "half love it, half hate it".</p>
`
    },
    {
      heading: 'Amounts come in two sorts as well',
      html: `
<p>Some amounts are <b>counted</b> (pieces, visitors) and can only be whole numbers. Others are <b>measured</b> (weight, time, temperature) and can take any value in between. An average of 1.9 pieces per order is fine as an average. There is just no customer who bought 1.9 pots.</p>
<p>And some amounts have no true zero. 20 °C is not "twice as warm" as 10 °C, because zero degrees doesn't mean "no temperature". With dollars and pieces, twice as much really is twice as much.</p>
<div class="home-box"><b>In the real tool</b><p>In <b>Excel</b>, set the column to Text <i>before</i> you paste numbers with zeros at the front. If you open a CSV file with a double click, Excel guesses the kinds of all columns, and the zeros are gone. Use <b>Data, Get Data, From Text/CSV</b> instead. There you choose the kind of each column.</p></div>
`,
      tip: 'Read a column as text if you will never calculate with it. That keeps zeros at the front of postcodes, phone numbers and article numbers.'
    }
  ],
  exercises: [
    {
      id: 'kinds-of-data-1',
      title: 'The average that means nothing',
      instructions: `<p>Omar sends a list with an "average" under every column. Two of the averages are nonsense. Delete them, and work out for the rating what makes sense: the <b>share</b> of answers "good" or "great".</p>
<ol><li>Clear the two cells in row 10 that make no sense.</li><li><code>D11</code>: the share of the ratings "good" and "great". Count both with <code>COUNTIF</code> and divide by the number of ratings.</li></ol>`,
      kind: 'sheet',
      sheet: `Order | Postcode | Pieces | Rating
10501 | 14702 | 2 | good
10502 | 14715 | 1 | great
10503 | 20311 | 4 | bad
10504 | 14702 | 1 | good
10505 | 33120 | 3 | okay
10506 | 20318 | 2 | great
10507 | 14733 | 1 | good
10508 | 33120 | 2 | okay
=AVERAGE(A2:A9) | =AVERAGE(B2:B9) | =AVERAGE(C2:C9)
Share good or great
!format A10:B10 0.0
!format C10 0.0
!format D11 0.0%
!width A 170
!input A10:C10
!input D11`,
      goals: [
      { t: 'The two averages without a meaning are gone', f: function (s, h) { return (h.v('A10') === null && h.v('B10') === null); } },
      { t: 'The average number of pieces is still there', f: function (s, h) { return (h.is('C10', '=AVERAGE(C2:C9)')); }, keep: true },
      { t: 'The share of good and great ratings in <code>D11</code>', f: function (s, h) { return (h.is('D11', 5 / 8) && h.f('D11')); } }
    ],
      hint: 'Select a cell and press Delete to clear it. The share: <code>=(COUNTIF(D2:D9,"good")+COUNTIF(D2:D9,"great"))/COUNTA(D2:D9)</code>.',
      solution: `clear A10:B10
D11: =(COUNTIF(D2:D9,"good")+COUNTIF(D2:D9,"great"))/COUNTA(D2:D9)`
    },
    {
      id: 'kinds-of-data-2',
      title: '3.0 stars for both',
      instructions: `<p>Two watering cans have an average rating of 3.0 stars. For the first, all 40 customers gave 3 stars. For the second, 20 gave 1 star and 20 gave 5. Omar asks which one to keep. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Neither, because 3 stars are bad.', why: 'The first one does its job for everybody.' },
      { text: 'Both are the same, so it doesn\'t matter.', why: 'The average hides that the second one splits the customers.' },
      { text: 'The second, because some people love it.', why: 'Half of the customers were angry about it.' },
      { text: 'The averages are equal, but the answers aren\'t. I\'d read what the 20 people with 1 star wrote before we decide.', why: 'The shares show the difference, and the comments explain it.' }
    ],
      answer: 3,
      explain: 'Perhaps the second can has a spout that breaks in half of the cases. Then it is a problem with the supplier, not with taste.'
    }
  ],
  quiz: [
    { q: 'Which of these columns may you average?', options: ['Order number', 'Postcode', 'Delivery time in days', 'Channel'], answer: 2, explain: 'Delivery time is an amount. The others are names, even if they are written with digits.' },
    { q: 'Why does a postcode belong in a text column?', options: ['Because text is faster', 'Because it is a name, and as a number it would lose a zero at the front', 'Because it contains letters in every country', 'Because numbers can\'t be sorted'], answer: 1, explain: '<code>01067</code> as a number is 1067.' },
    { q: 'What is the problem with "average satisfaction 2.8 out of 4"?', options: ['It has a decimal point', '4 is too small', 'It pretends that the steps between the answers are equally large, and hides how the answers are spread', 'Satisfaction can\'t be asked'], answer: 2, explain: 'Show the share of each answer, at least beside the average.' }
  ],
  project:
  {
    id: 'kinds-of-data-p',
    title: 'Describe a table',
    instructions: `<p>Rosa hands you a form that customers fill in at the till:</p>
<p><i>Name, postcode, year of birth, how did you hear of us, how satisfied are you (very, quite, not very, not at all), number of plants at home, date, number of the loyalty card.</i></p>
<p>Write down for each of the eight fields what kind it is and one thing you would and one thing you would not work out with it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Name and loyalty card number', placeholder: '...', rows: 4 }, { label: 'Postcode', placeholder: '...', rows: 4 }, { label: 'Year of birth and date', placeholder: '...', rows: 4 }, { label: 'How did you hear of us', placeholder: '...', rows: 4 }, { label: 'Satisfaction', placeholder: '...', rows: 4 }, { label: 'Number of plants at home', placeholder: '...', rows: 4 }],
    checklist: ['Postcode and card number are identifiers, not amounts', 'Satisfaction is an ordered category', 'I said what I would show instead of an average for the satisfaction', 'I noticed that the year of birth can be turned into an age'],
    model: `<p><b>Name, card number.</b> Identifiers. Count the different ones, and look somebody up. Never add or average. The card number is the better key, since two people can have the same name.</p>
<p><b>Postcode.</b> An identifier that also works as a category: orders per postcode area is useful, the average postcode is not. Store it as text.</p>
<p><b>Year of birth, date.</b> Both are dates. The year becomes an age at the time of the purchase. I'd group ages (under 30, 30 to 49, ...), because one person per year says nothing.</p>
<p><b>How did you hear of us.</b> A category without an order. Shares per answer. If people write freely, I first have to bring "insta" and "Instagram" together.</p>
<p><b>Satisfaction.</b> An ordered category. The share of "very" and "quite", not "satisfaction 2.7".</p>
<p><b>Plants at home.</b> A counted amount. An average is allowed, but one customer with 400 plants pulls it up. Chapter 9 shows a better middle.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
