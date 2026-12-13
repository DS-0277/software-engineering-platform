/*
 * Software Architecture course: chapter 5 pictures.
 */
(function () {
  'use strict';
  function lbl(x, y, s, col, anchor) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" style="font-size:13px;font-weight:700" fill="' + (col || '#4f46e5') + '">' + s + '</text>'; }

  // 5.4 orchestration vs choreography
  dg('orch-chor', function () {
    var t = '';
    t += '<text x="170" y="22" text-anchor="middle" style="font-size:16px;font-weight:800" fill="#1d2233">Orchestration</text>';
    t += '<text x="540" y="22" text-anchor="middle" style="font-size:16px;font-weight:800" fill="#1d2233">Choreography</text>';
    t += '<line x1="355" y1="10" x2="355" y2="300" stroke="#e5e7eb" stroke-width="2"/>';
    t += D.box(100, 40, 140, 56, 'Checkout', 'yellow', 'orchestrator');
    [['Payments', 10], ['Stock', 120], ['Shipping', 230]].forEach(function (s, i) {
      t += D.box(s[1], 200, 110, 50, s[0]);
      t += D.arrow(170, 96, s[1] + 55, 198);
      t += lbl(s[1] + 55, 275, (i + 1) + '. ' + ['charge', 'reserve', 'book'][i], '#4f46e5');
    });
    t += D.box(470, 40, 140, 50, 'Orders');
    t += D.box(470, 125, 140, 34, 'OrderPlaced', 'pink');
    t += D.arrow(540, 90, 540, 123, '', true);
    [['Payments', 380], ['Stock', 490], ['Shipping', 600]].forEach(function (s) {
      t += D.box(s[1], 200, 100, 50, s[0]);
      t += D.arrow(540, 159, s[1] + 50, 198, '', true);
    });
    t += lbl(540, 285, 'each reacts on its own; no one is in charge', '#be185d');
    return D.svg(720, 300, t.replace(/class="t"/g, 'class="t" style="font-size:18px"').replace(/class="s"/g, 'class="s" style="font-size:14px"'));
  });

  // 5.5 broker vs mediator topology
  dg('eda-topologies', function () {
    var t = '';
    t += '<text x="170" y="22" text-anchor="middle" style="font-size:16px;font-weight:800" fill="#1d2233">Broker topology</text>';
    t += '<text x="540" y="22" text-anchor="middle" style="font-size:16px;font-weight:800" fill="#1d2233">Mediator topology</text>';
    t += '<line x1="355" y1="10" x2="355" y2="290" stroke="#e5e7eb" stroke-width="2"/>';
    t += D.box(20, 50, 110, 46, 'Orders');
    t += D.box(190, 50, 140, 46, 'topic: orders', 'pink');
    t += D.arrow(130, 73, 188, 73, '', true);
    t += D.box(190, 150, 140, 46, 'Payments');
    t += D.arrow(260, 96, 260, 148, '', true);
    t += D.box(190, 230, 140, 40, 'topic: payments', 'pink');
    t += D.arrow(260, 196, 260, 228, '', true);
    t += D.box(20, 150, 110, 46, 'Email');
    t += D.arrow(200, 96, 100, 148, '', true);
    t += D.box(400, 44, 280, 54, 'Event mediator', 'yellow', 'knows the steps of the workflow');
    [['1. Payments', 372], ['2. Stock', 488], ['3. Email', 604]].forEach(function (s) {
      t += D.box(s[1], 170, 112, 46, s[0]);
      t += D.arrow(540, 98, s[1] + 56, 168);
    });
    t += lbl(540, 250, 'sends commands in order, handles errors', '#4f46e5');
    return D.svg(720, 290, t.replace(/class="t"/g, 'class="t" style="font-size:17px"').replace(/class="s"/g, 'class="s" style="font-size:14px"'));
  });

  // 5.6 the parts of space-based architecture
  dg('space-parts', function () {
    var t = '';
    t += D.box(250, 6, 220, 52, 'Messaging grid', '', 'routes requests');
    [0, 1, 2].forEach(function (i) {
      var x = 40 + i * 230;
      t += D.box(x, 100, 180, 64, 'Processing unit ' + (i + 1), '', 'logic + in-memory data');
      t += D.arrow(360, 54, x + 90, 98);
    });
    t += '<rect x="40" y="182" width="640" height="30" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>';
    t += lbl(360, 202, 'replicated data grid: every unit has the data it needs', '#92400e');
    t += D.box(150, 250, 160, 46, 'Data pump', 'pink');
    t += D.arrow(230, 212, 230, 248, '', true);
    t += D.box(370, 250, 140, 46, 'Data writer');
    t += D.arrow(310, 273, 368, 273, '', true);
    t += D.box(560, 250, 130, 46, 'Database', 'green');
    t += D.arrow(510, 273, 558, 273, '', true);
    t += lbl(20, 330, 'Busy path: messaging grid → unit → memory. The database is updated in the background, off the busy path.', '#61697f', 'start');
    return D.svg(720, 345, t.replace(/class="t"/g, 'class="t" style="font-size:18px"').replace(/class="s"/g, 'class="s" style="font-size:14px"'));
  });

  // 5.7 a serverless request
  dg('faas-flow', function () {
    var t = '';
    var B = [['Event', 'upload, HTTP, timer', 'pink'], ['Provider starts a copy', 'cold start if none warm', 'yellow'], ['Your function runs', 'billed per ms', ''], ['Managed services', 'DB, queue, storage', 'green']];
    B.forEach(function (b, i) {
      var x = i % 2 ? 380 : 20, y = i < 2 ? 20 : 150;
      t += D.box(x, y, 320, 80, b[0], b[2], b[1]);
    });
    t += D.arrow(340, 60, 378, 60);
    t += '<path d="M540 100 C 540 125, 180 120, 180 148" fill="none" stroke="#4f46e5" stroke-width="3.5" marker-end="url(#ah)"/>';
    t += D.arrow(340, 190, 378, 190);
    t += lbl(360, 265, 'No events: no copies running, (almost) no cost. 1,000 events at once: 1,000 copies.', '#61697f');
    return D.svg(720, 280, t);
  });
})();
