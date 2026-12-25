window.LESSONS.push({
  id: 'kmp',
  title: 'KMP: Never Go Back',
  summary: 'After a mismatch you already know what you have just read. So why read it again?',
  sections: [
    {
      heading: 'What you know already',
      html: `
        <p>The pattern is <code>ababc</code>. You matched <code>abab</code>, and then the text has an <code>a</code> instead of <code>c</code>. The simple way moves one place and begins again. But stop and look at what you matched: <code>abab</code>. It <b>ends</b> with <code>ab</code>, and the pattern also <b>begins</b> with <code>ab</code>. So slide the pattern until these two parts lie on each other, and go on with the same letter of the text.</p>`
    },
    {
      heading: 'The failure table',
      html: `
        <p>For each beginning of the pattern, note this number: how long is the longest part that is both a <b>real beginning and an end</b> of it?</p>
        <ul><li><code>a</code>: 0</li><li><code>ab</code>: 0</li><li><code>aba</code>: 1 (<code>a</code>)</li><li><code>abab</code>: 2 (<code>ab</code>)</li><li><code>ababc</code>: 0</li></ul>
        <p>This table depends only on the pattern. It is called the <b>failure table</b>, because you use it when a comparison fails.</p>
        <p>The name KMP comes from Knuth, Morris and Pratt, who published it in 1977.</p>`,
      examples: [
        { code: py`
def failure_table(pattern):
    table, k = [0] * len(pattern), 0
    for i in range(1, len(pattern)):
        while k and pattern[i] != pattern[k]:
            k = table[k - 1]                  # the next shorter candidate
        if pattern[i] == pattern[k]:
            k += 1
        table[i] = k
    return table

def kmp(text, pattern):
    table, k = failure_table(pattern), 0      # k letters match at the moment
    for i, letter in enumerate(text):
        while k and letter != pattern[k]:
            k = table[k - 1]
        if letter == pattern[k]:
            k += 1
        if k == len(pattern):
            return i - k + 1
    return -1

print(failure_table("ababc"))
print(kmp("abababcab", "ababc"))
` }
      ]
    },
    {
      heading: 'Why is it O(n + m)?',
      html: `
        <p>There is a <code>while</code> inside the <code>for</code>. But <code>k</code> grows by at most 1 for each letter. And each round of the <code>while</code> makes <code>k</code> smaller. It cannot fall more often than it has grown. So all rounds together are at most <code>n</code>. You know this argument from the monotonic stack in Chapter 5.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Build the table <code>O(m)</code></li><li>Search <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(m)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>streams that you cannot read twice</li><li>texts with repetition</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>a normal search in Python: use find</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'kmp-1',
      title: 'Beginning and end',
      instructions: `<p>Write <code>border(word)</code>: the longest text that is both a real beginning and an end of <code>word</code>.</p>`,
      starter: py`
def border(word):
    pass

print(border("abcab"))
`,
      hint: 'The last number of the failure table is its length. Or try all lengths from long to short.',
      solution: py`
def border(word):
    table, k = [0] * len(word), 0
    for i in range(1, len(word)):
        while k and word[i] != word[k]:
            k = table[k - 1]
        k += word[i] == word[k]
        table[i] = k
    return word[:k]

print(border("abcab"))
`,
      tests: py`
test('border("abcab") gives "ab"', lambda: assert_equal(border("abcab"), "ab"))
test('border("aaaa") gives "aaa"', lambda: assert_equal(border("aaaa"), "aaa"))
test('border("abc") gives ""', lambda: assert_equal(border("abc"), ""))
test('border("") gives ""', lambda: assert_equal(border(""), ""))
test('border("abcabcabc") gives "abcabc"', lambda: assert_equal(border("abcabcabc"), "abcabc"))
`
    },
    {
      id: 'kmp-2',
      title: 'Made of copies',
      instructions: `<p>Write <code>smallest_piece(word)</code>: the shortest text that, repeated, gives <code>word</code>. For <code>"abcabc"</code> it is <code>"abc"</code>. If nothing repeats, it is the word itself.</p>`,
      starter: py`
def smallest_piece(word):
    pass
`,
      hint: 'Let p = len(word) - table[-1]. If p divides len(word), the first p letters are the answer. Trying all lengths that divide the length is also fine.',
      solution: py`
def smallest_piece(word):
    n = len(word)
    for p in range(1, n + 1):
        if n % p == 0 and word[:p] * (n // p) == word:
            return word[:p]
    return word
`,
      tests: py`
test('smallest_piece("abcabc") gives "abc"', lambda: assert_equal(smallest_piece("abcabc"), "abc"))
test('smallest_piece("aaaa") gives "a"', lambda: assert_equal(smallest_piece("aaaa"), "a"))
test('smallest_piece("abab") gives "ab"', lambda: assert_equal(smallest_piece("abab"), "ab"))
test('smallest_piece("ababa") gives "ababa"', lambda: assert_equal(smallest_piece("ababa"), "ababa"))
test('smallest_piece("") gives ""', lambda: assert_equal(smallest_piece(""), ""))
`
    }
  ],
  quiz: [
    { q: 'What does the failure table of <code>aabaa</code> look like?', options: ['<code>[0, 0, 0, 1, 2]</code>', '<code>[0, 1, 0, 1, 2]</code>', '<code>[1, 2, 0, 1, 2]</code>'], answer: 1, explain: '"aa" begins and ends with "a", so the second number is 1. The whole word begins and ends with "aa".' },
    { q: 'What does KMP do after a mismatch?', options: ['It starts again one place to the right', 'It reads the text backwards', 'It keeps the text position and moves to a shorter matching part of the pattern'], answer: 2, explain: 'The pointer in the text never goes back.' },
    { q: 'Why is KMP good for a stream of data?', options: ['It reads each letter only once', 'It needs no memory', 'It sorts the letters'], answer: 0, explain: 'It does not need old letters again. Only the table and one number are kept.' }
  ],
  project: {
    id: 'kmp-p',
    title: 'The shortest mirror word',
    instructions: `<p>You may add letters <b>in front of</b> a text. Write <code>make_mirror(text)</code>: the shortest text that reads the same in both directions. <code>"aacecaaa"</code> becomes <code>"aaacecaaa"</code>. It must also be quick for 50,000 letters.</p>`,
    starter: py`
def make_mirror(text):
    pass

print(make_mirror("abcd"))
`,
    hint: 'Find the longest beginning that is already a mirror word. It is the last number of the failure table of text + "|" + reversed text. The rest, reversed, goes in front.',
    solution: py`
def make_mirror(text):
    s = text + "|" + text[::-1]
    table, k = [0] * len(s), 0
    for i in range(1, len(s)):
        while k and s[i] != s[k]:
            k = table[k - 1]
        k += s[i] == s[k]
        table[i] = k
    return text[k:][::-1] + text

print(make_mirror("abcd"))
`,
    tests: py`
test('make_mirror("abcd") gives "dcbabcd"', lambda: assert_equal(make_mirror("abcd"), "dcbabcd"))
test('make_mirror("aacecaaa") gives "aaacecaaa"', lambda: assert_equal(make_mirror("aacecaaa"), "aaacecaaa"))
test('make_mirror("level") gives "level"', lambda: assert_equal(make_mirror("level"), "level"))
test('make_mirror("") gives ""', lambda: assert_equal(make_mirror(""), ""))
test('make_mirror("a" * 50000 + "b") == "b" + "a" * 50000 + "b" gives True', lambda: assert_equal(make_mirror("a" * 50000 + "b") == "b" + "a" * 50000 + "b", True))
`
  }
});
