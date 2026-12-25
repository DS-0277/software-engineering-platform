window.LESSONS.push({
  id: 'sets-counting',
  title: 'Sets, Counting and Grouping',
  summary: 'Four small patterns with dictionaries and sets that turn slow programs into fast ones.',
  sections: [
    {
      heading: 'Pattern 1: have I seen it?',
      html: `
        <p>A <b>set</b> is a hash table with keys only. "Is there a double?" becomes one pass.</p>`
    },
    {
      heading: 'Pattern 2: how often?',
      html: `
        <p>Count with a dictionary: letters, words, votes. <code>Counter</code> does it for you.</p>`
    },
    {
      heading: 'Pattern 3: the missing partner',
      html: `
        <p><b>Two sum</b>: find two numbers with the sum <code>target</code> in an unsorted list. For each number you know exactly which partner you need. Do not search for it. Ask the dictionary whether it already came by.</p>
        <p>Ask <b>before</b> you add. Otherwise a number could become its own partner.</p>`,
      examples: [
        { code: py`
def two_sum(numbers, target):
    seen = {}                               # number -> position
    for i, x in enumerate(numbers):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
    return None

print(two_sum([8, 3, 11, 5, 7], 12))
`, js: `
function twoSum(numbers, target) {
  const seen = new Map();                   // number -> position
  for (const [i, x] of numbers.entries()) {
    if (seen.has(target - x)) return [seen.get(target - x), i];
    seen.set(x, i);
  }
  return null;
}

console.log(twoSum([8, 3, 11, 5, 7], 12));
` }
      ]
    },
    {
      heading: 'Pattern 4: what belongs together?',
      html: `
        <p>To group things, find a key that is <b>the same</b> for everything in one group. For anagrams, the sorted letters are such a key.</p>`,
      examples: [
        { code: py`
from collections import defaultdict

def group_anagrams(words):
    groups = defaultdict(list)
    for word in words:
        groups["".join(sorted(word))].append(word)
    return list(groups.values())

print(group_anagrams(["tea", "pen", "eat", "nep", "ate"]))
` }
      ],
      tip: 'Do you write <code>if x in some_list</code> inside a loop? Turn the list into a set first. It is the easiest speed-up there is.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>One pass <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>seen before, how often, find the partner, group</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the data is sorted already: two pointers need no memory</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'sets-counting-1',
      title: 'First letter that is alone',
      instructions: `<p>Write <code>first_single(text)</code>: the first letter that appears only once, or <code>None</code>.</p>`,
      starter: py`
def first_single(text):
    pass

print(first_single("swiss"))
`,
      hint: 'Two passes: count all letters, then go through the text again and return the first with count 1.',
      solution: py`
from collections import Counter

def first_single(text):
    counts = Counter(text)
    for c in text:
        if counts[c] == 1:
            return c
    return None

print(first_single("swiss"))
`,
      tests: py`
test('first_single("swiss") gives "w"', lambda: assert_equal(first_single("swiss"), "w"))
test('first_single("aabb") gives None', lambda: assert_equal(first_single("aabb"), None))
test('first_single("") gives None', lambda: assert_equal(first_single(""), None))
test('first_single("abcab") gives "c"', lambda: assert_equal(first_single("abcab"), "c"))
`
    },
    {
      id: 'sets-counting-2',
      title: 'Longest row of numbers',
      instructions: `<p>Write <code>longest_row(numbers)</code>: the length of the longest row of consecutive whole numbers, in any order. <code>[100, 4, 200, 1, 3, 2]</code> has 1, 2, 3, 4, so the answer is 4. <code>O(n)</code>, so no sorting.</p>`,
      starter: py`
def longest_row(numbers):
    pass

print(longest_row([100, 4, 200, 1, 3, 2]))
`,
      hint: 'Put everything in a set. Start counting only at numbers whose left neighbour is missing. So each number is counted once.',
      solution: py`
def longest_row(numbers):
    have, best = set(numbers), 0
    for x in have:
        if x - 1 not in have:
            y = x
            while y in have:
                y += 1
            best = max(best, y - x)
    return best

print(longest_row([100, 4, 200, 1, 3, 2]))
`,
      tests: py`
test('longest_row([100, 4, 200, 1, 3, 2]) gives 4', lambda: assert_equal(longest_row([100, 4, 200, 1, 3, 2]), 4))
test('longest_row([]) gives 0', lambda: assert_equal(longest_row([]), 0))
test('longest_row([5, 5, 5]) gives 1', lambda: assert_equal(longest_row([5, 5, 5]), 1))
test('longest_row([0, -1, 1]) gives 3', lambda: assert_equal(longest_row([0, -1, 1]), 3))
def _quick():
    from time import perf_counter
    s = perf_counter(); assert_equal(longest_row(list(range(30000))), 30000)
    assert_true(perf_counter() - s < 1, "Start only where a row begins.")
test("One long row is quick", _quick)
`
    }
  ],
  quiz: [
    { q: 'In two sum, why do we look before we add?', options: ['So that a number does not use itself as a partner', 'It is faster', 'The dictionary is empty at first'], answer: 0, explain: 'With target 10 and a single 5, adding first would "find" 5 + 5.' },
    { q: 'What is a good key to group anagrams?', options: ['The length of the word', 'The first letter', 'The sorted letters'], answer: 2, explain: 'All anagrams have the same sorted letters, and other words do not.' },
    { q: '<code>for x in a: if x in b: …</code> with two lists of 10,000 items is slow. What helps most?', options: ['Sorting a', '<code>b = set(b)</code> before the loop', 'A while loop'], answer: 1, explain: 'Then every question is O(1) and not O(10,000).' }
  ],
  project: {
    id: 'sets-counting-p',
    title: 'Sudoku check',
    instructions: `<p>Write <code>is_valid(board)</code>: <code>board</code> is a list of 9 texts with 9 characters each, digits or <code>.</code> for empty. It is valid when no digit appears twice in a row, in a column or in one of the nine 3 × 3 blocks. One pass with sets.</p>`,
    starter: py`
def is_valid(board):
    pass
`,
    hint: 'Put three notes into one set for every digit: ("row", r, d), ("col", c, d) and ("block", r // 3, c // 3, d). If a note is already there, it is not valid.',
    solution: py`
def is_valid(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            d = board[r][c]
            if d == ".":
                continue
            for note in (("row", r, d), ("col", c, d), ("block", r // 3, c // 3, d)):
                if note in seen:
                    return False
                seen.add(note)
    return True
`,
    tests: py`
good = ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"]
def change(r, c, d):
    b = good[:]; b[r] = b[r][:c] + d + b[r][c + 1:]; return b
@test("A good board")
def _(): assert_equal(is_valid(good), True)
@test("Twice in a row")
def _(): assert_equal(is_valid(change(0, 8, "5")), False)
@test("Twice in a column")
def _(): assert_equal(is_valid(change(8, 0, "8")), False)
@test("Twice in a block")
def _(): assert_equal(is_valid(change(1, 1, "9")), False)
@test("An empty board")
def _(): assert_equal(is_valid(["." * 9] * 9), True)
`
  }
});
