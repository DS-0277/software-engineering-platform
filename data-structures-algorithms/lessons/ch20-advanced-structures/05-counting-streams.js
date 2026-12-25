window.LESSONS.push({
  id: 'counting-streams',
  title: 'Counting Huge Streams',
  summary: 'A billion clicks, and a memory the size of a photo. Close is good enough.',
  sections: [
    {
      heading: 'Too much to write down',
      html: `
        <p>How often was each video watched today? How many <b>different</b> visitors came? A dictionary with a billion keys does not fit into memory. But often you do not need the exact number. If you accept a small mistake, tiny tables are enough. They are called <b>sketches</b>.</p>`
    },
    {
      heading: 'Count-Min: how often?',
      html: `
        <p>Take a table with a few rows. Each row has its own hash function. For each click, add 1 in <b>every row</b> at the place that the hash says.</p>
        <p>How often did "cat" come? Look at its place in each row. Other words may have landed there too, so each number is <b>too big or exact</b>, never too small. The <b>smallest</b> one is the best guess. That is where the name comes from.</p>`,
      examples: [
        { code: py`
import hashlib

def place(row, word, width):
    h = hashlib.sha256(f"{row}|{word}".encode()).digest()
    return int.from_bytes(h[:8], "big") % width

class CountMin:
    def __init__(self, rows=4, width=50):
        self.table = [[0] * width for _ in range(rows)]

    def add(self, word):
        for r, row in enumerate(self.table):
            row[place(r, word, len(row))] += 1

    def about(self, word):
        return min(row[place(r, word, len(row))] for r, row in enumerate(self.table))

c = CountMin()
for i in range(1000):
    c.add("cat" if i % 4 == 0 else f"other {i}")
print("cat: exactly 250, about", c.about("cat"))
` }
      ]
    },
    {
      heading: 'HyperLogLog: how many different ones?',
      html: `
        <p>Here is a lovely idea. Turn each visitor into random bits with a hash. Count the <b>zeros at the beginning</b>. A hash that starts with 1 zero is seen for every second visitor, 10 zeros in a row only once in about 1000. So if the longest row of zeros that you ever saw is 10, there were probably about 1000 <b>different</b> visitors. The same visitor always gives the same hash, so repeating changes nothing!</p>
        <p>One number alone is a bad guess. So the visitors are split into many groups (by the first bits), and the results are averaged. With 16,384 groups the mistake is below 1 percent, and all of it fits into 12 KB. For billions of visitors.</p>
        <p>Databases have it ready: look for <code>APPROX_COUNT_DISTINCT</code>, or <code>PFCOUNT</code> in Redis.</p>`,
      examples: [
        { code: py`
import hashlib

def bits(x):
    return int.from_bytes(hashlib.sha256(str(x).encode()).digest()[:8], "big")

def different(stream, group_bits=8):
    groups = [0] * (1 << group_bits)
    for x in stream:
        h = bits(x)
        g, rest = h >> 64 - group_bits, h & (1 << 64 - group_bits) - 1
        zeros = 64 - group_bits - rest.bit_length() + 1        # zeros at the start, plus 1
        groups[g] = max(groups[g], zeros)
    m = len(groups)
    return round(0.7213 / (1 + 1.079 / m) * m * m / sum(2.0 ** -z for z in groups))

print("20,000 visits by 5,000 people, about", different(i % 5000 for i in range(20_000)))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add <code>O(rows) or O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>a few KB, no matter how long the stream is</p></div><div style="--cc:#48691f"><b>Use it when</b><p>statistics about huge streams</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>money, votes, everything that must be exact</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'counting-streams-1',
      title: 'The biggest guess',
      instructions: `<p>Someone wants to know the frequent words. Write the class <code>Top(k)</code> in the way of <b>Misra and Gries</b>: keep at most <code>k</code> counters. <code>add(word)</code>: if the word has a counter, add 1. Otherwise, if there is room, begin a counter with 1. Otherwise take 1 away from <b>all</b> counters and drop those at 0. Every word that makes up more than <code>1 / (k + 1)</code> of the stream is guaranteed to be left at the end. <code>words()</code> returns the set of words that are left.</p>`,
      starter: py`
class Top:
    def __init__(self, k):
        pass

    def add(self, word):
        pass

    def words(self):
        pass
`,
      hint: 'In the last case the new word is not stored. Build a new dictionary with n − 1 for all with n > 1.',
      solution: py`
class Top:
    def __init__(self, k):
        self.k, self.count = k, {}

    def add(self, word):
        if word in self.count:
            self.count[word] += 1
        elif len(self.count) < self.k:
            self.count[word] = 1
        else:
            self.count = {w: n - 1 for w, n in self.count.items() if n > 1}

    def words(self):
        return set(self.count)
`,
      tests: py`
import random
@test("A small stream")
def _():
    t = Top(1)
    for w in "aababac": t.add(w)
    assert_equal(t.words(), {"a"})
@test("Never more than k counters")
def _():
    t = Top(3)
    for i in range(100): t.add(i); assert_true(len(t.words()) <= 3)
@test("The frequent ones are there")
def _():
    s = ["cat"] * 400 + ["dog"] * 300 + [f"w{i}" for i in range(300)]; random.Random(1).shuffle(s); t = Top(4)
    for w in s: t.add(w)
    assert_true({"cat", "dog"} <= t.words(), f"Left: {t.words()}")
`
    },
    {
      id: 'counting-streams-2',
      title: 'Zeros at the start',
      instructions: `<p>Write <code>leading_zeros(h, bits)</code>: how many zeros stand at the beginning when <code>h</code> is written with <code>bits</code> bits? Then <code>rough_guess(hashes, bits)</code>: two to the power of the biggest number of zeros that appears. For an empty list: 0.</p>`,
      starter: py`
def leading_zeros(h, bits):
    pass

def rough_guess(hashes, bits):
    pass

print(leading_zeros(0b00010110, 8))
`,
      hint: 'bits − h.bit_length()',
      solution: py`
def leading_zeros(h, bits):
    return bits - h.bit_length()

def rough_guess(hashes, bits):
    return max((2 ** leading_zeros(h, bits) for h in hashes), default=0)

print(leading_zeros(0b00010110, 8))
`,
      tests: py`
test('leading_zeros(0b00010110, 8) gives 3', lambda: assert_equal(leading_zeros(0b00010110, 8), 3))
test('leading_zeros(0, 8) gives 8', lambda: assert_equal(leading_zeros(0, 8), 8))
test('leading_zeros(255, 8) gives 0', lambda: assert_equal(leading_zeros(255, 8), 0))
test('rough_guess([200, 100, 20, 130], 8) gives 8', lambda: assert_equal(rough_guess([200, 100, 20, 130], 8), 8))
test('rough_guess([200, 200, 200], 8) gives 1', lambda: assert_equal(rough_guess([200, 200, 200], 8), 1))
test('rough_guess([], 8) gives 0', lambda: assert_equal(rough_guess([], 8), 0))
`
    }
  ],
  quiz: [
    { q: 'Count-Min says 120 for "cat". What can the real number be?', options: ['130', '120 or less', 'Only 120'], answer: 1, explain: 'Other words can make it bigger, nothing makes it smaller.' },
    { q: 'Why does HyperLogLog not count a visitor twice?', options: ['The same visitor always has the same hash, and the longest row of zeros does not change', 'It keeps a list of visitors', 'It deletes old visitors'], answer: 0, explain: 'That is the beauty of it.' },
    { q: 'For which question is a sketch <b>wrong</b>?', options: ['About how many people came?', 'Which videos are popular?', 'How much money is in each account?'], answer: 2, explain: 'Money must be exact.' }
  ],
  project: {
    id: 'counting-streams-p',
    title: 'Two servers, one answer',
    instructions: `<p>Each server counts its own clicks with Count-Min. At night they put their tables together. Write the class <code>Sketch(rows, width)</code> with <code>add(word, n=1)</code>, <code>about(word)</code> and <code>join(other)</code>: returns a <b>new</b> sketch for both streams together. If the sizes are different, raise a <code>ValueError</code>. Use <code>place</code> from the start code.</p>`,
    starter: py`
import hashlib

def place(row, word, width):
    h = hashlib.sha256(f"{row}|{word}".encode()).digest()
    return int.from_bytes(h[:8], "big") % width

class Sketch:
    def __init__(self, rows, width):
        pass

    def add(self, word, n=1):
        pass

    def about(self, word):
        pass

    def join(self, other):
        pass
`,
    hint: 'Both use the same hash functions, so you just add the tables field by field.',
    solution: py`
import hashlib

def place(row, word, width):
    h = hashlib.sha256(f"{row}|{word}".encode()).digest()
    return int.from_bytes(h[:8], "big") % width

class Sketch:
    def __init__(self, rows, width):
        self.rows, self.width = rows, width
        self.table = [[0] * width for _ in range(rows)]

    def add(self, word, n=1):
        for r in range(self.rows):
            self.table[r][place(r, word, self.width)] += n

    def about(self, word):
        return min(self.table[r][place(r, word, self.width)] for r in range(self.rows))

    def join(self, other):
        if (self.rows, self.width) != (other.rows, other.width):
            raise ValueError("the sketches have different sizes")
        both = Sketch(self.rows, self.width)
        both.table = [[a + b for a, b in zip(x, y)] for x, y in zip(self.table, other.table)]
        return both
`,
    tests: py`
@test("Exact when there is much room")
def _(): s = Sketch(3, 500); s.add("cat"); s.add("cat", 4); s.add("dog"); assert_equal([s.about("cat"), s.about("dog"), s.about("cow")], [5, 1, 0])
@test("Never too small")
def _():
    s = Sketch(3, 20)
    for i in range(400): s.add(i % 80)
    assert_true(all(s.about(i) >= 5 for i in range(80)))
@test("Joining two servers")
def _():
    a, b = Sketch(3, 200), Sketch(3, 200); a.add("cat", 5); b.add("cat", 7); b.add("dog", 2); c = a.join(b); assert_equal([c.about("cat"), c.about("dog"), a.about("cat"), b.about("cat")], [12, 2, 5, 7])
@test("Different sizes")
def _(): assert_raises(ValueError, Sketch(2, 10).join, Sketch(3, 10))
`
  }
});
