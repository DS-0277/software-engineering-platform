/* Tools inside the lessons of chapter 17 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('build-the-bridge', {
    kind: 'sheet',
    text: `<p>April to June 2024 and 2025.</p>
<ol><li><code>F2:F6</code>: price part = (new price − old price) × new pieces.</li><li><code>G2:G6</code>: volume part = (new pieces − old pieces) × old price.</li><li><code>B10</code>: price in total. <code>B11</code>: volume in general = sales 2024 × growth of all pieces.</li><li><code>B12</code>: mix = total volume part − volume in general. <code>B13</code>: the end. It must be equal to <code>E7</code>.</li></ol>`,
    sheet: `Pot | Pieces 2024 | Price 2024 | Pieces 2025 | Price 2025 | Price part | Volume part
Clay pot, small | 447 | 4 | 511 | 4.48
Clay pot, large | 95 | 14 | 111 | 15.68
Glazed pot | 100 | 22 | 101 | 24.64
Hanging basket | 91 | 13 | 92 | 14.56
Plant stand | 34 | 34 | 43 | 38.08
Total | =SUM(B2:B6) | =SUMPRODUCT(B2:B6,C2:C6) | =SUM(D2:D6) | =SUMPRODUCT(D2:D6,E2:E6)
.
Sales 2024 | =C7
Price |
Volume in general |
Mix |
Sales 2025 |
!format C2:C6 0.00
!format E2:E6 0.00
!format C7 #,##0
!format E7 #,##0
!format F2:G6 #,##0
!format B9:B13 #,##0
!width A 170
!width F 110
!width G 120
!input F2:G6
!input B10:B13`,
    goals: [
      { t: 'The price parts', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('F' + r, '=(E' + r + '-C' + r + ')*D' + r))); } },
      { t: 'The volume parts', f: function (s, h) { return (['2', '3', '4', '5', '6'].every((r) => h.is('G' + r, '=(D' + r + '-B' + r + ')*C' + r))); } },
      { t: 'Price and general volume', f: function (s, h) { return (h.is('B10', '=SUM(F2:F6)') && h.is('B11', '=C7*(D7/B7-1)', { within: 0.5 })); } },
      { t: 'Mix, and the end is right', f: function (s, h) { return (h.is('B12', '=SUM(G2:G6)-C7*(D7/B7-1)', { within: 0.5 }) && h.is('B13', '=E7', { within: 0.5 })); } }
    ],
    ask: [
      { q: 'What do you tell Rosa about the +24%?', options: [['"It is all because of the price."', 'That is about $1,000 of $1,800.'], ['"We are selling a quarter more pots."', 'The pieces rose by 12%.'], ['"About half comes from higher prices, half from more pieces. The mix hardly changed."', 'And the more important news is hidden in it: although prices rose by 12%, people didn\'t buy fewer pots.']], answer: 2 }
    ],
    solution: `F2: =(E2-C2)*D2
fill F2 to F3:F6
G2: =(D2-B2)*C2
fill G2 to G3:G6
B10: =SUM(F2:F6)
B11: =C7*(D7/B7-1)
B12: =SUM(G2:G6)-B11
B13: =SUM(B9:B12)`
  });
})();
