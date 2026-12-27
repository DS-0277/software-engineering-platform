window.LESSONS.push({
  id: 'sort-sets-bins',
  title: 'Sorting, groups, sets and bins',
  summary: 'Ordering, hierarchies, top N, in or out of a set.',
  sections: [
    {
      heading: 'Four tools to arrange values',
      html: `
<ul><li><b>Sorting</b>: by a measure, not by the alphabet. It stays right even if the data changes.</li><li><b>Group</b>: combine several values into one. "Harbour Street, Mill Lane, Station Road" becomes "Street shops". Fixed until you change it.</li><li><b>Set</b>: each value is either <b>in</b> or <b>out</b>. "The ten best products" and all the others. Can calculate itself anew.</li><li><b>Bins</b>: cut a number into steps of equal width. Prices 0 to 10, 10 to 20 ... From this, a <b>histogram</b> is made.</li></ul>
`
    },
    {
      heading: 'Sets are more than filters',
      html: `
<p>A filter throws the rest away. A set <b>keeps</b> it, as the other group. So you can answer: how much do the best ten products bring, <b>compared with all the others</b>? Put the set on Rows or on Colour, and you see both sides.</p>
`
    },
    {
      heading: 'Hierarchies',
      html: `
<p>If you put <code>category</code> and <code>product</code> into a hierarchy, a <b>+</b> appears at the pill, and readers open the next level with a click. With dates, Tableau does this by itself.</p>
`,
      tip: 'Make a group only for things that really don\'t change, such as three streets. As soon as new values can appear, they land in "Other" without anybody noticing. Then a calculated field with <code>IF</code> or a column in the source is better.'
    }
  ],
  exercises: [
    {
      id: 'sort-sets-bins-1',
      title: 'Street or web, cheap or expensive',
      instructions: `<ol><li>Make a <b>group</b> named <b>Place</b> from <code>shop</code>: Harbour Street, Mill Lane and Station Road together, Online stays alone.</li><li>Sheet <b>Place</b>: <code>SUM(sales)</code> by <code>Place</code>, coloured by <code>Place</code>, columns by <code>YEAR(date)</code> (as bars).</li><li>Make <b>bins</b> named <b>Price band</b> from <code>unit_price</code> with size <b>5</b>.</li><li>Sheet <b>Prices</b>: the number of sales lines (<code>Sales (Count)</code>) by <code>Price band</code>, upright bars.</li></ol>`,
      kind: 'tableau',
      can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
can: { sheets: true, sets: true, calc: false }, sheets: [{ name: 'Place by year' }],
      goals: [
      { t: 'The group puts the three shops together', f: function (s, h) { return (!!h.group('Place') && Object.values(h.group('Place').map).some((L) => L.length === 3 && ['Harbour Street', 'Mill Lane', 'Station Road'].every((s) => L.includes(s)))); } },
      { t: 'Sales of both groups by year', f: function (s, h) { return (h.on('rows|cols|color', 'Place', 'Place by year') && h.on('rows|cols', 'YEAR(date)', 'Place by year') && h.on('rows|cols', 'SUM(sales)', 'Place by year') && h.marks('Place by year') === 6); } },
      { t: 'Bins of 5 dollars', f: function (s, h) { return (!!h.bin('Price band') && h.bin('Price band').f === 'unit_price' && h.bin('Price band').size === 5); } },
      { t: 'The histogram', f: function (s, h) { return (h.only('cols', ['Price band'], 'Prices') && h.on('rows', 'COUNT(Sales)', 'Prices')); } }
    ],
      ask: [
      { q: 'The histogram counts sales lines, not products. What does the high bar on the left say?', options: [['We have many cheap products', 'You\'d have to count products for that.'], ['Cheap things are sold most often', '18,872 of 31,210 lines cost less than $10 per piece.'], ['Cheap things bring the most money', 'Not at all: count isn\'t sales.']], answer: 1 }
    ],
      hint: 'Tick the three shops in the window, type the name at the top, then "Group the ticked".',
      solution: `group Place = shop { 'Street': ['Harbour Street', 'Mill Lane', 'Station Road'] }
cols YEAR(date)
rows SUM(sales)
color Place
mark bar
bin Price band = unit_price 5
sheet Prices
cols Price band
rows COUNT(Sales)`
    },
    {
      id: 'sort-sets-bins-2',
      title: 'Which tool?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Set', 'Group', 'Bins', 'Sorting'],
      items: [
      { text: '"The customers who have bought more than ten times, against all the others"', bucket: 'Set', why: 'In or out, and it updates itself.' },
      { text: '"Saltmarsh and Elmhurst are both in the south"', bucket: 'Group', why: 'Fixed, a few values, a name.' },
      { text: '"How are the order values distributed?"', bucket: 'Bins', why: 'Steps of equal width.' },
      { text: '"The strongest at the top"', bucket: 'Sorting', why: 'By a measure.' },
      { text: '"The products that Omar has ticked, to compare them with the rest"', bucket: 'Set', why: 'Chosen by hand, and both sides stay visible.' },
      { text: '"Customers by age in steps of ten years"', bucket: 'Bins', why: 'A number becomes groups.' }
    ]
    }
  ],
  quiz: [
    { q: 'What is the difference between a set and a filter?', options: ['None', 'A set keeps the others as a second group', 'A filter is slower', 'A set only works with numbers'], answer: 1, explain: 'In or out, both remain visible.' },
    { q: 'What do you need for a histogram?', options: ['A set', 'Bins of a number, and a count', 'A group of shops', 'Two measures'], answer: 1, explain: 'The bins on Columns, the count on Rows.' },
    { q: 'A new shop opens. What happens with your group "Street shops"?', options: ['It is added automatically', 'It is missing there until somebody changes the group', 'The group is deleted', 'It is counted twice'], answer: 1, explain: 'Groups are fixed lists.' }
  ],
  project:
  {
    id: 'sort-sets-bins-p',
    title: 'The product report',
    instructions: `<p>For Omar, in one workbook, about <b>2026</b> only:</p>
<ol><li>A set <b>Top 5</b>: the top 5 of <code>product</code> by <code>SUM(sales)</code>.</li><li>Sheet <b>Ranking</b>: products as bars, largest first, only the <b>top 15</b> by <code>SUM(sales)</code>, coloured by <code>category</code>, with the number as a label.</li><li>Sheet <b>Top 5 against the rest</b>: <code>SUM(sales)</code> over the months as points in time, one line for in and one for out (colour: the set).</li><li>On both sheets the filter <code>YEAR(date)</code> = 2026.</li></ol>`,
    kind: 'tableau',
    can: { sheets: true, calc: false }, fields: ['category', 'product', 'shop', 'town', 'channel', 'date', 'order_id', 'customer_id', 'quantity', 'unit_price', 'sales', 'cost', 'returned'], sheets: [{ name: 'Shops' }],
can: { sheets: true, sets: true, calc: false }, sheets: [{ name: 'Ranking' }],
    goals: [
    { t: 'The set Top 5', f: function (s, h) { return (!!h.set('Top 5') && !!h.set('Top 5').top && h.set('Top 5').top.n === 5); } },
    { t: 'The ranking: 15 products, sorted, coloured, with numbers', f: function (s, h) { return (h.marks('Ranking') === 15 && h.sorted('product', 'SUM(sales)', 'Ranking') && h.on('color', 'category', 'Ranking') && h.on('label', 'SUM(sales)', 'Ranking')); } },
    { t: 'In and out over the months', f: function (s, h) { return (h.on('cols', 'MONTH(date)~', 'Top 5 against the rest') && h.on('color', 'Top 5', 'Top 5 against the rest') && h.marks('Top 5 against the rest') === 12); } },
    { t: 'Both only for 2026', f: function (s, h) { return (['Ranking', 'Top 5 against the rest'].every((n) => !!h.sheet(n) && !!h.filter('YEAR(date)', n))); } }
  ],
    ask: [
    { q: 'Lavender is number 1 in 2026, but the set "Top 5" doesn\'t contain the five best of 2026. Why?', options: [['Sets are random', 'They follow a fixed order.'], ['The set is calculated over all years, before the filter on the year', 'Only a <b>context</b> filter runs earlier. This is the topic of Lesson 22.2.'], ['Lavender isn\'t a plant', 'It is.']], answer: 1 }
  ],
    solution: `set Top 5 = product top 5 by SUM(sales)
rows product
cols SUM(sales)
sort product by SUM(sales) desc
color category
label SUM(sales)
filter YEAR(date) in 2026 context
filter product top 15 by SUM(sales)
sheet Top 5 against the rest
cols MONTH(date)~
rows SUM(sales)
color Top 5
filter YEAR(date) in 2026`
  }
});
