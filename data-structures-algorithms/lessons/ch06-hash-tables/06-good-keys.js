window.LESSONS.push({
  id: 'good-keys',
  title: 'Good Keys and Bad Days',
  summary: 'What can be a key, what must never be one, and how somebody can make your table slow on purpose.',
  sections: [
    {
      heading: 'A key must not change',
      html: `
        <p>You put a parcel in the box for the key <code>[1, 2]</code>. Then somebody changes the list to <code>[1, 2, 3]</code>. Now its hash leads to another box, and the parcel is lost. So Python does not allow lists, dictionaries and sets as keys. Use things that cannot change: numbers, texts, tuples, <code>frozenset</code>.</p>`,
      examples: [
        { caption: 'This stops with an error. Turn the list into a tuple.', expectError: true, code: py`
prices = {}
prices[[1, 2]] = "a pair"
` }
      ]
    },
    {
      heading: 'Your own classes as keys',
      html: `
        <p>Two rules hold together:</p>
        <ol><li>If two objects are <b>equal</b>, they must have the <b>same hash</b>.</li><li>The hash may only use things that never change.</li></ol>
        <p>A <code>@dataclass(frozen=True)</code> writes both methods for you.</p>`,
      examples: [
        { code: py`
class Place:
    def __init__(self, row, col):
        self.row, self.col = row, col

    def __eq__(self, other):
        return (self.row, self.col) == (other.row, other.col)

    def __hash__(self):
        return hash((self.row, self.col))        # let the tuple do the work

visited = {Place(1, 2)}
print(Place(1, 2) in visited, Place(2, 1) in visited)
` }
      ]
    },
    {
      heading: 'A bad day: everything in one box',
      html: `
        <p>If all keys land in the same box, the hash table becomes a list, and every step is <code>O(n)</code>. This can happen by accident, for example when all prices end in 00 and there are 100 boxes. It can also happen on purpose: somebody sends a web server thousands of keys that all collide. The server is then busy for minutes. This attack is called <b>hash flooding</b>.</p>`,
      examples: [
        { code: py`
from time import perf_counter

class Good:
    def __init__(self, x): self.x = x
    def __eq__(self, o): return self.x == o.x
    def __hash__(self): return hash(self.x)

class Bad(Good):
    def __hash__(self): return 1                 # allowed, and terrible

for kind in (Good, Bad):
    keys = [kind(i) for i in range(600)]
    start = perf_counter()
    table = {k: 1 for k in keys}
    print(kind.__name__, f"{(perf_counter() - start) * 1000:.1f} ms")
` }
      ],
      tip: 'Protection: a hash function with a secret random number, as Python uses for texts. Nobody outside can know which keys collide.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Good hash: <code>O(1) on average</code></li><li>All keys collide: <code>O(n) for each step</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>keys that never change</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you cannot trust the keys and the hash has no secret</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'good-keys-1',
      title: 'Which can be keys?',
      instructions: `<p>Write <code>can_be_key(value)</code>: <code>True</code> when Python accepts the value as a dictionary key. Try it with <code>hash</code> and catch the <code>TypeError</code>.</p>`,
      starter: py`
def can_be_key(value):
    pass

print(can_be_key((1, 2)), can_be_key([1, 2]))
`,
      hint: 'try: hash(value), return True. except TypeError: return False.',
      solution: py`
def can_be_key(value):
    try:
        hash(value)
        return True
    except TypeError:
        return False

print(can_be_key((1, 2)), can_be_key([1, 2]))
`,
      tests: py`
test('can_be_key((1, 2)) gives True', lambda: assert_equal(can_be_key((1, 2)), True))
test('can_be_key([1, 2]) gives False', lambda: assert_equal(can_be_key([1, 2]), False))
test('can_be_key("a") gives True', lambda: assert_equal(can_be_key("a"), True))
test('can_be_key({1}) gives False', lambda: assert_equal(can_be_key({1}), False))
test('can_be_key(frozenset({1})) gives True', lambda: assert_equal(can_be_key(frozenset({1})), True))
test('can_be_key((1, [2])) gives False', lambda: assert_equal(can_be_key((1, [2])), False))
`
    },
    {
      id: 'good-keys-2',
      title: 'Bad words',
      instructions: `<p>The hash of a text is the sum of its letter numbers (<code>ord</code>), and there are <code>boxes</code> boxes. Write <code>attack(boxes, n)</code>: a list of <code>n</code> <b>different</b> texts that all land in box 0.</p>`,
      starter: py`
def attack(boxes, n):
    pass

print(attack(8, 3))
`,
      hint: 'chr(boxes) alone has the sum boxes, which is box 0. How about the same letter 1, 2, 3 … times? Any letter whose number is a multiple of boxes works.',
      solution: py`
def attack(boxes, n):
    letter = chr(boxes)
    return [letter * k for k in range(1, n + 1)]

print(attack(8, 3))
`,
      tests: py`
def good(boxes, n):
    r = attack(boxes, n)
    return len(set(r)) == n and all(sum(map(ord, w)) % boxes == 0 for w in r)
for b, n in ((8, 3), (16, 50), (97, 20), (1, 1)):
    test(f"{n} different texts for {b} boxes", lambda b=b, n=n: assert_true(good(b, n), "They must all be different and all land in box 0."))
`
    }
  ],
  quiz: [
    { q: 'Why can a list not be a dictionary key?', options: ['Lists are too long', 'A list can change, and then its hash would lead to another box', 'Lists have no length'], answer: 1, explain: 'Use a tuple with the same values.' },
    { q: 'Two objects are equal but have different hashes. What happens?', options: ['The table may not find the key, although an equal one is in it', 'Nothing', 'Python makes them different'], answer: 0, explain: 'The search looks in the wrong box and never compares them.' },
    { q: 'How does Python protect itself against prepared keys?', options: ['It limits the number of keys', 'It sorts them', 'The hash of a text uses a secret number that changes at each start'], answer: 2, explain: 'The attacker cannot know which texts will collide.' }
  ],
  project: {
    id: 'good-keys-p',
    title: 'Coins in any order',
    instructions: `<p>A purse is a dictionary from coin value to amount, for example <code>{2: 3, 50: 1}</code>. Write a class <code>Purse(coins)</code> that can be used as a key. Two purses are equal when they hold the same coins. Amounts of 0 do not matter: <code>Purse({2: 3, 5: 0})</code> equals <code>Purse({2: 3})</code>. Changing the original dictionary afterwards must not change the purse.</p>`,
    starter: py`
class Purse:
    def __init__(self, coins):
        self.coins = coins
`,
    hint: 'Turn the coins into something that cannot change: a frozenset of (value, amount) pairs with an amount above 0. Compare and hash that.',
    solution: py`
class Purse:
    def __init__(self, coins):
        self.key = frozenset((v, n) for v, n in coins.items() if n)

    def __eq__(self, other):
        return isinstance(other, Purse) and self.key == other.key

    def __hash__(self):
        return hash(self.key)
`,
    tests: py`
@test("Same coins, same purse")
def _(): assert_true(Purse({2: 3, 50: 1}) == Purse({50: 1, 2: 3}) and Purse({2: 1}) != Purse({2: 2}))
@test("Works as a key")
def _():
    d = {Purse({2: 3}): "Ann"}
    assert_equal([d.get(Purse({2: 3, 5: 0})), d.get(Purse({5: 3}))], ["Ann", None])
@test("A later change of the dictionary does not matter")
def _():
    c = {1: 1}; p = Purse(c); s = {p}; c[1] = 9
    assert_true(p in s and p == Purse({1: 1}))
`
  }
});
