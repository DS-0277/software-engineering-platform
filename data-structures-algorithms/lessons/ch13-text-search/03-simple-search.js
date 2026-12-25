window.LESSONS.push({
  id: 'simple-search',
  title: 'Finding Text the Simple Way',
  summary: 'Slide the word along the text and compare. It is short, and most of the time it is good enough.',
  sections: [
    {
      heading: 'Slide and compare',
      html: `
        <p>You look for a <b>pattern</b> in a <b>text</b>. Put the pattern at position 0 and compare letter by letter. At the first difference, move the pattern one place to the right and start again.</p>`,
      examples: [
        { code: py`
def find(text, pattern):
    for start in range(len(text) - len(pattern) + 1):
        i = 0
        while i < len(pattern) and text[start + i] == pattern[i]:
            i += 1
        if i == len(pattern):
            return start
    return -1

print(find("the cat sat on the mat", "sat"))
print(find("the cat sat on the mat", "dog"))
` }
      ]
    },
    {
      heading: 'How slow can it be?',
      html: `
        <p>With <code>n</code> letters of text and <code>m</code> letters of pattern there are about <code>n</code> places, and up to <code>m</code> comparisons at each. So the worst case is <code>O(n · m)</code>.</p>
        <p>In normal text the first letter is usually wrong, and you move on at once. That is nearly <code>O(n)</code>. But take the text <code>aaaaaaaaab</code> and the pattern <code>aaab</code>. Now nearly every place needs four comparisons. DNA, with only four letters, and long repeated data are closer to this bad case.</p>`,
      examples: [
        { code: py`
def comparisons(text, pattern):
    count = 0
    for start in range(len(text) - len(pattern) + 1):
        for i in range(len(pattern)):
            count += 1
            if text[start + i] != pattern[i]:
                break
    return count

story = "the postman walks down the street and brings a letter to the mayor " * 15
print(len(story), "letters of story:", comparisons(story, "mayors"))
print(1005, "letters a:", comparisons("a" * 1005, "aaaaab"))
` }
      ],
      tip: 'In Python write <code>pattern in text</code>, <code>text.find(pattern)</code> or <code>text.count(pattern)</code>. They are written in C and use much better methods than this one. Learn the simple way to understand the clever ways that follow.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Normal text about <code>O(n)</code></li><li>Worst case <code>O(n · m)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>short patterns, normal text</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>long texts with much repetition</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'simple-search-1',
      title: 'All places',
      instructions: `<p>Write <code>find_all(text, pattern)</code>: the start positions of all matches, also those that overlap. An empty pattern gives <code>[]</code>.</p>`,
      starter: py`
def find_all(text, pattern):
    pass

print(find_all("banana", "ana"))
`,
      hint: 'Compare text[i:i + m] with the pattern at each place.',
      solution: py`
def find_all(text, pattern):
    m = len(pattern)
    if m == 0:
        return []
    return [i for i in range(len(text) - m + 1) if text[i:i + m] == pattern]

print(find_all("banana", "ana"))
`,
      tests: py`
test('find_all("banana", "ana") gives [1, 3]', lambda: assert_equal(find_all("banana", "ana"), [1, 3]))
test('find_all("aaaa", "aa") gives [0, 1, 2]', lambda: assert_equal(find_all("aaaa", "aa"), [0, 1, 2]))
test('find_all("abc", "abcd") gives []', lambda: assert_equal(find_all("abc", "abcd"), []))
test('find_all("abc", "") gives []', lambda: assert_equal(find_all("abc", ""), []))
`
    },
    {
      id: 'simple-search-2',
      title: 'Any letter will do',
      instructions: `<p>In this pattern, <code>?</code> fits any one letter. Write <code>find_any(text, pattern)</code>: the first position, or <code>-1</code>.</p>`,
      starter: py`
def find_any(text, pattern):
    pass

print(find_any("the cat sat", "?at"))
`,
      hint: 'Two letters fit if they are equal or if the pattern has a ?.',
      solution: py`
def find_any(text, pattern):
    for start in range(len(text) - len(pattern) + 1):
        if all(p in ("?", text[start + i]) for i, p in enumerate(pattern)):
            return start
    return -1

print(find_any("the cat sat", "?at"))
`,
      tests: py`
test('find_any("the cat sat", "?at") gives 4', lambda: assert_equal(find_any("the cat sat", "?at"), 4))
test('find_any("the cat sat", "s?t") gives 8', lambda: assert_equal(find_any("the cat sat", "s?t"), 8))
test('find_any("abc", "????") gives -1', lambda: assert_equal(find_any("abc", "????"), -1))
test('find_any("abc", "x?") gives -1', lambda: assert_equal(find_any("abc", "x?"), -1))
test('find_any("abc", "?") gives 0', lambda: assert_equal(find_any("abc", "?"), 0))
`
    }
  ],
  quiz: [
    { q: 'Text with n letters, pattern with m letters. How many places can the pattern have?', options: ['n', 'n − m', 'n − m + 1'], answer: 2, explain: 'Text "abc", pattern "ab": the places 0 and 1.' },
    { q: 'When is the simple way slow?', options: ['When text and pattern repeat the same letters', 'When the pattern is short', 'When the text has many different letters'], answer: 0, explain: 'Then the difference comes late at each place.' },
    { q: 'What should you use in a real Python program?', options: ['Your own loop', '<code>text.find(pattern)</code> or <code>pattern in text</code>', 'A trie'], answer: 1, explain: 'They are tested, written in C and very fast.' }
  ],
  project: {
    id: 'simple-search-p',
    title: 'Rolled over',
    instructions: `<p>A text was rolled: some letters moved from the front to the back. <code>"waterbottle"</code> can become <code>"bottlewater"</code>. Write <code>rolled(a, b)</code>: the number of letters that moved from the front of <code>a</code> to the back to get <code>b</code>, as small as possible. Or <code>-1</code> if <code>b</code> is no rolled version of <code>a</code>. Can you do it with a single text search?</p>`,
    starter: py`
def rolled(a, b):
    pass

print(rolled("waterbottle", "bottlewater"))
`,
    hint: 'Write a twice, one after the other. All rolled versions are inside a + a.',
    solution: py`
def rolled(a, b):
    if len(a) != len(b):
        return -1
    return (a + a).find(b)

print(rolled("waterbottle", "bottlewater"))
`,
    tests: py`
test('rolled("waterbottle", "bottlewater") gives 5', lambda: assert_equal(rolled("waterbottle", "bottlewater"), 5))
test('rolled("abc", "abc") gives 0', lambda: assert_equal(rolled("abc", "abc"), 0))
test('rolled("abc", "acb") gives -1', lambda: assert_equal(rolled("abc", "acb"), -1))
test('rolled("abc", "abcabc") gives -1', lambda: assert_equal(rolled("abc", "abcabc"), -1))
test('rolled("", "") gives 0', lambda: assert_equal(rolled("", ""), 0))
test('rolled("abab", "baba") gives 1', lambda: assert_equal(rolled("abab", "baba"), 1))
`
  }
});
