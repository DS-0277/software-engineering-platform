window.LESSONS.push({
  id: 'capstone-bank',
  title: 'Capstone 2: Bank System',
  summary: 'Combine classes, private data, custom errors and async code in a small banking system.',
  sections: [
    {
      heading: 'The challenge',
      html: `
        <p>Money code needs to be <b>careful</b>: balances must never go wrong, bad requests must be refused with clear errors, and a transfer must either fully happen or not happen at all. That makes a bank a perfect practice project. You will use:</p>
        <ul>
          <li><b>Classes</b> with <b>private fields</b> to protect balances</li>
          <li><b>Custom errors</b> so callers can react to specific problems</li>
          <li><b>Inheritance</b> for different kinds of accounts</li>
          <li><b>Async code</b> for operations that take time</li>
          <li><b>Intl</b> formatting for statements</li>
        </ul>`,
      examples: []
    },
    {
      heading: 'Design: the pieces',
      html: `
        <p>Sketch the pieces on paper first. Here is the plan:</p>
        <ul>
          <li><code>InsufficientFundsError</code> and <code>InvalidAmountError</code>: two custom errors.</li>
          <li><code>Account</code>: owner, a private balance, a list of transactions, <code>deposit</code>, <code>withdraw</code>.</li>
          <li><code>SavingsAccount extends Account</code>: adds interest, and a limit on withdrawals.</li>
          <li><code>Bank</code>: opens accounts, finds them, and moves money between them with <code>transfer</code>.</li>
        </ul>
        <p>A key idea is <b>validate first, change second</b>. Check everything that can go wrong <b>before</b> you change any data, so a failed operation leaves nothing half-done.</p>`,
      examples: [
        {
          caption: 'A taste of the style: custom errors that carry useful details.',
          code: `class InsufficientFundsError extends Error {
  constructor(needed, available) {
    super("Insufficient funds: needed " + needed + ", available " + available);
    this.name = "InsufficientFundsError";
    this.needed = needed;
    this.available = available;
  }
}

try {
  throw new InsufficientFundsError(100, 40);
} catch (error) {
  console.log(error.name, "-", error.message);
  console.log("Short by", error.needed - error.available);
}`
        }
      ]
    },
    {
      heading: 'Atomic operations',
      html: `
        <p>A <b>transfer</b> has two steps: take money from account A, then add it to account B. What if the second step fails after the first succeeded? Money would vanish! Solutions:</p>
        <ul>
          <li><b>Check everything first</b> (both accounts exist, the amount is valid, enough money), then do both steps.</li>
          <li>Or do step 1 and, if step 2 throws, <b>undo</b> step 1 in a <code>catch</code>.</li>
        </ul>
        <p>Operations that either fully succeed or change nothing are called <b>atomic</b>. Real databases are built around this idea.</p>`,
      examples: [],
      tip: 'When money is involved, work with whole <b>cents</b> (integers) instead of decimals to avoid problems like <code>0.1 + 0.2</code>. In this project, amounts are in cents.'
    }
  ],
  quiz: [
    {
      q: 'Why work with cents (whole numbers) for money?',
      options: ['Cents are faster', 'Decimals can have tiny rounding errors like 0.1 + 0.2', 'JavaScript cannot store decimals', 'It looks nicer'],
      answer: 1,
      explain: 'Floating-point decimals cannot store some values exactly. Integers cents do not have that problem.'
    },
    {
      q: 'What does "validate first, change second" protect you from?',
      options: ['Slow code', 'A failed operation leaving half-done changes', 'Typos', 'Memory leaks'],
      answer: 1,
      explain: 'If you check everything first, an error cannot happen in the middle of changing data.'
    },
    {
      q: 'Why use custom error classes?',
      options: ['They run faster', 'Callers can check the error type with instanceof and read extra details', 'They are required by JavaScript', 'They hide errors'],
      answer: 1,
      explain: 'Specific error types let the code react differently to different problems.'
    },
    {
      q: 'What does an "atomic" operation mean?',
      options: ['Very small', 'It fully succeeds or changes nothing', 'It runs in a worker', 'It cannot be tested'],
      answer: 1,
      explain: 'Atomic means all or nothing. A transfer must never take money out without putting it in.'
    }
  ],
  project: {
    id: 'capstone-bank-project',
    title: 'Capstone: Bank System',
    instructions: `<p>Build the whole bank. <b>All amounts are whole numbers of cents</b> (so <code>1050</code> is $10.50). Build it in this order and press <b>Check my answer</b> often.</p>
      <ol>
        <li><b>Errors.</b> <code>class InvalidAmountError extends Error</code> (message <code>"Invalid amount"</code>, name <code>"InvalidAmountError"</code>) and <code>class InsufficientFundsError extends Error</code> whose constructor takes <code>(needed, available)</code>, has the message <code>"Insufficient funds: needed N, available M"</code>, name <code>"InsufficientFundsError"</code>, and keeps <code>needed</code> and <code>available</code>.</li>
        <li><b><code>Account</code></b>: <code>constructor(owner, openingBalance = 0)</code> (balance is private; a negative opening balance throws InvalidAmountError). Getter <code>balance</code>. <code>deposit(amount)</code> and <code>withdraw(amount)</code> return <code>this</code> to allow chaining. An amount must be a positive <b>integer</b>, else InvalidAmountError. Withdrawing too much throws InsufficientFundsError. Every successful operation is recorded in <code>history()</code> (a copy of the list of <code>{ type, amount, balanceAfter }</code>, type is <code>"deposit"</code> or <code>"withdraw"</code>).</li>
        <li><b><code>SavingsAccount extends Account</code></b>: constructor <code>(owner, openingBalance, rate)</code>; <code>addInterest()</code> deposits <code>Math.round(balance * rate)</code> (if that is more than 0) and returns the interest paid. Savings accounts allow at most <b>3 withdrawals</b>; the 4th throws <code>Error("Withdrawal limit reached")</code> (the limit check happens before anything else is changed).</li>
        <li><b><code>Bank</code></b>: <code>open(owner, openingBalance = 0, type = "checking")</code> creates an Account (or a SavingsAccount with rate <code>0.02</code> for <code>"savings"</code>) with ids <code>"ACC-1"</code>, <code>"ACC-2"</code>... and returns the id. <code>account(id)</code> returns it or throws <code>Error("Account not found: ID")</code>. <code>transfer(fromId, toId, amount)</code> is <b>atomic</b>: if anything fails, neither balance changes. A transfer to the same account throws <code>Error("Cannot transfer to the same account")</code>. <code>totalDeposits()</code> sums every balance.</li>
        <li><b>Statements.</b> <code>formatCents(cents)</code> returns <code>"$10.50"</code> (use <code>Intl.NumberFormat</code>, en-US, USD). <code>statement(account)</code> returns an array of lines: one per history entry like <code>"deposit  $5.00  balance $15.00"</code> (type padded to 8 characters with <code>padEnd</code>, then two spaces, the amount, two spaces, <code>"balance "</code> and the balance after).</li>
        <li><b>Async.</b> <code>async function processBatch(bank, transfers)</code>: <code>transfers</code> is an array of <code>{ from, to, amount }</code>. Process them <b>one at a time, in order</b>, waiting 10 ms between transfers. Never throw: return <code>{ ok: N, failed: [{ index, message }] }</code> where <code>message</code> is the error message of the failed transfers.</li>
      </ol>`,
    starter: `class InvalidAmountError extends Error {

}

class InsufficientFundsError extends Error {

}

class Account {

}

class SavingsAccount extends Account {

}

class Bank {

}

function formatCents(cents) {

}

function statement(account) {

}

async function processBatch(bank, transfers) {

}`,
    hint: 'Put the amount validation in one private method #check(amount) on Account and reuse it. In SavingsAccount, override withdraw: check the limit first, then call super.withdraw(amount) and count it only if it succeeded. For Bank.transfer: get both accounts (this throws if missing), reject same-account, check the amount and funds first; then withdraw and deposit.',
    solution: `class InvalidAmountError extends Error {
  constructor() {
    super("Invalid amount");
    this.name = "InvalidAmountError";
  }
}

class InsufficientFundsError extends Error {
  constructor(needed, available) {
    super("Insufficient funds: needed " + needed + ", available " + available);
    this.name = "InsufficientFundsError";
    this.needed = needed;
    this.available = available;
  }
}

class Account {
  #balance;
  #history = [];

  constructor(owner, openingBalance = 0) {
    if (!Number.isInteger(openingBalance) || openingBalance < 0) {
      throw new InvalidAmountError();
    }
    this.owner = owner;
    this.#balance = openingBalance;
  }

  get balance() {
    return this.#balance;
  }

  #check(amount) {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new InvalidAmountError();
    }
  }

  deposit(amount) {
    this.#check(amount);
    this.#balance += amount;
    this.#history.push({ type: "deposit", amount, balanceAfter: this.#balance });
    return this;
  }

  withdraw(amount) {
    this.#check(amount);
    if (amount > this.#balance) {
      throw new InsufficientFundsError(amount, this.#balance);
    }
    this.#balance -= amount;
    this.#history.push({ type: "withdraw", amount, balanceAfter: this.#balance });
    return this;
  }

  history() {
    return this.#history.map((entry) => ({ ...entry }));
  }
}

class SavingsAccount extends Account {
  #rate;
  #withdrawals = 0;

  constructor(owner, openingBalance, rate) {
    super(owner, openingBalance);
    this.#rate = rate;
  }

  addInterest() {
    const interest = Math.round(this.balance * this.#rate);
    if (interest > 0) {
      this.deposit(interest);
    }
    return interest;
  }

  withdraw(amount) {
    if (this.#withdrawals >= 3) {
      throw new Error("Withdrawal limit reached");
    }
    super.withdraw(amount);
    this.#withdrawals++;
    return this;
  }
}

class Bank {
  #accounts = new Map();
  #nextId = 1;

  open(owner, openingBalance = 0, type = "checking") {
    const id = "ACC-" + this.#nextId++;
    const account =
      type === "savings"
        ? new SavingsAccount(owner, openingBalance, 0.02)
        : new Account(owner, openingBalance);
    this.#accounts.set(id, account);
    return id;
  }

  account(id) {
    const account = this.#accounts.get(id);
    if (!account) throw new Error("Account not found: " + id);
    return account;
  }

  transfer(fromId, toId, amount) {
    const from = this.account(fromId);
    const to = this.account(toId);
    if (fromId === toId) throw new Error("Cannot transfer to the same account");
    if (!Number.isInteger(amount) || amount <= 0) throw new InvalidAmountError();
    if (amount > from.balance) throw new InsufficientFundsError(amount, from.balance);
    from.withdraw(amount);
    to.deposit(amount);
  }

  totalDeposits() {
    let total = 0;
    for (const account of this.#accounts.values()) total += account.balance;
    return total;
  }
}

function formatCents(cents) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function statement(account) {
  return account.history().map(
    (e) => e.type.padEnd(8) + "  " + formatCents(e.amount) + "  balance " + formatCents(e.balanceAfter)
  );
}

async function processBatch(bank, transfers) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let ok = 0;
  const failed = [];
  for (let index = 0; index < transfers.length; index++) {
    const { from, to, amount } = transfers[index];
    try {
      bank.transfer(from, to, amount);
      ok++;
    } catch (error) {
      failed.push({ index, message: error.message });
    }
    await wait(10);
  }
  return { ok, failed };
}`,
    tests: `
      test('InvalidAmountError', () => { const e = new InvalidAmountError(); assertEqual([e.message, e.name, e instanceof Error], ['Invalid amount', 'InvalidAmountError', true]); });
      test('InsufficientFundsError', () => { const e = new InsufficientFundsError(100, 40); assertEqual([e.message, e.name, e.needed, e.available, e instanceof Error], ['Insufficient funds: needed 100, available 40', 'InsufficientFundsError', 100, 40, true]); });
      test('Account starts with a balance and owner', () => { const a = new Account('Ada', 500); assertEqual([a.owner, a.balance], ['Ada', 500]); });
      test('opening balance defaults to 0', () => assertEqual(new Account('Ada').balance, 0));
      test('negative opening balance is refused', () => assertThrows(() => new Account('Ada', -1), 'Invalid amount'));
      test('deposit and withdraw can be chained', () => assertEqual(new Account('A', 100).deposit(50).withdraw(30).balance, 120));
      test('amounts must be positive integers', () => { const a = new Account('A', 100); [0, -5, 1.5, '10', NaN].forEach((x) => { try { a.deposit(x); } catch (e) { assert(e instanceof InvalidAmountError, 'deposit(' + x + ') should throw InvalidAmountError'); return; } throw new Error('deposit(' + x + ') should throw'); }); });
      test('withdrawing too much throws InsufficientFundsError', () => { const a = new Account('A', 100); try { a.withdraw(150); } catch (e) { assert(e instanceof InsufficientFundsError, 'Throw InsufficientFundsError'); assertEqual([e.needed, e.available], [150, 100]); assertEqual(a.balance, 100); return; } throw new Error('Did not throw'); });
      test('the balance is private and read-only', () => { const a = new Account('A', 100); try { a.balance = 999; } catch (e) {} assertEqual(a.balance, 100); assertEqual(Object.keys(a), ['owner']); });
      test('history records operations', () => { const a = new Account('A', 100); a.deposit(50); a.withdraw(30); assertEqual(a.history(), [{ type: 'deposit', amount: 50, balanceAfter: 150 }, { type: 'withdraw', amount: 30, balanceAfter: 120 }]); });
      test('failed operations are not recorded', () => { const a = new Account('A', 10); try { a.withdraw(99); } catch (e) {} assertEqual(a.history(), []); });
      test('history returns a copy', () => { const a = new Account('A', 0); a.deposit(5); a.history()[0].amount = 1000; a.history().pop(); assertEqual(a.history().length, 1); assertEqual(a.history()[0].amount, 5); });
      test('SavingsAccount is an Account', () => assertEqual(new SavingsAccount('A', 100, 0.1) instanceof Account, true));
      test('addInterest pays and returns the interest', () => { const s = new SavingsAccount('A', 1000, 0.05); assertEqual(s.addInterest(), 50); assertEqual(s.balance, 1050); assertEqual(s.history().length, 1); });
      test('interest rounds and can be zero', () => { const s = new SavingsAccount('A', 10, 0.01); assertEqual(s.addInterest(), 0); assertEqual(s.balance, 10); assertEqual(s.history().length, 0); });
      test('savings allows 3 withdrawals only', () => { const s = new SavingsAccount('A', 1000, 0); s.withdraw(10).withdraw(10).withdraw(10); assertThrows(() => s.withdraw(10), 'Withdrawal limit reached'); assertEqual(s.balance, 970); });
      test('failed savings withdrawals do not count', () => { const s = new SavingsAccount('A', 100, 0); for (let i = 0; i < 5; i++) { try { s.withdraw(500); } catch (e) {} } s.withdraw(10); assertEqual(s.balance, 90); });
      test('Bank.open gives ids and types', () => { const b = new Bank(); const a = b.open('Ada', 100); const s = b.open('Ben', 200, 'savings'); assertEqual([a, s], ['ACC-1', 'ACC-2']); assertEqual(b.account(s) instanceof SavingsAccount, true); assertEqual(b.account(a) instanceof SavingsAccount, false); });
      test('unknown account', () => assertThrows(() => new Bank().account('ACC-9'), 'Account not found: ACC-9'));
      test('transfer moves money', () => { const b = new Bank(); const x = b.open('X', 500); const y = b.open('Y', 100); b.transfer(x, y, 200); assertEqual([b.account(x).balance, b.account(y).balance], [300, 300]); });
      test('transfer with too little money changes nothing', () => { const b = new Bank(); const x = b.open('X', 50); const y = b.open('Y', 0); assertThrows(() => b.transfer(x, y, 100), 'Insufficient funds: needed 100, available 50'); assertEqual([b.account(x).balance, b.account(y).balance], [50, 0]); });
      test('transfer to a missing account changes nothing', () => { const b = new Bank(); const x = b.open('X', 50); assertThrows(() => b.transfer(x, 'ACC-99', 10), 'Account not found: ACC-99'); assertEqual(b.account(x).balance, 50); });
      test('transfer to the same account', () => { const b = new Bank(); const x = b.open('X', 50); assertThrows(() => b.transfer(x, x, 10), 'Cannot transfer to the same account'); });
      test('transfer with a bad amount', () => { const b = new Bank(); const x = b.open('X', 50); const y = b.open('Y'); assertThrows(() => b.transfer(x, y, -5), 'Invalid amount'); assertEqual(b.account(x).balance, 50); });
      test('transfer is atomic even if the source limit is reached', () => { const b = new Bank(); const s = b.open('S', 1000, 'savings'); const y = b.open('Y'); for (let i = 0; i < 3; i++) b.transfer(s, y, 10); assertThrows(() => b.transfer(s, y, 10), 'Withdrawal limit reached'); assertEqual([b.account(s).balance, b.account(y).balance], [970, 30]); });
      test('totalDeposits', () => { const b = new Bank(); b.open('A', 100); b.open('B', 250); assertEqual(b.totalDeposits(), 350); });
      test('formatCents', () => { assertEqual(formatCents(1050), '$10.50'); assertEqual(formatCents(5), '$0.05'); assertEqual(formatCents(123456789), '$1,234,567.89'); });
      test('statement', () => { const a = new Account('A', 1000); a.deposit(500); a.withdraw(250); assertEqual(statement(a), ['deposit   $5.00  balance $15.00', 'withdraw  $2.50  balance $12.50']); });
      test('empty statement', () => assertEqual(statement(new Account('A')), []));
      test('processBatch runs in order and reports failures', async () => {
        const b = new Bank(); const x = b.open('X', 300); const y = b.open('Y', 0);
        const result = await processBatch(b, [{ from: x, to: y, amount: 100 }, { from: x, to: y, amount: 500 }, { from: x, to: 'ACC-99', amount: 5 }, { from: y, to: x, amount: 40 }]);
        assertEqual(result, { ok: 2, failed: [{ index: 1, message: 'Insufficient funds: needed 500, available 200' }, { index: 2, message: 'Account not found: ACC-99' }] });
        assertEqual([b.account(x).balance, b.account(y).balance], [240, 60]);
      });
      test('processBatch waits between transfers', async () => {
        const b = new Bank(); const x = b.open('X', 100); const y = b.open('Y');
        const start = performance.now();
        await processBatch(b, [{ from: x, to: y, amount: 1 }, { from: x, to: y, amount: 1 }, { from: x, to: y, amount: 1 }]);
        assert(performance.now() - start >= 25, 'Wait 10 ms after each transfer.');
      });
      test('processBatch with nothing to do', async () => assertEqual(await processBatch(new Bank(), []), { ok: 0, failed: [] }));
    `,
    stretch: [
      'Add an <code>OverdraftAccount</code> that may go negative up to a limit.',
      'Add <code>bank.history()</code> showing every transfer with a timestamp.',
      'Make <code>processBatch</code> accept an <code>AbortSignal</code> so it can be cancelled midway.'
    ]
  }
});
