// 25.17 · find the failing test: read a red report, choose the cause
(function () {
  var CASES = [
    { t: 'the total follows the amount', out: 'Expected: exactly one matching candidate\n  Actual: _TextWidgetFinder:<Found 0 widgets with text "€4.80">\n   Which: means none were found but one was expected', code: "await tester.tap(find.byIcon(Icons.add));\nexpect(find.text('€4.80'), findsOneWidget);",
      opt: [['The tap needs a pump before the screen changes', 'Right. In a widget test, time stands still. Add await tester.pump() after the tap.'], ['The price is calculated wrongly', 'Possible, but look at the test first: does the screen get a chance to change?'], ['Icons.add does not exist on the page', 'Then the tap itself would fail, not the expect.']] },
    { t: 'an order can be sent', out: 'The finder "Found 2 widgets with text "Order": [\n  Text("Order", inherit: true, size: 22.0),\n  Text("Order", debugLabel: labelLarge)\n]" (used in a call to "tap()") ambiguously found multiple matching widgets.', code: "await tester.tap(find.text('Order'));",
      opt: [['Say which one: find.widgetWithText(FilledButton, \'Order\')', 'Right. One is the title in the bar, the other is the button.'], ['Remove the title from the page', 'You would change the app to please a test.'], ['Use .first', 'It works until somebody changes the order. Then the test taps the title and tells you nonsense.']] },
    { t: 'the menu shows the breads', out: 'pumpAndSettle timed out\n#0  WidgetTester.pumpAndSettle.<anonymous closure>', code: 'await tester.pumpWidget(MaterialApp(home: MenuPage(api: SlowApi())));\nawait tester.pumpAndSettle();',
      opt: [['A progress circle keeps turning, so it never settles', 'Right. Use pump(const Duration(seconds: 2)), or a fake that answers at once.'], ['The phone is too slow', 'There is no phone. The test runs in memory.'], ['The menu has too many breads', 'A long list settles like any other.']] },
    { t: 'the page opens', out: 'No MediaQuery widget ancestor found.\nScaffold widgets require a MediaQuery widget ancestor.', code: 'await tester.pumpWidget(const MenuPage());',
      opt: [['The page is not inside a MaterialApp', 'Right. Theme, text direction and navigation come from there: pumpWidget(const MaterialApp(home: MenuPage())).'], ['MenuPage needs a key', 'Keys have nothing to do with it.'], ['flutter_test is out of date', 'The message says exactly what is missing. Read it once more.']] },
    { t: 'a voucher is accepted', out: 'Expected: <18.0>\n  Actual: <18.000000000000004>', code: "basket.applyVoucher('BREAD10');\nexpect(basket.total, 18.0);",
      opt: [['Compare with closeTo(18, 0.001)', 'Right. Doubles are not exact. Many shops count in whole cents for this reason.'], ['The voucher takes off too little', 'By 0.000000000000004 euros?'], ['Change the expected value to 18.000000000000004', 'Then the test is tied to a rounding error.']] }
  ];
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  VIS.list.push({ lesson: 'fl-testing', after: 'Under the hood', kind: 'widget', name: 'fl-red-tests', title: 'Lab: five red tests' });
  VIS.widgets['fl-red-tests'] = function (host) {
    var w = document.createElement('div'); w.className = 'fw-w fl-red'; host.appendChild(w);
    var at = 0, done = {};
    function draw() {
      var c = CASES[at], order = [0, 1, 2].map(function (i) { return (i + at + 1) % 3; });
      w.innerHTML = '<p class="fl-lead">Each test fails for a reason that you will meet yourself. Read the report and choose what to do.</p><div class="fl-red-l">' + CASES.map(function (x, i) { return '<button type="button" data-i="' + i + '" class="' + (i === at ? 'on' : '') + '">' + (done[i] ? '✓' : '✕') + ' ' + esc(x.t) + '</button>'; }).join('') + '</div>' +
        '<div class="fl-red-g"><div><h4>The test</h4><pre>' + esc(c.code) + '</pre></div><div><h4>The report</h4><pre class="red">' + esc(c.out) + '</pre></div></div><div class="fl-red-o">' + order.map(function (o) { return '<button type="button" data-o="' + o + '">' + esc(c.opt[o][0]) + '</button>'; }).join('') + '</div><p class="fl-red-a" aria-live="polite"></p>';
    }
    w.addEventListener('click', function (e) {
      var i = e.target.closest('[data-i]'), o = e.target.closest('[data-o]');
      if (i) { at = +i.getAttribute('data-i'); draw(); }
      if (o) {
        var k = +o.getAttribute('data-o'), a;
        if (k === 0) { done[at] = 1; draw(); o = w.querySelector('[data-o="0"]'); }
        w.querySelectorAll('[data-o]').forEach(function (b) { b.classList.remove('ok', 'no'); });
        o.classList.add(k === 0 ? 'ok' : 'no');
        a = w.querySelector('.fl-red-a'); a.textContent = CASES[at].opt[k][1] + (Object.keys(done).length === CASES.length ? ' All five tests are green.' : '');
      }
    });
    draw();
  };
})();
