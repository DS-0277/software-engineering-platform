window.LESSONS.push({
  id: 'measuring',
  title: 'Measuring Real Code',
  summary: 'Big-O predicts, the clock confirms. Learn to time code fairly and to see why the same Big-O can differ by ten times.',
  sections: [
    {
      heading: 'Time it with growing inputs',
      html: `
        <p>One measurement says almost nothing. Measure n, 2n and 4n, and look at how the time <b>changes</b>. If it doubles, you have <code>O(n)</code>. If it becomes four times as long, you have <code>O(n²)</code>.</p>`,
      examples: [
        { code: py`
from time import perf_counter

def all_pairs(items):
    count = 0
    for a in items:
        for b in items:
            count += a == b
    return count

last = None
for n in (200, 400, 800):
    data = list(range(n))
    start = perf_counter()
    all_pairs(data)
    ms = (perf_counter() - start) * 1000
    print(f"n = {n}: {ms:6.1f} ms", "" if last is None else f"({ms / last:.1f} times as long)")
    last = ms
` }
      ]
    },
    {
      heading: 'Measure fairly',
      html: `
        <ul><li>Repeat it several times and take the <b>smallest</b> time. The others were disturbed.</li><li>Do not measure the preparation, such as building the list.</li><li>Use inputs that look like the real ones. Sorted input can be very kind to a program.</li></ul>`
    },
    {
      heading: 'Why equal Big-O is not equal speed',
      html: `
        <p>Big-O drops the constants, and the constants can be large. The biggest one is memory. The processor reads neighbours in memory very quickly, because it loads them together into its <b>cache</b>. Jumping around in memory is slow. So a list that lies in one piece often beats a chain of nodes with the same Big-O. The Computer Fundamentals course explains the <a href="../computer-fundamentals/index.html#/lesson/cpu-cache/learn">CPU cache</a>.</p>`,
      examples: [
        { code: py`
from time import perf_counter
import random

n = 300_000
data = list(range(n))
in_order = list(range(n))
jumping = in_order[:]
random.shuffle(jumping)

def walk(order):
    total = 0
    for i in order:
        total += data[i]
    return total

for name, order in (("in order", in_order), ("jumping", jumping)):
    best = min((lambda s: (walk(order), perf_counter() - s)[1])(perf_counter()) for _ in range(3))
    print(f"{name}: {best * 1000:.1f} ms")
` }
      ],
      tip: 'First make it correct. Then measure. Then improve the part that really takes the time. Guessing is often wrong.'
    }
  ],
  exercises: [
    {
      id: 'measuring-1',
      title: 'A small stopwatch',
      instructions: `<p>Write <code>best_time(fn, data, repeat)</code>. Call <code>fn(data)</code> as often as <code>repeat</code> says, measure each call with <code>perf_counter</code>, and return the smallest time.</p>`,
      starter: py`
from time import perf_counter

def best_time(fn, data, repeat):
    pass

print(best_time(sorted, list(range(1000)), 5) < 0.1)
`,
      hint: 'Collect the times in a list and return min(times).',
      solution: py`
from time import perf_counter

def best_time(fn, data, repeat):
    times = []
    for _ in range(repeat):
        start = perf_counter()
        fn(data)
        times.append(perf_counter() - start)
    return min(times)

print(best_time(sorted, list(range(1000)), 5) < 0.1)
`,
      tests: py`
@test("The function is called as often as asked")
def _():
    calls = []
    best_time(calls.append, 1, 4)
    assert_equal(len(calls), 4)
@test("It returns a small positive time")
def _():
    t = best_time(sum, list(range(100)), 3)
    assert_true(isinstance(t, float) and 0 <= t < 1, "Return the time in seconds.")
@test("It returns the smallest one")
def _():
    import time
    waits = iter([0.03, 0.0, 0.03])
    assert_true(best_time(lambda d: time.sleep(next(waits)), 0, 3) < 0.02, "Return the smallest time, not the average or the last.")
`
    },
    {
      id: 'measuring-2',
      title: 'Guess the Big-O from times',
      instructions: `<p>Write <code>guess(times)</code>. <code>times</code> are the seconds for n, 2n, 4n and so on. Work out the average factor between neighbours. Below 1.5 return <code>"about constant"</code>, below 3 return <code>"about n"</code>, below 6 return <code>"about n^2"</code>, and otherwise <code>"worse"</code>.</p>`,
      starter: py`
def guess(times):
    pass

print(guess([1.0, 2.1, 4.0]))
`,
      hint: 'Make a list of times[i + 1] / times[i] and take the average.',
      solution: py`
def guess(times):
    factors = [b / a for a, b in zip(times, times[1:])]
    average = sum(factors) / len(factors)
    if average < 1.5:
        return "about constant"
    if average < 3:
        return "about n"
    if average < 6:
        return "about n^2"
    return "worse"

print(guess([1.0, 2.1, 4.0]))
`,
      tests: py`
test('guess([1.0, 2.1, 4.0]) gives "about n"', lambda: assert_equal(guess([1.0, 2.1, 4.0]), "about n"))
test('guess([1.0, 1.1, 1.0]) gives "about constant"', lambda: assert_equal(guess([1.0, 1.1, 1.0]), "about constant"))
test('guess([1, 4.2, 16]) gives "about n^2"', lambda: assert_equal(guess([1, 4.2, 16]), "about n^2"))
test('guess([1, 8, 64]) gives "worse"', lambda: assert_equal(guess([1, 8, 64]), "worse"))
`
    }
  ],
  quiz: [
    { q: 'You measure 5 ms for n and 20 ms for 2n. What is likely?', options: ['<code>O(n)</code>', '<code>O(n²)</code>', '<code>O(log n)</code>'], answer: 1, explain: 'Twice the input took four times as long.' },
    { q: 'Why take the smallest of several times?', options: ['The larger ones were disturbed by other programs', 'It looks better', 'The first one is always wrong'], answer: 0, explain: 'Nothing can make code run faster than it can, but many things can slow it down.' },
    { q: 'Two programs are both <code>O(n)</code>, and one is ten times faster. How can that be?', options: ['One of them must be <code>O(log n)</code>', 'Big-O drops the constants, for example how the data lies in memory', 'The clock is broken'], answer: 1, explain: 'Growth is the same. The cost of one step is not.' }
  ],
  project: {
    id: 'measuring-p',
    title: 'A fair race',
    instructions: `<p>Write <code>race(functions, sizes, make)</code>. <code>functions</code> is a dictionary from names to functions, and <code>make(n)</code> builds an input of size <code>n</code>. For each size, find the name of the fastest function (smallest of 3 runs). Return a list of <code>(size, name)</code>. Do not measure <code>make</code>.</p>`,
    starter: py`
from time import perf_counter

def race(functions, sizes, make):
    pass
`,
    hint: 'For each size build the data once. For each function take min of three times. Then take the name with the smallest time: min(times, key=times.get).',
    solution: py`
from time import perf_counter

def race(functions, sizes, make):
    result = []
    for n in sizes:
        data = make(n)
        times = {}
        for name, fn in functions.items():
            runs = []
            for _ in range(3):
                start = perf_counter()
                fn(data)
                runs.append(perf_counter() - start)
            times[name] = min(runs)
        result.append((n, min(times, key=times.get)))
    return result
`,
    tests: py`
import time as _t
def nap(k): return lambda n: _t.sleep(k(n))
@test("The fastest one wins at every size")
def _():
    f = {"flat": nap(lambda n: 0.012), "growing": nap(lambda n: n / 1000)}
    assert_equal(race(f, [2, 40], lambda n: n), [(2, "growing"), (40, "flat")])
@test("Each input is built only once")
def _():
    built = []
    race({"a": len, "b": len}, [1, 2], lambda n: built.append(n) or [0] * n)
    assert_equal(built, [1, 2])
`
  }
});
