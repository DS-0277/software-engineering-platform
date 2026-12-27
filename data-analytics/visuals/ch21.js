/* Chapter 21: Tableau, building views. */
(function () {
  'use strict';
  var G = GREENHOUSE, S = [['Harbour Street', 152653, 'teal'], ['Mill Lane', 116693, 'mustard'], ['Online', 102666, 'plum'], ['Station Road', 76223, 'rose']], K = ['s0', 's1', 's2', 's3'], TK = ['t0', 't1', 't2', 't3', 't4'], ax = function (v) { return -3.8 + v / 160000 * 7.4; }, usd = function (v) { return '$' + Math.round(v / 1000) + 'K'; };
  KT3D.lab('blue-green-3d', {
    set: 'greenhouse', view: { dist: 10.6, pitch: 0.44, y: 0.6, z: 0.2 },
    actors: G.mix(G.each(K, function (k, i) { return ['t_pot', { x: -3 + i * 2, z: 0.2, s: 1, tint: S[i][2], tag: S[i][0], tone: 'lake', info: [S[i][0], 'Total sales $' + S[i][1].toLocaleString('en-US') + '.'] }]; }),
      G.each(TK, function (k, i) { return ['t_mark', { x: ax(i * 40000), z: 1.9, s: 0.6, tint: 'moss', tag: '$' + i * 40 + 'K', tone: 'moss', vis: 0, info: ['A tick on the axis', 'The distance between two ticks always means the same amount.'] }]; }),
      G.each(['m0', 'm1', 'm2'], function (k, i) { return ['t_bloom', { x: -3 + i * 0.7, z: 0, s: 0.8, tint: ['rose', 'mustard', 'teal'][i], tag: 'May ' + (2024 + i), tone: 'dark', vis: 0, info: ['May ' + (2024 + i), 'Sales $' + ['17,841', '21,433', '23,635'][i] + '.'] }]; }),
      { ruler: ['line', { a: 't0', b: 't4', tint: 'moss', vis: 0 }], sign: ['t_easel', { x: 4.1, z: -2, s: 0.85, tag: 'blue: headers', tone: 'lake' }] }),
    scenes: [
      { tab: 'Blue: headers', start: ['Four pots, four names', 'The pill <code>shop</code> is blue. Tableau puts up one header for each value, side by side.'], steps: [
        { t: 'Equal distances', p: 'The pots stand equally far apart. <b>The distance says nothing.</b> It is only an order: here, by the alphabet.', do: G.set(K, { idle: 'glow' }) },
        { t: 'Any order is possible', p: 'You may sort headers as you like, for example the smallest first. Every order is equally "true".', do: G.each(K, function (k, i) { return { idle: '', x: 3 - i * 2, hop: 0.6 }; }) }
      ] },
      { tab: 'Green: an axis', set: G.mix(G.each(K, function (k, i) { return { x: -3 + i * 2, z: -0.6 }; }), G.set(TK, { vis: 1 }), { ruler: { vis: 1 }, sign: { tag: 'green: an axis', tone: 'moss' } }), start: ['Now a scale', 'The pill <code>SUM(sales)</code> is green. It makes an axis from $0 to $160K.'], steps: [
        { t: 'Each pot goes to its value', p: 'Harbour Street stands at 153, Station Road at 76. <b>Now the distance means money.</b>', do: G.each(K, function (k, i) { return { x: ax(S[i][1]), z: [-0.6, 0.6, -0.9, 0.3][i], hop: 0.4, tag: [S[i][0].split(' ')[0]] + ' ' + usd(S[i][1]) }; }) },
        { t: 'Nobody may be moved', p: 'On an axis, you can\'t sort. Whoever moves a pot changes its value.', do: { s3: { x: ax(140000), idle: 'shake' } }, pop: ['red', 'Flow broken: a wrong value', 'Station Road now stands at $140K. On a green axis, the place is the number. Only blue headers can be rearranged.', 0, 'Back to the headers'] }
      ] },
      { tab: 'A date can be both', set: G.mix(G.set(K, { vis: 0 }), { m0: { x: -3, vis: 1 }, m1: { x: 0, vis: 1 }, m2: { x: 3, vis: 1 }, sign: { tag: 'MONTH(date)', tone: 'dark' } }), start: ['Three Mays', 'May 2024, May 2025 and May 2026, three plants.'], steps: [
        { t: 'Green: a point in time', p: 'On a time axis, each May has its own place, one year apart. The line has 30 points.', do: G.mix(G.each(['m0', 'm1', 'm2'], function (k, i) { return { idle: 'glow', tag: ['May 2024: $18K', 'May 2025: $21K', 'May 2026: $24K'][i], tone: 'moss' }; }), { sign: { tag: 'green: 30 points', tone: 'moss' } }) },
        { t: 'Blue: only the part "May"', p: 'As a date part, the year doesn\'t matter. All three stand under <b>one</b> header.', do: { m0: { x: -0.75, z: 0.3, idle: '', tag: '' }, m1: { x: 0, z: 0, idle: '', tag: 'May: $63K', tone: 'lake' }, m2: { x: 0.75, z: 0.3, idle: '', tag: '' }, sign: { tag: 'blue: 12 headers', tone: 'lake' } } },
        { t: 'Read as "last May"', p: 'Somebody reads $63K and thinks of last May. But that was $24K.', do: { m1: { idle: 'shake' } }, pop: ['red', 'Flow broken: three years in one point', 'With the blue month, three Mays were added up. Take the green one for a course, or put YEAR(date) on Colour.', 1, 'Look at the axis again'] }
      ] }
    ]
  });

  var C = [['Houseplants', 55.3, 'teal'], ['Garden plants', 32.9, 'moss'], ['Pots', 25.8, 'persimmon'], ['Seeds & bulbs', 14.7, 'mustard'], ['Care', 13.2, 'lake'], ['Tools', 10.7, 'plum']], B = G.names('b', 6), L = 7.2, sum = 152.6, run = 0, POS = C.map(function (c) { var w = c[1] / sum * L, x = -L / 2 + run + w / 2; run += w; return [x, w]; });
  var TOG = G.each(B, function (k, i) { return { x: POS[i][0], sx: POS[i][1] * 1.52, sy: 1, sz: 1, y: 0, tint: 'cream', tag: i === 1 ? 'Harbour Street' : '', tone: 'dark' }; }), GAP = function (i) { return POS[i][0] + (i - 2.5) * 0.24; };
  var cans = ['Colour', 'Size', 'Label', 'Detail', 'Tooltip'];
  KT3D.lab('paint-table-3d', {
    set: 'pottingshed', view: { dist: 11, pitch: 0.55, y: 0.4, z: 0.5 },
    actors: G.mix(G.each(B, function (k, i) { return ['t_block', Object.assign({ z: -0.4, info: [C[i][0], '$' + C[i][1] + 'K of the $152.7K in Harbour Street.'] }, TOG[k])]; }), G.each(['c0', 'c1', 'c2', 'c3', 'c4'], function (k, i) { return ['t_can', { x: -3.6 + i * 1.8, z: 2.1, s: 0.65, tint: ['persimmon', 'mustard', 'teal', 'grey', 'plum'][i], tag: cans[i], tone: 'dark', info: [cans[i], ['A dimension splits, a measure makes a gradient.', 'Larger value, larger mark.', 'Writes the value on the mark.', 'Splits without being seen.', 'Shows more on hover, and splits nothing.'][i]] }]; }), { n: ['t_board', { x: 4.4, z: -1.6, s: 0.85, tag: '1 mark', tone: 'dark' }], lens: ['t_lens', { x: 0.6, z: 0.5, y: 0.6, s: 0.7, vis: 0 }] }),
    scenes: [
      { tab: 'Colour', start: ['One bar, one mark', 'Sales of Harbour Street: $152.7K. Nothing lies on the Marks card yet.'], steps: [
        { t: 'category on Colour', p: 'The bar gets six colours. But look: it also gets <b>six pieces</b>, each with its own sum.', do: G.mix(G.each(B, function (k, i) { return { x: GAP(i), tint: C[i][2], tag: '$' + Math.round(C[i][1]) + 'K', tone: C[i][2], hop: 0.3 }; }), { c0: { idle: 'glow' }, n: { tag: '6 marks' } }) },
        { t: 'product on Colour instead', p: 'With 37 products, there would be 37 thin pieces and 37 shades.', do: { n: { tag: '37 marks', tone: 'red', idle: 'shake' } }, pop: ['red', 'Flow broken: 37 colours', 'Nobody can tell more than about seven colours apart. Put a large dimension on Detail, or show only the largest ones.', 1, 'Try Detail'] }
      ] },
      { tab: 'Detail', set: G.mix(TOG, { n: { tag: '1 mark', tone: 'dark', idle: '' } }), start: ['Again one bar', 'Now the same field on another place.'], steps: [
        { t: 'category on Detail', p: 'The bar keeps its colour, but thin gaps appear: <b>six marks</b>, without anyone seeing what they stand for.', do: G.mix(G.each(B, function (k, i) { return { x: GAP(i), tag: '' }; }), { c3: { idle: 'glow' }, n: { tag: '6 marks' } }) },
        { t: 'What is it good for?', p: 'In a scatter plot, <code>product</code> on Detail makes 37 dots out of one. With lines, one line per product. <b>It splits, without shouting.</b>', do: { n: { idle: 'glow' } } }
      ] },
      { tab: 'Size and Label', set: G.mix(G.each(B, function (k, i) { return { x: -3.5 + i * 1.4, sx: 0.8, tint: 'cream', tag: C[i][0], tone: 'dark' }; }), { n: { tag: '6 marks', tone: 'dark', idle: '' } }), start: ['Six categories, side by side', 'All equally large. Nothing says who sells how much.'], steps: [
        { t: 'SUM(sales) on Size', p: 'A measure on Size: larger value, larger mark. One can see who is ahead, but not by how much.', do: G.mix(G.each(B, function (k, i) { var f = 0.45 + C[i][1] / 55.3 * 0.75; return { sx: f, sz: f, sy: f * 1.4 }; }), { c1: { idle: 'glow' } }) },
        { t: 'SUM(sales) on Label', p: 'Now the number stands on it. The number of marks stays the same: <b>a measure never splits.</b>', do: G.mix(G.each(B, function (k, i) { return { tag: '$' + C[i][1] + 'K', tone: 'teal' }; }), { c1: { idle: '' }, c2: { idle: 'glow' } }) }
      ] },
      { tab: 'Tooltip', set: G.mix(TOG, { n: { tag: '1 mark', tone: 'dark', idle: '' } }), start: ['One bar again', 'Some numbers are only interesting for whoever asks.'], steps: [
        { t: 'SUM(quantity) on Tooltip', p: 'Nothing changes in the picture. Only when the mouse is on the bar does the number appear.', do: { c4: { idle: 'glow' }, lens: { vis: 1, tag: 'on hover: more numbers', tone: 'plum' } } }
      ] }
    ]
  });

  function shelves(o) { var pill = function (t) { var g = /^(SUM|AVG|COUNTD?|Measure Values)|~$/.test(t); return '<span style="display:inline-block;margin:2px 4px 2px 0;padding:3px 10px;border-radius:999px;color:#fff;background:' + (g ? '#3f7d4e' : '#2f6791') + '">' + t.replace('~', ' (point in time)') + '</span>'; }; return '<div style="display:grid;gap:7px">' + Object.keys(o).map(function (k) { return '<div style="display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;background:#ecdfc2;border-radius:8px;padding:6px 10px"><b style="min-width:74px">' + k + '</b><span>' + o[k].map(pill).join('') + '</span></div>'; }).join('') + '</div>'; }
  BENCH.judge('pill-detective', { word: 'View', end: 'You can read a view before it is drawn. This is what distinguishes people who <b>build</b> with Tableau from those who try until it looks right.', items: [
    { html: shelves({ Columns: ['MONTH(date)'], Rows: ['SUM(sales)'] }), q: 'Three years of data. How many points does the line have?', answer: 1, options: [['30', 'That would be the green point in time.'], ['12, and each one adds up up to three years', 'The month is blue: a part of the date without the year.'], ['3', 'That would be YEAR(date).'], ['1', 'The month divides into twelve.']] },
    { html: shelves({ Rows: ['shop'], Columns: ['SUM(sales)'], Detail: ['category'] }), q: '4 shops, 6 categories. What do you see?', answer: 2, options: [['4 bars, each in one piece', 'Detail splits, too.'], ['24 bars below each other', 'For this, category would have to be on Rows.'], ['4 bars with thin gaps, together 24 pieces', 'Detail splits the marks without giving them a colour.'], ['An error', 'Tableau draws it without a complaint.']] },
    { html: shelves({ Columns: ['SUM(quantity)'], Rows: ['SUM(sales)'] }), q: 'This should become a scatter plot of the 37 products. What is missing?', answer: 0, options: [['product on Detail', 'Without a dimension, everything becomes one single dot.'], ['product on Filters', 'A filter doesn\'t divide.'], ['A dual axis', 'There are already two axes.'], ['Nothing', 'There would be only one dot.']] },
    { html: shelves({ Rows: ['shop'], Columns: ['COUNTD(order_id)'] }), q: 'What is the sentence for this view?', answer: 3, options: [['For each order, the shop', 'The blue one comes after "for each".'], ['For each shop, the number of rows', 'That would be COUNT. An order can have several rows.'], ['The orders, sorted by shop', 'Nothing is listed here, it is counted.'], ['For each shop, the number of different orders', 'COUNTD counts each order once.']] },
    { html: shelves({ Columns: ['MONTH(date)~'], Rows: ['SUM(sales)'], Colour: ['shop'] }), q: 'And this one?', answer: 1, options: [['One line in four shades', 'A dimension on Colour splits.'], ['Four lines over 30 months', 'Green month: point in time. shop on Colour: one line each.'], ['Four bars', 'With time on the axis, Tableau draws lines.'], ['Twelve points per shop', 'That would be the blue month.']] }
  ] });
})();
