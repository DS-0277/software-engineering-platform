/* Python course pictures (SVG). Few shapes, big labels. Uses D from ../visuals/core.js */
(function () {
  'use strict';
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;

  /* ---------- Chapter 1 ---------- */
  dg('py-run-flow', function () {
    return S(760, 210,
      B(10, 50, 150, 100, 'hello.py', 'soft', 'your code') + A(165, 100, 205, 100) +
      B(210, 50, 150, 100, 'Parser', 'yellow', 'checks syntax') + A(365, 100, 405, 100) +
      B(410, 50, 150, 100, 'Bytecode', 'gray', 'simple steps') + A(565, 100, 605, 100) +
      B(610, 50, 140, 100, 'Python VM', 'green', 'runs them') +
      T(380, 190, 'SyntaxError is found by the parser, before anything runs. Other errors happen while running.', 's'));
  });

  dg('py-indent-blocks', function () {
    return S(700, 260,
      '<rect class="b soft" x="20" y="14" width="660" height="232" rx="14"/>' +
      T(130, 46, 'if age >= 18:', 'code') +
      '<rect class="b" x="70" y="62" width="590" height="104" rx="12"/>' +
      T(240, 94, 'print("adult")', 'code') +
      T(300, 130, 'if has_ticket:', 'code') +
      '<rect class="b green" x="120" y="138" width="520" height="22" rx="6"/>' +
      T(380, 155, 'print("come in")   ← 8 spaces: inside both ifs', 's') +
      T(170, 200, 'print("bye")', 'code') +
      T(470, 200, '← back to 0 spaces: outside the if', 's') +
      T(350, 236, 'Same indentation = same block. Each level is 4 spaces.', 's'));
  });

  dg('py-if-flow', function () {
    return S(760, 300,
      B(270, 10, 220, 60, 'temp > 30 ?', 'yellow') +
      A(490, 40, 590, 40, 'True') + B(595, 12, 155, 56, '"Hot!"', 'red') +
      A(380, 72, 380, 108, 'False') +
      B(270, 110, 220, 60, 'temp > 20 ?', 'yellow') +
      A(490, 140, 590, 140, 'True') + B(595, 112, 155, 56, '"Lovely"', 'green') +
      A(380, 172, 380, 208, 'False') +
      B(270, 210, 220, 60, 'else', 'gray') +
      A(490, 240, 590, 240) + B(595, 212, 155, 56, '"Coat"', 'soft') +
      T(130, 150, 'Checked top to bottom.', 's') + T(130, 176, 'The first True wins;', 's') + T(130, 202, 'the rest are skipped.', 's'));
  });

  dg('py-str-index', function () {
    var letters = 'Python'.split(''), out = '';
    letters.forEach(function (ch, i) {
      var x = 120 + i * 90;
      out += B(x, 60, 80, 70, ch, i === 0 || i === 5 ? 'soft' : '');
      out += T(x + 40, 40, String(i), 'l');
      out += T(x + 40, 160, String(i - 6), 's');
    });
    return S(760, 190, T(60, 40, 'index', 's') + T(60, 160, 'negative', 's') + out);
  });

  dg('py-float-binary', function () {
    return S(760, 190,
      B(10, 50, 140, 80, '0.1', 'soft') + T(170, 98, '+', 't') +
      B(190, 50, 140, 80, '0.2', 'soft') + T(350, 98, '=', 't') +
      B(370, 50, 380, 80, '0.30000000000000004', 'yellow') +
      T(380, 170, '0.1 in binary is 0.000110011001100... forever, so it is stored rounded.', 's'));
  });
})();
