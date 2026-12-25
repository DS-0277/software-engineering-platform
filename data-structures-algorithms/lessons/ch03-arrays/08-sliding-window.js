window.LESSONS.push({
  id: 'sliding-window',
  title: 'Sliding Window',
  summary: 'Look at a part of the list through a window. Move the window and update the answer, instead of counting again.',
  sections: [
    {
      heading: 'A window of fixed size',
      html: `
        <p>What is the best sum of three neighbours? Adding three numbers at every place is fine, but with a window of 10,000 it is slow. When the window moves one place, only <b>one</b> item comes in and <b>one</b> goes out.</p>`,
      examples: [
        { code: py`
def best_sum(numbers, k):
    now = best = sum(numbers[:k])
    for i in range(k, len(numbers)):
        now += numbers[i] - numbers[i - k]     # one in, one out
        best = max(best, now)
    return best

print(best_sum([2, 1, 5, 1, 3, 2], 3))
` }
      ]
    },
    {
      heading: 'A window that grows and shrinks',
      html: `
        <p>What is the longest part of a text without a repeated letter? Now the size is not fixed. Use this plan for every such problem:</p>
        <ol><li>Move the right side one step. Add the new item.</li><li>While the window breaks the rule, move the left side and take items out.</li><li>Now the window is fine again. Is it the best so far?</li></ol>
        <p>There is a loop inside a loop, but it is still <code>O(n)</code>. The left side only moves forward, so over the whole run it moves at most n times. That is an amortized argument.</p>`,
      examples: [
        { code: py`
def longest_unique(text):
    inside = set()
    left = best = 0
    for right, c in enumerate(text):
        while c in inside:              # the rule is broken: shrink
            inside.remove(text[left])
            left += 1
        inside.add(c)
        best = max(best, right - left + 1)
    return best

for word in ("abcabcbb", "bbbb", "pwwkew", ""):
    print(repr(word), longest_unique(word))
` }
      ],
      tip: 'Look for the words "longest", "shortest" or "how many" together with "part of the list, side by side". That is a sliding window.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Whole pass <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(size of the window) at most</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the best or longest row of neighbours that keeps a rule</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the numbers can be negative and the rule is about a sum: use prefix sums with a dictionary</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'sliding-window-1',
      title: 'Shortest part with enough sum',
      instructions: `<p>All numbers are positive. Write <code>shortest(numbers, target)</code>: the length of the shortest part whose sum is at least <code>target</code>. Return 0 if there is none.</p>`,
      starter: py`
def shortest(numbers, target):
    pass

print(shortest([2, 3, 1, 2, 4, 3], 7))
`,
      hint: 'Add the right item. While the sum is big enough, note the length and take the left item out.',
      solution: py`
def shortest(numbers, target):
    left = now = 0
    best = len(numbers) + 1
    for right, x in enumerate(numbers):
        now += x
        while now >= target:
            best = min(best, right - left + 1)
            now -= numbers[left]
            left += 1
    return best if best <= len(numbers) else 0

print(shortest([2, 3, 1, 2, 4, 3], 7))
`,
      tests: py`
test('shortest([2, 3, 1, 2, 4, 3], 7) gives 2', lambda: assert_equal(shortest([2, 3, 1, 2, 4, 3], 7), 2))
test('shortest([1, 1, 1], 5) gives 0', lambda: assert_equal(shortest([1, 1, 1], 5), 0))
test('shortest([9], 7) gives 1', lambda: assert_equal(shortest([9], 7), 1))
test('shortest([1, 2, 3, 4], 10) gives 4', lambda: assert_equal(shortest([1, 2, 3, 4], 10), 4))
test('shortest([], 1) gives 0', lambda: assert_equal(shortest([], 1), 0))
`
    },
    {
      id: 'sliding-window-2',
      title: 'Two kinds of fruit',
      instructions: `<p>You walk past a row of trees. You have two baskets, and each basket holds only one kind. Write <code>most_fruit(trees)</code>: the length of the longest row of neighbours with at most two different kinds.</p>`,
      starter: py`
def most_fruit(trees):
    pass

print(most_fruit([1, 2, 3, 2, 2]))
`,
      hint: 'Keep a dictionary with how often each kind is in the window. While it has more than two keys, take out the left tree, and delete its key when the count is 0.',
      solution: py`
def most_fruit(trees):
    counts, left, best = {}, 0, 0
    for right, kind in enumerate(trees):
        counts[kind] = counts.get(kind, 0) + 1
        while len(counts) > 2:
            out = trees[left]
            counts[out] -= 1
            if counts[out] == 0:
                del counts[out]
            left += 1
        best = max(best, right - left + 1)
    return best

print(most_fruit([1, 2, 3, 2, 2]))
`,
      tests: py`
test('most_fruit([1, 2, 3, 2, 2]) gives 4', lambda: assert_equal(most_fruit([1, 2, 3, 2, 2]), 4))
test('most_fruit([1, 2, 1]) gives 3', lambda: assert_equal(most_fruit([1, 2, 1]), 3))
test('most_fruit([3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]) gives 5', lambda: assert_equal(most_fruit([3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]), 5))
test('most_fruit([]) gives 0', lambda: assert_equal(most_fruit([]), 0))
`
    }
  ],
  quiz: [
    { q: 'A window of size 100 moves one place. How many items change?', options: ['One goes in and one goes out', 'All 100', '50'], answer: 0, explain: 'That is the whole point: update, do not count again.' },
    { q: 'Why is the growing and shrinking window <code>O(n)</code>, although a loop stands in a loop?', options: ['The inner loop never runs', 'Each item enters once and leaves at most once', 'Because sets are used'], answer: 1, explain: 'Right and left both only move forward.' },
    { q: 'When does the "shrink while the sum is too big" plan fail?', options: ['When there are many numbers', 'When the window is small', 'When some numbers are negative'], answer: 2, explain: 'Then taking an item out can make the sum bigger, and the plan has no clear direction.' }
  ],
  project: {
    id: 'sliding-window-p',
    title: 'The smallest window with all letters',
    instructions: `<p>Write <code>smallest_window(text, needed)</code>: the shortest part of <code>text</code> that contains every letter of <code>needed</code>, as often as it appears there. If there are several, return the first. Return <code>""</code> if there is none. <code>O(n)</code>.</p>`,
    starter: py`
def smallest_window(text, needed):
    pass

print(smallest_window("ADOBECODEBANC", "ABC"))
`,
    hint: 'Count what is still missing. When the right side brings a needed letter, missing goes down. While nothing is missing, note the window and move the left side.',
    solution: py`
from collections import Counter

def smallest_window(text, needed):
    if not needed:
        return ""
    need = Counter(needed)
    missing = len(needed)
    best, left = "", 0
    for right, c in enumerate(text):
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            part = right - left + 1
            if not best or part < len(best):
                best = text[left:right + 1]
            need[text[left]] += 1
            if need[text[left]] > 0:
                missing += 1
            left += 1
    return best

print(smallest_window("ADOBECODEBANC", "ABC"))
`,
    tests: py`
test('smallest_window("ADOBECODEBANC", "ABC") gives "BANC"', lambda: assert_equal(smallest_window("ADOBECODEBANC", "ABC"), "BANC"))
test('smallest_window("a", "a") gives "a"', lambda: assert_equal(smallest_window("a", "a"), "a"))
test('smallest_window("a", "aa") gives ""', lambda: assert_equal(smallest_window("a", "aa"), ""))
test('smallest_window("abab", "ba") gives "ab"', lambda: assert_equal(smallest_window("abab", "ba"), "ab"))
test('smallest_window("xaaby", "aab") gives "aab"', lambda: assert_equal(smallest_window("xaaby", "aab"), "aab"))
`
  }
});
