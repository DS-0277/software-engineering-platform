window.LESSONS.push({
  id: 'exchange-argument',
  title: 'Proving a Greedy Choice',
  summary: '"It worked for all my examples" is not a reason. Swapping is.',
  sections: [
    {
      heading: 'The exchange argument',
      html: `
        <p>Somebody brings a best solution that is <b>different</b> from the greedy one. You show: I can swap one part of it for the greedy choice, and it does not get worse. Do this again and again, and their solution becomes the greedy one. So the greedy one is just as good.</p>`
    },
    {
      heading: 'An example: the shortest first',
      html: `
        <p>People wait at the counter. Their jobs take 5, 1 and 3 minutes. In which order is the <b>sum of all waiting times</b> smallest? The greedy idea: the shortest job first.</p>
        <p><b>Proof.</b> Take any order in which a longer job <code>a</code> stands directly before a shorter job <code>b</code>. Swap them. Everybody before and behind them waits just as long as before. The short one now waits <code>a</code> minutes less, and the long one waits <code>b</code> minutes more. Because <code>b &lt; a</code>, the sum gets smaller. So an order with a longer job before a shorter one is never the best. Only the sorted order is left.</p>`,
      examples: [
        { code: py`
from itertools import permutations

def total_waiting(jobs):
    waited = now = 0
    for minutes in jobs:
        waited += now
        now += minutes
    return waited

jobs = [5, 1, 3]
for order in permutations(jobs):
    print(order, total_waiting(order))
print("shortest first:", total_waiting(sorted(jobs)))
` }
      ]
    },
    {
      heading: 'Three ways to a reason',
      html: `
        <ol><li><b>Exchange</b>: swap a different choice for the greedy one, and nothing gets worse.</li><li><b>Greedy stays ahead</b>: after every step, the greedy solution is at least as far as any other one.</li><li><b>A limit</b>: show that nobody can be better than some number, and that greedy reaches this number.</li></ol>
        <p>And before you prove anything: test your idea against a slow, sure solution with many small random inputs. That finds most wrong ideas in a second.</p>`,
      examples: [
        { code: py`
import random
from itertools import permutations

def late(order):                               # jobs: (minutes, deadline). The biggest delay
    now = worst = 0
    for minutes, deadline in order:
        now += minutes
        worst = max(worst, now - deadline)
    return worst

ideas = {"shortest first": lambda j: j[0], "earliest deadline first": lambda j: j[1],
         "least spare time first": lambda j: j[1] - j[0]}
rng = random.Random(1)
for name, key in ideas.items():
    wrong = None
    for _ in range(300):
        jobs = [(rng.randint(1, 5), rng.randint(1, 9)) for _ in range(4)]
        if late(sorted(jobs, key=key)) > min(late(o) for o in permutations(jobs)):
            wrong = jobs
            break
    print(name, "->", "no counterexample" if wrong is None else f"wrong for {wrong}")
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>A brute force check <code>O(n!) for tiny n</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>none</p></div><div style="--cc:#48691f"><b>Use it when</b><p>every time you have a greedy idea</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>never skip it</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'exchange-argument-1',
      title: 'The best price for the row',
      instructions: `<p>Two rows of numbers with the same length. You may put the second row in any order. Write <code>smallest_sum(a, b)</code>: the smallest possible sum of products <code>a[i] · b[i]</code>.</p>`,
      starter: py`
def smallest_sum(a, b):
    pass
`,
      hint: 'Put the biggest of one row next to the smallest of the other. Exchange argument: if big stands with big and small with small, swapping makes the sum smaller.',
      solution: py`
def smallest_sum(a, b):
    return sum(x * y for x, y in zip(sorted(a), sorted(b, reverse=True)))
`,
      tests: py`
test('smallest_sum([1, 2, 3], [4, 5, 6]) gives 28', lambda: assert_equal(smallest_sum([1, 2, 3], [4, 5, 6]), 28))
test('smallest_sum([5], [7]) gives 35', lambda: assert_equal(smallest_sum([5], [7]), 35))
test('smallest_sum([], []) gives 0', lambda: assert_equal(smallest_sum([], []), 0))
test('smallest_sum([3, 1, 3], [6, 5, 4]) gives 33', lambda: assert_equal(smallest_sum([3, 1, 3], [6, 5, 4]), 33))
`
    },
    {
      id: 'exchange-argument-2',
      title: 'Build the test machine',
      instructions: `<p>Write <code>counterexample(greedy, sure, inputs)</code>: the first input for which the two functions give different answers, or <code>None</code>.</p>`,
      starter: py`
def counterexample(greedy, sure, inputs):
    pass
`,
      hint: 'A loop with one if. next() with a default is shorter.',
      solution: py`
def counterexample(greedy, sure, inputs):
    return next((x for x in inputs if greedy(x) != sure(x)), None)
`,
      tests: py`
@test("It finds the first one")
def _(): assert_equal(counterexample(lambda a: a[0], max, [[3, 1], [2], [1, 5], [0, 9]]), [1, 5])
@test("There is none")
def _(): assert_equal(counterexample(lambda a: sorted(a)[-1], max, [[3, 1], [2], [1, 5]]), None)
@test("It stops at the first one")
def _():
    def endless():
        yield [1]; yield [1, 2]
        raise RuntimeError("You read more inputs than needed.")
    assert_equal(counterexample(min, max, endless()), [1, 2])
`
    }
  ],
  quiz: [
    { q: 'What do you show with an exchange argument?', options: ['That all solutions are equal', 'That any best solution can be turned into the greedy one without getting worse', 'That greedy is quick'], answer: 1, explain: 'Then the greedy solution must be a best one too.' },
    { q: 'In the queue, a job with 5 minutes stands directly before one with 2. You swap them. What happens to the total waiting time?', options: ['It becomes 3 minutes smaller', 'It becomes 7 minutes bigger', 'Nothing'], answer: 0, explain: 'The short one waits 5 less, the long one waits 2 more.' },
    { q: 'You tested 1000 random inputs and found no counterexample. Is it proved?', options: ['Yes', 'No, but it is a good sign. Now look for a reason', 'Only if the inputs were big'], answer: 1, explain: 'The next input could be the first one that fails.' }
  ],
  project: {
    id: 'exchange-argument-p',
    title: 'Weights at the counter',
    instructions: `<p>Now each customer has minutes <b>and</b> a weight (how important they are). You want the smallest sum of <code>weight · finishing time</code>. Write <code>best_order(jobs)</code>: the jobs <code>(minutes, weight)</code> in the best order. In a tie, keep the given order.</p>
      <p>Find the rule with an exchange argument: two neighbours <code>(m1, w1)</code> and <code>(m2, w2)</code>. When is it better to swap them? Then sort by this rule. Use whole numbers only in the comparison, or <code>Fraction</code>, so that no rounding errors happen.</p>`,
    starter: py`
def best_order(jobs):
    pass
`,
    hint: 'First before second costs extra w2 · m1. The other way round costs w1 · m2. So the first should come first if m1 · w2 <= m2 · w1. That is sorting by minutes / weight.',
    solution: py`
from fractions import Fraction

def best_order(jobs):
    return sorted(jobs, key=lambda j: Fraction(j[0], j[1]))
`,
    tests: py`
def total(jobs):
    now = out = 0
    for m, w in jobs: now += m; out += w * now
    return out
@test("Short and important first")
def _(): assert_equal(best_order([(3, 1), (1, 2), (2, 9)]), [(2, 9), (1, 2), (3, 1)])
@test("Ties keep their order")
def _(): assert_equal(best_order([(2, 2), (1, 1), (3, 3)]), [(2, 2), (1, 1), (3, 3)])
@test("Nobody is better")
def _():
    import random
    from itertools import permutations
    r = random.Random(5)
    for _ in range(80):
        jobs = [(r.randint(1, 9), r.randint(1, 9)) for _ in range(5)]
        assert_equal(total(best_order(jobs)), min(total(p) for p in permutations(jobs)), f"There is a better order for {jobs}")
`
  }
});
