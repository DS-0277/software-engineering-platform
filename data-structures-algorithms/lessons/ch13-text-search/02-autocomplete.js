window.LESSONS.push({
  id: 'autocomplete',
  title: 'Autocomplete',
  summary: 'You type two letters, and the right word is already there. Which words should be shown first?',
  sections: [
    {
      heading: 'Two steps',
      html: `
        <p>A search box does this with every key you press:</p>
        <ol><li>Walk to the node of the typed beginning: <code>O(L)</code>.</li><li>Collect the words below this node, and show the best ones.</li></ol>
        <p>The popular word comes first. In a tie the alphabet decides, because the pairs are sorted.</p>`,
      examples: [
        { code: py`
def build(words):                       # words: {word: how often}
    root = {}
    for word, count in words.items():
        node = root
        for letter in word:
            node = node.setdefault(letter, {})
        node["end"] = count
    return root

def suggest(root, beginning, k=3):
    node = root
    for letter in beginning:
        if letter not in node:
            return []
        node = node[letter]
    found = []
    def collect(node, word):
        for key, child in node.items():
            if key == "end":
                found.append((-child, word))
            else:
                collect(child, word + key)
    collect(node, beginning)
    return [word for _, word in sorted(found)[:k]]

words = {"tea": 90, "team": 40, "ten": 75, "tent": 20, "train": 60, "tram": 65}
box = build(words)
print(suggest(box, "te"))
print(suggest(box, "tra"))
` }
      ]
    },
    {
      heading: 'Too many words below?',
      html: `
        <p>After only one letter, a hundred thousand words may lie below the node. Collecting them all with each key press is too slow. The trick: <b>store the best <code>k</code> words in every node</b> when you build the trie. Then the answer is simply there, in <code>O(L)</code>. You pay with memory and with more work when a number changes.</p>`,
      tip: 'Real search boxes also forgive typing mistakes. For that you need the edit distance from Chapter 18. You build one in the second capstone.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Suggest, collecting <code>O(L + words below)</code></li><li>Suggest, stored lists <code>O(L)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>stored lists: k words per node</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the same questions very often</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the words change all the time</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'autocomplete-1',
      title: 'All words, in order',
      instructions: `<p>Write <code>words_with(words, beginning)</code>: all words with this beginning, in alphabetical order. <code>words</code> is a <b>sorted list</b>. Do not build a trie: use binary search. All words with the same beginning stand side by side.</p>`,
      starter: py`
from bisect import bisect_left

def words_with(words, beginning):
    pass
`,
      hint: 'Find the first place with bisect_left(words, beginning). Then walk to the right while the words start with it.',
      solution: py`
from bisect import bisect_left

def words_with(words, beginning):
    i, out = bisect_left(words, beginning), []
    while i < len(words) and words[i].startswith(beginning):
        out.append(words[i])
        i += 1
    return out
`,
      tests: py`
test('words_with(["car", "card", "cat", "dog"], "ca") gives ["car", "card", "cat"]', lambda: assert_equal(words_with(["car", "card", "cat", "dog"], "ca"), ["car", "card", "cat"]))
test('words_with(["car", "card", "cat", "dog"], "card") gives ["card"]', lambda: assert_equal(words_with(["car", "card", "cat", "dog"], "card"), ["card"]))
test('words_with(["car", "dog"], "e") gives []', lambda: assert_equal(words_with(["car", "dog"], "e"), []))
test('words_with([], "a") gives []', lambda: assert_equal(words_with([], "a"), []))
test('words_with(["a", "b"], "") gives ["a", "b"]', lambda: assert_equal(words_with(["a", "b"], ""), ["a", "b"]))
`
    },
    {
      id: 'autocomplete-2',
      title: 'While you type',
      instructions: `<p>Write <code>while_typing(words, text)</code>: for each beginning of <code>text</code> (1 letter, 2 letters, …) the first <b>three</b> words in alphabetical order that start with it. The result is a list of lists.</p>`,
      starter: py`
def while_typing(words, text):
    pass
`,
      hint: 'Sort once. With each letter, keep only the words that still fit. Show the first three.',
      solution: py`
def while_typing(words, text):
    fit, out = sorted(words), []
    for i, letter in enumerate(text):
        fit = [w for w in fit if len(w) > i and w[i] == letter]
        out.append(fit[:3])
    return out
`,
      tests: py`
test('while_typing(["mouse", "mobile", "moneypot", "monitor", "mousepad"], "mou") gives [["mobile", "moneypot", "...', lambda: assert_equal(while_typing(["mouse", "mobile", "moneypot", "monitor", "mousepad"], "mou"), [["mobile", "moneypot", "monitor"], ["mobile", "moneypot", "monitor"], ["mouse", "mousepad"]]))
test('while_typing(["tea"], "tx") gives [["tea"], []]', lambda: assert_equal(while_typing(["tea"], "tx"), [["tea"], []]))
test('while_typing([], "ab") gives [[], []]', lambda: assert_equal(while_typing([], "ab"), [[], []]))
`
    }
  ],
  quiz: [
    { q: 'What is the first step for the input "te"?', options: ['Sort all words', 'Walk to the node t, then e', 'Compare "te" with every word'], answer: 1, explain: 'Everything below that node starts with "te".' },
    { q: 'Why store the best words in every node?', options: ['It saves memory', 'It makes adding quicker', 'The answer is ready without collecting everything below'], answer: 2, explain: 'It costs memory. That is a trade: space for time.' },
    { q: 'In a sorted list, where are all words that start with "te"?', options: ['Side by side', 'Spread out', 'At the end'], answer: 0, explain: 'That is why binary search can replace a trie when the words rarely change.' }
  ],
  project: {
    id: 'autocomplete-p',
    title: 'A search box that learns',
    instructions: `<p>Write a class <code>SearchBox(k)</code>:</p>
      <ul><li><code>search(text)</code>: somebody looks for this text. It becomes more popular by 1.</li><li><code>suggest(beginning)</code>: the <code>k</code> most popular texts with this beginning, best first. In a tie: alphabetical order.</li></ul>
      <p><code>suggest</code> must not walk through everything below the node. So keep the best <code>k</code> texts in <b>each</b> node and update them in <code>search</code>.</p>`,
    starter: py`
class SearchBox:
    def __init__(self, k):
        self.k = k
`,
    hint: 'In search: count up, then for each node on the path put the text into its best list (if it is not there), sort by (-count, text), and keep k.',
    solution: py`
class SearchBox:
    def __init__(self, k):
        self.k, self.count, self.root = k, {}, {"best": []}

    def search(self, text):
        self.count[text] = self.count.get(text, 0) + 1
        node = self.root
        self._update(node, text)
        for letter in text:
            node = node.setdefault(letter, {"best": []})
            self._update(node, text)

    def _update(self, node, text):
        best = node["best"]
        if text not in best:
            best.append(text)
        best.sort(key=lambda t: (-self.count[t], t))
        del best[self.k:]

    def suggest(self, beginning):
        node = self.root
        for letter in beginning:
            if letter not in node:
                return []
            node = node[letter]
        return list(node["best"])
`,
    tests: py`
@test("Popular first")
def _():
    s = SearchBox(2)
    for t in ("tea", "ten", "ten", "team", "tea", "tea"): s.search(t)
    assert_equal([s.suggest("te"), s.suggest("tea"), s.suggest("x"), s.suggest("")], [["tea", "ten"], ["tea", "team"], [], ["tea", "ten"]])
@test("A new text can overtake")
def _():
    s = SearchBox(1); s.search("ab"); s.search("ac"); assert_equal(s.suggest("a"), ["ab"]); s.search("ac"); assert_equal(s.suggest("a"), ["ac"])
@test("Quick with many texts")
def _():
    from time import perf_counter
    s = SearchBox(3)
    for i in range(20000): s.search("a" + str(i))
    t = perf_counter()
    for _ in range(2000): s.suggest("a")
    assert_true(perf_counter() - t < 0.5, "Do not walk through all texts below the node.")
`
  }
});
