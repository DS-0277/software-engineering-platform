window.LESSONS.push({
  id: 'randomness',
  title: 'Using Randomness',
  summary: 'A computer can throw dice. That makes some algorithms fair, simple and quick.',
  sections: [
    {
      heading: 'A fair shuffle',
      html: `
        <p>Mix a pack of cards so that <b>every order has the same chance</b>. The right way is short (Fisher and Yates): go from the last place to the first. Swap each card with a random one from the part that is <b>not finished</b>, including itself.</p>
        <p>There is also a wrong way that looks just as good: swap each card with a random card from the <b>whole</b> pack. For 3 cards this has 3 · 3 · 3 = 27 equal cases, but there are 6 orders. 27 cannot be divided by 6, so some orders come more often.</p>
        <p>In Python use <code>random.shuffle(cards)</code>. It does exactly this.</p>`,
      examples: [
        { code: py`
import random

def shuffle(cards):
    for i in range(len(cards) - 1, 0, -1):
        j = random.randint(0, i)                  # both ends included
        cards[i], cards[j] = cards[j], cards[i]
    return cards

random.seed(4)
print(shuffle(list("ABCDEF")))
` }
      ]
    },
    {
      heading: 'Pick from a stream',
      html: `
        <p>Parcels come past on a belt. You do not know how many. At the end you want one of them, and each must have had the <b>same chance</b>. You can keep only one in your hand.</p>
        <p>The trick is called <b>reservoir sampling</b>: take the first one. When number <code>i</code> comes, take it <b>with the chance 1/i</b> and put the old one back. For <code>k</code> things: keep the first <code>k</code>. Number <code>i</code> comes in with the chance <code>k/i</code> and pushes out a random one.</p>`,
      examples: [
        { code: py`
import random

def pick(stream, k, dice=random):
    hand = []
    for i, x in enumerate(stream):
        if i < k:
            hand.append(x)
        else:
            j = dice.randint(0, i)
            if j < k:                             # the chance is k / (i + 1)
                hand[j] = x
    return hand

random.seed(1)
count = [0] * 5
for _ in range(10_000):
    for x in pick(range(5), 2):
        count[x] += 1
print(count, "(each about 4000)")
` }
      ]
    },
    {
      heading: 'Random against bad luck',
      html: `
        <p>Quicksort with a fixed pivot is slow for sorted lists. With a <b>random</b> pivot no list is bad on purpose (Chapter 8). The skip list (Chapter 11) throws coins instead of balancing. And a program that needs a good answer, not a perfect one, can try many random starts and keep the best.</p>`,
      tip: '<code>random</code> is made for games and simulations. Someone who sees enough numbers can compute the next ones. For passwords and keys use the module <code>secrets</code>.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Shuffle <code>O(n)</code></li><li>Pick k from a stream <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>shuffle <code>O(1), pick O(k)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>fair choices, unknown length, protection from bad inputs</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the same result is needed each time: fix the seed</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'randomness-1',
      title: 'Weighted wheel',
      instructions: `<p>Write <code>spin(prizes, dice)</code>: <code>prizes</code> is a dictionary name to weight (whole numbers). A prize with weight 3 comes three times as often as one with weight 1. Throw once: <code>dice.randint(1, total)</code>. Then go through the prizes and subtract the weights until you reach the right one.</p>`,
      starter: py`
import random

def spin(prizes, dice=random):
    pass
`,
      hint: 'If the number is not bigger than the weight, this is the prize. Otherwise subtract the weight and go on.',
      solution: py`
import random

def spin(prizes, dice=random):
    r = dice.randint(1, sum(prizes.values()))
    for name, weight in prizes.items():
        if r <= weight:
            return name
        r -= weight
`,
      tests: py`
class Fixed:
    def __init__(self, n): self.n = n
    def randint(self, a, b): assert_true(a == 1, "Throw from 1 to the total."); self.top = b; return self.n
P = {"book": 3, "pen": 1, "nothing": 6}
@test("Every number has its prize")
def _(): assert_equal([spin(P, Fixed(n)) for n in range(1, 11)], ["book"] * 3 + ["pen"] + ["nothing"] * 6)
@test("Throws from 1 to the total")
def _(): d = Fixed(1); spin(P, d); assert_equal(d.top, 10)
@test("With real dice")
def _():
    import random
    r = random.Random(5); n = sum(spin(P, r) == "nothing" for _ in range(5000)); assert_true(2800 < n < 3200, f"'nothing' came {n} times in 5000. About 3000 are expected.")
`
    },
    {
      id: 'randomness-2',
      title: 'Pi with darts',
      instructions: `<p>Throw darts at a square with the side 1. A dart at <code>(x, y)</code> is inside the quarter circle if <code>x² + y² &lt;= 1</code>. The share of these darts is about π / 4. Write <code>estimate_pi(n, dice)</code> that throws <code>n</code> darts with <code>dice.random()</code>, first x, then y.</p>`,
      starter: py`
import random

def estimate_pi(n, dice=random):
    pass

print(estimate_pi(10_000))
`,
      hint: 'Count the hits. The answer is 4 · hits / n.',
      solution: py`
import random

def estimate_pi(n, dice=random):
    hits = 0
    for _ in range(n):
        x, y = dice.random(), dice.random()
        hits += x * x + y * y <= 1
    return 4 * hits / n

print(estimate_pi(10_000))
`,
      tests: py`
import random
@test("Near to pi")
def _(): assert_true(abs(estimate_pi(40000, random.Random(3)) - 3.14159) < 0.05, "This is too far away from pi.")
@test("Uses the dice that it gets")
def _(): assert_equal(estimate_pi(500, random.Random(1)), estimate_pi(500, random.Random(1)))
@test("All inside")
def _():
    class Zero:
        def random(self): return 0.0
    assert_close(estimate_pi(10, Zero()), 4.0)
`
    }
  ],
  quiz: [
    { q: 'Why is "swap each card with any card" not fair?', options: ['It swaps too seldom', 'The number of equal cases cannot be divided by the number of orders', 'Random numbers are never fair'], answer: 1, explain: 'For 3 cards: 27 cases for 6 orders.' },
    { q: 'Reservoir sampling for one thing: parcel number 5 comes. With which chance do you take it?', options: ['1/5', '1/2', 'Always'], answer: 0, explain: 'Then all five have had the same chance.' },
    { q: 'Which module do you use for a password?', options: ['<code>random</code>', '<code>math</code>', '<code>secrets</code>'], answer: 2, explain: 'Numbers from <code>random</code> can be predicted.' }
  ],
  project: {
    id: 'randomness-p',
    title: 'A shuffle with a test',
    instructions: `<p>Write <code>shuffled(items, dice)</code>: a <b>new</b> list in a fair random order; the input must not change. The test counts all orders for three cards. Then write <code>looks_fair(counts)</code>: <code>counts</code> is a list that says how often each order came. Return <code>True</code> if every count is at most 10 percent away from the average.</p>`,
    starter: py`
import random

def shuffled(items, dice=random):
    pass

def looks_fair(counts):
    pass
`,
    hint: 'Copy the list, then go from the last place to 1 with dice.randint(0, i). For looks_fair: average = sum / len, and all abs(c − average) <= average / 10.',
    solution: py`
import random

def shuffled(items, dice=random):
    out = list(items)
    for i in range(len(out) - 1, 0, -1):
        j = dice.randint(0, i)
        out[i], out[j] = out[j], out[i]
    return out

def looks_fair(counts):
    average = sum(counts) / len(counts)
    return all(abs(c - average) <= average / 10 for c in counts)
`,
    tests: py`
import random
from collections import Counter
@test("The input stays as it is")
def _(): a = [1, 2, 3, 4, 5]; b = shuffled(a, random.Random(2)); assert_equal([a, sorted(b)], [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5]]); assert_true(b is not a)
@test("looks_fair")
def _(): assert_equal([looks_fair([100, 105, 95]), looks_fair([100, 140, 60]), looks_fair([5])], [True, False, True])
@test("All six orders come equally often")
def _():
    r = random.Random(11); c = Counter("".join(shuffled("ABC", r)) for _ in range(12000)); assert_equal(len(c), 6, "Some orders never come."); assert_true(looks_fair(list(c.values())), f"Not fair: {dict(c)}")
@test("Empty and one")
def _(): assert_equal([shuffled([]), shuffled([7])], [[], [7]])
`
  }
});
