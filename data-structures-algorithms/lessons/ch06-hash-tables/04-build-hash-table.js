window.LESSONS.push({
  id: 'build-hash-table',
  title: 'Build a Hash Table',
  summary: 'Your own dictionary with put, get and remove. Removing has a trap, and the answer has a scary name.',
  sections: [
    {
      heading: 'The trap when you remove',
      html: `
        <p>With linear probing, a search stops at the first empty box. Now remove a key from the middle of a group and leave its box empty. All keys behind it are cut off: they are still there, but nobody finds them.</p>
        <p>The answer: do not empty the box. Put a mark into it, a <b>tombstone</b>. For a search it means "go on". For adding it means "you may use this box".</p>`,
      examples: [
        { code: py`
class HashTable:
    GONE = object()                                   # the tombstone

    def __init__(self):
        self.boxes = [None] * 8
        self.used = 0                                 # keys and tombstones
        self.count = 0                                # keys only

    def _find(self, key):
        """Position of the key, or of the box where it should go."""
        i, free = hash(key) % len(self.boxes), None
        while self.boxes[i] is not None:
            if self.boxes[i] is self.GONE:
                free = i if free is None else free
            elif self.boxes[i][0] == key:
                return i
            i = (i + 1) % len(self.boxes)
        return i if free is None else free

    def _holds(self, i):
        return self.boxes[i] is not None and self.boxes[i] is not self.GONE

    def put(self, key, value):
        i = self._find(key)
        if not self._holds(i):
            self.count += 1
            self.used += self.boxes[i] is None
        self.boxes[i] = (key, value)
        if 3 * self.used > 2 * len(self.boxes):
            self._resize()

    def get(self, key, default=None):
        i = self._find(key)
        return self.boxes[i][1] if self._holds(i) else default

    def remove(self, key):
        i = self._find(key)
        if self._holds(i):
            self.boxes[i] = self.GONE
            self.count -= 1

    def _resize(self):
        old = [b for b in self.boxes if b is not None and b is not self.GONE]
        self.boxes, self.used, self.count = [None] * max(8, 4 * len(old)), 0, 0
        for key, value in old:
            self.put(key, value)

t = HashTable()
for i, name in enumerate(["Ann", "Ben", "Cleo", "Dora", "Eli", "Finn", "Gus"]):
    t.put(name, i)
t.remove("Cleo")
t.put("Ann", 100)
print(t.get("Ann"), t.get("Gus"), t.get("Cleo"), t.count, len(t.boxes))
`, jsCaption: 'The same idea in JavaScript, with chaining. Compare the two answers to collisions:', js: `
class HashTable {
  constructor() {
    this.chains = Array.from({ length: 8 }, () => []);
    this.count = 0;
  }
  chain(key) {
    let h = 0;
    for (const c of String(key)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return this.chains[h % this.chains.length];
  }
  put(key, value) {
    const entry = this.chain(key).find((e) => e[0] === key);
    if (entry) { entry[1] = value; return; }
    this.chain(key).push([key, value]);
    if (++this.count > this.chains.length) this.resize();
  }
  get(key) { return this.chain(key).find((e) => e[0] === key)?.[1]; }
  remove(key) {
    const chain = this.chain(key), i = chain.findIndex((e) => e[0] === key);
    if (i >= 0) { chain.splice(i, 1); this.count--; }
  }
  resize() {
    const old = this.chains.flat();
    this.chains = Array.from({ length: 2 * this.chains.length }, () => []);
    for (const [k, v] of old) this.chain(k).push([k, v]);
  }
}

const t = new HashTable();
["Ann", "Ben", "Cleo", "Dora", "Eli", "Finn", "Gus", "Hal", "Ida"].forEach((n, i) => t.put(n, i));
t.remove("Cleo");
t.put("Ann", 100);
console.log(t.get("Ann"), t.get("Gus"), t.get("Cleo"), t.count, t.chains.length);
` }
      ]
    },
    {
      heading: 'Tombstones count too',
      html: `
        <p>Tombstones make searches longer, just like keys. So the load counts both (<code>used</code>). When the table is rebuilt, only the living keys move, and all tombstones are gone.</p>`,
      tip: 'In real work use <code>dict</code>, <code>Map</code> or <code>HashMap</code>. They are fast and well tested. You built one so that you know when it is slow, and why.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>put, get, remove <code>O(1) on average</code></li><li>One resize <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>learning, and very special needs</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>everyday work: take the one from the language</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'build-hash-table-1',
      title: 'Remove the right way',
      instructions: `<p>A flat table with linear probing, keys are whole numbers, <code>None</code> is empty and <code>"x"</code> is a tombstone. Write <code>find(boxes, key)</code> (position or -1) and <code>remove(boxes, key)</code> (puts a tombstone). There is always an empty box.</p>`,
      starter: py`
def find(boxes, key):
    pass

def remove(boxes, key):
    pass
`,
      hint: 'find goes on past "x" and past other keys, and stops at None. remove uses find.',
      solution: py`
def find(boxes, key):
    i = key % len(boxes)
    while boxes[i] is not None:
        if boxes[i] == key:
            return i
        i = (i + 1) % len(boxes)
    return -1

def remove(boxes, key):
    i = find(boxes, key)
    if i >= 0:
        boxes[i] = "x"
`,
      tests: py`
@test("Find keys behind a tombstone")
def _():
    b = [None, 1, 9, 17, None, None, None, None]; remove(b, 9)
    assert_equal([b[2], find(b, 17), find(b, 9)], ["x", 3, -1])
@test("Removing a missing key changes nothing")
def _():
    b = [None, 1, None, None]; remove(b, 5); assert_equal(b, [None, 1, None, None])
@test("Round the corner")
def _(): assert_equal(find([7, None, None, 3], 7), 0)
`
    },
    {
      id: 'build-hash-table-2',
      title: 'Put into a grave',
      instructions: `<p>Same table. Write <code>put(boxes, key)</code>: returns the position of the key. If it is already there, change nothing. Otherwise use the <b>first</b> tombstone on the way, or the empty box at the end.</p>`,
      starter: py`
def put(boxes, key):
    pass
`,
      hint: 'Remember the first tombstone you pass, but go on to the empty box: the key could still come later.',
      solution: py`
def put(boxes, key):
    i, grave = key % len(boxes), None
    while boxes[i] is not None:
        if boxes[i] == key:
            return i
        if boxes[i] == "x" and grave is None:
            grave = i
        i = (i + 1) % len(boxes)
    if grave is not None:
        i = grave
    boxes[i] = key
    return i
`,
      tests: py`
@test("Use the first tombstone")
def _():
    b = [None, 1, "x", "x", None]; assert_equal([put(b, 6), b], [2, [None, 1, 6, "x", None]])
@test("The key is already behind the tombstone")
def _():
    b = [None, 1, "x", 6, None]; assert_equal([put(b, 6), b], [3, [None, 1, "x", 6, None]])
@test("An empty box")
def _():
    b = [None] * 5; assert_equal([put(b, 7), b[2]], [2, 7])
`
    }
  ],
  quiz: [
    { q: 'What goes wrong if remove simply empties the box?', options: ['Nothing', 'Keys that were pushed further by this one cannot be found any more', 'The table grows'], answer: 1, explain: 'The search stops at the new empty box.' },
    { q: 'What does a tombstone mean for a search?', options: ['Stop here', 'Go on', 'Start again'], answer: 1, explain: 'Something stood here once, so the key may be further on.' },
    { q: 'Why do tombstones count for the load?', options: ['They make searches longer, just like keys', 'They are keys', 'They use twice the memory'], answer: 0, explain: 'Only empty boxes stop a search.' }
  ],
  project: {
    id: 'build-hash-table-p',
    title: 'A word counter with your own table',
    instructions: `<p>Write a class <code>Counts</code> for texts, without <code>dict</code>, <code>set</code> or <code>Counter</code>. <code>add(word)</code> counts a word, <code>of(word)</code> returns how often it came (0 if never), and <code>top()</code> returns the most common word. In a tie, take the one that comes first in the alphabet. Use Python's <code>hash</code>.</p>`,
    starter: py`
class Counts:
    pass
`,
    hint: 'Chaining is the shortest way: a list of lists with [word, number]. Grow when there are more words than boxes. top goes over all entries.',
    solution: py`
class Counts:
    def __init__(self):
        self.boxes, self.n = [[] for _ in range(8)], 0

    def _entry(self, word):
        for e in self.boxes[hash(word) % len(self.boxes)]:
            if e[0] == word:
                return e
        return None

    def add(self, word):
        e = self._entry(word)
        if e:
            e[1] += 1
            return
        self.boxes[hash(word) % len(self.boxes)].append([word, 1])
        self.n += 1
        if self.n > len(self.boxes):
            old = [e for chain in self.boxes for e in chain]
            self.boxes = [[] for _ in range(2 * len(self.boxes))]
            for e in old:
                self.boxes[hash(e[0]) % len(self.boxes)].append(e)

    def of(self, word):
        e = self._entry(word)
        return e[1] if e else 0

    def top(self):
        entries = [e for chain in self.boxes for e in chain]
        return min(entries, key=lambda e: (-e[1], e[0]))[0]
`,
    tests: py`
def make(text):
    c = Counts()
    for w in text.split(): c.add(w)
    return c
@test("It counts")
def _():
    c = make("tea pen tea map tea pen"); assert_equal([c.of("tea"), c.of("pen"), c.of("cup")], [3, 2, 0])
@test("The most common word")
def _(): assert_equal([make("a b b a c").top(), make("z y y").top()], ["a", "y"])
@test("Many words")
def _():
    c = Counts()
    for i in range(3000): c.add(str(i % 1000))
    assert_equal([c.of("7"), c.of("999"), c.of("1000")], [3, 3, 0])
@test("No ready-made table inside")
def _(): assert_true(not calls("dict", ) and not calls("set") and not calls("Counter") and not calls("defaultdict") and not uses("Dict") and not uses("Set"), "Build it from lists.")
`
  }
});
