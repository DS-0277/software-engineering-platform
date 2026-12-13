/*
 * Software Architecture course: chapter 3 pictures.
 */
(function () {
  'use strict';
  function cyl(x, y, w, h, label, color) {
    color = color || '#059669';
    return '<path d="M' + x + ' ' + (y + 10) + ' v' + (h - 20) + ' a' + (w / 2) + ' 10 0 0 0 ' + w + ' 0 v-' + (h - 20) + '" fill="#e4f6ee" stroke="' + color + '" stroke-width="3"/>' +
      '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + 10) + '" rx="' + (w / 2) + '" ry="10" fill="#e4f6ee" stroke="' + color + '" stroke-width="3"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 12) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#1d2233">' + label + '</text>';
  }
  window.dkCyl = cyl;

  // 3.1 coupling from loose to tight
  dg('coupling-ladder', function () {
    var K = [['Data', 'simple values', 'green'], ['Stamp', 'whole record', 'green'], ['Control', 'flags', 'yellow'], ['Common', 'shared data', 'red'], ['Content', 'private parts', 'red']];
    var t = '';
    K.forEach(function (k, i) { t += D.box(8 + i * 142, 40, 132, 80, k[0], k[2], k[1]); });
    t += '<defs><linearGradient id="cl-g" x1="0" x2="1"><stop offset="0" stop-color="#0f7b55"/><stop offset=".5" stop-color="#c98a00"/><stop offset="1" stop-color="#c0352b"/></linearGradient></defs>';
    t += '<rect x="20" y="150" width="680" height="10" rx="5" fill="url(#cl-g)"/>';
    t += D.text(70, 190, 'looser', 's') + D.text(650, 190, 'tighter', 's');
    t += D.text(360, 22, 'What crosses the boundary between two modules?', 's');
    return D.svg(720, 200, t);
  });

  // 3.2 dependency inversion
  dg('dep-inversion', function () {
    var t = '';
    t += D.text(110, 26, 'Before', 's') + D.text(470, 26, 'After', 's');
    t += D.box(20, 50, 180, 70, 'Pricing rules') + D.box(20, 200, 180, 70, 'Vendor SDK', 'gray');
    t += D.arrow(110, 120, 110, 198);
    t += '<line x1="250" y1="20" x2="250" y2="290" stroke="#e3e6f5" stroke-width="2"/>';
    t += '<rect x="290" y="40" width="410" height="100" rx="14" fill="#f5f3ff" stroke="#7c3aed" stroke-width="2" stroke-dasharray="6 5"/>';
    t += D.box(305, 55, 170, 70, 'Pricing rules') + D.box(495, 55, 190, 70, 'ExchangeRates', 'soft', 'interface');
    t += D.arrow(475, 90, 493, 90);
    t += D.box(495, 200, 190, 70, 'Rates adapter', 'yellow') + D.box(290, 200, 170, 70, 'Vendor SDK', 'gray');
    t += D.arrow(590, 200, 590, 127) + '<text x="602" y="172" font-size="14" font-weight="700" fill="#4f46e5">implements</text>';
    t += D.arrow(495, 235, 462, 235);
    return D.svg(720, 290, t);
  });

  // 3.4 team types
  dg('team-types', function () {
    var t = '';
    [['Search', '#2563eb'], ['Checkout', '#db2777'], ['Delivery', '#059669']].forEach(function (s, i) {
      var y = 20 + i * 70;
      t += '<rect x="20" y="' + y + '" width="440" height="54" rx="12" fill="#fff" stroke="' + s[1] + '" stroke-width="3"/>';
      t += '<text x="40" y="' + (y + 33) + '" font-size="17" font-weight="700" fill="#1d2233">Stream-aligned: ' + s[0] + '</text>';
      t += '<path d="M400 ' + (y + 27) + ' h40 m-10 -8 l10 8 l-10 8" stroke="' + s[1] + '" stroke-width="3" fill="none"/>';
    });
    t += '<rect x="20" y="236" width="440" height="54" rx="12" fill="#eef2ff" stroke="#4f46e5" stroke-width="3"/>';
    t += '<text x="240" y="269" text-anchor="middle" font-size="17" font-weight="700" fill="#1d2233">Platform (self-service tools)</text>';
    t += '<rect x="490" y="20" width="210" height="124" rx="12" fill="#fff4dc" stroke="#c98a00" stroke-width="3"/>';
    t += '<text x="595" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#1d2233">Enabling</text><text x="595" y="96" text-anchor="middle" font-size="14" fill="#61697f">coaches, then steps back</text>';
    t += '<rect x="490" y="166" width="210" height="124" rx="12" fill="#fdeceb" stroke="#c0352b" stroke-width="3"/>';
    t += '<text x="595" y="216" text-anchor="middle" font-size="17" font-weight="700" fill="#1d2233">Complicated</text><text x="595" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#1d2233">subsystem</text><text x="595" y="262" text-anchor="middle" font-size="14" fill="#61697f">rare specialist skills</text>';
    t += '<text x="240" y="312" text-anchor="middle" font-size="14" fill="#61697f">flow of change to customers →</text>';
    return D.svg(720, 322, t);
  });

  // 3.5 what makes a quantum
  dg('quantum-pic', function () {
    var t = '';
    t += '<rect x="10" y="10" width="330" height="270" rx="16" fill="none" stroke="#dc2626" stroke-width="3" stroke-dasharray="8 6"/>';
    t += '<text x="175" y="36" text-anchor="middle" font-size="15" font-weight="700" fill="#dc2626">1 quantum (shared database)</text>';
    t += D.box(30, 60, 130, 60, 'Orders') + D.box(190, 60, 130, 60, 'Payments');
    t += D.arrow(95, 120, 160, 178) + D.arrow(255, 120, 190, 178);
    t += cyl(115, 180, 120, 80, 'One DB');
    [380, 560].forEach(function (x, i) {
      t += '<rect x="' + x + '" y="10" width="150" height="270" rx="16" fill="none" stroke="#0f7b55" stroke-width="3" stroke-dasharray="8 6"/>';
      t += '<text x="' + (x + 75) + '" y="36" text-anchor="middle" font-size="15" font-weight="700" fill="#0f7b55">quantum</text>';
      t += D.box(x + 10, 60, 130, 60, i ? 'Reviews' : 'Catalogue');
      t += D.arrow(x + 75, 120, x + 75, 178);
      t += cyl(x + 25, 180, 100, 80, 'Own DB');
    });
    t += '<line x1="500" y1="155" x2="590" y2="155" stroke="#be185d" stroke-width="3" stroke-dasharray="7 6" marker-end="url(#ah)"/>';
    t += '<text x="545" y="146" text-anchor="middle" font-size="13" font-weight="700" fill="#be185d">events</text>';
    return D.svg(720, 290, t);
  });
})();
