// Chapter 7 · labs: a test runner terminal, mocks in 3D, and a Playwright test step by step
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'testrunners', file: 'ch07-pyramid.jpg', title: 'The testing pyramid as a workshop',
    alt: 'A warm wooden workshop with a large stepped wooden pyramid in the middle. The wide bottom layer is labelled UNIT and holds many small wooden blocks being checked quickly by small robots with stopwatches. The middle layer, labelled INTEGRATION, holds fewer larger assemblies with pipes to a small database drum. The narrow top, labelled END-TO-END, has one complete model shop with a tiny robot customer walking through its door.',
    caption: 'Many small, fast unit tests at the base; fewer integration tests that use real databases and HTTP; a few slow end-to-end tests that walk through the whole product like a customer.' });

  /* --------------------------------------------------------------- test runner terminal */
  var FILES = {
    'src/cart.test.ts': [{ n: 'starts empty', ok: true }, { n: 'adds items', ok: true }, { n: 'rounds VAT to cents', ok: false, err: "AssertionError: expected 2.4000000000000004 to be 2.4 // Object.is equality\n\n- Expected  2.4\n+ Received  2.4000000000000004\n\n ❯ src/cart.test.ts:21:34", fix: 'expect(cart.vat()).toBeCloseTo(2.4)' }],
    'src/coupon.test.ts': [{ n: 'applies SAVE10', ok: true }, { n: 'rejects expired coupons', ok: true }],
    'src/money.test.ts': [{ n: 'formats euros', ok: true }, { n: 'formats pounds', ok: true }, { n: 'parses "12,50"', ok: true }]
  };
  function run(s, fileFilter, nameFilter) {
    var out = [], pass = 0, fail = 0, skip = 0, filesRun = 0, failed = [];
    Object.keys(FILES).forEach(function (f) {
      if (fileFilter && f.indexOf(fileFilter) === -1) return;
      filesRun++; var lines = [], fileFail = false;
      FILES[f].forEach(function (t) {
        if (nameFilter && t.n.toLowerCase().indexOf(nameFilter.toLowerCase()) === -1) { skip++; lines.push('   ↓ ' + t.n + ' [skipped]'); return; }
        var ok = t.ok || s.fixed;
        if (ok) { pass++; lines.push('   ✓ ' + t.n); } else { fail++; fileFail = true; lines.push('   × ' + t.n); failed.push(f + ' > ' + t.n + '\n' + t.err); }
      });
      out.push((fileFail ? ' ❯ ' : ' ✓ ') + f + ' (' + FILES[f].length + ' tests' + (fileFail ? ' | 1 failed' : '') + ')');
      out = out.concat(lines);
    });
    if (!filesRun) return { out: 'No test files found, exiting with code 1\nfilter: ' + fileFilter, err: true };
    if (failed.length) out.push('\n⎯⎯⎯⎯⎯⎯ Failed Tests ' + failed.length + ' ⎯⎯⎯⎯⎯⎯\n\n FAIL  ' + failed.join('\n\n FAIL  '));
    out.push('\n Test Files  ' + (fail ? '1 failed | ' + (filesRun - 1) + ' passed' : filesRun + ' passed') + ' (' + filesRun + ')\n      Tests  ' + (fail ? fail + ' failed | ' : '') + pass + ' passed' + (skip ? ' | ' + skip + ' skipped' : '') + ' (' + (pass + fail + skip) + ')\n   Duration  412ms');
    return { out: out.join('\n'), err: fail > 0, pass: pass, fail: fail };
  }
  FWTERM.labs.push({
    id: 'vitest-runner', lesson: 'testrunners', kicker: 'Terminal lab · Vitest', title: 'Run, filter, read, fix',
    brief: 'A small shop project with three test files and one failing test. Run everything, narrow down to the failure, read the message, apply the fix the error suggests, and get to green.',
    window: 'zsh — ~/shop', prompt: '~/shop $', intro: ['Try: npx vitest run'],
    init: function () { return { ranAll: false, ranFile: false, ranName: false, fixed: false, green: false }; },
    commands: [
      { re: /^(?:npx vitest run|npm test|npm run test|npx vitest --run)$/, help: 'npx vitest run', run: function (s) { s.ranAll = true; var r = run(s); if (s.fixed && !r.fail) s.green = true; return r; } },
      { re: /^npx vitest run ([\w./-]+)$/, help: 'npx vitest run <file filter>', run: function (s, m) { var r = run(s, m[1]); if (/cart/.test(m[1])) s.ranFile = true; return r; } },
      { re: /^npx vitest run(?: ([\w./-]+))? -t ["'](.+)["']$/, help: 'npx vitest run -t "test name"', run: function (s, m) { var r = run(s, m[1], m[2]); if (/vat/i.test(m[2])) s.ranName = true; return r; } },
      { re: /^npx vitest$/, help: 'npx vitest (watch mode)', run: function (s) { var r = run(s); return { out: r.out + '\n\n Watching for file changes… (this lab returns to the prompt; in real life press q to quit)', err: r.err }; } },
      { re: /^cat src\/cart\.test\.ts$/, help: 'cat src/cart.test.ts', run: function (s) { return "import { test, expect } from 'vitest';\nimport { Cart } from './cart';\n\n// …\ntest('rounds VAT to cents', () => {\n  const cart = new Cart([{ price: 12, qty: 1 }]);\n  " + (s.fixed ? 'expect(cart.vat()).toBeCloseTo(2.4);' : 'expect(cart.vat()).toBe(2.4);   // line 21') + '\n});'; } },
      { re: /^fix toBeCloseTo$|^sed -i .*toBeCloseTo.*$/, help: 'fix toBeCloseTo   (edits line 21 to use toBeCloseTo)', run: function (s) { s.fixed = true; return 'src/cart.test.ts:21  expect(cart.vat()).toBe(2.4)  →  expect(cart.vat()).toBeCloseTo(2.4)'; } },
      { re: /^ls( tests| src)?$/, help: 'ls src', run: function () { return 'cart.ts  cart.test.ts  coupon.ts  coupon.test.ts  money.ts  money.test.ts'; } }
    ],
    missions: [
      { text: 'Run the whole suite', done: function (s) { return s.ranAll; } },
      { text: 'Run only the cart test file', done: function (s) { return s.ranFile; } },
      { text: 'Run only the VAT test by name', done: function (s) { return s.ranName; } },
      { text: 'Apply the fix and see every test pass', done: function (s) { return s.green; } }
    ],
    solution: ['npx vitest run', 'npx vitest run cart', 'npx vitest run -t "VAT"', 'cat src/cart.test.ts', 'fix toBeCloseTo', 'npx vitest run'],
    panel: function (s) {
      var total = 8, failing = s.fixed ? 0 : 1;
      return '<h5>Suite</h5><div class="files"><span class="' + (failing ? 'bad' : 'stg') + '">' + (total - failing) + ' / ' + total + ' passing</span></div>' +
        '<h5>Files</h5><div class="files">' + Object.keys(FILES).map(function (f) { var bad = !s.fixed && f === 'src/cart.test.ts'; return '<span class="' + (bad ? 'bad' : '') + '">' + f + (bad ? ' · 1 failing' : '') + '</span>'; }).join('') + '</div>' +
        '<h5>Line 21</h5><div class="files"><span class="' + (s.fixed ? 'stg' : 'mod') + '">' + (s.fixed ? 'toBeCloseTo(2.4)' : 'toBe(2.4)  ← floating point!') + '</span></div>';
    }
  });

  /* --------------------------------------------------------------- 3D: mocks */
  FW3D.labs.push({
    id: 'mock-gateway', lesson: 'mocks', kicker: '3D lab · test doubles', title: 'Testing checkout without charging a card',
    brief: 'checkout() charges a card through Stripe and emails a receipt. Follow a unit test that swaps both for doubles, a test that accidentally uses the real gateway, and a test suite that mocks so much it misses a real change.',
    stats: ['Test', 'Now at', 'Result'],
    stations: [
      { id: 'test', name: 'TEST', sub: 'checkout.test.ts', color: C.mustard, model: 'bench', x: -10, z: 0 },
      { id: 'code', name: 'checkout()', sub: 'code under test', color: C.persimmon, model: 'gears', x: -4.5, z: 0 },
      { id: 'mockpay', name: 'MOCK PAYMENTS', sub: 'vi.fn() → succeeded', color: C.teal, model: 'robot', x: 1.5, z: -3.5 },
      { id: 'mockmail', name: 'SPY MAILER', sub: 'records calls', color: C.plum, model: 'robot', x: 1.5, z: 3.5 },
      { id: 'stripe', name: 'REAL STRIPE', sub: 'network · costs money', color: C.lake, model: 'cloud', x: 8, z: -3.5 },
      { id: 'report', name: 'RESULT', sub: 'pass / fail', color: C.moss, model: 'flag', x: 8, z: 3.5 }
    ],
    tracks: [['test', 'code'], ['code', 'mockpay'], ['code', 'mockmail'], ['code', 'stripe'], ['mockmail', 'report'], ['stripe', 'report']],
    code: [
      { f: 'checkout.ts' }, { id: 'k1', t: 'export async function checkout(cart, { payments, mailer }) {\n  const charge = await payments.charge(cart.total, cart.card);\n  await mailer.send(cart.email, "Receipt " + charge.id);\n  return charge.id;\n}' },
      { f: 'checkout.test.ts' },
      { id: 't1', t: "const payments = { charge: vi.fn().mockResolvedValue({ status: 'succeeded', id: 'ch_1' }) };\nconst mailer = { send: vi.fn() };" },
      { id: 't0', t: "import { stripePayments as payments } from './stripe';   <c>// the real one!</c>" },
      { id: 't2', t: "expect(payments.charge).toHaveBeenCalledWith(2400, 'tok_visa');\nexpect(mailer.send).toHaveBeenCalledTimes(1);" },
      { f: 'Stripe changelog' }, { id: 'x1', t: 'charge() now returns { status: "requires_action" } for 3-D Secure cards' }
    ],
    scenarios: [
      { key: 'mocked', label: 'Doubles at the boundary', tone: 'ok', item: 'charges and emails', steps: [
        { at: 'test', pk: 'req', title: 'Arrange: create the doubles', text: 'The test builds a mock payments object that resolves to a successful charge, and a spy mailer.', lines: ['t1'] },
        { at: 'code', pk: 'req', title: 'Act: call the real checkout', text: 'The real <code>checkout()</code> runs with the doubles passed in. Your logic is tested for real.', lines: ['k1'] },
        { at: 'mockpay', pk: 'res', tag: 'ch_1 · 0 ms', title: 'The mock answers instantly', text: 'No network, no money, same answer every time.' },
        { at: 'mockmail', pk: 'req', tag: '1 call recorded', title: 'The spy records the email', text: 'It stores the arguments instead of sending anything.' },
        { at: 'report', pk: 'res', tag: '✓ 3 ms', result: 'pass in 3 ms', title: 'Assert: outcome and calls', text: 'The test checks the returned id, that charge got the right amount, and that one receipt was sent.', lines: ['t2'] }
      ] },
      { key: 'real', label: 'The real gateway sneaks in', tone: 'bad', item: 'charges and emails', bad: ['t0'], steps: [
        { at: 'test', pk: 'req', title: 'The test imports the real client', text: 'Someone imported the real Stripe client "to be realistic". The unit test now depends on the network and a live key.', lines: ['t0'] },
        { at: 'code', pk: 'req', title: 'checkout runs', text: 'Same code under test.', lines: ['k1'] },
        { at: 'stripe', pk: 'stuck', title: 'A real request leaves the building', text: 'On a developer laptop it charged a test card; in CI, which has no key and limited network, it hangs.',
          pop: { kind: 'red', t: 'Flow broken: Error: Test timed out in 5000ms (request to api.stripe.com)', p: 'Unit tests must not hit real services: they become slow, flaky and can cost money. Pass a mock payments object instead, and test the real Stripe integration separately in test mode.', fix: 'mocked', fixStep: 0 } }
      ] },
      { key: 'over', label: 'Mocks drift from reality', tone: 'warn', item: '3-D Secure card', steps: [
        { at: 'mockpay', pk: 'warn', title: 'The real API changed', text: 'Stripe now returns <code>requires_action</code> for cards that need 3-D Secure. The mock still always says <code>succeeded</code>.', lines: ['x1', 't1'] },
        { at: 'code', pk: 'warn', title: 'checkout never handles it', text: 'The code emails a receipt for a payment that is not finished.', lines: ['k1'] },
        { at: 'report', pk: 'warn', tag: '✓ all green', result: 'green tests, broken checkout', title: 'Tests stay green', text: 'Every unit test passes, because they only test the world the mocks describe.',
          pop: { kind: 'warn', t: 'Green but wrong: mocks drifted from the real API', p: 'Back your mocks with integration tests against Stripe test mode (3-D Secure test cards), and add a requires_action case to the unit tests.', fix: 'mocked', fixStep: 0 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- Playwright workflow */
  FWFLOW.labs.push({
    id: 'playwright-flow', lesson: 'e2e', kicker: 'Workflow · one Playwright test', title: 'What happens during page.getByRole(\'button\', { name: \'Pay\' }).click()',
    brief: 'From the test runner to a real browser and back: isolation, locators, auto-waiting, assertions and the trace.',
    w: 900, h: 330,
    nodes: [
      { id: 'runner', x: 20, y: 30, w: 170, h: 60, label: 'Test runner', sub: 'npx playwright test', color: '#d9622b' },
      { id: 'ctx', x: 240, y: 30, w: 190, h: 60, label: 'Browser context', sub: 'fresh cookies + storage', color: '#3f7fb3', shape: 'pill' },
      { id: 'page', x: 480, y: 30, w: 170, h: 60, label: 'Page', sub: '/checkout', color: '#5a3f2a' },
      { id: 'loc', x: 690, y: 30, w: 195, h: 60, label: 'Locator', sub: "role=button[name='Pay']", color: '#7a4b78', shape: 'doc' },
      { id: 'wait', x: 700, y: 200, w: 180, h: 64, label: 'Auto-wait', sub: 'visible · stable · enabled', color: '#d99a12' },
      { id: 'act', x: 470, y: 200, w: 180, h: 64, label: 'Click', sub: 'real mouse events', color: '#5f8a2e' },
      { id: 'assert', x: 240, y: 200, w: 190, h: 64, label: 'expect(…).toBeVisible()', sub: 'retries until true', color: '#17807a' },
      { id: 'trace', x: 20, y: 200, w: 170, h: 64, label: 'Trace', sub: 'actions + DOM + network', color: '#c4677a', shape: 'drum' }
    ],
    edges: [
      { from: 'runner', to: 'ctx' }, { from: 'ctx', to: 'page' }, { from: 'page', to: 'loc', label: 'find' }, { from: 'loc', to: 'wait' },
      { from: 'wait', to: 'act', label: 'ready' }, { from: 'act', to: 'assert' }, { from: 'assert', to: 'trace', label: 'record' }
    ],
    steps: [
      { title: 'A fresh context per test', text: 'The runner opens a new browser context: its own cookies, storage and cache, like a brand-new incognito window. Tests cannot leak state into each other.', on: ['runner', 'ctx'], go: [['runner', 'ctx']] },
      { title: 'Navigate', text: '<code>page.goto(\'/checkout\')</code> waits for the page to load. A fixture already created a user and a cart through the API.', on: ['ctx', 'page'], go: [['ctx', 'page']] },
      { title: 'A locator, not an element', text: '<code>getByRole(\'button\', { name: \'Pay\' })</code> is a description. It is resolved fresh every time it is used, so re-renders do not break it.', on: ['page', 'loc'], go: [['page', 'loc']] },
      { title: 'Auto-wait for actionability', text: 'Before clicking, Playwright waits until exactly one matching button is attached, visible, stable (not animating), enabled and not covered by another element. No sleeps needed.', on: ['loc', 'wait'], go: [['loc', 'wait']] },
      { title: 'Click like a user', text: 'It scrolls the button into view and dispatches real mouse events at its centre.', on: ['wait', 'act'], go: [['wait', 'act']] },
      { title: 'A retrying assertion', text: '<code>await expect(page.getByRole(\'heading\', { name: \'Thank you\' })).toBeVisible()</code> keeps checking until it passes or times out (5 s by default).', on: ['act', 'assert'], go: [['act', 'assert']] },
      { title: 'Everything is recorded', text: 'With tracing on, each action is saved with DOM snapshots, network and console. A CI failure can be replayed step by step with <code>npx playwright show-trace</code>.', on: ['assert', 'trace'], go: [['assert', 'trace']] }
    ]
  });
})();
