/*
 * Software Architecture course: chapter 4 pictures.
 */
(function () {
  'use strict';

  // 4.1 closed and open layers
  dg('closed-open-layers', function () {
    var t = '';
    var L = [['Presentation', ''], ['Business', ''], ['Services (open)', 'yellow'], ['Persistence', ''], ['Database', 'green']];
    L.forEach(function (l, i) { t += D.box(210, 14 + i * 62, 260, 48, l[0], l[1]); });
    for (var i = 0; i < 4; i++) t += D.arrow(340, 62 + i * 62, 340, 74 + i * 62);
    t += '<path d="M470 100 C 560 100, 560 224, 472 224" fill="none" stroke="#0f7b55" stroke-width="3" marker-end="url(#ah)"/>';
    t += '<text x="565" y="150" font-size="15" font-weight="700" fill="#0f7b55">Allowed: business</text><text x="565" y="170" font-size="15" font-weight="700" fill="#0f7b55">may skip the open</text><text x="565" y="190" font-size="15" font-weight="700" fill="#0f7b55">services layer</text>';
    t += '<path d="M210 38 C 110 38, 110 224, 208 224" fill="none" stroke="#c0352b" stroke-width="3" stroke-dasharray="7 6"/>';
    t += '<text x="128" y="138" text-anchor="middle" font-size="26" font-weight="800" fill="#c0352b">✕</text>';
    t += '<text x="8" y="270" font-size="15" font-weight="700" fill="#c0352b">Not allowed:</text><text x="8" y="290" font-size="15" font-weight="700" fill="#c0352b">skipping the closed</text><text x="8" y="310" font-size="15" font-weight="700" fill="#c0352b">business layer</text>';
    return D.svg(720, 330, t);
  });

  // 4.3 clean architecture rings
  dg('clean-rings', function () {
    var t = '', cx = 250, cy = 175;
    [[165, '#e0f2fe', 'Frameworks & drivers'], [122, '#dcfce7', 'Interface adapters'], [80, '#fef3c7', 'Use cases'], [40, '#fde2e1', 'Entities']].forEach(function (r) {
      t += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r[0] + '" fill="' + r[1] + '" stroke="#94a3b8" stroke-width="2"/>';
    });
    t += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2233">Entities</text>';
    t += '<text x="' + cx + '" y="' + (cy - 56) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2233">Use cases</text>';
    t += '<text x="' + cx + '" y="' + (cy - 98) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2233">Interface adapters</text>';
    t += '<text x="' + cx + '" y="' + (cy - 140) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1d2233">Frameworks &amp; drivers</text>';
    [[cx + 150, cy + 40], [cx - 150, cy + 50], [cx + 20, cy + 150]].forEach(function (p) {
      var dx = cx - p[0], dy = cy - p[1], len = Math.sqrt(dx * dx + dy * dy);
      t += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + (p[0] + dx / len * 80) + '" y2="' + (p[1] + dy / len * 80) + '" stroke="#4f46e5" stroke-width="3.5" marker-end="url(#ah)"/>';
    });
    t += '<text x="450" y="120" font-size="16" font-weight="700" fill="#4f46e5">The dependency rule:</text>';
    t += '<text x="450" y="146" font-size="15" fill="#1d2233">source code points inward only.</text>';
    t += '<text x="450" y="186" font-size="14" fill="#61697f">Entities: Order, Money</text>';
    t += '<text x="450" y="208" font-size="14" fill="#61697f">Use cases: PlaceOrder</text>';
    t += '<text x="450" y="230" font-size="14" fill="#61697f">Adapters: controllers, repositories</text>';
    t += '<text x="450" y="252" font-size="14" fill="#61697f">Outer ring: web framework, database</text>';
    return D.svg(720, 350, t);
  });

  // 4.4 pipes and filters
  dg('pipes-filters', function () {
    var t = '';
    var F = [['Source', 'producer', 'gray'], ['Parse', 'transformer', ''], ['Errors only', 'tester', 'yellow'], ['Enrich', 'transformer', ''], ['Dashboard', 'consumer', 'green']];
    F.forEach(function (f, i) {
      var x = 6 + i * 144;
      t += D.box(x, 40, 124, 74, f[0], f[2], f[1]);
      if (i < F.length - 1) t += D.arrow(x + 124, 77, x + 142, 77);
    });
    t += D.text(360, 150, 'Each arrow is a pipe: a function call, a stream, a file or a queue.', 's');
    t += D.text(360, 24, 'filters do one job and do not know their neighbours', 's');
    return D.svg(720, 165, t);
  });

  // 4.5 microkernel
  dg('microkernel-pic', function () {
    var t = '';
    t += '<rect x="240" y="100" width="240" height="110" rx="16" fill="#eef2ff" stroke="#4f46e5" stroke-width="3"/>';
    t += '<text x="360" y="148" text-anchor="middle" font-size="20" font-weight="700" fill="#1d2233">Core system</text>';
    t += '<text x="360" y="174" text-anchor="middle" font-size="14" fill="#61697f">main workflow + registry</text>';
    var P = [[30, 20, 'Plug-in: Texas rules'], [500, 20, 'Plug-in: Ohio rules'], [30, 230, 'Plug-in: fraud check'], [500, 230, 'Plug-in: new payout']];
    P.forEach(function (p) {
      t += '<rect x="' + p[0] + '" y="' + p[1] + '" width="190" height="60" rx="12" fill="#fff4dc" stroke="#c98a00" stroke-width="3"/>';
      t += '<text x="' + (p[0] + 95) + '" y="' + (p[1] + 36) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#1d2233">' + p[2] + '</text>';
      var x1 = p[0] < 200 ? p[0] + 190 : p[0], y1 = p[1] + 30, x2 = p[0] < 200 ? 240 : 480, y2 = p[1] < 100 ? 120 : 190;
      t += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#c98a00" stroke-width="3" stroke-dasharray="6 5"/>';
    });
    t += D.text(360, 322, 'plug-ins talk to the core through the contract, never to each other', 's');
    return D.svg(720, 334, t);
  });
})();
