window.LESSONS.push({
  id: 'clean-code',
  title: 'Clean Code & Refactoring',
  summary: 'Write code other people (and future you) can read: good names, small functions, early returns, no magic values, useful comments, and safe step-by-step refactoring.',
  sections: [
    {
      heading: 'Code is read far more than written',
      html: `
        <p>You write a line once, but you and your teammates read it dozens of times while fixing bugs and adding features. Clean code optimizes for the <b>reader</b>.</p>
        <p>A few signs of code that is hard to work with, often called <b>code smells</b>:</p>
        <ul>
          <li>long functions that do many things,</li>
          <li>deep nesting (if inside if inside loop inside if),</li>
          <li>unclear names (<code>d</code>, <code>data2</code>, <code>handle</code>, <code>doStuff</code>),</li>
          <li>the same logic copied in several places,</li>
          <li>unexplained numbers and strings ("magic values"),</li>
          <li>functions with many boolean parameters: <code>save(user, true, false, true)</code>.</li>
        </ul>`
    },
    {
      heading: 'Names that explain',
      html: `
        <p>A good name removes the need for a comment.</p>
        <ul>
          <li><b>Variables</b> are nouns that say what they hold: <code>unpaidInvoices</code>, not <code>list</code>.</li>
          <li><b>Functions</b> are verbs that say what they do: <code>calculateTax</code>, <code>sendReminder</code>.</li>
          <li><b>Booleans</b> read like a yes/no question: <code>isActive</code>, <code>hasAccess</code>, <code>canEdit</code>.</li>
          <li>Include units when they matter: <code>timeoutMs</code>, <code>priceCents</code>.</li>
          <li>Name <b>magic values</b>: <code>const MAX_LOGIN_ATTEMPTS = 5</code>.</li>
        </ul>`,
      examples: [
        {
          code: `// Before: what do these mean?
function chk(u, d) {
  return d - u.l > 2592000000 && u.s !== 2;
}

// After: the code explains itself
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
const STATUS_BANNED = 2;
function isInactive(user, now) {
  const timeSinceLogin = now - user.lastLoginMs;
  return timeSinceLogin > THIRTY_DAYS_MS && user.status !== STATUS_BANNED;
}
const user = { lastLoginMs: 0, status: 1 };
console.log(chk({ l: 0, s: 1 }, THIRTY_DAYS_MS + 1), isInactive(user, THIRTY_DAYS_MS + 1));`
        }
      ]
    },
    {
      heading: 'Small functions and early returns',
      html: `
        <p>A function should do <b>one thing</b>. If you need the word "and" to describe it, it probably does two. Split it, and give each piece a name.</p>
        <p><b>Guard clauses</b> (early returns) handle the special cases first and get out, so the main logic is not buried inside nested <code>if</code>s:</p>`,
      examples: [
        {
          code: `// Nested
function shippingNested(order) {
  if (order) {
    if (order.items.length > 0) {
      if (order.country === "UK") {
        return order.total > 50 ? 0 : 4.99;
      } else {
        return 14.99;
      }
    } else {
      return 0;
    }
  }
  return 0;
}

// Guard clauses: special cases first, then the main path
function shipping(order) {
  if (!order || order.items.length === 0) return 0;
  if (order.country !== "UK") return 14.99;
  return order.total > 50 ? 0 : 4.99;
}
const o = { items: [1], country: "UK", total: 30 };
console.log(shippingNested(o), shipping(o));`
        }
      ]
    },
    {
      heading: 'Comments, DRY, and options objects',
      html: `
        <ul>
          <li><b>Comments explain why, not what.</b> <code>i++ // add one to i</code> is noise. <code>// The API returns cents, not dollars</code> saves someone an hour.</li>
          <li><b>DRY</b> (Don't Repeat Yourself): when the same logic appears in several places, put it in one function, so a fix happens once. But do not force two things together just because they look alike today; a little duplication is better than the wrong abstraction.</li>
          <li><b>Options objects</b> beat long or boolean parameter lists: <code>save(user, { notify: true, overwrite: false })</code> says what each value means.</li>
          <li><b>Pure functions</b> (same input, same output, no side effects) are the easiest code to read and test. Keep side effects (DOM, network, storage) at the edges.</li>
        </ul>`,
      examples: [
        {
          code: `// Booleans in a row: what does each one mean?
function createUserOld(name, admin, sendEmail, active) { return { name, admin, sendEmail, active }; }
console.log(createUserOld("Ada", true, false, true));

// Options object with defaults: readable at the call site
function createUser(name, { admin = false, sendEmail = true, active = true } = {}) {
  return { name, admin, sendEmail, active };
}
console.log(createUser("Ada", { admin: true, sendEmail: false }));`
        }
      ]
    },
    {
      heading: 'Refactoring safely',
      html: `
        <p><b>Refactoring</b> means changing the structure of code <b>without changing what it does</b>. Do it in small steps, and keep it working after every step:</p>
        <ol>
          <li>Make sure there are <b>tests</b> (or at least a few known inputs and outputs) for the code you will touch.</li>
          <li>Make one small change: rename, extract a function, replace a magic number, flatten a nested if.</li>
          <li>Run the tests. Commit. Repeat.</li>
        </ol>
        <p>Never mix a refactor and a behavior change in the same step: if something breaks, you will not know which one did it.</p>
        <p>Tools help: formatters (Prettier) end arguments about spacing, and linters (ESLint) catch bugs and smells automatically. You will set them up in the tooling chapter.</p>`,
      tip: 'The "boy scout rule": leave the code a little cleaner than you found it. One better name or one extracted function per visit adds up.'
    }
  ],
  exercises: [
    {
      id: 'clean-guards',
      title: 'Flatten with guard clauses',
      instructions: `<p>Rewrite <code>discount(user)</code> with guard clauses so there is <b>no <code>else</code></b> and no nested <code>if</code>. It must return the same results: 0 for no user or a banned user, 20 for members over 5 years, 10 for other members, 0 for everyone else.</p>`,
      starter: `function discount(user) {
  if (user) {
    if (!user.banned) {
      if (user.member) {
        if (user.years > 5) {
          return 20;
        } else {
          return 10;
        }
      } else {
        return 0;
      }
    } else {
      return 0;
    }
  } else {
    return 0;
  }
}`,
      hint: 'if (!user || user.banned) return 0; if (!user.member) return 0; return user.years > 5 ? 20 : 10;',
      solution: `function discount(user) {
  if (!user || user.banned) return 0;
  if (!user.member) return 0;
  return user.years > 5 ? 20 : 10;
}`,
      tests: `
        test('same results', () => { assertEqual(discount(null), 0); assertEqual(discount({ banned: true, member: true, years: 9 }), 0); assertEqual(discount({ member: true, years: 6 }), 20); assertEqual(discount({ member: true, years: 2 }), 10); assertEqual(discount({ member: false }), 0); });
        test('no else', () => assert(!/\\belse\\b/.test(source), 'Remove every else.'));
      `
    },
    {
      id: 'clean-magic',
      title: 'Name the magic numbers',
      instructions: `<p><code>fee(amount)</code> works, but its numbers mean nothing to a reader. Add constants named <code>FREE_LIMIT</code> (100), <code>FEE_RATE</code> (0.029) and <code>FIXED_FEE</code> (0.3) and use them. Keep the results the same.</p>`,
      starter: `function fee(amount) {
  if (amount <= 100) return 0;
  return Math.round((amount * 0.029 + 0.3) * 100) / 100;
}`,
      hint: 'const FREE_LIMIT = 100; const FEE_RATE = 0.029; const FIXED_FEE = 0.3; then use them in place of the numbers.',
      solution: `const FREE_LIMIT = 100;
const FEE_RATE = 0.029;
const FIXED_FEE = 0.3;

function fee(amount) {
  if (amount <= FREE_LIMIT) return 0;
  return Math.round((amount * FEE_RATE + FIXED_FEE) * 100) / 100;
}`,
      tests: `
        test('same results', () => { assertEqual(fee(50), 0); assertEqual(fee(200), 6.1); });
        test('constants exist', () => { assertEqual(FREE_LIMIT, 100); assertEqual(FEE_RATE, 0.029); assertEqual(FIXED_FEE, 0.3); });
        test('function uses them', () => assert(!/0\\.029|0\\.3\\b/.test(fee.toString()) && !/<=\\s*100/.test(fee.toString()), 'Replace the numbers inside fee with the constants.'));
      `
    },
    {
      id: 'clean-options',
      title: 'An options object',
      instructions: `<p>Change <code>formatPrice(amount, currency, showSymbol, decimals)</code> into <code>formatPrice(amount, { currency = "USD", showSymbol = true, decimals = 2 } = {})</code>. Symbols: USD → "$", EUR → "€", GBP → "£". Without the symbol, put the currency code after the number with a space.</p>`,
      starter: `function formatPrice(amount, currency, showSymbol, decimals) {
  const symbols = { USD: "$", EUR: "€", GBP: "£" };
  const n = amount.toFixed(decimals);
  return showSymbol ? symbols[currency] + n : n + " " + currency;
}`,
      hint: 'Only the parameter list needs to change: function formatPrice(amount, { currency = "USD", showSymbol = true, decimals = 2 } = {})',
      solution: `function formatPrice(amount, { currency = "USD", showSymbol = true, decimals = 2 } = {}) {
  const symbols = { USD: "$", EUR: "€", GBP: "£" };
  const n = amount.toFixed(decimals);
  return showSymbol ? symbols[currency] + n : n + " " + currency;
}`,
      tests: `
        test('defaults', () => assertEqual(formatPrice(5), '$5.00'));
        test('options', () => { assertEqual(formatPrice(5, { currency: 'EUR' }), '€5.00'); assertEqual(formatPrice(5, { currency: 'GBP', showSymbol: false, decimals: 0 }), '5 GBP'); });
      `
    }
  ],
  mistakes: [
    'Names like data, temp, x2 and handle that say nothing.',
    'Comments that repeat the code instead of explaining why.',
    'Changing behavior in the middle of a refactor.',
    'Extracting a shared function for two things that only look alike, then fighting it with flags.'
  ],
  recap: [
    'Optimize code for the reader: clear names, small functions, no magic values.',
    'Guard clauses handle special cases first and keep the main path flat.',
    'Comments explain why; options objects explain arguments; pure functions are easiest to test.',
    'Refactor in small, tested steps, never mixed with behavior changes.'
  ],
  project: {
    id: 'clean-project',
    title: 'Project: Refactor a messy report',
    instructions: `<p>The starter works, but it is hard to read. Refactor it so that:</p>
      <ul>
        <li>The main function is called <code>buildReport(orders)</code> (keep <code>r</code> working too: <code>const r = buildReport;</code>).</li>
        <li>It uses helper functions named <code>totalOf(order)</code> and <code>isLargeOrder(order)</code>, which you also write.</li>
        <li>The magic numbers become <code>LARGE_ORDER_LIMIT</code> (500) and <code>VAT_RATE</code> (0.2).</li>
        <li>The result is exactly the same: <code>{ count, revenue, vat, large }</code>.</li>
      </ul>`,
    starter: `function r(o) {
  let a = 0, b = 0, c = [];
  for (let i = 0; i < o.length; i++) {
    let t = 0;
    for (let j = 0; j < o[i].items.length; j++) t += o[i].items[j].p * o[i].items[j].q;
    a += t;
    if (t > 500) c.push(o[i].id);
    b++;
  }
  return { count: b, revenue: a, vat: Math.round(a * 0.2 * 100) / 100, large: c };
}`,
    hint: 'totalOf = (order) => order.items.reduce((sum, item) => sum + item.p * item.q, 0). isLargeOrder = (order) => totalOf(order) > LARGE_ORDER_LIMIT. Then buildReport uses map/filter.',
    solution: `const LARGE_ORDER_LIMIT = 500;
const VAT_RATE = 0.2;

function totalOf(order) {
  return order.items.reduce((sum, item) => sum + item.p * item.q, 0);
}

function isLargeOrder(order) {
  return totalOf(order) > LARGE_ORDER_LIMIT;
}

function buildReport(orders) {
  const revenue = orders.reduce((sum, order) => sum + totalOf(order), 0);
  return {
    count: orders.length,
    revenue,
    vat: Math.round(revenue * VAT_RATE * 100) / 100,
    large: orders.filter(isLargeOrder).map((order) => order.id)
  };
}

const r = buildReport;`,
    tests: `
      const orders = [{ id: 1, items: [{ p: 100, q: 3 }] }, { id: 2, items: [{ p: 250, q: 2 }, { p: 1, q: 5 }] }, { id: 3, items: [] }];
      test('same report', () => assertEqual(buildReport(orders), { count: 3, revenue: 805, vat: 161, large: [2] }));
      test('old name still works', () => assertEqual(r(orders), buildReport(orders)));
      test('helpers', () => { assertEqual(totalOf(orders[1]), 505); assertEqual(isLargeOrder(orders[0]), false); assertEqual(isLargeOrder(orders[1]), true); });
      test('named constants', () => { assertEqual(LARGE_ORDER_LIMIT, 500); assertEqual(VAT_RATE, 0.2); });
    `,
    stretch: ['Add a <code>topProduct</code> field without making <code>buildReport</code> longer than 10 lines (use another helper).']
  },
  quiz: [
    { q: 'What should a comment usually explain?', options: ['What each line does', 'Why the code is the way it is', 'Who wrote it', 'Nothing; never comment'], answer: 1, explain: 'The code shows what; comments give the why.' },
    { q: 'A guard clause is...', options: ['A try/catch', 'An early return for a special case', 'A security check only', 'A type annotation'], answer: 1, explain: 'It keeps the main path flat.' },
    { q: 'Refactoring means...', options: ['Adding features', 'Changing structure without changing behavior', 'Rewriting from scratch', 'Fixing bugs'], answer: 1, explain: 'Same behavior, better structure.' },
    { q: 'Which call is easiest to understand?', options: ['send(msg, true, false)', 'send(msg, { urgent: true, retry: false })', 'send(msg, 1, 0)', 'send(true, msg)'], answer: 1, explain: 'Options objects name each value.' }
  ]
});
