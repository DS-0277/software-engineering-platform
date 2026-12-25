window.LESSONS.push({
  id: 'rolling-hashes',
  title: 'Rolling Hashes',
  summary: 'Compare one number instead of a whole word. And when the window moves, change the number just a little.',
  sections: [
    {
      heading: 'A number for each window',
      html: `
        <p>Turn the pattern into a number, its <b>hash</b>. Then slide a window over the text and compute the hash of each window. Different hashes mean: surely different. Only if the hashes are equal, compare the letters.</p>
        <p>But computing a hash needs <code>m</code> steps. Doing that for each window would win nothing. So use a hash that can <b>roll</b>.</p>`
    },
    {
      heading: 'Like a number with digits',
      html: `
        <p>Read the letters as digits of a big number. Take <code>314</code> in the text <code>31459</code>. The next window is <code>145</code>. How do you get from one to the other?</p>
        <ol><li>Take away the first digit: <code>314 − 3 · 100 = 14</code></li><li>Move everything one place: <code>14 · 10 = 140</code></li><li>Add the new digit: <code>140 + 5 = 145</code></li></ol>
        <p>Three steps, however long the window is.</p>
        <p>The numbers would become huge, so keep only the remainder after dividing by a big prime number, <code>MOD</code>. You read more about remainders in Chapter 19.</p>`,
      examples: [
        { code: py`
BASE, MOD = 256, 1_000_000_007

def rabin_karp(text, pattern):
    m = len(pattern)
    if m > len(text):
        return -1
    high = pow(BASE, m - 1, MOD)                # the value of the first place
    want = have = 0
    for i in range(m):
        want = (want * BASE + ord(pattern[i])) % MOD
        have = (have * BASE + ord(text[i])) % MOD
    for start in range(len(text) - m + 1):
        if have == want and text[start:start + m] == pattern:    # check: hashes can lie
            return start
        if start + m < len(text):
            have = ((have - ord(text[start]) * high) * BASE + ord(text[start + m])) % MOD
    return -1

print(rabin_karp("the cat sat on the mat", "sat"))
` }
      ]
    },
    {
      heading: 'Two texts, one hash',
      html: `
        <p>Because of the remainder, two different texts can get the same number. So a match must be checked. With a big prime this happens very rarely. Then the whole search is <code>O(n + m)</code> on average. This method is called <b>Rabin-Karp</b>.</p>
        <p>Its real strength is looking for <b>many patterns of the same length at once</b>: put their hashes into a set.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Move the window <code>O(1)</code></li><li>Search <code>O(n + m) on average, O(n · m) at worst</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><ul><li>many patterns with the same length</li><li>finding copied passages</li></ul></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>one short pattern: use find</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'rolling-hashes-1',
      title: 'Roll by hand',
      instructions: `<p>Write <code>roll(number, digits, old, new)</code>: <code>number</code> has <code>digits</code> digits. The first digit <code>old</code> goes, the digit <code>new</code> is added at the end.</p>`,
      starter: py`
def roll(number, digits, old, new):
    pass

print(roll(314, 3, 3, 5))
`,
      hint: '(number - old * 10 ** (digits - 1)) * 10 + new',
      solution: py`
def roll(number, digits, old, new):
    return (number - old * 10 ** (digits - 1)) * 10 + new

print(roll(314, 3, 3, 5))
`,
      tests: py`
test('roll(314, 3, 3, 5) gives 145', lambda: assert_equal(roll(314, 3, 3, 5), 145))
test('roll(90, 2, 9, 7) gives 7', lambda: assert_equal(roll(90, 2, 9, 7), 7))
test('roll(5, 1, 5, 8) gives 8', lambda: assert_equal(roll(5, 1, 5, 8), 8))
test('roll(1111, 4, 1, 1) gives 1111', lambda: assert_equal(roll(1111, 4, 1, 1), 1111))
`
    },
    {
      id: 'rolling-hashes-2',
      title: 'Passages that appear twice',
      instructions: `<p>Write <code>repeated(text, m)</code>: the sorted list of all different pieces with <code>m</code> letters that appear <b>at least twice</b> in the text (they may overlap).</p>`,
      starter: py`
def repeated(text, m):
    pass

print(repeated("AAAAACCCCCAAAAACCCCC", 10))
`,
      hint: 'Slide a window and count pieces in a dictionary. For very long pieces you would store rolling hashes instead of the pieces.',
      solution: py`
def repeated(text, m):
    seen, twice = set(), set()
    for i in range(len(text) - m + 1):
        piece = text[i:i + m]
        if piece in seen:
            twice.add(piece)
        seen.add(piece)
    return sorted(twice)

print(repeated("AAAAACCCCCAAAAACCCCC", 10))
`,
      tests: py`
test('repeated("AAAAACCCCCAAAAACCCCC", 10) gives ["AAAAACCCCC"]', lambda: assert_equal(repeated("AAAAACCCCCAAAAACCCCC", 10), ["AAAAACCCCC"]))
test('repeated("banana", 2) gives ["an", "na"]', lambda: assert_equal(repeated("banana", 2), ["an", "na"]))
test('repeated("aaaa", 3) gives ["aaa"]', lambda: assert_equal(repeated("aaaa", 3), ["aaa"]))
test('repeated("abc", 2) gives []', lambda: assert_equal(repeated("abc", 2), []))
test('repeated("ab", 5) gives []', lambda: assert_equal(repeated("ab", 5), []))
`
    }
  ],
  quiz: [
    { q: 'What does it cost to move the window one place?', options: ['The same few steps, however long the window is', 'As many steps as the window has letters', '<code>O(log m)</code>'], answer: 0, explain: 'One letter leaves, one comes in, the rest is a multiplication.' },
    { q: 'The hashes are equal. What now?', options: ['The texts are surely equal', 'Compare the letters to be sure', 'Change the prime number'], answer: 1, explain: 'Two different texts can have the same hash.' },
    { q: 'When is Rabin-Karp the best choice?', options: ['For one short word in a normal text', 'When memory is full', 'When you look for 1000 patterns of the same length at once'], answer: 2, explain: 'One window, one hash, one look into a set.' }
  ],
  project: {
    id: 'rolling-hashes-p',
    title: 'The copy detector',
    instructions: `<p>A teacher compares two essays. Write <code>longest_copy(a, b)</code>: the longest piece of text that appears in both. In a tie, take the one that starts first in <code>a</code>. Trick: if a common piece with length <code>L</code> exists, then one with length <code>L − 1</code> exists too. So use <b>binary search on the length</b> (Chapter 8), and test one length with a set of hashes or pieces.</p>`,
    starter: py`
def longest_copy(a, b):
    pass

print(longest_copy("we eat green apples", "they eat green pears"))
`,
    hint: 'common(L): put all pieces of b with length L into a set, then return the first piece of a that is in it, or None.',
    solution: py`
def longest_copy(a, b):
    def common(length):
        pieces = {b[i:i + length] for i in range(len(b) - length + 1)}
        for i in range(len(a) - length + 1):
            if a[i:i + length] in pieces:
                return a[i:i + length]
        return None
    lo, hi, best = 1, min(len(a), len(b)), ""
    while lo <= hi:
        mid = (lo + hi) // 2
        found = common(mid)
        if found is None:
            hi = mid - 1
        else:
            best, lo = found, mid + 1
    return best

print(longest_copy("we eat green apples", "they eat green pears"))
`,
    tests: py`
@test("The essays")
def _(): assert_equal(longest_copy("we eat green apples", "they eat green pears"), " eat green ")
@test("Nothing in common")
def _(): assert_equal([longest_copy("abc", "xyz"), longest_copy("", "a")], ["", ""])
@test("A tie")
def _(): assert_equal(longest_copy("cdab", "abcd"), "cd")
@test("One inside the other")
def _(): assert_equal(longest_copy("sat", "the cat sat down"), "sat")
@test("Long texts")
def _():
    import random
    from time import perf_counter
    r = random.Random(1); x = "".join(r.choice("abcd") for _ in range(4000)); s = perf_counter()
    assert_equal(longest_copy(x[:2000] + "z" + "HELLO WORLD, " * 9, "HELLO WORLD, " * 9 + "y" + x[2000:]), "HELLO WORLD, " * 9)
    assert_true(perf_counter() - s < 3, "Too slow. Search the length with binary search.")
`
  }
});
