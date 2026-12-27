window.LESSONS.push({
  id: 'what-if',
  title: 'What if?',
  summary: 'Goal seek, scenarios and data tables.',
  sections: [
    {
      heading: 'A model instead of a number',
      html: `
<p>"What happens if the plant box costs $16 instead of $15?" You can't look this up. It hasn't happened yet. You need a small <b>model</b>: a few inputs, a few formulas, a result.</p>
<p>A good model keeps three things apart:</p>
<ul><li><b>Inputs</b> that you decide or guess: price, number of customers, cost</li><li><b>Calculation</b> in small steps, with a name for each</li><li><b>Result</b>, usually one single number</li></ul>
<p>Then you can turn the inputs and watch the result. The number itself is rarely the point. You learn <b>what it depends on</b>.</p>
`
    },
    {
      heading: 'Three tools for what-if',
      html: `
<p><b>Goal seek</b> works backwards. You name the result and the input that may change: "What price brings $1,500 of profit?" The program tries until it fits.</p>
<p><b>Scenarios</b> are named sets of inputs: careful, expected, optimistic. Put them side by side in columns, and calculate all of them with the same formulas. One scenario alone is a wish. Three are a plan.</p>
<p><b>Data tables</b> show the result for many values of one or two inputs: prices in the row, number of customers in the column. You already have the tool for it: one formula with mixed references.</p>
`
    },
    {
      heading: 'How far can you trust it?',
      html: `
<p>A model doesn't know what customers will do. If you raise the price and leave the number of customers unchanged, every price increase looks wonderful. So write down each guess, and ask of each: <b>how wrong would it have to be before the decision changes?</b> If the answer is "very wrong", you can sleep well.</p>
<div class="home-box"><b>In the real tool</b><p><b>Excel:</b> Data, What-If Analysis has all three: Scenario Manager, Goal Seek and Data Table. <b>Google Sheets:</b> the Goal Seek add-on. For scenarios, use columns side by side.</p></div>
`,
      tip: 'Give inputs a colour of their own, for example yellow, everywhere in the workbook. Then everybody knows what may be changed and what may not.'
    }
  ],
  exercises: [
    {
      id: 'what-if-1',
      title: 'At which price does it pay off?',
      instructions: `<p>The model of the small plant box. At $15 it loses money.</p>
<ol><li>Work out <code>B9</code> (monthly profit) from the lines above: customers × (price − costs per box) − fixed costs.</li><li>Use <b>Goal seek</b>: set <code>B9</code> to <b>0</b> by changing <code>B2</code>. This is the price at which nothing is lost.</li><li>Write this price into <code>B11</code>, rounded <b>up</b> to 50 cents: <code>=CEILING(B2, 0.5)</code>.</li></ol>`,
      kind: 'sheet',
      sheet: `The small box | per month
Price | 15
Customers | 130
Plant | 5.2
Box and card | 2.1
Postage | 6.4
Fixed costs | 420
.
Profit
.
Price for the shop
!format B2 $#,##0.00
!format B4:B6 #,##0.00
!format B7 #,##0
!format B9 $#,##0.00
!format B11 $#,##0.00
!width A 160
!input B2:B7`,
      tools: ['whatif', 'format'],
      goals: [
      { t: 'The profit is calculated from the inputs', f: function (s, h) { return (h.f('B9')[0] === '=' && Math.abs(h.v('B9') - (h.v('B3') * (h.v('B2') - h.v('B4') - h.v('B5') - h.v('B6')) - h.v('B7'))) < 0.02 && !h.hard('B9')); } },
      { t: 'The price at which the profit is zero', f: function (s, h) { return (Math.abs(h.v('B2') - (13.7 + 420 / 130)) < 0.02); } },
      { t: 'The price for the shop, rounded up to 50 cents', f: function (s, h) { return (h.is('B11', 17)); } }
    ],
      ask: [
      { q: 'What does this result not take into account?', options: [['That fewer people will order at a higher price', 'The model holds 130 customers fixed. In truth, price and customers hang together.'], ['The fixed costs', 'They are in line 7.'], ['The postage', 'It is in the model.']], answer: 0 }
    ],
      hint: '<code>=B3*(B2-B4-B5-B6)-B7</code>. For goal seek: cell B9, value 0, by changing B2.',
      solution: `B9: =B3*(B2-B4-B5-B6)-B7
goal B9 = 0 by B2
B11: =CEILING(B2,0.5)`
    },
    {
      id: 'what-if-2',
      title: 'A table of possibilities',
      instructions: `<p>How does the monthly profit depend on the price <b>and</b> on the number of customers? Fill the whole table with <b>one</b> formula in <code>B5</code>.</p>
<p>Costs per box stand in <code>B1</code>, fixed costs in <code>B2</code>. The prices are in row 4, the customers in column A.</p>`,
      kind: 'sheet',
      sheet: `Costs per box | 13.7
Fixed costs | 420
.
Customers | 15 | 16 | 17 | 18 | 19
90
110
130
150
170
!format B4:F4 $#,##0
!format B5:F9 #,##0
!format B1 #,##0.00
!width A 130
!input B5:F9`,
      tools: ['colour', 'format'],
      goals: [
      { t: 'All 25 results are right', f: function (s, h) { return (h.all('B5:F9', (v, r, c) => typeof v === 'number' && Math.abs(v - (h.v('A' + r) * (h.v(c + '4') - h.v('B1')) - h.v('B2'))) < 0.01)); } },
      { t: 'It is one formula with mixed references', f: function (s, h) { return (/\$A9/i.test(h.f('F9')) && /F\$4/i.test(h.f('F9')) && /\$B\$1/i.test(h.f('F9'))); } }
    ],
      ask: [
      { q: 'At $17 Ida expects 130 customers. How many may she lose before the box loses money?', options: [['Hardly any: at 110 it is already a loss', 'The break-even at $17 is at about 127 customers. The plan has no reserve.'], ['40', 'At 90 customers the loss is $123.'], ['None', 'At 130 customers there is a small profit left.']], answer: 0 }
    ],
      hint: '<code>=$A5*(B$4-$B$1)-$B$2</code>. Colour the table with <b>Colour rules</b> if you like: the border between plus and minus is what matters.',
      solution: `B5: =$A5*(B$4-$B$1)-$B$2
fill B5 to B5:F9`
    }
  ],
  quiz: [
    { q: 'What does goal seek do?', options: ['It finds the best price', 'It finds the input for which a formula has the result you name', 'It finds errors', 'It makes a forecast'], answer: 1, explain: 'It works backwards. Whether the goal makes sense is up to you.' },
    { q: 'Why are three scenarios better than one number?', options: ['They look like more work', 'One of them is always right', 'They show how much the result depends on the guesses', 'Three is the usual number'], answer: 2, explain: 'If even the careful case works, the decision is easy.' },
    { q: 'A model raises the price and leaves the number of customers as it is. What is the problem?', options: ['The price may not be changed', 'Every price increase looks good, because nobody leaves in the model', 'The fixed costs are missing', 'Nothing'], answer: 1, explain: 'Write the assumption down, and test what happens if 10% leave.' }
  ],
  project:
  {
    id: 'what-if-p',
    title: 'Three scenarios',
    instructions: `<p>Rosa thinks about a fourth shop. Calculate three scenarios side by side with the same formulas.</p>
<ol><li>Row 9, sales per month: visitors per day × days × share that buys × average order.</li><li>Row 10, gross profit: sales × margin.</li><li>Row 11, profit: gross profit − rent − staff.</li><li>Row 12, months until the $30,000 for the opening are paid back: 30000 (in <code>B14</code>) ÷ profit. If there is no profit, show <code>"never"</code>.</li><li>Write the formulas in column B so that you can fill them to C and D.</li></ol>`,
    kind: 'sheet',
    sheet: ` | Careful | Expected | Optimistic
Visitors per day | 55 | 70 | 85
Days per month | 26 | 26 | 26
Share that buys | 28% | 32% | 36%
Average order | 24 | 26.5 | 28
Margin | 55% | 56% | 57%
Rent | 2100 | 2100 | 2100
Staff | 4300 | 4300 | 4600
Sales
Gross profit
Profit
Months until paid back
.
Opening costs | 30000
!format B4:D4 0%
!format B6:D6 0%
!format B5:D5 #,##0.00
!format B7:D11 #,##0
!format B12:D12 0.0
!format B14 #,##0
!width A 180
!input B9:D12`,
    goals: [
    { t: 'The sales per month', f: function (s, h) { return (['B', 'C', 'D'].every((c) => h.is(c + 9, '=' + c + '2*' + c + '3*' + c + '4*' + c + '5'))); } },
    { t: 'Gross profit and profit', f: function (s, h) { return (['B', 'C', 'D'].every((c) => h.is(c + 10, '=' + c + '9*' + c + '6') && h.is(c + 11, '=' + c + '10-' + c + '7-' + c + '8'))); } },
    { t: 'The months until it is paid back, or "never"', f: function (s, h) { return (h.v('B12') === 'never' && h.is('C12', '=$B$14/C11') && h.is('D12', '=$B$14/D11')); } }
  ],
    ask: [
    { q: 'What do you tell Rosa?', options: [['Never open a shop', 'The model doesn\'t say that. It says what it depends on.'], ['The expected case works, so go ahead', 'It takes years even then, and the careful case loses money every month.'], ['It only pays off quickly if everything goes well. Which of the inputs do we know least about?', 'The visitors per day decide. Somebody should count them at the possible address for a week.']], answer: 2 }
  ],
    hint: '<code>=IF(B11&gt;0, $B$14/B11, "never")</code>',
    solution: `B9: =B2*B3*B4*B5
B10: =B9*B6
B11: =B10-B7-B8
B12: =IF(B11>0,$B$14/B11,"never")
fill B9:B12 to C9:D12`
  }
});
