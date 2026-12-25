window.LESSONS.push({
  id: 'text-problems',
  title: 'Problem Set: Tries and Text',
  summary: 'Six problems from easy to hard. What can you prepare: the words, the pattern or the text?',
  sections: [
    {
      heading: 'Which one is prepared?',
      html: `
        <ul><li>Many words, questions about beginnings: a trie, or a sorted list.</li><li>One pattern, a stream: the failure table.</li><li>Many patterns with the same length: rolling hashes in a set.</li><li>One big text, many searches: a suffix array.</li><li>Once, in normal text: just use <code>find</code>.</li></ul>`
    }
  ],
  exercises: [
    {
      id: 'text-problems-1',
      title: '1. The same beginning',
      instructions: `<p>Write <code>shared_start(words)</code>: the longest beginning that <b>all</b> words have.</p>`,
      starter: py`
def shared_start(words):
    pass
`,
      hint: 'Take the shortest and compare, or compare only the smallest and the biggest word in the alphabet.',
      solution: py`
def shared_start(words):
    if not words:
        return ""
    a, b = min(words), max(words)
    i = 0
    while i < len(a) and a[i] == b[i]:
        i += 1
    return a[:i]
`,
      tests: py`
test('shared_start(["flower", "flow", "flight"]) gives "fl"', lambda: assert_equal(shared_start(["flower", "flow", "flight"]), "fl"))
test('shared_start(["dog", "car"]) gives ""', lambda: assert_equal(shared_start(["dog", "car"]), ""))
test('shared_start(["solo"]) gives "solo"', lambda: assert_equal(shared_start(["solo"]), "solo"))
test('shared_start([]) gives ""', lambda: assert_equal(shared_start([]), ""))
test('shared_start(["ab", "ab"]) gives "ab"', lambda: assert_equal(shared_start(["ab", "ab"]), "ab"))
`
    },
    {
      id: 'text-problems-2',
      title: '2. Shorter roots',
      instructions: `<p><code>roots</code> is a list of short words. Write <code>shorten(roots, sentence)</code>: replace each word of the sentence by the <b>shortest</b> root that it begins with. Words without a root stay.</p>`,
      starter: py`
def shorten(roots, sentence):
    pass
`,
      hint: 'Walk through the letters of each word, and stop at the first beginning that is a root.',
      solution: py`
def shorten(roots, sentence):
    roots = set(roots)
    def short(word):
        for i in range(1, len(word) + 1):
            if word[:i] in roots:
                return word[:i]
        return word
    return " ".join(short(w) for w in sentence.split())
`,
      tests: py`
test('shorten(["cat", "bat", "rat"], "the cattle was rattled by the battery") gives "the cat was rat by the bat"', lambda: assert_equal(shorten(["cat", "bat", "rat"], "the cattle was rattled by the battery"), "the cat was rat by the bat"))
test('shorten(["a", "ab"], "abc abd x") gives "a a x"', lambda: assert_equal(shorten(["a", "ab"], "abc abd x"), "a a x"))
test('shorten([], "no roots") gives "no roots"', lambda: assert_equal(shorten([], "no roots"), "no roots"))
`
    },
    {
      id: 'text-problems-3',
      title: '3. Dots for letters',
      instructions: `<p>Write a class <code>DotBook</code> with <code>add(word)</code> and <code>has(pattern)</code>. In the pattern, a dot stands for any one letter.</p>`,
      starter: py`
class DotBook:
    pass
`,
      hint: 'Walk down a trie with a set of nodes at the same time. At a letter, each node gives at most one. At a dot, each gives all its children.',
      solution: py`
class DotBook:
    def __init__(self):
        self.root = {}

    def add(self, word):
        node = self.root
        for letter in word:
            node = node.setdefault(letter, {})
        node["end"] = True

    def has(self, pattern):
        nodes = [self.root]
        for p in pattern:
            nodes = [child for n in nodes for key, child in n.items() if key != "end" and p in (key, ".")]
        return any("end" in n for n in nodes)
`,
      tests: py`
def made(*words):
    b = DotBook()
    for w in words: b.add(w)
    return b
@test("Letters and dots")
def _(): b = made("bad", "dad", "mad"); assert_equal([b.has(x) for x in ("pad", "bad", ".ad", "b..", "...", "..", "....")], [False, True, True, True, True, False, False])
@test("Empty book")
def _(): assert_equal([made().has("."), made().has("a")], [False, False])
`
    },
    {
      id: 'text-problems-4',
      title: '4. Mirror pieces',
      instructions: `<p>Write <code>longest_mirror(text)</code>: the longest piece that reads the same in both directions. In a tie, the first one. <code>O(n²)</code> is fine.</p>`,
      starter: py`
def longest_mirror(text):
    pass
`,
      hint: 'Every mirror piece has a middle: a letter, or a gap between two letters. Start at each of the 2n − 1 middles and grow to both sides.',
      solution: py`
def longest_mirror(text):
    best = ""
    for middle in range(2 * len(text) - 1):
        left = middle // 2
        right = left + middle % 2
        while left >= 0 and right < len(text) and text[left] == text[right]:
            left -= 1
            right += 1
        if right - left - 1 > len(best):
            best = text[left + 1:right]
    return best
`,
      tests: py`
test('longest_mirror("babad") gives "bab"', lambda: assert_equal(longest_mirror("babad"), "bab"))
test('longest_mirror("cbbd") gives "bb"', lambda: assert_equal(longest_mirror("cbbd"), "bb"))
test('longest_mirror("a") gives "a"', lambda: assert_equal(longest_mirror("a"), "a"))
test('longest_mirror("") gives ""', lambda: assert_equal(longest_mirror(""), ""))
test('longest_mirror("forgeeksskeegfor") gives "geeksskeeg"', lambda: assert_equal(longest_mirror("forgeeksskeegfor"), "geeksskeeg"))
`
    },
    {
      id: 'text-problems-5',
      title: '5. Can it be cut into words?',
      instructions: `<p>Write <code>can_cut(text, words)</code>: can the text be cut into words from the list? A word may be used several times. It must also be quick for <code>"a" * 200 + "b"</code>.</p>`,
      starter: py`
def can_cut(text, words):
    pass
`,
      hint: 'Keep a list: can the text be cut up to position i? From each good position, try every word.',
      solution: py`
def can_cut(text, words):
    good = [True] + [False] * len(text)
    for i in range(len(text)):
        if good[i]:
            for w in words:
                if text.startswith(w, i):
                    good[i + len(w)] = True
    return good[-1]
`,
      tests: py`
test('can_cut("applepenapple", ["apple", "pen"]) gives True', lambda: assert_equal(can_cut("applepenapple", ["apple", "pen"]), True))
test('can_cut("catsandog", ["cats", "dog", "sand", "and", "cat"]) gives False', lambda: assert_equal(can_cut("catsandog", ["cats", "dog", "sand", "and", "cat"]), False))
test('can_cut("a" * 200 + "b", ["a", "aa", "aaa"]) gives False', lambda: assert_equal(can_cut("a" * 200 + "b", ["a", "aa", "aaa"]), False))
test('can_cut("", ["a"]) gives True', lambda: assert_equal(can_cut("", ["a"]), True))
`
    }
  ],
  quiz: [
    { q: 'You search 5,000 forbidden words in one long text. What do you build?', options: ['A failure table for the text', 'A heap', 'A trie of the words, or a set of hashes for each word length'], answer: 2, explain: 'Then you go through the text once, not 5,000 times. (The trie with failure links is called Aho-Corasick.)' },
    { q: 'Which one prepares the text and not the pattern?', options: ['The suffix array', 'KMP', 'Rabin-Karp'], answer: 0, explain: 'It pays off when the same text is searched again and again.' },
    { q: 'What is shared in a trie?', options: ['The ends of the words', 'The beginnings of the words', 'Words with the same length'], answer: 1, explain: '"car" and "card" share three nodes.' }
  ],
  project: {
    id: 'text-problems-p',
    title: '6. The word grid',
    instructions: `<p>In a grid of letters, a word is a path of neighbours (up, down, left, right). No field may be used twice in one word. Write <code>grid_words(grid, words)</code>: the sorted list of the words you can find. <code>grid</code> is a list of texts. Do not search the grid once per word: put all words into a trie, and walk grid and trie together.</p>`,
    starter: py`
def grid_words(grid, words):
    pass

print(grid_words(["oaan", "etae", "ihkr", "iflv"], ["oath", "pea", "eat", "rain"]))
`,
    hint: 'walk(r, c, node): if the letter is not in node, stop. If the child has an end mark, note the word. Mark the field as used, try the four neighbours, then free it again.',
    solution: py`
def grid_words(grid, words):
    root = {}
    for w in words:
        node = root
        for letter in w:
            node = node.setdefault(letter, {})
        node["end"] = w
    found, used = set(), set()

    def walk(r, c, node):
        if not (0 <= r < len(grid) and 0 <= c < len(grid[0])) or (r, c) in used or grid[r][c] not in node:
            return
        node = node[grid[r][c]]
        if "end" in node:
            found.add(node["end"])
        used.add((r, c))
        for dr, dc in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            walk(r + dr, c + dc, node)
        used.remove((r, c))

    for r in range(len(grid)):
        for c in range(len(grid[0])):
            walk(r, c, root)
    return sorted(found)

print(grid_words(["oaan", "etae", "ihkr", "iflv"], ["oath", "pea", "eat", "rain"]))
`,
    tests: py`
test('grid_words(["oaan", "etae", "ihkr", "iflv"], ["oath", "pea", "eat", "rain"]) gives ["eat", "oath"]', lambda: assert_equal(grid_words(["oaan", "etae", "ihkr", "iflv"], ["oath", "pea", "eat", "rain"]), ["eat", "oath"]))
test('grid_words(["ab", "cd"], ["abcb", "abdc", "a"]) gives ["a", "abdc"]', lambda: assert_equal(grid_words(["ab", "cd"], ["abcb", "abdc", "a"]), ["a", "abdc"]))
test('grid_words(["a"], ["aa"]) gives []', lambda: assert_equal(grid_words(["a"], ["aa"]), []))
test('grid_words(["aaaa", "aaaa", "aaaa"], ["aaaa", "ab"] + ["a" * i + "b" for i in range(5, 9)]) gives ["aaaa"]', lambda: assert_equal(grid_words(["aaaa", "aaaa", "aaaa"], ["aaaa", "ab"] + ["a" * i + "b" for i in range(5, 9)]), ["aaaa"]))
`
  }
});
