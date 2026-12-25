window.LESSONS.push({
  id: 'comparing-texts',
  title: 'Comparing Two Texts',
  summary: 'How similar are "kitten" and "sitting"? A table with one text on each side knows it.',
  sections: [
    {
      heading: 'Edit distance',
      html: `
        <p>How many changes turn one word into another? Allowed are: put a letter <b>in</b>, take a letter <b>out</b>, or <b>swap</b> one letter for another. From <code>kitten</code> to <code>sitting</code>: k → s, e → i, and a g at the end. So 3.</p>
        <ul><li><b>State</b>: the first <code>i</code> letters of <code>a</code> and the first <code>j</code> letters of <code>b</code>.</li><li><b>Meaning</b>: <code>d[i][j]</code> is the fewest changes to turn the one beginning into the other.</li><li><b>Step</b>: if the last letters are equal, nothing to do: <code>d[i − 1][j − 1]</code>. Otherwise 1 + the smallest of three:</li></ul>
        <p>  <code>d[i − 1][j]</code> (take out), <code>d[i][j − 1]</code> (put in), <code>d[i − 1][j − 1]</code> (swap).</p>
        <ul><li><b>Start</b>: from the empty text you need <code>j</code> letters: the first row is 0, 1, 2, …</li></ul>
        <p>Spell checkers and search boxes use it: "Did you mean…?" You build one in the capstones.</p>`,
      examples: [
        { code: py`
def edit_distance(a, b):
    above = list(range(len(b) + 1))
    for i, x in enumerate(a, start=1):
        row = [i]
        for j, y in enumerate(b, start=1):
            if x == y:
                row.append(above[j - 1])
            else:
                row.append(1 + min(above[j], row[j - 1], above[j - 1]))
        above = row
    return above[-1]

print(edit_distance("kitten", "sitting"), edit_distance("parcel", "parcels"), edit_distance("", "abc"))
`, js: `
function editDistance(a, b) {
  let above = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row.push(a[i - 1] === b[j - 1] ? above[j - 1]
        : 1 + Math.min(above[j], row[j - 1], above[j - 1]));
    }
    above = row;
  }
  return above.at(-1);
}

console.log(editDistance("kitten", "sitting"), editDistance("parcel", "parcels"), editDistance("", "abc"));
` }
      ]
    },
    {
      heading: 'The longest common part',
      html: `
        <p>A brother of this problem: the <b>longest common subsequence</b> (LCS). Which letters appear in both texts in the same order, perhaps with gaps? <code>ABCBDAB</code> and <code>BDCABA</code> share <code>BCBA</code>, length 4. Programs that show the difference between two files (such as <code>git diff</code>) are built on this idea.</p>
        <p>If the last letters are equal: 1 + <code>d[i − 1][j − 1]</code>. Otherwise: the bigger one of <code>d[i − 1][j]</code> and <code>d[i][j − 1]</code>.</p>`,
      examples: [
        { code: py`
def common(a, b):
    d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            d[i + 1][j + 1] = d[i][j] + 1 if x == y else max(d[i][j + 1], d[i + 1][j])
    out, i, j = [], len(a), len(b)                 # walk back
    while i and j:
        if a[i - 1] == b[j - 1]:
            out.append(a[i - 1])
            i, j = i - 1, j - 1
        elif d[i - 1][j] >= d[i][j - 1]:
            i -= 1
        else:
            j -= 1
    return "".join(reversed(out))

print(common("ABCBDAB", "BDCABA"))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(n · m) for lengths n and m</p></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>O(m) for the number, <code>O(n · m) for the way back</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>typing mistakes, differences between versions, DNA</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>two whole books: cut them into lines first</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'comparing-texts-1',
      title: 'Only one mistake',
      instructions: `<p>Write <code>one_away(a, b)</code>: do the texts differ by <b>at most one</b> change? In <code>O(n)</code>, without a table.</p>`,
      starter: py`
def one_away(a, b):
    pass
`,
      hint: 'Find the first different position. Then the rests must fit: a[i+1:] == b[i+1:] (swap), a[i+1:] == b[i:] or a[i:] == b[i+1:].',
      solution: py`
def one_away(a, b):
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    return a[i + 1:] == b[i + 1:] or a[i + 1:] == b[i:] or a[i:] == b[i + 1:]
`,
      tests: py`
test('one_away("parcel", "parsel") gives True', lambda: assert_equal(one_away("parcel", "parsel"), True))
test('one_away("parcel", "parcels") gives True', lambda: assert_equal(one_away("parcel", "parcels"), True))
test('one_away("parcel", "pacel") gives True', lambda: assert_equal(one_away("parcel", "pacel"), True))
test('one_away("parcel", "pacer") gives False', lambda: assert_equal(one_away("parcel", "pacer"), False))
test('one_away("", "") gives True', lambda: assert_equal(one_away("", ""), True))
test('one_away("", "ab") gives False', lambda: assert_equal(one_away("", "ab"), False))
test('one_away("ab", "ba") gives False', lambda: assert_equal(one_away("ab", "ba"), False))
`
    },
    {
      id: 'comparing-texts-2',
      title: 'Is it hidden inside?',
      instructions: `<p>Write <code>hidden(small, big)</code>: do the letters of <code>small</code> appear in <code>big</code> in the same order, perhaps with gaps? Then <code>how_often(small, big)</code>: in how many ways can you choose them?</p>`,
      starter: py`
def hidden(small, big):
    pass

def how_often(small, big):
    pass

print(how_often("rabbit", "rabbbit"))
`,
      hint: 'hidden needs only two pointers. For how_often: ways[j] is the number of ways to find the first j letters. For each letter of big, go through small from right to left: if equal, ways[j + 1] += ways[j].',
      solution: py`
def hidden(small, big):
    letters = iter(big)
    return all(c in letters for c in small)

def how_often(small, big):
    ways = [1] + [0] * len(small)
    for x in big:
        for j in range(len(small) - 1, -1, -1):
            if small[j] == x:
                ways[j + 1] += ways[j]
    return ways[-1]

print(how_often("rabbit", "rabbbit"))
`,
      tests: py`
test('hidden("ace", "abcde") gives True', lambda: assert_equal(hidden("ace", "abcde"), True))
test('hidden("aec", "abcde") gives False', lambda: assert_equal(hidden("aec", "abcde"), False))
test('hidden("", "x") gives True', lambda: assert_equal(hidden("", "x"), True))
test('how_often("rabbit", "rabbbit") gives 3', lambda: assert_equal(how_often("rabbit", "rabbbit"), 3))
test('how_often("bag", "babgbag") gives 5', lambda: assert_equal(how_often("bag", "babgbag"), 5))
test('how_often("a", "") gives 0', lambda: assert_equal(how_often("a", ""), 0))
test('how_often("aa", "a" * 100) gives 4950', lambda: assert_equal(how_often("aa", "a" * 100), 4950))
`
    }
  ],
  quiz: [
    { q: 'What is the edit distance between "cat" and "cut"?', options: ['0', '1', '2'], answer: 1, explain: 'One swap: a for u.' },
    { q: 'The last letters are equal. What is <code>d[i][j]</code>?', options: ['<code>d[i − 1][j − 1]</code>', '<code>1 + d[i − 1][j − 1]</code>', '0'], answer: 0, explain: 'These two letters need no change.' },
    { q: 'What does <code>git diff</code> use?', options: ['Hashes of the letters', 'Dijkstra on words', 'The longest common part of two lists of lines'], answer: 2, explain: 'What is not in the common part was taken out or put in.' }
  ],
  project: {
    id: 'comparing-texts-p',
    title: 'Show the changes',
    instructions: `<p>Write <code>changes(a, b)</code>: a list of steps that turns <code>a</code> into <code>b</code>, from left to right:</p>
      <ul><li><code>("keep", "x")</code>: the letter stays</li><li><code>("swap", "x", "y")</code>: x becomes y</li><li><code>("out", "x")</code>: x goes</li><li><code>("in", "y")</code>: y comes</li></ul>
      <p>The number of steps that are not <code>keep</code> must be the edit distance. If several lists are possible, any is right.</p>`,
    starter: py`
def changes(a, b):
    pass

print(changes("cat", "cut"))
`,
    hint: 'Fill the whole table. Walk back from the bottom right: equal letters: keep, diagonal. Otherwise find which neighbour + 1 gives this number. Turn the list round at the end. At the edge only "out" or "in" is left.',
    solution: py`
def changes(a, b):
    n, m = len(a), len(b)
    d = [[i + j if not i * j else 0 for j in range(m + 1)] for i in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d[i][j] = d[i - 1][j - 1] if a[i - 1] == b[j - 1] else 1 + min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1])
    steps, i, j = [], n, m
    while i or j:
        if i and j and a[i - 1] == b[j - 1]:
            steps.append(("keep", a[i - 1]))
            i, j = i - 1, j - 1
        elif i and j and d[i][j] == d[i - 1][j - 1] + 1:
            steps.append(("swap", a[i - 1], b[j - 1]))
            i, j = i - 1, j - 1
        elif i and d[i][j] == d[i - 1][j] + 1:
            steps.append(("out", a[i - 1]))
            i -= 1
        else:
            steps.append(("in", b[j - 1]))
            j -= 1
    return steps[::-1]

print(changes("cat", "cut"))
`,
    tests: py`
def dist(a, b):
    r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        n = [i]
        for j, y in enumerate(b, 1): n.append(r[j - 1] if x == y else 1 + min(r[j], n[j - 1], r[j - 1]))
        r = n
    return r[-1]
def check(a, b):
    s = changes(a, b)
    old = "".join(t[1] for t in s if t[0] in ("keep", "swap", "out")); new = "".join(t[-1] for t in s if t[0] in ("keep", "swap", "in"))
    assert_equal([old, new], [a, b], "The steps do not lead from the first text to the second one."); assert_equal(sum(t[0] != "keep" for t in s), dist(a, b), f"Too many changes from {a!r} to {b!r}.")
@test("One swap")
def _(): assert_equal(changes("cat", "cut"), [("keep", "c"), ("swap", "a", "u"), ("keep", "t")])
@test("Nothing to do")
def _(): assert_equal([changes("", ""), changes("a", "a")], [[], [("keep", "a")]])
@test("Many words")
def _():
    for a, b in (("kitten", "sitting"), ("", "abc"), ("abc", ""), ("parcel", "postal"), ("sunday", "saturday"), ("aaa", "aa"), ("intention", "execution")): check(a, b)
`
  }
});
