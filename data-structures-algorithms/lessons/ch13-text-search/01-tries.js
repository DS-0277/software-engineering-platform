window.LESSONS.push({
  id: 'tries',
  title: 'Tries',
  summary: 'Words that start the same way share the same path.',
  sections: [
    {
      heading: 'Follow the letters',
      html: `
        <p>Look at the signposts on a walk. First you choose <code>c</code>, then <code>a</code>, then <code>r</code>. The words <b>car</b>, <b>card</b> and <b>cat</b> all start with the same two steps. So why store <code>ca</code> three times?</p>
        <p>A <b>trie</b> (say "try") is a tree in which every step is one letter. A word is a way down from the root. A mark at a node says: "a word ends here."</p>
        <p>Every node is a dictionary: letter to next node. The key <code>"end"</code> has three letters, so it can never be mixed up with a single letter.</p>`,
      examples: [
        { code: py`
class Trie:
    def __init__(self):
        self.root = {}

    def add(self, word):
        node = self.root
        for letter in word:
            node = node.setdefault(letter, {})     # take the path, or build it
        node["end"] = True                         # a word ends here

    def _walk(self, text):
        node = self.root
        for letter in text:
            if letter not in node:
                return None
            node = node[letter]
        return node

    def has(self, word):
        node = self._walk(word)
        return node is not None and "end" in node

    def starts(self, beginning):
        return self._walk(beginning) is not None

t = Trie()
for w in ("car", "card", "cat", "dog"):
    t.add(w)
print(t.has("car"), t.has("ca"), t.starts("ca"), t.has("cow"))
`, js: `
class Trie {
  root = new Map();
  add(word) {
    let node = this.root;
    for (const letter of word) {
      if (!node.has(letter)) node.set(letter, new Map());
      node = node.get(letter);
    }
    node.set("end", true);
  }
  walk(text) {
    let node = this.root;
    for (const letter of text) {
      node = node.get(letter);
      if (!node) return null;
    }
    return node;
  }
  has(word) { const n = this.walk(word); return n !== null && n.has("end"); }
  starts(beginning) { return this.walk(beginning) !== null; }
}

const t = new Trie();
["car", "card", "cat", "dog"].forEach((w) => t.add(w));
console.log(t.has("car"), t.has("ca"), t.starts("ca"), t.has("cow"));
` }
      ]
    },
    {
      heading: 'Trie or set?',
      html: `
        <p>A <code>set</code> also finds a word in <code>O(L)</code>, where <code>L</code> is the length of the word. And it needs less memory. The trie wins when you ask about <b>beginnings</b>: is there any word that starts with <code>ca</code>? Which ones? A set would have to look at all words.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Add and find a word <code>O(L)</code></li><li>All words with a beginning <code>O(L + answer)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>one node per new letter</p></div><div style="--cc:#48691f"><b>Use it when</b><p>beginnings, autocomplete, word games</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you only ask "is this word there?": use a set</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'tries-1',
      title: 'How many begin like this?',
      instructions: `<p>Write a class <code>BeginningCounter</code> with <code>add(word)</code> and <code>count(beginning)</code>: how many added words start with it? <code>count</code> must need only <code>O(L)</code>, so keep a number in each node.</p>`,
      starter: py`
class BeginningCounter:
    def __init__(self):
        self.root = {"n": 0}

    def add(self, word):
        pass

    def count(self, beginning):
        pass
`,
      hint: 'Every time a word passes a node, add 1 to the node\'s number. But "n" is also a letter! Use a key that is no single letter, such as "count".',
      solution: py`
class BeginningCounter:
    def __init__(self):
        self.root = {"count": 0}

    def add(self, word):
        node = self.root
        node["count"] += 1
        for letter in word:
            node = node.setdefault(letter, {"count": 0})
            node["count"] += 1

    def count(self, beginning):
        node = self.root
        for letter in beginning:
            if letter not in node:
                return 0
            node = node[letter]
        return node["count"]
`,
      tests: py`
def made(*words):
    c = BeginningCounter()
    for w in words: c.add(w)
    return c
@test("Beginnings")
def _(): c = made("car", "card", "cat", "dog"); assert_equal([c.count(x) for x in ("ca", "car", "card", "cards", "x", "")], [3, 2, 1, 0, 0, 4])
@test("Words with the letter n")
def _(): c = made("nun", "noon", "an"); assert_equal([c.count(x) for x in ("n", "nu", "an", "no")], [2, 1, 1, 1])
@test("The same word twice")
def _(): assert_equal(made("hi", "hi").count("hi"), 2)
`
    },
    {
      id: 'tries-2',
      title: 'Shortest names',
      instructions: `<p>Every colleague gets a short name: the shortest beginning that <b>no other</b> word in the list has. If there is none, the whole word stays. Write <code>short_names(words)</code>: a list. All words are different.</p>`,
      starter: py`
def short_names(words):
    pass

print(short_names(["zebra", "dog", "duck", "dove"]))
`,
      hint: 'Count how many words pass each node. Walk down each word and stop at the first node with the number 1.',
      solution: py`
def short_names(words):
    count = {}
    for w in words:
        for i in range(1, len(w) + 1):
            count[w[:i]] = count.get(w[:i], 0) + 1
    out = []
    for w in words:
        i = 1
        while i < len(w) and count[w[:i]] > 1:
            i += 1
        out.append(w[:i])
    return out

print(short_names(["zebra", "dog", "duck", "dove"]))
`,
      tests: py`
test('short_names(["zebra", "dog", "duck", "dove"]) gives ["z", "dog", "du", "dov"]', lambda: assert_equal(short_names(["zebra", "dog", "duck", "dove"]), ["z", "dog", "du", "dov"]))
test('short_names(["car", "card"]) gives ["car", "card"]', lambda: assert_equal(short_names(["car", "card"]), ["car", "card"]))
test('short_names(["solo"]) gives ["s"]', lambda: assert_equal(short_names(["solo"]), ["s"]))
test('short_names([]) gives []', lambda: assert_equal(short_names([]), []))
`
    }
  ],
  quiz: [
    { q: 'In a trie, where is the word "cat" stored?', options: ['In one node, as a text', 'On the way from the root: c, then a, then t', 'In a hash table beside it'], answer: 1, explain: 'Each step is one letter. The last node has a mark.' },
    { q: 'Why does a node need an end mark?', options: ['<code>ca</code> is a path in the tree, but perhaps no word', 'To save memory', 'So that the letters stay in order'], answer: 0, explain: 'Without the mark you could not tell the beginning "ca" from the word "car".' },
    { q: 'When is a trie better than a set?', options: ['When there are many words', 'When the words are long', 'When you ask which words start with "ca"'], answer: 2, explain: 'For the plain question "is it there?", the set is just as fast and smaller.' }
  ],
  project: {
    id: 'tries-p',
    title: 'A trie that can forget',
    instructions: `<p>Write a class <code>WordBook</code> with <code>add(word)</code>, <code>has(word)</code>, <code>remove(word)</code> and <code>nodes()</code>: the number of letter nodes in the trie. <code>remove</code> must also delete the nodes that no other word needs. It returns <code>True</code> if the word was there. Then <code>nodes()</code> shows if you cleaned up well.</p>`,
    starter: py`
class WordBook:
    def __init__(self):
        self.root = {}
`,
    hint: 'Walk down and remember the way as a list of (node, letter). Delete the end mark, then go back up: while the child is empty, delete it.',
    solution: py`
class WordBook:
    def __init__(self):
        self.root = {}

    def add(self, word):
        node = self.root
        for letter in word:
            node = node.setdefault(letter, {})
        node["end"] = True

    def has(self, word):
        node = self.root
        for letter in word:
            if letter not in node:
                return False
            node = node[letter]
        return "end" in node

    def remove(self, word):
        node, way = self.root, []
        for letter in word:
            if letter not in node:
                return False
            way.append((node, letter))
            node = node[letter]
        if "end" not in node:
            return False
        del node["end"]
        while way and not node:
            node, letter = way.pop()
            del node[letter]
        return True

    def nodes(self):
        count, stack = 0, [self.root]
        while stack:
            for key, child in stack.pop().items():
                if key != "end":
                    count += 1
                    stack.append(child)
        return count
`,
    tests: py`
def made(*words):
    b = WordBook()
    for w in words: b.add(w)
    return b
@test("Add and has")
def _(): b = made("car", "card", "cat"); assert_equal([b.nodes(), b.has("car"), b.has("ca"), b.has("cards")], [5, True, False, False])
@test("The longer word goes")
def _(): b = made("car", "card", "cat"); assert_equal([b.remove("card"), b.nodes(), b.has("car"), b.has("card")], [True, 4, True, False])
@test("The shorter word goes, the path stays")
def _(): b = made("car", "card"); assert_equal([b.remove("car"), b.nodes(), b.has("card"), b.has("car")], [True, 4, True, False])
@test("Not there")
def _(): b = made("car"); assert_equal([b.remove("ca"), b.remove("dog"), b.nodes()], [False, False, 3])
@test("Everything gone")
def _(): b = made("car", "dog"); b.remove("car"); b.remove("dog"); assert_equal(b.nodes(), 0)
`
  }
});
