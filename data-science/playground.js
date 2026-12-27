/* playground.js: the "Open notebook" page: an empty notebook in Python or R with every data file of the course. */
(function () {
  'use strict';
  var LIST = [
    ['The company', ['shops', 'products', 'customers', 'orders', 'order_lines', 'targets', 'stock', 'subscriptions']],
    ['The trial garden', ['light_trial', 'germination', 'feeds', 'soils', 'sensors', 'waterings', 'plant_names', 'tomatoes', 'harvest_raw', 'pests', 'school_gardens']],
    ['Tests and causes', ['ab_checkout', 'ab_banner', 'delivery_test', 'loyalty_card', 'card_customers', 'card_panel', 'points_line', 'vouchers', 'partner_shops', 'shop_days']],
    ['Customers, forecasts and text', ['subscribers', 'subscribers_autumn', 'subscriptions_time', 'deliveries', 'habits', 'survey', 'daily_orders', 'reviews', 'labels']]
  ];
  var START = { py: ['import pandas as pd\n\norders = pd.read_csv("data/orders.csv", parse_dates=["order_date"])\norders.head()', ''], r: ['orders <- read.csv("data/orders.csv")\nstr(orders)', ''] };
  window.OPENNOTEBOOK = function (page) {
    var el = window.DESK.el, box = el('div'), seg = el('div', { class: 'bn-seg wt-pick', role: 'group', 'aria-label': 'Language' }), all = [].concat.apply([], LIST.map(function (g) { return g[1]; }));
    function pick(l) { [].forEach.call(seg.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.l === l)); }); box.replaceChildren(); window.DESK.mount(box, { kind: 'nb', lang: l, cells: START[l].slice(), data: all }); }
    [['py', 'Python'], ['r', 'R']].forEach(function (x) { seg.appendChild(el('button', { type: 'button', 'data-l': x[0], text: x[1], onclick: function () { pick(x[0]); } })); });
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Open notebook' }));
    page.appendChild(el('p', { class: 'lead', text: 'An empty notebook with every data file of the course. Nothing here is graded. Use Files to save the data or the notebook to your computer.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, box]));
    page.appendChild(el('section', { class: 'card' }, [el('h2', { text: 'The data files' })].concat(LIST.map(function (g) { return el('p', {}, [el('b', { text: g[0] + ': ' })].concat(g[1].reduce(function (L, n, i) { if (i) L.push(', '); L.push(el('code', { text: 'data/' + n + '.csv' })); return L; }, []))); })))); pick('py');
  };
})();
