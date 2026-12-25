window.LESSONS.push({
  id: 'bloom-filters',
  title: 'Bloom Filters',
  summary: '"Was this name here before?" A tiny card with stamps answers, and is never wrong when it says no.',
  sections: [
    {
      heading: 'A card with stamps',
      html: `
        <p>The post office wants to know if a name was here before. A set with a billion names needs very much memory. A <b>Bloom filter</b> needs only a card with little fields.</p>
        <ul><li><b>Add</b> a name: some hash functions give, say, 3 numbers. Stamp these 3 fields.</li><li><b>Ask</b> for a name: look at its 3 fields. Is one of them <b>empty</b>? Then the name was <b>surely never</b> here. Are all stamped? Then it was <b>probably</b> here.</li></ul>`,
      examples: [
        { code: py`
import hashlib

class Bloom:
    def __init__(self, fields=64, stamps=3):
        self.card, self.fields, self.stamps = 0, fields, stamps

    def places(self, name):
        for i in range(self.stamps):
            h = hashlib.sha256(f"{i}:{name}".encode()).digest()
            yield int.from_bytes(h[:8], "big") % self.fields

    def add(self, name):
        for p in self.places(name):
            self.card |= 1 << p                     # one big number as a row of bits

    def __contains__(self, name):
        return all(self.card >> p & 1 for p in self.places(name))

b = Bloom()
for name in ("Ann", "Ben", "Cleo", "Dan"):
    b.add(name)
print("Ann" in b, "Zoe" in b)
wrong = sum(f"stranger {i}" in b for i in range(1000))
print(wrong, "of 1000 strangers are taken for known ones")
` }
      ]
    },
    {
      heading: 'Why "probably"?',
      html: `
        <p>The three fields of a new name can be stamped <b>by chance</b>, by three other names. This is a <b>false positive</b>. The opposite never happens: a name that was added has all its stamps for ever.</p>
        <p>The more fields for each name, the fewer mistakes. With <b>10 bits</b> for each name and 7 stamps, only about 1 of 100 strangers is mistaken. It does not matter how long the names are.</p>`
    },
    {
      heading: 'What is it good for?',
      html: `
        <p>A Bloom filter stands <b>in front of</b> something slow. A database asks: "Can this key be in the file at all?" If the filter says no, the slow disk is not needed. If it says yes, you look. A mistake costs only a little time.</p>`,
      tip: 'You cannot take a name out again. Clearing its stamps would also hurt other names that share them.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add <code>O(stamps)</code></li><li>Ask <code>O(stamps)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>about 10 bits for each thing</p></div><div style="--cc:#48691f"><b>Use it when</b><p>a quick "surely not" before a slow look</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the things themselves, or must delete</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'bloom-filters-1',
      title: 'The hash decides',
      instructions: `<p>Write <code>places(name, stamps, fields)</code>: the list of fields for a name. To avoid many hash functions, use two numbers: <code>a = sum of the character codes</code> and <code>b = length of the name + 1</code>. Stamp number <code>i</code> goes to <code>(a + i · b) % fields</code>. (Real filters do the same with two good hashes.) Then write <code>maybe(card, name, stamps)</code>: <code>card</code> is a list of 0 and 1.</p>`,
      starter: py`
def places(name, stamps, fields):
    pass

def maybe(card, name, stamps):
    pass

print(places("Ann", 3, 16))
`,
      hint: 'ord(c) gives the code. maybe: all(card[p] for p in places(…)).',
      solution: py`
def places(name, stamps, fields):
    a, b = sum(map(ord, name)), len(name) + 1
    return [(a + i * b) % fields for i in range(stamps)]

def maybe(card, name, stamps):
    return all(card[p] for p in places(name, stamps, len(card)))

print(places("Ann", 3, 16))
`,
      tests: py`
test('places("Ann", 3, 16) gives [13, 1, 5]', lambda: assert_equal(places("Ann", 3, 16), [13, 1, 5]))
test('places("", 2, 8) gives [0, 1]', lambda: assert_equal(places("", 2, 8), [0, 1]))
test('maybe([0] * 16, "Ann", 3) gives False', lambda: assert_equal(maybe([0] * 16, "Ann", 3), False))
test('maybe([1] * 16, "Ann", 3) gives True', lambda: assert_equal(maybe([1] * 16, "Ann", 3), True))
test('maybe([0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], "Ann", 3) gives True', lambda: assert_equal(maybe([0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], "Ann", 3), True))
test('maybe([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], "Ann", 3) gives False', lambda: assert_equal(maybe([0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], "Ann", 3), False))
`
    },
    {
      id: 'bloom-filters-2',
      title: 'How big must the card be?',
      instructions: `<p>For <code>n</code> names and a chance <code>p</code> of a mistake, the best size is <code>n · ln(p) / −(ln 2)²</code> bits, and the best number of stamps is <code>bits / n · ln 2</code>. Write <code>plan(n, p)</code>: <code>(bits, stamps)</code>. Round the bits <b>up</b>, and the stamps to the <b>nearest</b> whole number.</p>`,
      starter: py`
import math

def plan(n, p):
    pass

print(plan(1_000_000, 0.01))
`,
      hint: 'bits = math.ceil(-n * math.log(p) / math.log(2) ** 2)',
      solution: py`
import math

def plan(n, p):
    bits = math.ceil(-n * math.log(p) / math.log(2) ** 2)
    return bits, round(bits / n * math.log(2))

print(plan(1_000_000, 0.01))
`,
      tests: py`
test('plan(1_000_000, 0.01) gives (9585059, 7)', lambda: assert_equal(plan(1_000_000, 0.01), (9585059, 7)))
test('plan(1000, 0.001) gives (14378, 10)', lambda: assert_equal(plan(1000, 0.001), (14378, 10)))
test('plan(100, 0.5) gives (145, 1)', lambda: assert_equal(plan(100, 0.5), (145, 1)))
`
    }
  ],
  quiz: [
    { q: 'The filter says "no". What do you know?', options: ['The name was surely never added', 'It was probably not added', 'Nothing'], answer: 0, explain: 'An added name has all its stamps.' },
    { q: 'The filter says "yes". What do you know?', options: ['The name was surely added', 'It was probably added', 'The card is full'], answer: 1, explain: 'All its fields can be stamped by other names.' },
    { q: 'Where does a Bloom filter help?', options: ['To list all names', 'To delete old names', 'Before a slow look in a file or on the network'], answer: 2, explain: 'It saves the way for most things that are not there.' }
  ],
  project: {
    id: 'bloom-filters-p',
    title: 'Safe names',
    instructions: `<p>Write the class <code>Names(fields)</code>. It has a Bloom filter in front of a slow store. <code>store</code> is a dictionary, and <code>self.looks</code> counts how often you looked into it.</p>
      <ul><li><code>save(name, value)</code>: put it in the store and stamp the card.</li><li><code>load(name)</code>: if the filter says no, return <code>None</code> <b>without</b> looking. Otherwise look (count it) and return the value or <code>None</code>.</li></ul>
      <p>Use <code>places(name)</code> from the start code.</p>`,
    starter: py`
import hashlib

class Names:
    def __init__(self, fields):
        self.card, self.store, self.looks = bytearray(fields), {}, 0

    def places(self, name):
        h = hashlib.sha256(name.encode()).digest()
        return [int.from_bytes(h[i:i + 4], "big") % len(self.card) for i in (0, 4, 8, 12)]

    def save(self, name, value):
        pass

    def load(self, name):
        pass
`,
    hint: 'save: self.card[p] = 1 for each place. load: if not all(self.card[p] …) return None. Then looks += 1 and store.get(name).',
    solution: py`
import hashlib

class Names:
    def __init__(self, fields):
        self.card, self.store, self.looks = bytearray(fields), {}, 0

    def places(self, name):
        h = hashlib.sha256(name.encode()).digest()
        return [int.from_bytes(h[i:i + 4], "big") % len(self.card) for i in (0, 4, 8, 12)]

    def save(self, name, value):
        self.store[name] = value
        for p in self.places(name):
            self.card[p] = 1

    def load(self, name):
        if not all(self.card[p] for p in self.places(name)):
            return None
        self.looks += 1
        return self.store.get(name)
`,
    tests: py`
@test("What was saved is found")
def _():
    n = Names(4000)
    for i in range(300): n.save(f"name {i}", i)
    assert_equal([n.load(f"name {i}") for i in range(300)], list(range(300))); assert_equal(n.looks, 300)
@test("Strangers rarely cause a look")
def _():
    n = Names(4000)
    for i in range(300): n.save(f"name {i}", i)
    assert_equal({n.load(f"stranger {i}") for i in range(2000)}, {None}); assert_true(n.looks < 60, f"{n.looks} looks for 2000 strangers. The filter should save almost all of them.")
@test("A full card")
def _(): n = Names(1); n.save("a", 1); assert_equal([n.load("a"), n.load("b"), n.looks], [1, None, 2])
`
  }
});
