/* TypeScript course pictures (SVG). Few shapes, big labels. Uses D from ../visuals/core.js */
(function () {
  'use strict';
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;

  /* ---------- Chapter 1 ---------- */
  dg('ts-pipeline', function () {
    return S(780, 250,
      B(10, 60, 150, 100, 'app.ts', 'soft', 'code + types') + A(165, 110, 205, 110) +
      B(210, 60, 160, 100, 'Type checker', 'yellow', 'finds mistakes') + A(375, 110, 415, 110) +
      B(420, 60, 150, 100, 'Emitter', 'gray', 'erases types') + A(575, 110, 615, 110) +
      B(620, 60, 150, 100, 'app.js', 'green', 'runs anywhere') +
      A(290, 165, 290, 205, '', true) + T(290, 232, 'type errors', 'l') +
      T(495, 30, 'tsc does both of these steps', 's'));
  });

  dg('ts-array-tuple', function () {
    var out = T(190, 30, 'number[]  (an array)', 'l') + T(580, 30, '[string, number]  (a tuple)', 'l');
    [7, 2, 9, 4].forEach(function (v, i) { out += B(30 + i * 82, 50, 72, 64, String(v)) + T(66 + i * 82, 140, 'number', 's'); });
    out += T(190, 175, 'any length · every item the same type', 's');
    out += B(440, 50, 150, 64, '"Nova"', 'green') + T(515, 140, '[0] is a string', 's');
    out += B(600, 50, 110, 64, '1200', 'soft') + T(655, 140, '[1] a number', 's');
    out += T(580, 175, 'fixed length · a type per position', 's');
    return S(760, 200, out);
  });

  dg('ts-function-anatomy', function () {
    return S(780, 230,
      '<rect class="b soft" x="20" y="60" width="740" height="70" rx="14"/>' +
      T(390, 105, 'function area(width: number, height: number): number', 'code') +
      A(250, 190, 250, 136) + T(250, 215, 'parameter types: always write these', 's') +
      A(640, 30, 640, 58) + T(640, 22, 'return type: inferred, but good to write', 's') +
      T(390, 172, '(width: number, height: number) => number   is the function\'s TYPE', 'l'));
  });

  /* ---------- Chapter 2 ---------- */
  dg('ts-extends', function () {
    return S(760, 260,
      B(40, 20, 260, 70, 'Shape', 'soft', 'color: string') + B(460, 20, 260, 70, 'HasPosition', 'soft', 'x, y: number') +
      A(170, 95, 330, 160) + A(590, 95, 430, 160) +
      B(230, 160, 300, 80, 'Circle', 'green', 'color, x, y + radius') +
      T(380, 135, 'interface Circle extends Shape, HasPosition', 's'));
  });

  dg('ts-tagged-union', function () {
    var out = T(380, 30, 'type Shape = Circle | Square | Rect', 'code');
    [['circle', 'radius'], ['square', 'side'], ['rect', 'width, height']].forEach(function (m, i) {
      var x = 30 + i * 245;
      out += '<rect class="b" x="' + x + '" y="60" width="220" height="120" rx="12"/>';
      out += '<rect class="b yellow" x="' + (x + 14) + '" y="74" width="192" height="40" rx="8"/>';
      out += T(x + 110, 101, 'kind: "' + m[0] + '"', 'code');
      out += T(x + 110, 152, m[1], 's');
    });
    out += T(380, 220, 'The yellow tag is different in every member: checking it tells TypeScript which one you have.', 's');
    return S(760, 240, out);
  });
})();
