/* Tools inside the lessons of chapter 25 (made by the course generator). */
(function () {
  'use strict';
  DESK.lab('three-managers', {
    kind: 'bi',
    text: `<p>Harbour Street and Mill Lane already have a role. Station Road doesn't yet.</p>
<ol><li>Press <b>View as</b> and look at the page as <b>Mill Lane</b>. Watch the total.</li><li>Create the role <b>Station Road</b> on the table <code>Shops</code>.</li><li>Look at the page through its eyes.</li></ol>`,
    ready: true, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'], 'Orders': ['DISTINCTCOUNT(Sales[order_id])', '#,##0'], 'Share of company': ['DIVIDE([Total sales], CALCULATE([Total sales], ALL(Shops)))', '0%'] }, roles: { 'Harbour Street': { Shops: 'Shops[shop] = "Harbour Street"' }, 'Mill Lane': { Shops: 'Shops[shop] = "Mill Lane"' } }, can: { roles: true, measure: false }, pages: [{ name: 'Sales', visuals: [{ id: 'k1', type: 'card', x: 0, y: 0, w: 4, h: 2, values: ['Total sales'] }, { id: 'k2', type: 'card', x: 4, y: 0, w: 4, h: 2, values: ['Orders'] }, { id: 'k3', type: 'card', x: 8, y: 0, w: 4, h: 2, values: ['Share of company'] }, { id: 'c1', type: 'bar', x: 0, y: 2, w: 6, h: 5, rows: ['Shops[shop]'], values: ['Total sales'], label: true }, { id: 'c2', type: 'line', x: 6, y: 2, w: 6, h: 5, rows: ['Date[Year]'], values: ['Total sales'], label: true }] }],
    goals: [
      { t: 'The role Station Road sees only its own sales', f: function (s, h) { return (Math.round(h.asRole('Station Road', '[Total sales]') / 100) === 762); } },
      { t: 'The page is seen as Station Road', f: function (s, h) { return (h.as === 'Station Road'); } }
    ],
    ask: [
      { q: '"Share of company" says 100% for each manager, although the measure uses <code>ALL(Shops)</code>. Why?', options: [['The measure is wrong', 'Without a role, it is right.'], ['For this person, the other shops don\'t exist. Not even ALL brings them back', 'That is exactly the point: a role can\'t be tricked by a formula.'], ['Every shop makes 100%', 'Of itself, yes.']], answer: 1 }
    ],
    solution: `role Station Road {"Shops": "Shops[shop] = \\"Station Road\\""}
as Station Road`
  });
})();
