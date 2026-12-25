window.LESSONS.push({
  id: 'suffix-arrays',
  title: 'Suffix Arrays',
  summary: 'Sort all endings of a text once. Then find any word in it with binary search.',
  sections: [
    {
      heading: 'The other way round',
      html: `
        <p>KMP prepares the <b>pattern</b>. But what if the text stays the same, and thousands of people search in it? Think of a book or the DNA of a plant. Then prepare the <b>text</b>.</p>
        <p>Every word inside a text is the beginning of some <b>suffix</b>. A suffix is the rest of the text from one position to the end. So sort all suffixes. All those that begin with your word now stand side by side, like names in a phone book.</p>
        <p>You store only the positions, not the suffixes. That is the <b>suffix array</b>.</p>`,
      examples: [
        { code: py`
def suffix_array(text):
    return sorted(range(len(text)), key=lambda i: text[i:])

def find_all(text, sa, word):
    lo, hi = 0, len(sa)
    while lo < hi:                                      # the first suffix >= word
        mid = (lo + hi) // 2
        if text[sa[mid]:sa[mid] + len(word)] < word:
            lo = mid + 1
        else:
            hi = mid
    out = []
    while lo < len(sa) and text[sa[lo]:sa[lo] + len(word)] == word:
        out.append(sa[lo])
        lo += 1
    return sorted(out)

text = "banana"
sa = suffix_array(text)
for i in sa:
    print(i, text[i:])
print(find_all(text, sa, "ana"))
` }
      ]
    },
    {
      heading: 'What does it cost?',
      html: `
        <p>A search takes <code>O(m log n)</code>: <code>log n</code> steps of binary search, each comparing at most <code>m</code> letters.</p>
        <p>Building it this simple way can take <code>O(n² log n)</code>, because comparing two suffixes may take <code>n</code> steps, and the keys need a lot of memory. For big texts there are better methods. The project below builds one in <code>O(n log² n)</code>. The best ones need only <code>O(n)</code>.</p>`
    },
    {
      heading: 'Neighbours are similar',
      html: `
        <p>In the sorted list, compare each suffix with the one above it. How many letters are the same at the beginning? This is the <b>LCP</b> (longest common prefix). The biggest LCP tells you the longest piece that appears twice in the text.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Build simply <code>O(n² log n)</code></li><li>Build well <code>O(n log n) or O(n)</code></li><li>Search <code>O(m log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>one big fixed text, many searches</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the text changes often, or you search only once</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'suffix-arrays-1',
      title: 'Neighbours',
      instructions: `<p>Write <code>lcp(a, b)</code>: how many letters at the beginning of both texts are the same. Then <code>lcp_list(text, sa)</code>: for each place in the suffix array the LCP with the suffix before it. The first one is 0.</p>`,
      starter: py`
def lcp(a, b):
    pass

def lcp_list(text, sa):
    pass
`,
      hint: 'Count while the letters at position i are equal. Then compare text[sa[k - 1]:] with text[sa[k]:].',
      solution: py`
def lcp(a, b):
    n = 0
    while n < min(len(a), len(b)) and a[n] == b[n]:
        n += 1
    return n

def lcp_list(text, sa):
    return [0 if k == 0 else lcp(text[sa[k - 1]:], text[sa[k]:]) for k in range(len(sa))]
`,
      tests: py`
test('lcp("anana", "ana") gives 3', lambda: assert_equal(lcp("anana", "ana"), 3))
test('lcp("abc", "xbc") gives 0', lambda: assert_equal(lcp("abc", "xbc"), 0))
test('lcp_list("banana", [5, 3, 1, 0, 4, 2]) gives [0, 1, 3, 0, 0, 2]', lambda: assert_equal(lcp_list("banana", [5, 3, 1, 0, 4, 2]), [0, 1, 3, 0, 0, 2]))
test('lcp_list("", []) gives []', lambda: assert_equal(lcp_list("", []), []))
`
    },
    {
      id: 'suffix-arrays-2',
      title: 'The longest piece that repeats',
      instructions: `<p>Write <code>longest_repeat(text)</code>: the longest piece that appears at least twice (the two may overlap). In a tie, the first in the alphabet. If nothing repeats: <code>""</code>.</p>`,
      starter: py`
def longest_repeat(text):
    pass

print(longest_repeat("banana"))
`,
      hint: 'Sort the suffixes, compare neighbours, and keep the longest common beginning.',
      solution: py`
def longest_repeat(text):
    suffixes = sorted(text[i:] for i in range(len(text)))
    best = ""
    for a, b in zip(suffixes, suffixes[1:]):
        n = 0
        while n < min(len(a), len(b)) and a[n] == b[n]:
            n += 1
        if n > len(best):
            best = a[:n]
    return best

print(longest_repeat("banana"))
`,
      tests: py`
test('longest_repeat("banana") gives "ana"', lambda: assert_equal(longest_repeat("banana"), "ana"))
test('longest_repeat("abcd") gives ""', lambda: assert_equal(longest_repeat("abcd"), ""))
test('longest_repeat("aaaa") gives "aaa"', lambda: assert_equal(longest_repeat("aaaa"), "aaa"))
test('longest_repeat("abxab") gives "ab"', lambda: assert_equal(longest_repeat("abxab"), "ab"))
test('longest_repeat("") gives ""', lambda: assert_equal(longest_repeat(""), ""))
`
    }
  ],
  quiz: [
    { q: 'What does a suffix array store?', options: ['All suffixes as texts', 'The start positions of the suffixes, in sorted order', 'The words of the text'], answer: 1, explain: 'For "banana": 5, 3, 1, 0, 4, 2.' },
    { q: 'Why can you find a word with binary search?', options: ['All suffixes that begin with the word stand side by side in the sorted order', 'The text itself is sorted', 'Every word appears only once'], answer: 0, explain: 'A piece of the text is always the beginning of a suffix.' },
    { q: 'You search only once in a text. What do you do?', options: ['Build a suffix array', 'Build a trie', 'Just search it directly'], answer: 2, explain: 'Preparing pays off only if you ask many times.' }
  ],
  project: {
    id: 'suffix-arrays-p',
    title: 'Build it by doubling',
    instructions: `<p>Sort the suffixes without comparing long texts. First give each position a <b>rank</b> by its first letter. Then sort by the first 2 letters: the pair (own rank, rank of the position one further). Then by 4, 8, 16… letters. Each round uses the ranks of the round before. Write <code>suffix_array(text)</code> this way. The test has 20,000 letters <code>a</code>. There, comparing whole suffixes is far too slow.</p>`,
    starter: py`
def suffix_array(text):
    pass

print(suffix_array("banana"))
`,
    hint: 'rank = [ord(c) for c in text], k = 1. The key of i is (rank[i], rank[i + k] or -1 if there is none). Sort, give new ranks (equal keys, equal rank), k *= 2. Stop when all ranks are different.',
    solution: py`
def suffix_array(text):
    n = len(text)
    rank, order, k = [ord(c) for c in text], list(range(n)), 1
    while n:
        keys = [(rank[i], rank[i + k] if i + k < n else -1) for i in range(n)]
        order.sort(key=keys.__getitem__)
        new, r = [0] * n, 0
        for a, b in zip(order, order[1:]):
            r += keys[a] != keys[b]
            new[b] = r
        rank = new
        if r == n - 1:
            break
        k *= 2
    return order

print(suffix_array("banana"))
`,
    tests: py`
test('suffix_array("banana") gives [5, 3, 1, 0, 4, 2]', lambda: assert_equal(suffix_array("banana"), [5, 3, 1, 0, 4, 2]))
test('suffix_array("a") gives [0]', lambda: assert_equal(suffix_array("a"), [0]))
test('suffix_array("") gives []', lambda: assert_equal(suffix_array(""), []))
test('suffix_array("mississippi") gives [10, 7, 4, 1, 0, 9, 8, 6, 3, 5, 2]', lambda: assert_equal(suffix_array("mississippi"), [10, 7, 4, 1, 0, 9, 8, 6, 3, 5, 2]))
test('suffix_array("a" * 20000)[:3] gives [19999, 19998, 19997]', lambda: assert_equal(suffix_array("a" * 20000)[:3], [19999, 19998, 19997]))
`
  }
});
