window.LESSONS.push({
  id: 'trend-line',
  title: 'A line through the points',
  summary: 'Slope, fit, leftovers, and the danger of going past the data.',
  sections: [
    {
      heading: 'The line in words',
      html: `
<p>If the cloud looks like a line, you can draw one through it. It says how much the one changes <b>per step</b> of the other:</p>
<p><code>iced coffees = −20 + 1.7 × temperature</code></p>
<ul><li>The <b>slope</b> (1.7): per degree more, about 1.7 more iced coffees. This is the number people want to hear.</li><li>The <b>intercept</b> (−20): where the line starts at 0 degrees. Often without a meaning. Nobody sells −20 coffees.</li></ul>
<p>In a sheet: <code>=SLOPE(y, x)</code>, <code>=INTERCEPT(y, x)</code>, and for a single prediction <code>=FORECAST.LINEAR(new x, y, x)</code>.</p>
`
    },
    {
      heading: 'The leftovers',
      html: `
<p>For each point, the line has a <b>leftover</b> (residual): the real value minus what the line says. "On this day, 12 coffees more were sold than the temperature explains."</p>
<p>The program chooses the line for which the <b>squares</b> of the leftovers are smallest together. How well it fits is said by <b>R²</b>, the square of r: 0.64 means "the temperature explains 64% of the ups and downs, the rest has other reasons".</p>
<p>The leftovers are often the most interesting part. Which days lie far above? Was there a street festival? And if the leftovers themselves form a pattern, such as a curve, a line was the wrong shape.</p>
`
    },
    {
      heading: 'Don\'t go past the data',
      html: `
<p>The line is valid where there are points. Between 12 and 32 degrees it is a good guess. At 45 degrees it promises 56 coffees, but at 45 degrees nobody goes out at all. This is called <b>extrapolation</b>, and it is the most common way to embarrass oneself with a line.</p>
<p>A second warning: with few points, one stranger pulls the whole line towards itself. Calculate it once with and once without.</p>
`,
      tip: 'Report the slope as a sentence with units: "Per degree warmer, about 2 more iced coffees a day, between 12 and 32 degrees." Then the limits are already in it.'
    }
  ],
  exercises: [
    {
      id: 'trend-line-1',
      title: 'What does a square metre bring?',
      instructions: `<p>Rosa is thinking about a new shop. Ten garden shops from a trade magazine: floor space and sales per month in thousands of dollars.</p>
<ol><li><code>G2</code>: the slope, <code>G3</code>: the intercept.</li><li><code>G4</code>: R² with <code>RSQ</code>.</li><li><code>G5</code>: what does the line say for a shop with <b>180 m²</b>?</li><li><code>D2:D11</code>: the leftovers: real sales minus what the line says.</li><li><code>G6</code>: the letter of the shop with the largest leftover upwards (<code>XLOOKUP</code> with <code>MAX</code>).</li></ol>`,
      kind: 'sheet',
      sheet: `Shop | m² | Sales | Leftover | | Question | Answer
A | 90 | 11
B | 110 | 14.5
C | 120 | 13
D | 140 | 17.5
E | 150 | 24
F | 170 | 19
G | 200 | 24.5
H | 210 | 23
I | 240 | 29
J | 260 | 30.5
!cell F2 Slope
!cell F3 Intercept
!cell F4 R squared
!cell F5 Sales at 180 m²
!cell F6 Most above the line
!format D2:D11 0.0
!format G2:G3 0.000
!format G4 0.00
!format G5 0.0
!width F 190
!input D2:D11
!input G2:G6`,
      goals: [
      { t: 'Slope and intercept', f: function (s, h) { return (h.is('G2', '=SLOPE(C2:C11,B2:B11)') && h.is('G3', '=INTERCEPT(C2:C11,B2:B11)')); } },
      { t: 'How well it fits', f: function (s, h) { return (h.is('G4', '=RSQ(C2:C11,B2:B11)')); } },
      { t: 'The estimate for 180 m²', f: function (s, h) { return (h.is('G5', '=FORECAST.LINEAR(180,C2:C11,B2:B11)')); } },
      { t: 'The ten leftovers', f: function (s, h) { return ([2, 3, 4, 5, 6, 7, 8, 9, 10, 11].every((r) => h.is('D' + r, '=C' + r + '-FORECAST.LINEAR(B' + r + ',C2:C11,B2:B11)'))); } },
      { t: 'The shop that is most above the line', f: function (s, h) { return (h.v('G6') === 'E'); } }
    ],
      ask: [
      { q: 'Rosa asks: "And a garden centre with 2,000 m²?" What do you say?', options: [['"Ten times as much as one with 200 m²."', 'That is the same mistake in another form.'], ['"About $220,000 a month, says the line."', 'The largest shop in the data has 260 m².'], ['"The line can\'t tell us. All ten shops are between 90 and 260 m²."', 'Beyond this, everything may be different.']], answer: 2 }
    ],
      hint: 'The leftover: <code>=C2-($G$2*B2+$G$3)</code>. For the shop: <code>=XLOOKUP(MAX(D2:D11), D2:D11, A2:A11)</code>.',
      solution: `G2: =SLOPE(C2:C11,B2:B11)
G3: =INTERCEPT(C2:C11,B2:B11)
G4: =RSQ(C2:C11,B2:B11)
G5: =FORECAST.LINEAR(180,C2:C11,B2:B11)
D2: =C2-($G$2*B2+$G$3)
fill D2 to D3:D11
G6: =XLOOKUP(MAX(D2:D11),D2:D11,A2:A11)`
    },
    {
      id: 'trend-line-2',
      title: 'Reading the slope',
      instructions: `<p>"Per dollar more in advertising, sales rise by $3.20. R² = 0.12." What do you make of it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Weak: 88% of the ups and downs have other reasons. And in months with more advertising there may also be Mother\'s Day.', why: 'Two questions at once: how good is the fit, and is it really the cause?' },
      { text: 'The number is wrong, since R² is too small.', why: 'The line may be calculated correctly and still say little.' },
      { text: 'Advertising is useless.', why: 'This doesn\'t follow either.' },
      { text: 'Put everything into advertising: 3.20 for 1.', why: 'R² says that the advertising explains hardly anything of the ups and downs.' }
    ],
      answer: 0,
      explain: 'The slope is an answer, R² says how firmly you may give it.'
    }
  ],
  quiz: [
    { q: '"Per degree 1.7 more coffees." Which number is this?', options: ['The correlation', 'The slope', 'The intercept', 'R²'], answer: 1, explain: 'It has units: coffees per degree.' },
    { q: 'R² = 0.64 means:', options: ['64% of the points lie on the line', 'The slope is 0.64', 'The line explains 64% of the ups and downs', 'The prediction is right in 64% of the cases'], answer: 2, explain: 'The rest has other reasons, or is chance.' },
    { q: 'Your data goes from 12 to 32 degrees. Somebody wants a prediction for 45. You ...', options: ['calculate it with the line', 'take the value for 32', 'say that the data doesn\'t reach that far', 'double the value for 22'], answer: 2, explain: 'Beyond the data, the line is only a hope.' }
  ],
  project:
  {
    id: 'trend-line-p',
    title: 'Delivery times and distance',
    instructions: `<p>Omar thinks that the parcel service is slow in general. You have 12 parcels with distance and hours.</p>
<ol><li><code>G2</code>: slope, <code>G3</code>: intercept, <code>G4</code>: R².</li><li><code>D2:D13</code>: the leftovers in hours.</li><li><code>E2:E13</code>: "check" if the leftover is more than 10 hours, otherwise "".</li><li><code>G5</code>: how many hours should 150 km take?</li><li><code>G6</code>: write one sentence for Omar.</li></ol>`,
    kind: 'sheet',
    sheet: `Parcel | km | Hours | Leftover | Check? | Question | Answer
1 | 20 | 19 | | | Slope (hours per km)
2 | 35 | 21 | | | Intercept
3 | 60 | 24 | | | R squared
4 | 75 | 22 | | | Hours for 150 km
5 | 90 | 47 | | | Sentence for Omar
6 | 110 | 28
7 | 130 | 27
8 | 160 | 33
9 | 180 | 31
10 | 210 | 38
11 | 240 | 37
12 | 260 | 41
!format D2:D13 0.0
!format G2:G3 0.000
!format G4 0.00
!format G5 0.0
!width F 180
!width G 260
!input D2:E13
!input G2:G6`,
    goals: [
    { t: 'Slope, intercept and R²', f: function (s, h) { return (h.is('G2', '=SLOPE(C2:C13,B2:B13)') && h.is('G3', '=INTERCEPT(C2:C13,B2:B13)') && h.is('G4', '=RSQ(C2:C13,B2:B13)')); } },
    { t: 'The leftovers', f: function (s, h) { return ([2, 6, 13].every((r) => h.is('D' + r, '=C' + r + '-FORECAST.LINEAR(B' + r + ',C2:C13,B2:B13)'))); } },
    { t: 'Only one parcel is marked', f: function (s, h) { return (h.vals('E2:E13').map((v) => v === 'check' ? 1 : 0).join('') === '000010000000'); } },
    { t: 'The estimate for 150 km', f: function (s, h) { return (h.is('G5', '=FORECAST.LINEAR(150,C2:C13,B2:B13)')); } },
    { t: 'The sentence mentions parcel 5', f: function (s, h) { return (/\b5\b/.test(String(h.v('G6')))); } }
  ],
    hint: '<code>=IF(D2&gt;10, "check", "")</code>',
    solution: `G2: =SLOPE(C2:C13,B2:B13)
G3: =INTERCEPT(C2:C13,B2:B13)
G4: =RSQ(C2:C13,B2:B13)
D2: =C2-($G$2*B2+$G$3)
fill D2 to D3:D13
E2: =IF(D2>10,"check","")
fill E2 to E3:E13
G5: =FORECAST.LINEAR(150,C2:C13,B2:B13)
G6: The service isn't slow in general: about 20 hours plus a little for the distance. Only parcel 5 took 19 hours longer than expected.`
  }
});
