/*
 * Software Architecture course: static pictures (SVG), drawn with the helpers in ../visuals/core.js.
 */
(function () {
  'use strict';

  // 1.1 the four parts of an architecture
  dg('four-dimensions', function () {
    var t = '';
    t += D.box(250, 120, 220, 80, 'Architecture', 'accent');
    t += D.box(20, 20, 210, 70, 'Structure', '', 'style, parts, links');
    t += D.box(490, 20, 210, 70, 'Quality attributes', '', 'the -ilities');
    t += D.box(20, 230, 210, 70, 'Decisions', '', 'rules everyone follows');
    t += D.box(490, 230, 210, 70, 'Principles', '', 'guidance for choices');
    t += D.arrow(230, 70, 268, 120) + D.arrow(490, 70, 452, 120) + D.arrow(230, 255, 268, 200) + D.arrow(490, 255, 452, 200);
    return D.svg(720, 320, t);
  });

  // 1.1 cost of change
  dg('cost-of-change', function () {
    var t = '';
    t += '<line x1="60" y1="250" x2="680" y2="250" stroke="#8a91a8" stroke-width="2"/><line x1="60" y1="250" x2="60" y2="20" stroke="#8a91a8" stroke-width="2"/>';
    t += D.text(370, 285, 'time since the decision was made', 's');
    t += '<text class="s" x="30" y="140" transform="rotate(-90 30 140)">cost to change it</text>';
    t += '<path d="M60 240 C 250 236, 420 200, 670 40" fill="none" stroke="#dc2626" stroke-width="4"/>';
    t += '<path d="M60 240 C 250 238, 420 232, 670 214" fill="none" stroke="#059669" stroke-width="4"/>';
    t += '<text x="560" y="60" font-size="15" font-weight="700" fill="#dc2626">architecture decision</text>';
    t += '<text x="540" y="200" font-size="15" font-weight="700" fill="#059669">design decision</text>';
    return D.svg(720, 300, t);
  });

  // 1.2 breadth vs depth
  dg('knowledge-pyramid', function () {
    var t = '';
    t += '<polygon points="360,20 470,110 250,110" fill="#4f46e5"/>';
    t += '<polygon points="250,110 470,110 600,220 120,220" fill="#818cf8"/>';
    t += '<polygon points="120,220 600,220 700,300 20,300" fill="#c7d2fe"/>';
    t += '<text x="360" y="88" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">you know</text>';
    t += '<text x="360" y="172" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">you know you don\'t know</text>';
    t += '<text x="360" y="268" text-anchor="middle" font-size="15" font-weight="700" fill="#1e1b4b">you don\'t know you don\'t know</text>';
    t += '<text x="485" y="62" font-size="13" fill="#61697f">developers: make this deep</text>';
    t += '<text x="560" y="150" font-size="13" fill="#61697f">architects: make this wide</text>';
    return D.svg(720, 310, t);
  });

  // 1.4 solid vs dashed arrows
  dg('sync-async', function () {
    var t = '';
    t += D.box(20, 50, 150, 70, 'Web app') + D.box(330, 50, 150, 70, 'Database');
    t += '<line x1="170" y1="85" x2="328" y2="85" stroke="#4f46e5" stroke-width="2.5" marker-end="url(#ah)"/>';
    t += '<text class="l" x="250" y="72" text-anchor="middle" style="font-size:14px">waits for the answer</text>';
    t += D.box(20, 180, 150, 70, 'Web app') + D.box(330, 180, 150, 70, 'Email queue') + D.box(560, 180, 150, 70, 'Email worker');
    t += '<line x1="170" y1="215" x2="328" y2="215" stroke="#be185d" stroke-width="2.5" stroke-dasharray="8 6" marker-end="url(#ah)"/>';
    t += '<text class="l" x="250" y="202" text-anchor="middle" style="font-size:14px">hands over, carries on</text>';
    t += '<line x1="480" y1="215" x2="558" y2="215" stroke="#be185d" stroke-width="2.5" stroke-dasharray="8 6" marker-end="url(#ah)"/>';
    t += D.text(600, 90, 'synchronous', 's') + D.text(600, 160, 'asynchronous', 's');
    return D.svg(720, 270, t);
  });

  // 2.1 three families of characteristics
  dg('char-families', function () {
    var t = '';
    t += D.box(20, 30, 220, 74, 'Operational', '', 'seen while it runs');
    t += D.box(250, 30, 220, 74, 'Structural', '', 'seen in code and teams');
    t += D.box(480, 30, 220, 74, 'Cross-cutting', '', 'everywhere at once');
    t += D.text(130, 140, 'performance, scalability,', 's') + D.text(130, 162, 'elasticity, availability,', 's') + D.text(130, 184, 'reliability, recoverability', 's');
    t += D.text(360, 140, 'maintainability, testability,', 's') + D.text(360, 162, 'deployability, extensibility,', 's') + D.text(360, 184, 'portability', 's');
    t += D.text(590, 140, 'security, privacy,', 's') + D.text(590, 162, 'accessibility, usability,', 's') + D.text(590, 184, 'legal compliance', 's');
    return D.svg(720, 205, t);
  });

  // 2.2 percentiles
  dg('percentiles', function () {
    var t = '';
    var bars = [4, 14, 30, 42, 36, 24, 14, 8, 5, 3, 2, 2, 1, 1, 1];
    bars.forEach(function (b, i) { t += '<rect x="' + (50 + i * 42) + '" y="' + (230 - b * 4.5) + '" width="34" height="' + (b * 4.5) + '" rx="4" fill="#818cf8"/>'; });
    t += '<line x1="40" y1="230" x2="690" y2="230" stroke="#8a91a8" stroke-width="2"/>';
    [[3.6, 'p50', '#059669'], [8.3, 'p95', '#d97706'], [12.4, 'p99', '#dc2626']].forEach(function (p) {
      var x = 50 + p[0] * 42;
      t += '<line x1="' + x + '" y1="30" x2="' + x + '" y2="232" stroke="' + p[2] + '" stroke-width="3" stroke-dasharray="6 4"/>';
      t += '<text x="' + x + '" y="24" text-anchor="middle" font-size="15" font-weight="700" fill="' + p[2] + '">' + p[1] + '</text>';
    });
    t += D.text(365, 262, 'response time →  (each bar: how many requests took that long)', 's');
    return D.svg(720, 275, t);
  });
})();
