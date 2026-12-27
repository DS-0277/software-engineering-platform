window.LESSONS.push({
  id: 'worth-the-money',
  title: 'Is it worth the money?',
  summary: 'Payback, return and present value, with a café and a van.',
  sections: [
    {
      heading: 'Three questions about the same money',
      html: `
<p>Rosa can afford one thing: the café for $90,000 or a second delivery van for $38,000. Tess asks three questions, and each has its own number.</p>
<p><b>When do we have the money back?</b> That is the <b>payback time</b>: the price divided by what it brings in per year. A van for $38,000 that brings $12,000 a year has paid for itself after 3.2 years. Simple and quick, but it doesn't see what comes after that.</p>
<p><b>How much more do we get out than we put in?</b> That is the <b>return on investment (ROI)</b>: gain minus price, divided by the price. Over five years the van brings $60,000: (60,000 − 38,000) / 38,000 = 58%.</p>
<p><b>What is future money worth today?</b> $1,000 in five years are worth less than $1,000 now, because today's money could already be working for you. If you expect 8% a year, you only need $681 today to have $1,000 in five years. That is <b>present value</b>.</p>
`
    },
    {
      heading: 'Net present value',
      html: `
<p>Take all money that comes in later, turn each year into today's money, add it up, and subtract the price. What remains is the <b>net present value (NPV)</b>. Above zero means: better than what the money would earn otherwise. Below zero means: worse.</p>
<p>The rate, here 8%, is called the <i>discount rate</i>. Your finance people set it, not you. In a spreadsheet the formula is <code>=NPV(rate, year1:year5) + price</code>, with the price as a negative number. Careful: the price stands <b>outside</b> the brackets, because it is paid today, not in a year.</p>
`
    },
    {
      heading: 'The numbers don\'t decide',
      html: `
<p>They compare what can be counted. That the café makes the shop a place where people meet, isn't in there. Neither is the fact that nobody at Fern & Field has ever run a café. Write such things beside the numbers, in words. Don't invent dollars for them so that the result fits.</p>
`,
      tip: 'Never show one number. Show it for a good, a likely and a bad case. If the bad case would ruin the company, the average doesn\'t help.'
    }
  ],
  exercises: [
    {
      id: 'worth-the-money-1',
      title: 'Café or van?',
      instructions: `<p>Work out all three numbers for both projects. The money of the five years is there already. The rate stands in <code>B1</code>.</p>`,
      kind: 'sheet',
      sheet: `Rate | 8%
.
Year | Café | Van
0 | -90000 | -38000
1 | 14000 | 12000
2 | 30000 | 12000
3 | 36000 | 12000
4 | 38000 | 11000
5 | 40000 | 9000
.
Sum over 5 years
ROI
Present value of years 1 to 5
Net present value
!format B1 0%
!format B4:C9 $#,##0
!format B11:C11 $#,##0
!format B12:C12 0%
!format B13:C14 $#,##0
!width A 220
!input B11:C14`,
      goals: [
      { t: 'Row 11: all six years added up', f: function (s, h) { return (['B','C'].every(c => h.is(c + '11', '=SUM(' + c + '4:' + c + '9)'))); } },
      { t: 'Row 12: the return, which is the sum divided by the price (as a positive number)', f: function (s, h) { return (['B','C'].every(c => h.is(c + '12', '=' + c + '11/-' + c + '4'))); } },
      { t: 'Row 13: what the money of years 1 to 5 is worth today', f: function (s, h) { return (['B','C'].every(c => h.is(c + '13', '=NPV($B$1,' + c + '5:' + c + '9)'))); } },
      { t: 'Row 14: the net present value', f: function (s, h) { return (['B','C'].every(c => h.is(c + '14', '=NPV($B$1,' + c + '5:' + c + '9)+' + c + '4'))); } }
    ],
      ask: [
      { q: 'What do the numbers say?', options: [['The van is better, it is cheaper', 'Cheaper isn\'t better. Look at row 14.'], ['The café brings more, but almost everything comes late, and the first year is weak', 'Right. That is why the café depends much more on the estimates being right.'], ['Both are the same', 'Compare the net present values.']], answer: 1 }
    ],
      hint: 'The price in row 4 is already negative. So the sum is <code>=SUM(B4:B9)</code>, the return is <code>=B11/-B4</code>, and the net present value is <code>=NPV($B$1,B5:B9)+B4</code>.',
      solution: `B11: =SUM(B4:B9)
B12: =B11/-B4
B13: =NPV($B$1,B5:B9)
B14: =B13+B4
fill B11:B14 to C11:C14`
    },
    {
      id: 'worth-the-money-2',
      title: 'The same payback',
      instructions: `<p>Two ideas both pay for themselves after two years. Idea A is finished after three years, idea B earns money for ten years. What does the payback time tell you about the difference?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Nothing. It stops counting as soon as the money is back.', why: 'That is its weakness. It is still useful as a quick look at the risk.' },
      { text: 'That both are equally good.', why: 'They are equally fast, not equally good.' },
      { text: 'That A is safer.', why: 'Only that both have their money back equally fast.' }
    ],
      answer: 0
    },
    {
      id: 'worth-the-money-3',
      title: 'How bad may it get?',
      instructions: `<p>Rosa asks: <b>"What if fewer guests come?"</b> All years of the café are multiplied by the factor in <code>B2</code>. Find out from which factor on the café isn't worth it any more.</p>`,
      kind: 'sheet',
      sheet: `Rate | 8%
Guests, compared with the plan | 100%
.
Year | Plan | With this factor
0 | -90000 | =B5
1 | 14000 | =B6*$B$2
2 | 30000 | =B7*$B$2
3 | 36000 | =B8*$B$2
4 | 38000 | =B9*$B$2
5 | 40000 | =B10*$B$2
.
Net present value | . | =NPV(B1,C6:C10)+C5
!format B1:B2 0%
!format B5:C10 $#,##0
!format C12 $#,##0
!width A 260
!width C 170
!input B2`,
      tools: ['whatif', 'format'],
      goals: [
      { t: 'Look at a bad case: 60% of the guests', f: function (s, h) { return (Math.abs(h.v('B2') - 0.6) < 0.0001); } },
      { t: 'Find the factor at which the net present value is zero (within $300)', f: function (s, h) { return (Math.abs(h.v('C12')) < 300); } }
    ],
      ask: [
      { q: 'What do you tell Rosa?', options: [['"We don\'t know."', 'You do know something: how far things may slip.'], ['"It can\'t go wrong."', 'At 60% of the guests it does.'], ['"If about a quarter fewer guests come than planned, the café isn\'t worth it any more. We should test how many come before we build."', 'Now Rosa knows how much air there is, and what to find out first.']], answer: 2 }
    ],
      hint: 'Try numbers, or use the goal seek tool (What if): set C12 to 0 by changing B2.',
      solution: `B2: 60%
goal C12 = 0 by B2`
    }
  ],
  quiz: [
    { q: 'A machine costs $20,000 and brings in $5,000 a year. What is its payback time?', options: ['2 years', '4 years', '5 years', '25%'], answer: 1, explain: '20,000 divided by 5,000. What happens after year 4, this number doesn\'t say.' },
    { q: 'The net present value is −$3,000. What does it mean?', options: ['The project makes a loss in the first year', 'At the chosen rate, the money would be better placed somewhere else', 'The project costs $3,000', 'The calculation is wrong'], answer: 1, explain: 'The project may still bring in more than it costs, but less than the money would earn elsewhere.' },
    { q: 'Where does the price belong when you use NPV in a spreadsheet?', options: ['As the first value inside the brackets', 'Outside the brackets, added as a negative number', 'Nowhere, it doesn\'t matter', 'In the rate'], answer: 1, explain: 'NPV treats its first value as money that comes after one year. The price is paid today.' }
  ],
  project:
  {
    id: 'worth-the-money-p',
    title: 'Explain it to somebody who hates numbers',
    instructions: `<p>Ida, who runs the shop on Mill Lane, has to know how the café decision was made, but doesn't like formulas.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Payback in one sentence, without the word', placeholder: '...', rows: 4 }, { label: '2. Why money later is worth less, with an example from daily life', placeholder: '...', rows: 4 }, { label: '3. What the result says about the café, in two sentences', placeholder: '...', rows: 4 }, { label: '4. What isn\'t in the numbers?', placeholder: '...', rows: 4 }],
    checklist: ['No formula and no abbreviation', 'The example would work for a twelve-year-old', 'I say how sure it is', 'Things that can\'t be counted are mentioned, not turned into dollars'],
    model: `<p><b>When is the money back?</b> The van has earned its price after a bit more than three years, the café needs a bit longer.</p>
<p><b>Why is later worth less?</b> If I give you $100 today, you can buy seedlings and sell the plants in summer. If I give them to you in five years, you miss five summers.</p>
<p><b>The result:</b> If about as many guests come as we think, the café earns clearly more than the van. If a quarter fewer come, it isn't worth it.</p>
<p><b>Not in the numbers:</b> that we have never run a café, and that people on Mill Lane ask for a place to sit almost every day.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
