window.LESSONS.push({
  id: 'hashing-idea',
  title: 'The Idea of Hashing',
  summary: 'Turn the key into a box number. Then nobody has to search.',
  sections: [
    {
      heading: 'From key to box',
      html: `
        <p>An array finds box 5 at once, if you know the number 5. But people ask for "Ann", not for 5. So we need a small machine that turns any key into a box number. This machine is a <b>hash function</b>.</p>
        <ol><li>Work out a big whole number from the key: <code>hash("Ann")</code>.</li><li>Take the rest when you divide by the number of boxes: <code>% 8</code>.</li><li>Go straight to that box.</li></ol>
        <p>It has only one duty that must never fail: <b>the same key always gives the same number</b>.</p>`
    },
    {
      heading: 'A hash function you can check by hand',
      html: `
        <p>Why <code>× 31</code>, and not just the sum of the letters? With a plain sum, "Ann" and "nAn" would get the same number, and so would all words with the same letters.</p>`,
      examples: [
        { code: py`
def tiny_hash(text):
    total = 0
    for c in text:
        total = total * 31 + ord(c)      # every letter and its place count
    return total

for name in ("Ann", "nAn", "Ben", "Cleo"):
    h = tiny_hash(name)
    print(f"{name:5} hash {h:>9}  box {h % 8}")
` }
      ]
    },
    {
      heading: 'A good hash function',
      html: `
        <ul><li>It is <b>quick</b>. It runs for every single lookup.</li><li>It <b>spreads</b> the keys evenly over the boxes.</li><li>Similar keys, like "item1" and "item2", land in different boxes.</li></ul>
        <p>Python has <code>hash()</code> built in. For texts it uses a secret number that changes each time Python starts, so that nobody can prepare bad keys. You see why in Lesson 6.</p>`,
      tip: 'The hash functions here are for finding things quickly. Passwords need a completely different kind, which is slow on purpose. Never use these for passwords.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Find, add, remove <code>O(1) on average</code></li><li>At worst <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n), with some empty boxes</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you look things up by a key</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the keys in order, or the nearest key: use a balanced tree (Chapter 11)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'hashing-idea-1',
      title: 'Box number',
      instructions: `<p>Write <code>box(key, boxes)</code> for whole numbers: the rest of the division by the number of boxes. Then write <code>spread(keys, boxes)</code>, which returns a list with how many keys land in each box.</p>`,
      starter: py`
def box(key, boxes):
    pass

def spread(keys, boxes):
    pass

print(spread([1, 9, 17, 4], 8))
`,
      hint: 'Start spread with [0] * boxes and add 1 at box(key, boxes) for each key.',
      solution: py`
def box(key, boxes):
    return key % boxes

def spread(keys, boxes):
    counts = [0] * boxes
    for key in keys:
        counts[box(key, boxes)] += 1
    return counts

print(spread([1, 9, 17, 4], 8))
`,
      tests: py`
test('box(42, 8) gives 2', lambda: assert_equal(box(42, 8), 2))
test('spread([1, 9, 17, 4], 8) gives [0, 3, 0, 0, 1, 0, 0, 0]', lambda: assert_equal(spread([1, 9, 17, 4], 8), [0, 3, 0, 0, 1, 0, 0, 0]))
test('spread([], 3) gives [0, 0, 0]', lambda: assert_equal(spread([], 3), [0, 0, 0]))
test('sum(spread(range(100), 7)) gives 100', lambda: assert_equal(sum(spread(range(100), 7)), 100))
`
    },
    {
      id: 'hashing-idea-2',
      title: 'Hash a text',
      instructions: `<p>Write <code>text_hash(text, boxes)</code>. Start with 7. For every letter do <code>h = (h * 31 + ord(letter)) % 1000003</code>. At the end return <code>h % boxes</code>.</p>`,
      starter: py`
def text_hash(text, boxes):
    pass

print(text_hash("Ann", 8))
`,
      hint: 'ord gives the number of a letter. Keep h small with % in every round.',
      solution: py`
def text_hash(text, boxes):
    h = 7
    for c in text:
        h = (h * 31 + ord(c)) % 1000003
    return h % boxes

print(text_hash("Ann", 8))
`,
      tests: py`
test('text_hash("", 10) gives 7', lambda: assert_equal(text_hash("", 10), 7))
test('text_hash("a", 1000) gives 314', lambda: assert_equal(text_hash("a", 1000), 314))
test('text_hash("Ann", 8) == text_hash("Ann", 8) gives True', lambda: assert_equal(text_hash("Ann", 8) == text_hash("Ann", 8), True))
test('text_hash("ab", 1000003) != text_hash("ba", 1000003) gives True', lambda: assert_equal(text_hash("ab", 1000003) != text_hash("ba", 1000003), True))
`
    }
  ],
  quiz: [
    { q: 'What must a hash function always do?', options: ['Give the same number for the same key', 'Give a different number for every key', 'Sort the keys'], answer: 0, explain: 'Two different keys may share a number. One key may never have two.' },
    { q: 'Why do we take <code>% 8</code> after the hash?', options: ['To make it random', 'To get a valid box number from 0 to 7', 'To make it smaller than the key'], answer: 1, explain: 'The hash can be huge, but there are only 8 boxes.' },
    { q: 'Why is the plain sum of the letters a bad hash?', options: ['It is slow', 'It is not a number', 'Words with the same letters all land in the same box'], answer: 2, explain: '"listen" and "silent" would always collide.' }
  ],
  project: {
    id: 'hashing-idea-p',
    title: 'Which hash is better?',
    instructions: `<p>Write <code>worst_box(keys, hash_fn, boxes)</code>: how many keys are in the fullest box when each key goes to <code>hash_fn(key) % boxes</code>. Then write <code>better(keys, f, g, boxes)</code>, which returns <code>"f"</code>, <code>"g"</code> or <code>"same"</code>: the one with the smaller worst box.</p>`,
    starter: py`
def worst_box(keys, hash_fn, boxes):
    pass

def better(keys, f, g, boxes):
    pass
`,
    hint: 'Count the keys in each box and take the max. Then compare the two results.',
    solution: py`
def worst_box(keys, hash_fn, boxes):
    counts = [0] * boxes
    for key in keys:
        counts[hash_fn(key) % boxes] += 1
    return max(counts)

def better(keys, f, g, boxes):
    a, b = worst_box(keys, f, boxes), worst_box(keys, g, boxes)
    return "same" if a == b else "f" if a < b else "g"
`,
    tests: py`
def total(w): return sum(map(ord, w))
def mixed(w):
    h = 0
    for c in w: h = h * 31 + ord(c)
    return h
words = [a + b + c for a in "abcdef" for b in "abcdef" for c in "abcdef"]
@test("All keys in one box")
def _(): assert_equal(worst_box(["a", "b", "c"], lambda k: 5, 4), 3)
@test("Evenly spread")
def _(): assert_equal(worst_box(range(16), lambda k: k, 8), 2)
@test("Mixing beats adding up")
def _(): assert_equal(better(words, total, mixed, 101), "g")
@test("Same is same")
def _(): assert_equal(better([1, 2], lambda k: k, lambda k: k, 4), "same")
`
  }
});
