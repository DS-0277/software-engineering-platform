/*
 * data.js: the invented company of the Data Analytics course. Fern & Field sells plants in three shops and online.
 * Everything is worked out from one seed, so the page, the tests and the answers always see the same rows.
 *
 *   FERN.tables()            { shops, products, customers, orders, order_lines, targets, stock, subscriptions }, each a list of objects
 *   FERN.sales()             one flat row per order line, for spreadsheets and the desks
 *   FERN.TRUTH               what is hidden in the data on purpose
 *   Dates are texts such as '2025-04-30'. The data runs from 1 January 2024 to 30 June 2026.
 */
(function (root) {
  'use strict';
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var DAY = 864e5, iso = function (t) { return new Date(t).toISOString().slice(0, 10); }, utc = function (s) { return Date.parse(s + 'T00:00:00Z'); };
  var START = '2024-01-01', END = '2026-06-30';

  var SHOPS = [[1, 'Harbour Street', 'Saltmarsh', '2016-03-12', 210], [2, 'Mill Lane', 'Oakford', '2019-09-02', 160], [3, 'Station Road', 'Westbury', '2022-04-23', 120], [4, 'Online', null, '2020-05-01', null]];
  // name, category, supplier, price, cost, how often it sells
  var P = [
    ['Monstera', 'Houseplants', 'Greenway', 24, 11.5, 9], ['Snake plant', 'Houseplants', 'Greenway', 18, 7.8, 10], ['Peace lily', 'Houseplants', 'Greenway', 15, 6.9, 8], ['Boston fern', 'Houseplants', 'Fernhill', 12.5, 5.2, 9], ['Rubber plant', 'Houseplants', 'Greenway', 22, 10.4, 5], ['Pothos', 'Houseplants', 'Fernhill', 9.5, 3.4, 11], ['Calathea', 'Houseplants', 'Fernhill', 19.5, 10.1, 5], ['Moth orchid', 'Houseplants', 'Lindqvist', 21, 10.9, 7], ['Mini cactus', 'Houseplants', 'Lindqvist', 4.5, 1.2, 12], ['Olive tree', 'Houseplants', 'Lindqvist', 48, 27, 2],
    ['Lavender', 'Garden plants', 'Fernhill', 6.5, 2.4, 12], ['Hydrangea', 'Garden plants', 'Greenway', 16, 7.2, 7], ['Climbing rose', 'Garden plants', 'Rosewood', 19, 8.8, 6], ['Geranium', 'Garden plants', 'Fernhill', 3.8, 1.3, 14], ['Tomato plant', 'Garden plants', 'Fernhill', 3.2, 1.1, 12], ['Box hedge', 'Garden plants', 'Rosewood', 11, 5.6, 4], ['Japanese maple', 'Garden plants', 'Rosewood', 65, 36, 1.5], ['Strawberry plant', 'Garden plants', 'Fernhill', 2.9, 1, 9],
    ['Tulip bulbs', 'Seeds & bulbs', 'Lindqvist', 5.5, 2.1, 9], ['Daffodil bulbs', 'Seeds & bulbs', 'Lindqvist', 4.9, 1.8, 8], ['Wildflower mix', 'Seeds & bulbs', 'Fernhill', 3.5, 0.9, 10], ['Basil seeds', 'Seeds & bulbs', 'Fernhill', 2.2, 0.5, 9], ['Sunflower seeds', 'Seeds & bulbs', 'Fernhill', 2.4, 0.5, 8], ['Pumpkin seeds', 'Seeds & bulbs', 'Fernhill', 2.6, 0.6, 4],
    ['Clay pot, small', 'Pots', 'Kiln & Co', 4, 1.5, 12], ['Clay pot, large', 'Pots', 'Kiln & Co', 14, 6.3, 6], ['Glazed pot', 'Pots', 'Kiln & Co', 22, 9.9, 5], ['Hanging basket', 'Pots', 'Kiln & Co', 13, 5.5, 5], ['Plant stand', 'Pots', 'Kiln & Co', 34, 17.5, 2],
    ['Hand trowel', 'Tools', 'Rosewood', 8.5, 3.6, 5], ['Pruning shears', 'Tools', 'Rosewood', 17, 8.1, 4], ['Watering can', 'Tools', 'Rosewood', 19.5, 9, 5], ['Garden gloves', 'Tools', 'Rosewood', 7, 2.7, 6],
    ['Potting soil 20 l', 'Care', 'Greenway', 8, 3.7, 12], ['Plant food', 'Care', 'Greenway', 6.8, 2, 8], ['Slug pellets', 'Care', 'Greenway', 5.4, 2.2, 4], ['Moisture meter', 'Care', 'Lindqvist', 11, 4.1, 3]
  ];
  // sales by month, 1 = an average month
  var SEASON = { 'Houseplants': [1.05, 1.05, 0.95, 0.85, 0.85, 0.8, 0.8, 0.85, 1, 1.05, 1.2, 1.55], 'Garden plants': [0.15, 0.3, 1.1, 2.1, 2.5, 1.7, 1, 0.75, 0.8, 0.6, 0.25, 0.1], 'Seeds & bulbs': [0.6, 1.2, 1.8, 1.3, 0.7, 0.35, 0.3, 0.6, 1.8, 2, 0.9, 0.35], 'Pots': [0.7, 0.8, 1.1, 1.4, 1.4, 1.1, 0.9, 0.9, 0.9, 0.9, 0.9, 1.2], 'Tools': [0.5, 0.7, 1.4, 1.7, 1.5, 1.1, 0.8, 0.7, 0.8, 0.8, 0.7, 1.3], 'Care': [0.6, 0.8, 1.3, 1.6, 1.5, 1.2, 1, 0.9, 0.9, 0.8, 0.6, 0.6] };
  var FIRST = 'Ada Amir Anna Aisha Ben Bella Carl Chen Clara Dan Diego Elena Emma Erik Fatima Finn Grace Hana Hugo Ida Ines Ivan Jack Jana Jonas Kai Kofi Lara Lena Leo Lily Lina Luca Maya Mei Milo Mina Nadia Nina Noah Nora Olga Omar Oscar Paula Petra Priya Rosa Ruth Sam Sara Sofia Theo Tom Uma Vera Will Yara Yusuf Zoe'.split(' ');
  var LAST = 'Abbott Ahmed Alvarez Baker Banks Berg Bishop Brandt Brooks Carver Chan Cole Costa Cruz Dahl Dean Diaz Drew Ellis Evans Farah Fischer Ford Garcia Grant Hale Hansen Hart Holm Hughes Ito Jansen Jones Kaur Kelly Khan Klein Lang Lee Lopez Lund Marsh Meyer Moreno Nash Novak Okoye Olsen Owens Park Patel Perez Price Quinn Ramos Reed Rossi Ruiz Sato Shah Silva Stone Tan Vance Walsh Weber White Wood Young Zhang'.split(' ');
  var TOWNS = [['Saltmarsh', 34], ['Oakford', 26], ['Westbury', 20], ['Elmhurst', 11], ['Northcote', 9]], CHANNELS = [['Walk-in', 34], ['Search', 24], ['Instagram', 20], ['Friend', 14], ['Flyer', 8]];

  var TRUTH = {
    roadworks: { shop: 3, from: '2026-03-02', to: '2026-05-22', factor: 0.55 },      // the street in front of Station Road is closed
    potPrices: { category: 'Pots', from: '2025-03-01', factor: 1.12 },               // the price of every pot goes up by 12%
    onlineGrowth: 'Online orders grow all the time, the shops hardly grow',
    calathea: { product: 7, from: '2025-10-01', returns: 0.24 },                     // a bad delivery: many Calatheas come back
    sale: { from: '2025-11-24', to: '2025-12-01', discount: 0.2, factor: 1.9 }       // a week with 20% off
  };

  var cache = null, flat = null;
  function pick(r, list, w) { var s = 0, i; for (i = 0; i < list.length; i++) s += w(list[i], i); var x = r() * s; for (i = 0; i < list.length; i++) { x -= w(list[i], i); if (x < 0) return list[i]; } return list[list.length - 1]; }
  function cents(x) { return Math.round(x * 100 + 1e-7) / 100; }

  function build() {
    var r = rng(20240101), T = { shops: [], products: [], customers: [], orders: [], order_lines: [], targets: [], stock: [], subscriptions: [] };
    SHOPS.forEach(function (s) { T.shops.push({ shop_id: s[0], shop: s[1], town: s[2], opened: s[3], square_metres: s[4] }); });
    P.forEach(function (p, i) { T.products.push({ product_id: i + 1, product: p[0], category: p[1], supplier: p[2], price: p[3], cost: p[4] }); });
    var byShop = { 1: [], 2: [], 3: [], 4: [] }, used = {};
    function customer(date, shop) {
      var name, n = 0; do { name = FIRST[Math.floor(r() * FIRST.length)] + ' ' + LAST[Math.floor(r() * LAST.length)]; } while (used[name] && ++n < 40);
      used[name] = (used[name] || 0) + 1;
      var home = { 1: 'Saltmarsh', 2: 'Oakford', 3: 'Westbury' }[shop], town = home && r() < 0.8 ? home : pick(r, TOWNS, function (t) { return t[1]; })[0];
      var ch = pick(r, CHANNELS, function (c) { return shop === 4 ? { 'Walk-in': 3, Search: 38, Instagram: 34, Friend: 18, Flyer: 7 }[c[0]] : c[1]; })[0];
      var c = { customer_id: T.customers.length + 1, name: name, email: name.toLowerCase().replace(/[^a-z]+/g, '.') + (used[name] > 1 ? used[name] : '') + '@example.com', town: town, joined: date, channel: ch };
      T.customers.push(c); byShop[shop].push([c.customer_id, 0.25 + 2.2 * Math.pow(r(), 3)]); return c.customer_id;
    }
    var t0 = utc(START), t1 = utc(END), oid = 10000, lid = 0, base = { 1: 5.6, 2: 4.2, 3: 3.3, 4: 2.1 };
    // regular customers from before the data starts
    [1, 2, 3, 4].forEach(function (s) { for (var i = 0; i < 60; i++) customer(iso(utc('2023-01-05') + Math.floor(r() * 355) * DAY), s); });
    for (var t = t0; t <= t1; t += DAY) {
      var d = iso(t), dt = new Date(t), mo = dt.getUTCMonth(), wd = dt.getUTCDay(), years = (t - t0) / DAY / 365.25, i;
      var closed = d.slice(5) === '12-25' || d.slice(5) === '01-01', saleOn = d >= TRUTH.sale.from && d <= TRUTH.sale.to;
      // all categories together tell how busy the day is
      var busy = 0; P.forEach(function (p) { busy += p[5] * SEASON[p[1]][mo]; }); busy /= 262;
      for (var s = 1; s <= 4; s++) {
        if (closed && s !== 4) continue; if (wd === 1 && s === 3) continue;         // Station Road rests on Mondays
        var level = base[s] * busy * (s === 4 ? Math.pow(1.62, years) : Math.pow([0, 1.03, 1.05, 1.02][s], years)) * (s === 4 ? [1.2, 1.05, 1, 1, 0.95, 0.9, 0.9][wd] : [1.15, 0.7, 0.75, 0.85, 0.95, 1.15, 1.7][wd]);
        if (saleOn) level *= TRUTH.sale.factor; if (s === 3 && d >= TRUTH.roadworks.from && d <= TRUTH.roadworks.to) level *= TRUTH.roadworks.factor;
        level *= 0.8 + 0.4 * r(); var n = Math.floor(level) + (r() < level % 1 ? 1 : 0);
        for (i = 0; i < n; i++) {
          var cid = null, known = s === 4 || r() < 0.62;
          if (known) cid = r() < (s === 4 ? 0.34 : 0.17) ? customer(d, s) : pick(r, byShop[s], function (c) { return c[1]; })[0];
          var status = s === 4 && r() < 0.035 ? 'cancelled' : 'complete', lines = 1 + (r() < 0.52 ? 1 : 0) + (r() < 0.26 ? 1 : 0) + (r() < 0.1 ? 1 : 0), seen = {}, disc = saleOn ? TRUTH.sale.discount : r() < 0.07 ? 0.1 : 0;
          var o = { order_id: ++oid, order_date: d, shop_id: s, customer_id: cid, status: status, discount: disc, delivered: null };
          if (s === 4 && status === 'complete') o.delivered = iso(t + (1 + Math.floor(-Math.log(1 - r()) * 1.7 + r() * 1.5)) * DAY);
          if (o.delivered && o.delivered > END) o.delivered = null; T.orders.push(o);
          for (var k = 0; k < lines; k++) {
            var last = k && T.order_lines[lid - 1], pi = pick(r, P, function (p, j) { var w = seen[j] ? 0 : p[5] * SEASON[p[1]][mo]; if (last && P[last.product_id - 1][1] === 'Houseplants') { if (p[1] === 'Pots') w *= 3.2; if (p[0] === 'Potting soil 20 l') w *= 2.4; } if (s === 4 && p[0] === 'Potting soil 20 l') w *= 0.3; return w; }), pid = P.indexOf(pi) + 1; seen[pid - 1] = 1;
            var price = pi[3]; if (pi[1] === 'Pots' && d >= TRUTH.potPrices.from) price = cents(price * TRUTH.potPrices.factor);
            var q = pi[3] < 7 ? 1 + Math.floor(r() * r() * 7) : r() < 0.13 ? 2 : 1, back = r() < (pid === TRUTH.calathea.product && d >= TRUTH.calathea.from ? TRUTH.calathea.returns : 0.028);
            T.order_lines.push({ line_id: ++lid, order_id: oid, product_id: pid, quantity: q, unit_price: price, returned: back && status === 'complete' ? 1 : 0 });
          }
        }
      }
    }
    // monthly targets: last year plus 6%, rounded; and the stock on the last day of each month
    var rev = {}, sold = {}, ord = {}; T.orders.forEach(function (o) { ord[o.order_id] = o; });
    T.order_lines.forEach(function (l) { var o = ord[l.order_id]; if (o.status !== 'complete') return; var m = o.order_date.slice(0, 7), a = m + '|' + o.shop_id, b = m + '|' + l.product_id; rev[a] = (rev[a] || 0) + l.quantity * l.unit_price * (1 - o.discount); sold[b] = (sold[b] || 0) + l.quantity; });
    for (var y = 2024; y <= 2026; y++) for (var m = 1; m <= (y === 2026 ? 6 : 12); m++) {
      var key = y + '-' + String(m).padStart(2, '0'), before = (y - 1) + '-' + String(m).padStart(2, '0');
      SHOPS.forEach(function (s) { var b = rev[before + '|' + s[0]] || rev[key + '|' + s[0]] * 0.97 / 1.06; T.targets.push({ month: key + '-01', shop_id: s[0], target: Math.round(b * (s[0] === 4 ? 1.35 : 1.06) / 50) * 50 }); });
      var lastDay = iso(Date.UTC(y, m, 0)); P.forEach(function (p, j) { T.stock.push({ stock_date: lastDay, product_id: j + 1, units: Math.max(0, Math.round((sold[key + '|' + (j + 1)] || 3) * (0.5 + r() * 0.9) - (r() < 0.05 ? 40 : 0))) }); });
    }
    // the monthly plant box: some customers of the online shop subscribe
    T.customers.forEach(function (c) {
      var p = c.channel === 'Friend' ? 0.3 : c.channel === 'Instagram' ? 0.24 : 0.15; if (c.joined < '2024-01-01' || r() > p) return;
      var plan = r() < 0.62 ? 'Small box' : 'Large box', from = utc(c.joined) + Math.floor(r() * 40) * DAY, months = 0, leave = c.channel === 'Instagram' ? 0.15 : c.channel === 'Friend' ? 0.045 : 0.075, end = null;
      if (from > t1) return; while (true) { months++; var at = from + months * 30 * DAY; if (at > t1) break; if (r() < leave * (months < 3 ? 1.8 : 0.8)) { end = iso(at); break; } }
      T.subscriptions.push({ subscription_id: T.subscriptions.length + 1, customer_id: c.customer_id, plan: plan, monthly_fee: plan === 'Small box' ? 15 : 27, started: iso(from), ended: end });
    });
    return T;
  }
  function tables() { return cache || (cache = build()); }
  // one row for each line of an order that was not cancelled
  function sales() {
    if (flat) return flat; var T = tables(), O = {}, S = {}, Pr = {}, C = {};
    T.orders.forEach(function (o) { O[o.order_id] = o; }); T.shops.forEach(function (s) { S[s.shop_id] = s; }); T.products.forEach(function (p) { Pr[p.product_id] = p; }); T.customers.forEach(function (c) { C[c.customer_id] = c; });
    return (flat = T.order_lines.filter(function (l) { return O[l.order_id].status === 'complete'; }).map(function (l) {
      var o = O[l.order_id], p = Pr[l.product_id], c = C[o.customer_id] || {};
      return { order_id: o.order_id, date: o.order_date, shop: S[o.shop_id].shop, customer_id: o.customer_id, town: c.town || null, channel: c.channel || null, product: p.product, category: p.category, quantity: l.quantity, unit_price: l.unit_price, discount: o.discount, sales: cents(l.quantity * l.unit_price * (1 - o.discount)), cost: cents(l.quantity * p.cost), returned: l.returned };
    }));
  }
  // one row for each order that was not cancelled, from one day to another
  function orderList(from, to) {
    var D = {}, O = {}, L = []; tables().orders.forEach(function (o) { D[o.order_id] = o.delivered; });
    sales().forEach(function (r) { if (r.date < from || r.date > to) return; var o = O[r.order_id]; if (!o) { o = O[r.order_id] = { order_id: r.order_id, date: r.date, shop: r.shop, customer_id: r.customer_id, town: r.town, pieces: 0, amount: 0, discount: r.discount, delivered: D[r.order_id] }; L.push(o); } o.pieces += r.quantity; o.amount = cents(o.amount + r.sales); });
    return L;
  }
  var api = { tables: tables, sales: sales, orderList: orderList, TRUTH: TRUTH, START: START, END: END, rng: rng, iso: iso, utc: utc };
  root.FERN = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
