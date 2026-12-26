/*
 * playground.js: the "Work table" page: every tool of the course with the company's data, without goals.
 */
(function () {
  'use strict';
  var FREE = [
    ['Spreadsheet', 'All sales of 2026, line by line, on one sheet, and an empty sheet beside it.', { kind: 'sheet', h: 460, tools: ['sort', 'filter', 'table', 'format', 'rows', 'clean', 'colour', 'names', 'whatif', 'pivot', 'chart', 'sheets', 'values', 'save'], data: { sales: function () { return window.FERN.sales().filter(function (r) { return r.date >= '2026-01-01'; }); } }, sheet: '# Sales\n!data sales\n!table Sales\n!format date yyyy-mm-dd\n# Notes\n' }],
    ['Query editor', 'A price list from a supplier and the shop list, waiting to be cleaned and joined.', { kind: 'query', files: { 'prices.csv': 'Supplier;Product;Price;Valid from\nGreen Hands;Monstera ;12,50;01.03.2026\ngreen hands;Pothos;4,20;01.03.2026\nRoot & Co;Calathea;n/a;15.04.2026\nRoot & Co;Ficus;9,90;15.04.2026\n' }, queries: { Prices: 'let\n    Source = Csv.Document(File.Contents("prices.csv"), [Delimiter = ";"]),\n    #"Promoted Headers" = Table.PromoteHeaders(Source)\nin\n    #"Promoted Headers"' }, open: 'Prices', can: { code: true, queries: true, combine: true } }],
    ['Database', 'The whole company in eight tables. Write any SQL you like: nothing you change stays.', { kind: 'sql', start: 'SELECT s.shop, ROUND(SUM(l.quantity * l.unit_price * (1 - o.discount))) AS sales\nFROM order_lines l\nJOIN orders o ON o.order_id = l.order_id\nJOIN shops s ON s.shop_id = o.shop_id\nWHERE o.status = \'complete\'\nGROUP BY s.shop\nORDER BY sales DESC;', chart: { type: 'bar', x: 'shop', y: 'sales' } }],
    ['Chart maker', 'Every control, on the sales of two and a half years.', { kind: 'chart', data: 'sales', chart: { type: 'column', x: 'shop', y: 'sales', agg: 'sum' } }],
    ['BI desk', 'A finished data model in the style of Power BI. Add measures, visuals and pages.', { kind: 'bi', ready: true, h: 520, measures: { 'Total sales': ['SUM(Sales[sales])', '$#,##0'] }, views: ['report', 'data', 'model'], can: { measure: true, column: true, table: true, relate: true, visual: true, page: true, roles: true, bookmarks: true, phone: true, speed: true, calcs: true, dates: true, drill: true, alt: true } }],
    ['Tableau desk', 'All sales, ready for the shelves. Add calculations, parameters, sets and dashboards.', { kind: 'tableau', data: 'sales', h: 520, sheets: [{ name: 'Sheet 1' }], can: { calc: true, param: true, sets: true, dash: true, order: true, showme: true, sheets: true, quick: true, tips: true, zones: true } }]
  ];
  window.WORKTABLE = function (page) {
    var box = el('div'), lead = el('p'), seg = el('div', { class: 'bn-seg wt-pick', role: 'group', 'aria-label': 'Tool' });
    function pick(i) { [].forEach.call(seg.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); }); box.replaceChildren(); lead.textContent = FREE[i][1]; window.DESK.mount(box, Object.assign({}, FREE[i][2])); }
    FREE.forEach(function (f, i) { seg.appendChild(el('button', { type: 'button', text: f[0], onclick: function () { pick(i); } })); });
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Work table' })); page.appendChild(el('p', { class: 'lead', text: 'Every tool of the course, with the data of Fern & Field. Nothing here is graded, and Start again brings everything back.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, lead, box])); pick(0);
  };
  window.WORKTABLE.free = FREE;
})();
