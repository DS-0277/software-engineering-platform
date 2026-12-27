/* Tools inside the lessons of chapter 14 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('shop-scorecard', {
    kind: 'sheet',
    text: `<p>Fill in the scorecard for the first half of 2026. Online has no floor space: there it should say <code>–</code>.</p>
<ol><li><code>F2:F5</code>: conversion. <code>G2:G5</code>: average order. <code>H2:H5</code>: sales per m².</li><li><code>I2:I5</code>: gross profit per working hour.</li></ol>`,
    sheet: `Shop | Visitors | Orders | Sales | m² | Conversion | Average order | Sales per m² | Profit per hour | Gross profit | Hours
Harbour Street | 4310 | 1243 | 34442 | 210 | | | | | 20007 | 1560
Mill Lane | 3720 | 992 | 26018 | 160 | | | | | 15260 | 1240
Station Road | 1610 | 479 | 13436 | 120 | | | | | 7890 | 980
Online | 48900 | 1235 | 32201 | | | | | | 18941 | 900
!format B2:D5 #,##0
!format F2:F5 0.0%
!format G2:G5 0.00
!format H2:H5 0
!format I2:I5 0.00
!format J2:K5 #,##0
!width A 130
!input F2:I5`,
    goals: [
      { t: 'Conversion and average order', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('F' + r, '=C' + r + '/B' + r) && h.is('G' + r, '=D' + r + '/C' + r))); } },
      { t: 'Sales per square metre, without an error for Online', f: function (s, h) { return (['2', '3', '4'].every((r) => h.is('H' + r, '=D' + r + '/E' + r)) && h.v('H5') === '–'); } },
      { t: 'Gross profit per hour', f: function (s, h) { return (['2', '3', '4', '5'].every((r) => h.is('I' + r, '=J' + r + '/K' + r))); } }
    ],
    ask: [
      { q: 'Station Road has the highest conversion. Is Milo\'s team the best at selling?', options: [['No, the shop is too small', 'Size doesn\'t matter for conversion.'], ['Yes, clearly', '29.8% against 28.8% is a small lead.'], ['Perhaps. During the roadworks, probably only people came who really wanted to buy', 'Fewer strollers, higher conversion. A rate can also rise because its lower part shrinks.']], answer: 2 }
    ],
    hint: '<code>=IF(E2="", "–", D2/E2)</code>',
    solution: `F2: =C2/B2
fill F2 to F3:F5
G2: =D2/C2
fill G2 to G3:G5
H2: =IF(E2="","–",D2/E2)
fill H2 to H3:H5
I2: =J2/K2
fill I2 to I3:I5`
  });

  DESK.lab('three-churns', {
    kind: 'sql',
    text: `<p>June 2026 for the plant subscriptions. One row with four columns:</p>
<ol><li><code>at_start</code>: subscriptions that were running on 1 June (started before, and not ended before).</li><li><code>lost</code>: of these, those that ended in June.</li><li><code>joined</code>: started in June.</li><li><code>churn</code>: lost / at_start, in percent with one decimal.</li></ol>`,
    start: "SELECT subscription_id, plan, started, ended\nFROM subscriptions\nORDER BY started DESC\nLIMIT 10;", tables: ['subscriptions'],
    goals: [
      { t: 'The month of June in one row', sql: `SELECT SUM(CASE WHEN started < '2026-06-01' AND (ended IS NULL OR ended >= '2026-06-01') THEN 1 ELSE 0 END) AS at_start,
       SUM(CASE WHEN started < '2026-06-01' AND ended BETWEEN '2026-06-01' AND '2026-06-30' THEN 1 ELSE 0 END) AS lost,
       SUM(CASE WHEN started BETWEEN '2026-06-01' AND '2026-06-30' THEN 1 ELSE 0 END) AS joined,
       ROUND(100.0 * SUM(CASE WHEN started < '2026-06-01' AND ended BETWEEN '2026-06-01' AND '2026-06-30' THEN 1 ELSE 0 END)
             / SUM(CASE WHEN started < '2026-06-01' AND (ended IS NULL OR ended >= '2026-06-01') THEN 1 ELSE 0 END), 1) AS churn
FROM subscriptions;` }
    ],
    ask: [
      { q: 'Somebody calculates 25 / (203 + 34) = 10.5%. What is the difference?', options: [['Here the new ones of June are in the lower number as well. They have hardly had time to leave', 'So the churn looks smaller the faster you grow. That is why the start of the month is the usual choice.'], ['It counts double', 'Nobody is counted twice.'], ['A mistake in the calculation', 'The calculation is right.']], answer: 0 }
    ],
    hint: '<code>ended IS NULL</code> means: still running.',
    solution: `SELECT SUM(CASE WHEN started < '2026-06-01' AND (ended IS NULL OR ended >= '2026-06-01') THEN 1 ELSE 0 END) AS at_start,
       SUM(CASE WHEN started < '2026-06-01' AND ended BETWEEN '2026-06-01' AND '2026-06-30' THEN 1 ELSE 0 END) AS lost,
       SUM(CASE WHEN started BETWEEN '2026-06-01' AND '2026-06-30' THEN 1 ELSE 0 END) AS joined,
       ROUND(100.0 * SUM(CASE WHEN started < '2026-06-01' AND ended BETWEEN '2026-06-01' AND '2026-06-30' THEN 1 ELSE 0 END)
             / SUM(CASE WHEN started < '2026-06-01' AND (ended IS NULL OR ended >= '2026-06-01') THEN 1 ELSE 0 END), 1) AS churn
FROM subscriptions;`
  });
})();
