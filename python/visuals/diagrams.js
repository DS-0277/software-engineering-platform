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
  /* ---------- Chapter 2 ---------- */
  dg('py-list-trap', function () {
    var rows = '';
    for (var r = 0; r < 3; r++) {
      rows += B(20, 20 + r * 62, 90, 46, 'bad[' + r + ']', 'gray');
      rows += A(115, 43 + r * 62, 250, 105);
      rows += B(420, 20 + r * 62, 90, 46, 'good[' + r + ']', 'gray');
      rows += A(515, 43 + r * 62, 560, 43 + r * 62);
      rows += B(565, 20 + r * 62, 150, 46, '[0, 0, 0]', 'green');
    }
    return S(740, 230, rows + B(255, 80, 150, 50, '[0, 0, 0]', 'red') +
      T(330, 160, 'ONE shared row', 's') + T(370, 222, '[[0]*3]*3 copies references · a comprehension makes 3 rows', 's'));
  });

  dg('py-unpack', function () {
    return S(740, 250,
      B(20, 20, 700, 60, '(  "Ada",   36,   "dev",   "UK"  )', 'soft') +
      A(130, 82, 100, 135) + A(270, 82, 320, 135) + A(400, 82, 350, 135) + A(560, 82, 600, 135) +
      B(30, 140, 140, 54, 'name', '') + B(230, 140, 240, 54, '*rest → [36, "dev"]', 'yellow') + B(530, 140, 150, 54, 'country', '') +
      T(370, 236, 'name, *rest, country = person', 'code'));
  });

  dg('py-dict-model', function () {
    return S(760, 230,
      B(10, 70, 140, 70, '"apple"', 'soft', 'key') + A(155, 105, 205, 105) +
      B(210, 70, 160, 70, 'hash()', 'yellow', '→ 9172…') + A(375, 105, 445, 105, '% 8') +
      '<rect class="b gray" x="455" y="14" width="295" height="196" rx="12"/>' +
      B(470, 28, 265, 40, 'bucket 0', 'gray') + B(470, 76, 265, 40, '1: "apple" → 5', 'green') + B(470, 124, 265, 40, 'bucket 2', 'gray') +
      T(602, 196, '…', 't') + T(200, 205, 'One calculation finds the bucket: no scanning.', 's'));
  });

  dg('py-zip', function () {
    var out = '', names = ['"Ann"', '"Bo"', '"Cy"'], sc = ['88', '72', '95'];
    for (var i = 0; i < 3; i++) {
      out += B(30, 20 + i * 64, 110, 48, names[i], 'soft') + B(170, 20 + i * 64, 90, 48, sc[i], 'soft');
      out += A(265, 44 + i * 64, 395, 44 + i * 64);
      out += B(400, 20 + i * 64, 210, 48, '(' + names[i] + ', ' + sc[i] + ')', 'green');
    }
    return S(740, 230, out + T(85, 222, 'names', 's') + T(215, 222, 'scores', 's') + T(505, 222, 'zip(names, scores)', 'code'));
  });
  /* ---------- Chapter 3 ---------- */
  dg('py-print-return', function () {
    return S(760, 230,
      B(20, 20, 330, 80, 'print(x)', 'yellow', 'shows x on the screen') + A(185, 102, 185, 140) + B(20, 145, 330, 60, 'caller gets None', 'red') +
      B(410, 20, 330, 80, 'return x', 'green', 'hands x back to the caller') + A(575, 102, 575, 140) + B(410, 145, 330, 60, 'caller gets x to use', 'green'));
  });

  dg('py-closure', function () {
    return S(760, 240,
      '<rect class="b soft" x="20" y="20" width="330" height="200" rx="14"/>' + T(185, 52, 'make_multiplier(2)', 'code') +
      B(50, 80, 270, 50, 'factor = 2', 'yellow') + B(50, 150, 270, 50, 'def multiply(x)', '') +
      A(355, 175, 445, 175, 'returned') +
      '<rect class="b green" x="450" y="80" width="290" height="140" rx="14"/>' + T(595, 112, 'double', 'code') +
      B(470, 130, 250, 40, 'multiply(x)', '') + T(595, 200, 'remembers factor = 2', 's') +
      T(595, 52, 'outer call is over, but…', 's'));
  });

  dg('py-map-filter', function () {
    var src = [1, 2, 3, 4], out = '';
    src.forEach(function (n, i) {
      out += B(20, 20 + i * 50, 60, 40, String(n), 'soft');
      out += A(85, 40 + i * 50, 165, 40 + i * 50);
      out += B(170, 20 + i * 50, 70, 40, String(n * 10), 'green');
      out += B(470, 20 + i * 50, 60, 40, String(n), n % 2 ? 'gray' : 'soft');
      if (n % 2 === 0) { out += A(535, 40 + i * 50, 615, 40 + i * 50); out += B(620, 20 + i * 50, 60, 40, String(n), 'green'); }
      else out += T(575, 46 + i * 50, '✕', 's');
    });
    return S(760, 260, out + T(130, 240, 'map(lambda n: n * 10, nums)', 'code') + T(580, 240, 'filter(is_even, nums)', 'code'));
  });
  /* ---------- Chapter 4 ---------- */
  dg('py-exc-tree', function () {
    return S(770, 320,
      B(290, 10, 180, 46, 'BaseException', 'gray') +
      A(380, 58, 380, 86) + B(290, 88, 180, 46, 'Exception', 'yellow') +
      A(320, 136, 95, 176) + A(360, 136, 270, 176) + A(400, 136, 450, 176) + A(440, 136, 645, 176) +
      B(20, 178, 150, 46, 'ValueError', 'soft') + B(190, 178, 160, 46, 'LookupError', 'soft') + B(370, 178, 160, 46, 'OSError', 'soft') + B(550, 178, 190, 52, 'ShopError', 'green', 'yours') +
      A(240, 226, 215, 262) + A(300, 226, 360, 262) + A(450, 226, 520, 262) + A(645, 232, 685, 262) +
      B(150, 264, 130, 44, 'KeyError', '') + B(295, 264, 135, 44, 'IndexError', '') + B(445, 264, 160, 44, 'FileNotFound', '') + B(620, 264, 140, 44, 'OutOfStock', ''));
  });

  dg('py-csv-dict', function () {
    var rows = ['customer,product,price,qty', '"Smith, John",pen,1.50,4', 'Ada,notebook,3.25,2'];
    var out = '';
    rows.forEach(function (r, i) { out += T(170, 60 + i * 34, r, 'code'); });
    return S(760, 200,
      '<rect class="b soft" x="10" y="30" width="320" height="120" rx="12"/>' + T(170, 20, 'sales.csv (text)', 's') + out +
      A(340, 90, 410, 90, 'DictReader') +
      B(420, 30, 330, 56, '{"customer": "Smith, John", ...', 'green') +
      B(420, 96, 330, 56, '{"customer": "Ada", "qty": "2"}', 'green') +
      T(585, 180, 'one dict per row; every value is a str', 's'));
  });

  dg('py-import-flow', function () {
    return S(800, 240,
      B(10, 90, 140, 60, 'import shop', 'yellow') + A(155, 120, 185, 120) +
      B(190, 80, 210, 80, 'in sys.modules?', 'soft', 'loaded before?') +
      A(295, 76, 295, 40) + T(295, 26, 'yes: reuse it, nothing runs again', 's') +
      A(405, 120, 445, 120, 'no') +
      B(450, 80, 180, 80, 'find shop.py', 'soft', 'search sys.path') + A(635, 120, 655, 120) +
      B(660, 80, 130, 80, 'run once', 'green', 'then cache it') +
      T(400, 210, 'Your own folder is searched first, so a file called random.py hides the real random module.', 's'));
  });
  /* ---------- Chapter 5 ---------- */
  dg('py-attr-lookup', function () {
    return S(760, 230,
      B(10, 80, 150, 60, 'b.max_health', 'yellow') + A(165, 110, 215, 110) +
      B(220, 40, 230, 140, 'object b', 'soft') + T(335, 120, 'name = "Ben"', 'code') + T(335, 148, 'health = 100', 'code') +
      A(455, 110, 505, 110, 'not here') +
      B(510, 40, 240, 140, 'class Player', 'green') + T(630, 120, 'max_health = 100', 'code') + T(630, 148, 'count = 2', 'code') +
      T(380, 214, 'Python checks the object first, then its class. b.max_health = 150 would add it to b only.', 's'));
  });

  dg('py-inherit-tree', function () {
    return S(760, 250,
      B(270, 10, 220, 70, 'Animal', 'yellow', 'name, speak(), intro()') +
      A(330, 82, 150, 128) + A(430, 82, 610, 128) +
      B(30, 130, 240, 70, 'Cat(Animal)', 'soft', 'overrides speak()') +
      B(490, 130, 240, 70, 'Dog(Animal)', 'soft', 'overrides speak(), adds fetch()') +
      T(380, 236, 'Subclasses get everything from the parent, then change or add what they need.', 's'));
  });

  dg('py-property-flow', function () {
    return S(760, 210,
      B(10, 20, 220, 56, 't.celsius = 25', 'yellow') + A(235, 48, 285, 48, 'calls') +
      B(290, 20, 220, 56, 'setter', 'soft', 'checks the value') + A(515, 48, 565, 48, 'stores') +
      B(570, 20, 180, 56, 'self._celsius', 'green') +
      B(10, 120, 220, 56, 'print(t.celsius)', 'yellow') + A(235, 148, 285, 148, 'calls') +
      B(290, 120, 220, 56, 'getter', 'soft', 'returns the value') + A(565, 148, 515, 148, 'reads') +
      B(570, 120, 180, 56, 'self._celsius', 'green'));
  });

  dg('py-abc', function () {
    return S(760, 250,
      '<rect class="b gray" x="230" y="10" width="300" height="90" rx="14" stroke-dasharray="8 6"/>' +
      T(380, 42, 'PaymentMethod(ABC)', 'code') + T(380, 70, '@abstractmethod pay()', 's') + T(380, 90, 'pay_all() uses pay()', 's') +
      A(300, 102, 150, 148) + A(460, 102, 610, 148) +
      B(40, 150, 220, 64, 'Card', 'green', 'pay() implemented ✓') +
      B(500, 150, 220, 64, 'Voucher', 'red', 'no pay() → TypeError') +
      T(380, 240, 'You cannot create an object while any abstract method is still missing.', 's'));
  });
  /* ---------- Chapter 6 ---------- */
  dg('py-decorator-wrap', function () {
    return S(780, 250,
      B(10, 95, 140, 60, 'greet()', 'yellow', 'you call') + A(155, 125, 190, 125) +
      '<rect class="b soft" x="195" y="15" width="575" height="220" rx="16"/>' + T(480, 42, 'wrapper  (made by @announce)', 'code') +
      B(210, 60, 200, 56, 'before', '', 'print(">> calling")') + A(415, 95, 445, 115) +
      B(450, 100, 150, 56, 'original', 'green', 'greet()') + A(590, 158, 625, 168) +
      B(600, 170, 160, 56, 'after', '', 'print("<< finished")') +
      T(330, 205, 'then return the result', 's'));
  });

  dg('py-with-flow', function () {
    return S(760, 220,
      B(10, 70, 160, 70, '__enter__()', 'green', 'set up') + A(175, 105, 215, 105) +
      B(220, 70, 200, 70, 'your block', 'soft', 'may raise an error') + A(425, 105, 465, 105, 'always') +
      B(470, 70, 160, 70, '__exit__()', 'green', 'clean up') + A(635, 105, 670, 105) +
      B(675, 70, 80, 70, 'after', 'gray') +
      T(380, 30, 'with manager as value:', 'code') +
      T(380, 190, '__exit__ runs after a normal end, a return, a break, or an exception.', 's'));
  });

  dg('py-type-check', function () {
    return S(760, 230,
      B(10, 80, 170, 70, 'your code', 'soft', 'with type hints') +
      A(185, 100, 260, 60) + A(185, 130, 260, 175) +
      B(265, 20, 200, 70, 'mypy / editor', 'yellow', 'reads the hints') + A(470, 55, 515, 55) +
      B(520, 20, 230, 70, 'caught early', 'green', 'before the code runs') +
      B(265, 140, 200, 70, 'python', 'gray', 'ignores the hints') + A(470, 175, 515, 175) +
      B(520, 140, 230, 70, 'caught late', 'red', 'only when that line runs'));
  });
  /* ---------- Chapter 7 ---------- */
  dg('py-refcount', function () {
    return S(760, 230,
      B(20, 30, 110, 44, 'data', 'yellow') + B(20, 100, 110, 44, 'other', 'yellow') + B(20, 170, 110, 44, 'box[0]', 'yellow') +
      A(135, 52, 330, 110) + A(135, 122, 330, 120) + A(135, 192, 330, 130) +
      B(335, 80, 200, 80, '[1, 2, 3]', 'green', 'refcount = 3') +
      T(650, 100, 'del data → 2', 's') + T(650, 124, 'other = None → 1', 's') + T(650, 148, 'box.clear() → 0: freed', 's'));
  });

  dg('py-descriptor', function () {
    return S(760, 220,
      B(10, 80, 150, 60, 'b.width', 'yellow') + A(165, 110, 210, 110) +
      B(215, 20, 240, 70, 'class has a descriptor?', 'soft', 'Box.width = Positive()') + A(460, 55, 505, 55, 'yes') +
      B(510, 20, 240, 70, 'width.__get__(b, Box)', 'green') +
      A(335, 95, 335, 130, 'no') +
      B(215, 135, 240, 70, 'look in b.__dict__', 'soft', 'then the class, then __getattr__'));
  });

  dg('py-tdd', function () {
    return S(760, 230,
      '<circle cx="160" cy="115" r="78" class="b red"/>' + T(160, 108, 'RED', 'code') + T(160, 134, 'write a failing test', 's') +
      '<circle cx="380" cy="115" r="78" class="b green"/>' + T(380, 108, 'GREEN', 'code') + T(380, 134, 'make it pass, simply', 's') +
      '<circle cx="600" cy="115" r="78" class="b soft"/>' + T(600, 108, 'REFACTOR', 'code') + T(600, 134, 'tidy up, tests stay green', 's') +
      A(240, 115, 298, 115) + A(460, 115, 518, 115) +
      '<path class="a" d="M600,195 C600,240 160,240 160,195" fill="none" marker-end="url(#ah)"/>');
  });
})();

/* ---------- Chapter 8: capstones ---------- */
(function () {
  'use strict';
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;

  dg('py-library-layers', function () {
    return S(760, 300,
      B(20, 20, 160, 70, 'execute(line)', 'soft', '"borrow 2 ada"') + A(185, 55, 245, 55) +
      B(250, 10, 260, 90, 'Library', 'yellow', 'all the rules in one class') + A(515, 55, 575, 55, 'save()') +
      B(580, 20, 160, 70, 'library.json', 'gray', 'survives restarts') +
      A(300, 104, 160, 158) + A(380, 104, 380, 158) + A(460, 104, 600, 158) +
      B(60, 162, 180, 64, 'Book', 'green', 'id, title, author') +
      B(290, 162, 180, 64, 'Member', 'green', 'name, limit') +
      B(520, 162, 180, 64, 'Loan', 'green', 'book, member, due') +
      T(380, 262, 'Bad requests raise NotFound, NotAvailable or LimitReached.', 's') +
      T(380, 286, 'execute() catches them and turns them into friendly messages.', 's'));
  });

  dg('py-data-pipeline', function () {
    return S(780, 250,
      B(10, 40, 130, 80, 'sales.csv', 'gray', 'messy text') + A(145, 80, 185, 80) +
      B(190, 40, 140, 80, 'clean_row', 'yellow', 'one row at a time') + A(335, 80, 375, 80) +
      B(380, 40, 120, 80, 'rows', 'green', 'clean dicts') + A(505, 80, 545, 80) +
      B(550, 40, 100, 80, 'analyse', 'soft', 'totals') + A(655, 80, 685, 80) +
      B(690, 40, 80, 80, 'report', 'green') +
      A(260, 124, 260, 168, 'ValueError') +
      B(190, 172, 160, 60, 'skipped', 'red', '(line, reason)') +
      T(565, 200, 'Never let one bad row crash the whole job:', 's') +
      T(565, 224, 'skip it, remember why, and keep going.', 's'));
  });

  dg('py-calc-stages', function () {
    var L = '<line stroke="#7a7fa6" ';
    return S(820, 230,
      B(10, 40, 150, 90, '2 * (x + 3)', 'gray', 'text') + A(165, 85, 255, 85, 'tokenize') +
      B(260, 40, 140, 90, '7 tokens', 'yellow', 'NUM, OP, NAME') + A(405, 85, 495, 85, 'parse') +
      '<rect class="b soft" x="500" y="30" width="140" height="110" rx="12"/>' +
      L + 'x1="570" y1="52" x2="535" y2="80"/>' + L + 'x1="570" y1="52" x2="605" y2="80"/>' +
      L + 'x1="605" y1="88" x2="580" y2="116"/>' + L + 'x1="605" y1="88" x2="630" y2="116"/>' +
      T(570, 52, '*', 'code') + T(535, 92, '2', 'code') + T(605, 92, '+', 'code') + T(580, 128, 'x', 'code') + T(630, 128, '3', 'code') +
      A(645, 85, 735, 85, 'evaluate') +
      B(740, 40, 70, 90, '16', 'green', 'x = 5') +
      T(410, 180, 'Each stage only does one job, so each can be tested on its own.', 's') +
      T(410, 206, 'Python runs your own code through the same three stages.', 's'));
  });
})();
