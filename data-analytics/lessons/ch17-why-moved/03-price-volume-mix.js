window.LESSONS.push({
  id: 'price-volume-mix',
  title: 'Price, volume and mix',
  summary: 'Splitting a change so the parts add up.',
  sections: [
    {
      heading: 'Three reasons at once',
      html: `
<p>Sales of pots: from April to June 2024 $7,600, a year later $9,424. <b>+24%.</b> Is it because</p>
<ul><li>prices rose (<b>price</b>: +12% since March 2025),</li><li>more pieces were sold (<b>volume</b>), or</li><li>other pieces were sold: more expensive ones instead of cheap ones (<b>mix</b>)?</li></ul>
<p>Usually all three. The question is: how much of each? For purchasing and marketing, this makes a big difference.</p>
`
    },
    {
      heading: 'The calculation per product',
      html: `
<p>For <b>one</b> product, two parts are enough:</p>
<ul><li><b>Volume</b> = (new pieces − old pieces) × <b>old</b> price</li><li><b>Price</b> = (new price − old price) × <b>new</b> pieces</li></ul>
<p>Together they give exactly the change. (One could also use old pieces for the price part. Then a small corner is left over. Choose one way and stick to it.)</p>
<p>For <b>several</b> products, add up the price parts. Then split the volume part once more:</p>
<ul><li><b>Volume in general</b>: if all products had grown at the same rate</li><li><b>Mix</b>: what is left. Positive if people switched to more expensive products.</li></ul>
`
    },
    {
      heading: 'Rates can shift in the same way',
      html: `
<p>The average margin falls from 58% to 56%, although <b>no</b> product has become less profitable. The mix: more products with a small margin are sold. In the same way conversion, return rate or average order can move without anything changing within the groups. This is the little sister of Simpson's paradox (Chapter 9).</p>
`,
      tip: 'Say the three parts as three sentences, not as a formula: "People paid more. They bought more. They bought roughly the same kinds."'
    }
  ],
  exercises: [
    {
      id: 'price-volume-mix-1',
      title: 'Mix or price?',
      instructions: `<p>In May, Fern & Field sold 100 small pots at $4 and 10 large ones at $15. In June, 60 small and 34 large ones, at the same prices. The average price rose from $5 to $8. What happened?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The numbers are wrong', why: 'Calculate again: 550 / 110 and 750 / 94.' },
      { text: 'Prices rose by 60%', why: 'No price tag was changed.' },
      { text: 'Only the mix: more large pots', why: 'That is why "average price" alone is a bad proof of a price increase.' },
      { text: 'Volume rose', why: '110 pieces before, 94 afterwards.' }
    ],
      answer: 2,
      explain: 'An average price can rise without a single price rising.'
    }
  ],
  quiz: [
    { q: 'Pieces: from 100 to 110. Price: from $10 to $12. The volume part is ...', options: ['$220', '$100', '$120', '$320'], answer: 1, explain: '10 pieces more × the old price of $10. The price part: $2 × 110 = $220.' },
    { q: 'The average price rises, although no price was changed. The reason?', options: ['Inflation', 'The mix: more expensive products have a larger share', 'A mistake', 'More pieces'], answer: 1, explain: 'Averages move with their weights.' },
    { q: 'What must always be true for such a bridge?', options: ['Price is the largest part', 'Start plus all parts gives exactly the end', 'All parts are positive', 'Mix is zero'], answer: 1, explain: 'Otherwise something is missing or counted twice.' }
  ],
  project:
  {
    id: 'price-volume-mix-p',
    title: 'Who gets the credit?',
    instructions: `<p>Sales of the subscription boxes: the end of May and the end of June 2026.</p>
<ol><li><code>F2:F3</code>: price part, <code>G2:G3</code>: volume part.</li><li><code>B7</code>: price, <code>B8</code>: volume in general, <code>B9</code>: mix, <code>B10</code>: the end.</li><li><code>B12</code>: one sentence: what brought the growth?</li></ol>`,
    kind: 'sheet',
    sheet: `Box | Boxes May | Fee May | Boxes June | Fee June | Price part | Volume part
Small | 133 | 15 | 135 | 15
Large | 70 | 27 | 77 | 27
Total | =B2+B3 | =B2*C2+B3*C3 | =D2+D3 | =D2*E2+D3*E3
.
May | =C4
Price |
Volume in general |
Mix |
June |
.
Sentence |
!format C4 #,##0
!format E4 #,##0
!format F2:G3 #,##0
!format B6:B10 #,##0
!width A 150
!width F 110
!width G 120
!input F2:G3
!input B7:B10
!input B12`,
    goals: [
    { t: 'Price and volume per box', f: function (s, h) { return (['2', '3'].every((r) => h.is('F' + r, '=(E' + r + '-C' + r + ')*D' + r) && h.is('G' + r, '=(D' + r + '-B' + r + ')*C' + r))); } },
    { t: 'The three reasons', f: function (s, h) { return (h.is('B7', '=SUM(F2:F3)') && h.is('B8', '=C4*(D4/B4-1)', { within: 0.5 }) && h.is('B9', '=SUM(G2:G3)-C4*(D4/B4-1)', { within: 0.5 })); } },
    { t: 'The bridge fits', f: function (s, h) { return (h.is('B10', '=E4', { within: 0.5 })); } },
    { t: 'The sentence names the volume, or that there are more boxes', f: function (s, h) { return (/(volume|more)/i.test(String(h.v('B12')))); } }
  ],
    solution: `F2: =(E2-C2)*D2
fill F2 to F3:F3
G2: =(D2-B2)*C2
fill G2 to G3:G3
B7: =SUM(F2:F3)
B8: =C4*(D4/B4-1)
B9: =SUM(G2:G3)-B8
B10: =SUM(B6:B9)
B12: Mostly the volume: 212 boxes instead of 203. A few more people than before chose the large box, too.`
  }
});
