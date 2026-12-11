window.LESSONS.push({
  id: 'stats-simulation',
  title: 'Statistics and Simulations',
  summary: 'Summarise numbers with the statistics module (mean, median, mode, spread, quantiles, correlation), generate randomness you can repeat with random and seeds, and answer hard questions by simulating them thousands of times.',
  sections: [
    {
      heading: 'Describing a list of numbers',
      html: `
        <p>The <code>statistics</code> module answers "what is typical?" and "how spread out?" without any extra library:</p>
        <table class="tbl">
          <tr><th>Function</th><th>Meaning</th></tr>
          <tr><td><code>mean</code></td><td>The average. Pulled around by extreme values.</td></tr>
          <tr><td><code>median</code></td><td>The middle value when sorted. Ignores extremes.</td></tr>
          <tr><td><code>mode</code>, <code>multimode</code></td><td>The most common value(s).</td></tr>
          <tr><td><code>stdev</code>, <code>pstdev</code></td><td>Standard deviation: the typical distance from the mean (sample vs whole population).</td></tr>
          <tr><td><code>quantiles(xs, n=4)</code></td><td>Cut points that split the data into <code>n</code> equal groups (quartiles).</td></tr>
        </table>`,
      examples: [
        {
          code: py`import statistics as st

salaries = [32, 35, 36, 38, 40, 41, 45, 250]     # in thousands; one CEO
print("mean:  ", round(st.mean(salaries), 1))
print("median:", st.median(salaries))           # a fairer "typical" salary
print("stdev: ", round(st.stdev(salaries), 1))
print("quartiles:", st.quantiles(salaries, n=4))
print("modes:", st.multimode("abracadabra"))`
        }
      ],
      tip: 'When a few extreme values exist (salaries, house prices, response times), report the median. The mean answers a different question: the total divided evenly.'
    },
    {
      heading: 'Relationships between two lists',
      html: `
        <p><code>statistics.correlation(x, y)</code> gives a number from -1 to 1: near 1 when y goes up with x, near -1 when it goes down, near 0 when there is no straight-line link. <code>linear_regression(x, y)</code> fits the best straight line, giving its <code>slope</code> and <code>intercept</code> so you can predict.</p>`,
      examples: [
        {
          code: py`import statistics as st

hours  = [1, 2, 3, 4, 5, 6, 7, 8]
scores = [52, 55, 61, 64, 70, 71, 78, 83]
print(round(st.correlation(hours, scores), 3))

fit = st.linear_regression(hours, scores)
print(f"score ≈ {fit.slope:.2f} × hours + {fit.intercept:.2f}")
print("predict 10 hours:", round(fit.slope * 10 + fit.intercept))`
        }
      ]
    },
    {
      heading: 'Randomness you can repeat',
      html: `
        <p>The <code>random</code> module makes <b>pseudo-random</b> numbers: a formula that produces numbers that look random. Give it a <b>seed</b> and it produces the same sequence every time, which makes simulations and tests repeatable. <code>random.Random(seed)</code> makes a separate generator so one part of a program does not disturb another.</p>
        <ul>
          <li><code>randint(a, b)</code> (both ends included), <code>random()</code> (0 to 1), <code>uniform</code>, <code>gauss(mu, sigma)</code></li>
          <li><code>choice</code>, <code>choices(xs, weights=, k=)</code> (with replacement), <code>sample(xs, k)</code> (without), <code>shuffle</code> (in place)</li>
        </ul>`,
      examples: [
        {
          code: py`import random

random.seed(42)
print([random.randint(1, 6) for _ in range(10)])
random.seed(42)
print([random.randint(1, 6) for _ in range(10)])     # the same again

rng = random.Random(7)
print(rng.choice(["rock", "paper", "scissors"]))
print(rng.choices(["win", "lose"], weights=[1, 3], k=8))
deck = list(range(1, 11))
rng.shuffle(deck)
print(deck, rng.sample(deck, 3))`
        }
      ],
      tip: 'random is for games and simulations. For passwords, tokens and anything secret, use the secrets module: random is predictable once someone knows the seed.'
    },
    {
      heading: 'Simulate it: the Monte Carlo method',
      html: `
        <p>Some questions are hard to answer with formulas but easy to <b>try</b>. A <b>Monte Carlo simulation</b> runs a random experiment many times and counts how often something happens. The more trials, the closer the answer gets to the truth.</p>
        <p>Roll two dice many times below and watch the shape appear: 7 is the most common total (6 of the 36 combinations), 2 and 12 the rarest (1 each).</p>`,
      examples: [
        {
          code: py`import random
from collections import Counter

rng = random.Random(1)
for trials in [100, 10_000, 100_000]:
    totals = Counter(rng.randint(1, 6) + rng.randint(1, 6) for _ in range(trials))
    print(f"{trials:>7} rolls: P(7) ≈ {totals[7] / trials:.3f}   (exact 6/36 = {6/36:.3f})")

# Birthday problem: in a group of 23, how likely is a shared birthday?
def shared_birthday(n):
    days = [rng.randint(1, 365) for _ in range(n)]
    return len(set(days)) < n
runs = 20_000
print(sum(shared_birthday(23) for _ in range(runs)) / runs)`
        }
      ]
    },
    {
      heading: 'Estimating pi by throwing darts',
      html: `
        <p>A classic: throw random darts at a 1-by-1 square. The fraction that lands inside the quarter circle of radius 1 is about pi/4. It is a slow way to compute pi, but the same idea prices financial options, tests game balance and estimates risk.</p>`,
      examples: [
        {
          code: py`import random, math

rng = random.Random(2024)
inside = 0
for n in range(1, 200_001):
    x, y = rng.random(), rng.random()
    if x * x + y * y <= 1:
        inside += 1
    if n in (100, 1_000, 10_000, 200_000):
        est = 4 * inside / n
        print(f"{n:>7} darts: pi ≈ {est:.4f}   error {abs(est - math.pi):.4f}")`
        }
      ]
    }
  ],
  mistakes: [
    'Reporting the mean for skewed data (salaries, prices) where the median is the honest "typical" value.',
    'Forgetting to seed a simulation, so the numbers change every run and tests cannot check them.',
    'Using <code>random</code> for security tokens. Use <code>secrets</code>.',
    'Trusting a simulation with too few trials. Run more and see whether the answer settles.',
    'Reading correlation as cause: ice cream sales and sunburn rise together because of the weather.'
  ],
  recap: [
    '<code>statistics</code>: mean, median, mode, stdev, quantiles, correlation, linear_regression.',
    'The median resists outliers; the mean does not.',
    'Seeds make random sequences repeatable; <code>random.Random(seed)</code> keeps them separate.',
    '<code>choices</code> picks with replacement and weights; <code>sample</code> without.',
    'Monte Carlo: repeat a random experiment many times and count.'
  ],
  exercises: [
    {
      id: 'ss-summary',
      title: 'Summarise response times',
      instructions: `<p>Write <code>summary(times)</code> for a list of web response times in milliseconds. Return a dict with <code>"median"</code>, <code>"mean"</code> (rounded to 1 decimal), <code>"p90"</code> (the 90th percentile: the last of the 9 cut points from <code>quantiles(times, n=10)</code>, rounded to 1 decimal), and <code>"slow"</code>: the list of times more than 2 standard deviations above the mean, in their original order.</p>`,
      starter: py`import statistics as st

def summary(times):
    return {}`,
      hint: 'p90 = st.quantiles(times, n=10)[-1]. limit = st.mean(times) + 2 * st.stdev(times).',
      solution: py`import statistics as st

def summary(times):
    mean = st.mean(times)
    limit = mean + 2 * st.stdev(times)
    return {
        "median": st.median(times),
        "mean": round(mean, 1),
        "p90": round(st.quantiles(times, n=10)[-1], 1),
        "slow": [t for t in times if t > limit],
    }`,
      tests: py`
T = [120, 130, 125, 118, 140, 135, 122, 900, 128, 131, 119, 127]
r = summary(T)
test('median', lambda: assert_equal(r["median"], 127.5))
test('mean', lambda: assert_equal(r["mean"], 191.2))
test('p90', lambda: assert_equal(r["p90"], 672.0))
test('slow ones', lambda: assert_equal(r["slow"], [900]))
test('none slow', lambda: assert_equal(summary([10, 11, 12, 13])["slow"], []))
`
    },
    {
      id: 'ss-dice',
      title: 'Simulate dice totals',
      instructions: `<p>Write <code>simulate(n_dice, trials, seed)</code>: make <code>rng = random.Random(seed)</code>, roll <code>n_dice</code> six-sided dice <code>trials</code> times with <code>rng.randint(1, 6)</code> (one die after another), and return a dict from each total to the <b>fraction</b> of trials, rounded to 3 decimals, sorted by total. Then write <code>exact(n_dice)</code> that gives the true probabilities, also rounded to 3 decimals, by trying every combination with <code>itertools.product</code>.</p>`,
      starter: py`import random, itertools
from collections import Counter

def simulate(n_dice, trials, seed):
    return {}

def exact(n_dice):
    return {}`,
      hint: 'simulate: Counter(sum(rng.randint(1, 6) for _ in range(n_dice)) for _ in range(trials)). exact: Counter(map(sum, itertools.product(range(1, 7), repeat=n_dice))), divided by 6 ** n_dice.',
      solution: py`import random, itertools
from collections import Counter

def simulate(n_dice, trials, seed):
    rng = random.Random(seed)
    c = Counter(sum(rng.randint(1, 6) for _ in range(n_dice)) for _ in range(trials))
    return {t: round(c[t] / trials, 3) for t in sorted(c)}

def exact(n_dice):
    c = Counter(map(sum, itertools.product(range(1, 7), repeat=n_dice)))
    return {t: round(c[t] / 6 ** n_dice, 3) for t in sorted(c)}`,
      tests: py`
test('exact, two dice', lambda: assert_equal(exact(2)[7], 0.167))
test('exact, all totals', lambda: assert_equal(list(exact(3)), list(range(3, 19))))
test('exact sums to about 1', lambda: assert_close(sum(exact(2).values()), 1, 0.01))
test('repeatable', lambda: assert_equal(simulate(2, 500, 9), simulate(2, 500, 9)))
test('close to exact', lambda: assert_true(all(abs(simulate(2, 20000, 3).get(t, 0) - p) < 0.01 for t, p in exact(2).items()), "With 20,000 trials every total should be within 0.01."))
test('one die is flat', lambda: assert_equal(sorted(simulate(1, 600, 1)), [1, 2, 3, 4, 5, 6]))
`
    }
  ],
  quiz: [
    { q: 'For <code>[1, 2, 3, 4, 100]</code>, which is the better "typical" value?', options: ['The mean, 22', 'The median, 3', 'The mode', 'The maximum'], answer: 1, explain: 'One outlier drags the mean; the median ignores it.' },
    { q: 'What does <code>random.seed(5)</code> do?', options: ['Makes numbers truly random', 'Makes the following sequence repeatable', 'Picks the number 5', 'Speeds up random'], answer: 1, explain: 'Same seed, same sequence.' },
    { q: 'Which picks 3 different items from a list?', options: ['random.choices(xs, k=3)', 'random.sample(xs, 3)', 'random.choice(xs) * 3', 'random.shuffle(xs, 3)'], answer: 1, explain: 'sample picks without replacement; choices may repeat.' },
    { q: 'Which module should create a password reset token?', options: ['random', 'secrets', 'statistics', 'math'], answer: 1, explain: 'secrets uses the operating system\'s secure randomness.' },
    { q: 'A correlation of -0.9 means...', options: ['No relationship', 'One causes the other', 'As one goes up, the other tends to go down', 'The data is wrong'], answer: 2, explain: 'A strong negative straight-line relationship. It says nothing about cause.' }
  ],
  project: {
    id: 'ss-project',
    title: 'Project: Will the queue overflow?',
    instructions: `<p>A coffee stand wants to know how long customers wait. Simulate a morning of <code>minutes</code> minutes with <code>rng = random.Random(seed)</code>:</p>
      <ul>
        <li>Each minute, in order: first, a new customer arrives with probability <code>arrive_p</code> (<code>rng.random() &lt; arrive_p</code>) and joins the back of the queue.</li>
        <li>Then, if the barista is free and someone is waiting, the front customer starts being served. Serving takes <code>rng.randint(1, 3)</code> minutes, including the current one.</li>
        <li>A customer's <b>wait</b> is the minute service starts minus the minute they arrived.</li>
      </ul>
      <p>Write <code>simulate_morning(minutes, arrive_p, seed)</code> returning a dict with <code>"served"</code> (customers who started service), <code>"waits"</code> (their waits, in order), <code>"longest_queue"</code> (the most people waiting, not counting the one being served, measured after each minute's arrivals) and <code>"left_waiting"</code> at the end. Then <code>summarize(runs, minutes, arrive_p)</code> runs it with seeds <code>0</code> to <code>runs - 1</code> and returns <code>{"mean_wait": ..., "median_wait": ..., "p_long_queue": ...}</code>: the mean and median of all waits from all runs (rounded to 2 decimals) and the fraction of runs whose longest queue was 5 or more.</p>`,
    starter: py`import random, statistics as st
from collections import deque

def simulate_morning(minutes, arrive_p, seed):
    return {}

def summarize(runs, minutes, arrive_p):
    return {}`,
    hint: 'Keep queue = deque() of arrival minutes and busy_until = 0. For minute m: maybe append m; longest = max(longest, len(queue)); if m >= busy_until and queue: start = queue.popleft(); waits.append(m - start); busy_until = m + rng.randint(1, 3).',
    solution: py`import random, statistics as st
from collections import deque

def simulate_morning(minutes, arrive_p, seed):
    rng = random.Random(seed)
    queue = deque()
    busy_until = 0
    waits, longest = [], 0
    for m in range(minutes):
        if rng.random() < arrive_p:
            queue.append(m)
        longest = max(longest, len(queue))
        if m >= busy_until and queue:
            arrived = queue.popleft()
            waits.append(m - arrived)
            busy_until = m + rng.randint(1, 3)
    return {"served": len(waits), "waits": waits, "longest_queue": longest, "left_waiting": len(queue)}

def summarize(runs, minutes, arrive_p):
    all_waits, long_runs = [], 0
    for seed in range(runs):
        r = simulate_morning(minutes, arrive_p, seed)
        all_waits += r["waits"]
        if r["longest_queue"] >= 5:
            long_runs += 1
    return {
        "mean_wait": round(st.mean(all_waits), 2),
        "median_wait": round(st.median(all_waits), 2),
        "p_long_queue": round(long_runs / runs, 2),
    }`,
    tests: py`
def check_morning():
    r = simulate_morning(60, 0.3, 1)
    assert_equal(r["served"], len(r["waits"]))
    assert_true(all(w >= 0 for w in r["waits"]), "Waits are never negative.")
    assert_equal(r, simulate_morning(60, 0.3, 1))
test('one morning is consistent and repeatable', check_morning)
test('nobody comes', lambda: assert_equal(simulate_morning(30, 0, 5), {"served": 0, "waits": [], "longest_queue": 0, "left_waiting": 0}))
def everyone_comes():
    r = simulate_morning(10, 1.0, 2)
    assert_equal(r["waits"][0], 0)
    assert_equal(r["served"] + r["left_waiting"], 10)
test('a customer every minute', everyone_comes)
def compare():
    quiet, busy = summarize(200, 120, 0.2), summarize(200, 120, 0.5)
    assert_true(quiet["mean_wait"] < busy["mean_wait"], "A busier stand should mean longer waits.")
    assert_true(quiet["p_long_queue"] <= busy["p_long_queue"], "Long queues should be more common when busy.")
    assert_equal(sorted(quiet), ["mean_wait", "median_wait", "p_long_queue"])
test('busy vs quiet', compare)
`
  }
});
