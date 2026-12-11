window.LESSONS.push({
  id: 'mocking',
  title: 'Mocks, Fakes and Patching',
  summary: 'Test code that talks to the outside world: unittest.mock in depth (return_value, side_effect, call assertions, spec), patch and where to patch, hand-written fakes, and designing code so it needs fewer mocks.',
  sections: [
    {
      heading: 'Why replace things in tests?',
      html: `
        <p>Some code depends on things a test cannot or should not use: the network, the clock, random numbers, email, payments, a slow database. A <b>test double</b> stands in for the real thing:</p>
        <table class="tbl">
          <tr><th>Kind</th><th>What it does</th></tr>
          <tr><td><b>Stub</b></td><td>Returns canned answers ("the API says 21 degrees").</td></tr>
          <tr><td><b>Mock</b></td><td>Records how it was called so the test can check ("send was called once, with this address").</td></tr>
          <tr><td><b>Fake</b></td><td>A small working version (an in-memory database, a clock you can move by hand).</td></tr>
        </table>
        <p><code>unittest.mock.Mock</code> can be a stub and a mock at once. Click through the widget below to see what a Mock records.</p>`
    },
    {
      heading: 'Mock: return_value and call records',
      html: `
        <p>A <code>Mock()</code> accepts any call and any attribute. Set <code>return_value</code> for what calls return. Afterwards, ask it what happened: <code>called</code>, <code>call_count</code>, <code>call_args</code>, <code>call_args_list</code>, or assert directly with <code>assert_called_once_with(...)</code>, <code>assert_any_call(...)</code> and <code>assert_not_called()</code>.</p>`,
      examples: [
        {
          code: py`from unittest.mock import Mock, call

weather = Mock()
weather.today.return_value = {"temp": 21, "rain": False}

def advice(api, city):
    w = api.today(city)
    return "umbrella" if w["rain"] else ("t-shirt" if w["temp"] > 18 else "jumper")

print(advice(weather, "Lisbon"))
print(weather.today.call_count, weather.today.call_args)
weather.today.assert_called_once_with("Lisbon")

advice(weather, "Oslo")
print(weather.today.call_args_list == [call("Lisbon"), call("Oslo")])
weather.forecast.assert_not_called()`
        }
      ]
    },
    {
      heading: 'side_effect: sequences, errors and functions',
      html: `
        <p><code>side_effect</code> makes a mock do more than return one value:</p>
        <ul>
          <li>A <b>list</b>: each call returns the next item (great for "fails twice, then works").</li>
          <li>An <b>exception</b> (class or instance): the call raises it, so you can test error handling.</li>
          <li>A <b>function</b>: called with the same arguments; its result is returned.</li>
        </ul>`,
      examples: [
        {
          code: py`from unittest.mock import Mock

def fetch_with_retry(get, url, attempts=3):
    for n in range(1, attempts + 1):
        try:
            return get(url)
        except ConnectionError:
            print(f"  attempt {n} failed")
    raise ConnectionError(f"gave up after {attempts} attempts")

flaky = Mock(side_effect=[ConnectionError(), ConnectionError(), "<html>ok</html>"])
print(fetch_with_retry(flaky, "https://x.org"), flaky.call_count)

down = Mock(side_effect=ConnectionError)
try:
    fetch_with_retry(down, "https://x.org")
except ConnectionError as e:
    print("error:", e)

prices = Mock(side_effect=lambda sku: {"A": 5, "B": 7}[sku])
print(prices("A") + prices("B"))`
        }
      ]
    },
    {
      heading: 'patch, and where to patch',
      html: `
        <p>When the code under test reaches for something itself (a module function, the clock), <code>patch("module.name")</code> swaps it for a Mock for the length of a <code>with</code> block or a decorated test, and puts the original back afterwards, even if the test fails. <code>patch.object(obj, "attr")</code> does the same for one attribute.</p>
        <p>The rule that trips everyone: <b>patch where the name is looked up, not where it is defined</b>. If <code>shop.py</code> does <code>from random import randint</code>, then <code>shop</code> has its own name <code>randint</code>, and you must patch <code>"shop.randint"</code>. Patching <code>"random.randint"</code> would not affect it.</p>`,
      examples: [
        {
          code: py`from unittest.mock import patch
import shop

with patch("shop.randint", return_value=6):          # where shop looks it up
    print("patched where used:", shop.roll_two())

with patch("random.randint", return_value=6):        # shop kept its own reference
    print("patched at the source:", shop.roll_two() == 12)

with patch.object(shop, "TAX_RATE", 0):
    print("no tax:", shop.with_tax(100))
print("tax back:", shop.with_tax(100))`,
          files: { 'shop.py': 'from random import randint\n\nTAX_RATE = 0.2\n\ndef roll_two():\n    return randint(1, 6) + randint(1, 6)\n\ndef with_tax(amount):\n    return round(amount * (1 + TAX_RATE), 2)\n' }
        }
      ]
    },
    {
      heading: 'spec: mocks that cannot lie',
      html: `
        <p>A plain Mock happily accepts typos: <code>mailer.sned(...)</code> silently "works", and your test passes while the real code would crash. Create mocks with <code>spec=RealClass</code> (or <code>create_autospec</code>, which also checks arguments) so they only allow attributes and calls the real object has.</p>`,
      examples: [
        {
          code: py`from unittest.mock import Mock, create_autospec

class Mailer:
    def send(self, to, subject, body):
        raise RuntimeError("would really send an email")

loose = Mock()
loose.sned("ada@x.com")                 # typo, but no error!
print("loose mock accepted a typo")

strict = Mock(spec=Mailer)
try:
    strict.sned("ada@x.com")
except AttributeError as e:
    print("spec caught it:", e)

auto = create_autospec(Mailer, instance=True)
try:
    auto.send("ada@x.com")              # missing two arguments
except TypeError as e:
    print("autospec caught it:", e)`
        }
      ]
    },
    {
      heading: 'Design for testing: inject, then fake',
      html: `
        <p>Lots of patching is a sign the code grabs its dependencies itself. Pass them in instead (<b>dependency injection</b>): a function takes a <code>clock</code> or <code>send</code> argument with a sensible default. Then tests hand in a simple <b>fake</b>, with no patching at all. Mock the edges of your program (network, time, email), not your own small classes; over-mocked tests break whenever you refactor.</p>`,
      examples: [
        {
          code: py`import time

class FakeClock:
    def __init__(self, start=0.0):
        self.now = start
    def __call__(self):
        return self.now
    def advance(self, seconds):
        self.now += seconds

class RateLimiter:
    """Allow at most 'limit' calls per 'window' seconds."""
    def __init__(self, limit, window, clock=time.monotonic):
        self.limit, self.window, self.clock = limit, window, clock
        self.calls = []
    def allow(self):
        now = self.clock()
        self.calls = [t for t in self.calls if now - t < self.window]
        if len(self.calls) < self.limit:
            self.calls.append(now)
            return True
        return False

clock = FakeClock()
rl = RateLimiter(2, 10, clock=clock)
print([rl.allow() for _ in range(3)])    # third is refused
clock.advance(10)                         # no sleeping in tests!
print(rl.allow())`
        }
      ]
    }
  ],
  mistakes: [
    'Patching where a name is defined instead of where it is looked up.',
    'Plain Mocks without <code>spec</code>, so typos and wrong arguments pass silently.',
    'Mocking everything, including your own simple classes: the tests then check the implementation, not the behaviour.',
    'Asserting on a mock that was never connected to the code (the test passes because nothing ran).',
    'Calling <code>time.sleep</code> in tests instead of injecting a fake clock.'
  ],
  recap: [
    'Stubs return answers, mocks record calls, fakes are small working versions.',
    '<code>return_value</code> for one answer; <code>side_effect</code> for sequences, exceptions or functions.',
    '<code>assert_called_once_with</code>, <code>call_args_list</code> and friends check the calls.',
    '<code>patch("where.it.is.used")</code>; <code>patch.object</code> for one attribute.',
    'Use <code>spec</code>/<code>create_autospec</code>; prefer injecting dependencies and fakes.'
  ],
  exercises: [
    {
      id: 'mk-alerts',
      title: 'Test the alert sender',
      instructions: `<p><code>check_disk(read_usage, send)</code> is given. It reads usage percentages per disk and sends an alert for each disk at 90% or more. Write <code>run_checks()</code> that uses <code>Mock</code> objects to call it with usage <code>{"/": 95, "/home": 40, "/data": 90}</code> and returns a tuple: <code>(the value check_disk returned, the list of send call arguments as tuples)</code>.</p>`,
      starter: py`from unittest.mock import Mock

def check_disk(read_usage, send):
    alerts = 0
    for disk, pct in read_usage().items():
        if pct >= 90:
            send("ops@example.com", f"{disk} is {pct}% full")
            alerts += 1
    return alerts

def run_checks():
    return (0, [])`,
      hint: 'read_usage = Mock(return_value={...}); send = Mock(); result = check_disk(read_usage, send); args = [c.args for c in send.call_args_list].',
      solution: py`from unittest.mock import Mock

def check_disk(read_usage, send):
    alerts = 0
    for disk, pct in read_usage().items():
        if pct >= 90:
            send("ops@example.com", f"{disk} is {pct}% full")
            alerts += 1
    return alerts

def run_checks():
    read_usage = Mock(return_value={"/": 95, "/home": 40, "/data": 90})
    send = Mock()
    result = check_disk(read_usage, send)
    return result, [c.args for c in send.call_args_list]`,
      tests: py`
test('result', lambda: assert_equal(run_checks(), (2, [("ops@example.com", "/ is 95% full"), ("ops@example.com", "/data is 90% full")])))
test('uses Mock', lambda: assert_true(calls("Mock"), "Build the doubles with Mock."))
`
    },
    {
      id: 'mk-retry',
      title: 'Retry with backoff',
      instructions: `<p>Write <code>call_with_retry(fn, attempts, sleep)</code>: call <code>fn()</code>; if it raises <code>ConnectionError</code>, call <code>sleep(delay)</code> and try again, with delays 1, 2, 4, 8... seconds. Return the first successful result. After <code>attempts</code> failures, re-raise the last error (and do not sleep after the last attempt). Other exceptions are not retried. The tests will use mocks with <code>side_effect</code> for <code>fn</code> and <code>sleep</code>, so nothing really waits.</p>`,
      starter: py`def call_with_retry(fn, attempts, sleep):
    return fn()`,
      hint: 'for n in range(attempts): try: return fn() except ConnectionError: if n == attempts - 1: raise; sleep(2 ** n).',
      solution: py`def call_with_retry(fn, attempts, sleep):
    for n in range(attempts):
        try:
            return fn()
        except ConnectionError:
            if n == attempts - 1:
                raise
            sleep(2 ** n)`,
      tests: py`
from unittest.mock import Mock, call
def eventually():
    fn, sleep = Mock(side_effect=[ConnectionError(), ConnectionError(), "data"]), Mock()
    assert_equal(call_with_retry(fn, 5, sleep), "data")
    assert_equal(sleep.call_args_list, [call(1), call(2)])
test('succeeds on the third try', eventually)
def gives_up():
    fn, sleep = Mock(side_effect=ConnectionError("down")), Mock()
    assert_raises(ConnectionError, lambda: call_with_retry(fn, 3, sleep), match="down")
    assert_equal((fn.call_count, sleep.call_args_list), (3, [call(1), call(2)]))
test('gives up after 3 attempts', gives_up)
def other_errors():
    fn, sleep = Mock(side_effect=ValueError("bad input")), Mock()
    assert_raises(ValueError, lambda: call_with_retry(fn, 3, sleep))
    assert_equal((fn.call_count, sleep.called), (1, False))
test('other errors are not retried', other_errors)
def first_time():
    fn, sleep = Mock(return_value=42), Mock()
    assert_equal(call_with_retry(fn, 3, sleep), 42)
    sleep.assert_not_called()
test('no sleep when it works', first_time)
`
    }
  ],
  quiz: [
    { q: 'How do you make a Mock fail twice and then return "ok"?', options: ['return_value = [Error, Error, "ok"]', 'side_effect = [Error(), Error(), "ok"]', 'Mock(fails=2)', 'You cannot'], answer: 1, explain: 'A list side_effect gives one item per call; exception items are raised.' },
    { q: '<code>report.py</code> does <code>from time import time</code>. What do you patch?', options: ['"time.time"', '"report.time"', '"time"', '"report.time.time"'], answer: 1, explain: 'Patch where the name is looked up: report has its own reference.' },
    { q: 'What does <code>spec=Mailer</code> add to a Mock?', options: ['Speed', 'It refuses attributes the real Mailer does not have', 'It sends real emails', 'It records calls'], answer: 1, explain: 'Typos raise AttributeError instead of passing silently.' },
    { q: 'Which is a fake rather than a mock?', options: ['Mock(return_value=3)', 'An in-memory dict-based database class', 'patch("x.y")', 'assert_called_once()'], answer: 1, explain: 'A fake is a small working implementation.' },
    { q: 'What is the best way to test code that waits 10 minutes?', options: ['Wait 10 minutes', 'Inject a clock or sleep function and pass a fake', 'Skip the test', 'Lower the timeout in production'], answer: 1, explain: 'Dependency injection makes time controllable.' }
  ],
  project: {
    id: 'mk-project',
    title: 'Project: A tested order service',
    instructions: `<p>Write <code>class OrderService</code> whose dependencies are injected: <code>OrderService(inventory, payments, mailer, clock)</code>. Then <code>place(customer_email, sku, qty, card)</code>:</p>
      <ol>
        <li>If <code>inventory.available(sku) &lt; qty</code>, raise <code>ValueError("out of stock")</code> without charging or mailing.</li>
        <li>Charge with <code>payments.charge(card, amount)</code>, where amount is <code>inventory.price(sku) * qty</code> rounded to 2 decimals. If it raises <code>PaymentError</code>, re-raise it and do not reserve stock or send mail.</li>
        <li>Then <code>inventory.reserve(sku, qty)</code> and <code>mailer.send(customer_email, "Order confirmed", f"{qty} x {sku} = {amount:.2f}")</code>.</li>
        <li>Return a dict <code>{"sku", "qty", "amount", "at": clock()}</code>, and keep it in <code>self.orders</code>.</li>
      </ol>
      <p>The tests check your service using mocks built with <code>create_autospec</code> from the interface classes given in the starter, so call only the methods those classes have, with the right arguments.</p>`,
    starter: py`class PaymentError(Exception):
    pass

class Inventory:
    def available(self, sku): ...
    def price(self, sku): ...
    def reserve(self, sku, qty): ...

class Payments:
    def charge(self, card, amount): ...

class Mailer:
    def send(self, to, subject, body): ...

class OrderService:
    pass`,
    hint: 'Store the four dependencies in __init__ with self.orders = []. In place: check stock, compute amount, charge (an exception passes straight through), reserve, send, build the order dict.',
    solution: py`class PaymentError(Exception):
    pass

class Inventory:
    def available(self, sku): ...
    def price(self, sku): ...
    def reserve(self, sku, qty): ...

class Payments:
    def charge(self, card, amount): ...

class Mailer:
    def send(self, to, subject, body): ...

class OrderService:
    def __init__(self, inventory, payments, mailer, clock):
        self.inventory, self.payments, self.mailer, self.clock = inventory, payments, mailer, clock
        self.orders = []

    def place(self, customer_email, sku, qty, card):
        if self.inventory.available(sku) < qty:
            raise ValueError("out of stock")
        amount = round(self.inventory.price(sku) * qty, 2)
        self.payments.charge(card, amount)
        self.inventory.reserve(sku, qty)
        self.mailer.send(customer_email, "Order confirmed", f"{qty} x {sku} = {amount:.2f}")
        order = {"sku": sku, "qty": qty, "amount": amount, "at": self.clock()}
        self.orders.append(order)
        return order`,
    tests: py`
from unittest.mock import create_autospec, Mock
def make(stock=10, price=19.99, charge_error=None):
    inv = create_autospec(Inventory, instance=True)
    inv.available.return_value = stock
    inv.price.return_value = price
    pay = create_autospec(Payments, instance=True)
    if charge_error:
        pay.charge.side_effect = charge_error
    mail = create_autospec(Mailer, instance=True)
    clock = Mock(return_value=1700000000)
    return OrderService(inv, pay, mail, clock), inv, pay, mail
def happy():
    s, inv, pay, mail = make()
    order = s.place("ada@x.com", "BOOK", 3, "4242")
    assert_equal(order, {"sku": "BOOK", "qty": 3, "amount": 59.97, "at": 1700000000})
    pay.charge.assert_called_once_with("4242", 59.97)
    inv.reserve.assert_called_once_with("BOOK", 3)
    mail.send.assert_called_once_with("ada@x.com", "Order confirmed", "3 x BOOK = 59.97")
    assert_equal(s.orders, [order])
test('a good order', happy)
def no_stock():
    s, inv, pay, mail = make(stock=2)
    assert_raises(ValueError, lambda: s.place("a@x", "BOOK", 3, "4242"), match="out of stock")
    pay.charge.assert_not_called(); mail.send.assert_not_called(); inv.reserve.assert_not_called()
test('out of stock: nothing charged', no_stock)
def declined():
    s, inv, pay, mail = make(charge_error=PaymentError("declined"))
    assert_raises(PaymentError, lambda: s.place("a@x", "BOOK", 1, "0000"))
    inv.reserve.assert_not_called(); mail.send.assert_not_called()
    assert_equal(s.orders, [])
test('payment declined: nothing reserved or sent', declined)
def exact_stock():
    s, inv, pay, mail = make(stock=3, price=5)
    assert_equal(s.place("a@x", "PEN", 3, "1")["amount"], 15)
    mail.send.assert_called_once_with("a@x", "Order confirmed", "3 x PEN = 15.00")
test('exactly enough stock', exact_stock)
`
  }
});
