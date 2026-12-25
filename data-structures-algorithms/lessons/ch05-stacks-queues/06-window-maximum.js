window.LESSONS.push({
  id: 'window-maximum',
  title: 'Sliding Window Maximum',
  summary: 'The biggest value in every window, in one pass. A deque keeps only the candidates that still have a chance.',
  sections: [
    {
      heading: 'Who can still win?',
      html: `
        <p>A window of size k moves over the numbers. What is the biggest in each window? Looking at all k numbers each time costs <code>O(n × k)</code>.</p>
        <p>Think about who still has a chance. If a new number is bigger than one that came earlier, the earlier one will leave the window <b>sooner</b> and is <b>smaller</b>. It can never win again. Throw it out.</p>
        <p>What is left goes down from front to back. The front is always the biggest.</p>`,
      examples: [
        { code: py`
from collections import deque

def window_max(numbers, k):
    result = []
    candidates = deque()                       # positions, values go down
    for i, x in enumerate(numbers):
        while candidates and numbers[candidates[-1]] <= x:
            candidates.pop()                   # smaller and older: no chance
        candidates.append(i)
        if candidates[0] <= i - k:
            candidates.popleft()               # left the window
        if i >= k - 1:
            result.append(numbers[candidates[0]])
    return result

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))
` }
      ]
    },
    {
      heading: 'Why a deque?',
      html: `
        <p>We remove at <b>both</b> ends: weak candidates at the back, old ones at the front. That is exactly what a deque can do in <code>O(1)</code>. Each number enters once and leaves once, so the whole pass is <code>O(n)</code>, no matter how large k is.</p>`,
      tip: 'For the smallest value, turn the comparison round: throw out candidates that are bigger or equal.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Whole pass <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(k)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>biggest or smallest of every window</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the middle value of every window: use two heaps (Chapter 12)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'window-maximum-1',
      title: 'Window minimum',
      instructions: `<p>Write <code>window_min(numbers, k)</code>: the smallest value of each window of size <code>k</code>.</p>`,
      starter: py`
from collections import deque

def window_min(numbers, k):
    pass
`,
      hint: 'Copy the idea and turn the comparison round.',
      solution: py`
from collections import deque

def window_min(numbers, k):
    result, cand = [], deque()
    for i, x in enumerate(numbers):
        while cand and numbers[cand[-1]] >= x:
            cand.pop()
        cand.append(i)
        if cand[0] <= i - k:
            cand.popleft()
        if i >= k - 1:
            result.append(numbers[cand[0]])
    return result
`,
      tests: py`
test('window_min([1, 3, -1, -3, 5, 3, 6, 7], 3) gives [-1, -3, -3, -3, 3, 3]', lambda: assert_equal(window_min([1, 3, -1, -3, 5, 3, 6, 7], 3), [-1, -3, -3, -3, 3, 3]))
test('window_min([4, 2], 1) gives [4, 2]', lambda: assert_equal(window_min([4, 2], 1), [4, 2]))
test('window_min([2, 1, 3], 3) gives [1]', lambda: assert_equal(window_min([2, 1, 3], 3), [1]))
def _quick():
    from time import perf_counter
    start = perf_counter(); window_min(list(range(30000)), 10000)
    assert_true(perf_counter() - start < 1, "Do not look at the whole window each time.")
test("A window of 10,000", _quick)
`
    },
    {
      id: 'window-maximum-2',
      title: 'Calm weather',
      instructions: `<p>Write <code>longest_calm(temps, limit)</code>: the length of the longest row of neighbouring days in which the biggest and the smallest temperature differ by at most <code>limit</code>. <code>O(n)</code>.</p>`,
      starter: py`
from collections import deque

def longest_calm(temps, limit):
    pass

print(longest_calm([8, 2, 4, 7], 4))
`,
      hint: 'A growing and shrinking window with two deques: one for the biggest, one for the smallest. While the fronts differ by more than the limit, move the left side and drop fronts that are now outside.',
      solution: py`
from collections import deque

def longest_calm(temps, limit):
    high, low = deque(), deque()
    left = best = 0
    for right, t in enumerate(temps):
        while high and temps[high[-1]] <= t:
            high.pop()
        while low and temps[low[-1]] >= t:
            low.pop()
        high.append(right)
        low.append(right)
        while temps[high[0]] - temps[low[0]] > limit:
            left += 1
            if high[0] < left:
                high.popleft()
            if low[0] < left:
                low.popleft()
        best = max(best, right - left + 1)
    return best

print(longest_calm([8, 2, 4, 7], 4))
`,
      tests: py`
test('longest_calm([8, 2, 4, 7], 4) gives 2', lambda: assert_equal(longest_calm([8, 2, 4, 7], 4), 2))
test('longest_calm([10, 1, 2, 4, 7, 2], 5) gives 4', lambda: assert_equal(longest_calm([10, 1, 2, 4, 7, 2], 5), 4))
test('longest_calm([4, 2, 2, 2, 4, 4, 2, 2], 0) gives 3', lambda: assert_equal(longest_calm([4, 2, 2, 2, 4, 4, 2, 2], 0), 3))
test('longest_calm([], 3) gives 0', lambda: assert_equal(longest_calm([], 3), 0))
`
    }
  ],
  quiz: [
    { q: 'A new number is bigger than the last candidate. What happens to the candidate?', options: ['It is thrown out, because it is smaller and leaves sooner', 'It moves to the front', 'It waits'], answer: 0, explain: 'It can never be the biggest of any later window.' },
    { q: 'Where is the biggest value of the window?', options: ['At the back of the deque', 'At the front of the deque', 'Somewhere inside'], answer: 1, explain: 'The candidates go down from front to back.' },
    { q: 'How does the cost depend on the window size k?', options: ['O(n × k)', 'O(n log k)', 'Not at all: O(n)'], answer: 2, explain: 'Every number enters and leaves once.' }
  ],
  project: {
    id: 'window-maximum-p',
    title: 'Jump game',
    instructions: `<p>You stand on tile 0 and want to reach the last tile. Each tile has a score, and you may jump 1 to <code>k</code> tiles forward. Your total is the sum of all tiles you touch, including the first and the last. Write <code>best_jump(scores, k)</code>: the best possible total. <code>O(n)</code>.</p>`,
    starter: py`
from collections import deque

def best_jump(scores, k):
    pass

print(best_jump([1, -1, -2, 4, -7, 3], 2))
`,
    hint: 'best[i] = scores[i] + the biggest best among the last k tiles. That is a window maximum over the best values.',
    solution: py`
from collections import deque

def best_jump(scores, k):
    best = [scores[0]]
    cand = deque([0])
    for i in range(1, len(scores)):
        if cand[0] < i - k:
            cand.popleft()
        now = scores[i] + best[cand[0]]
        while cand and best[cand[-1]] <= now:
            cand.pop()
        best.append(now)
        cand.append(i)
    return best[-1]

print(best_jump([1, -1, -2, 4, -7, 3], 2))
`,
    tests: py`
test('best_jump([1, -1, -2, 4, -7, 3], 2) gives 7', lambda: assert_equal(best_jump([1, -1, -2, 4, -7, 3], 2), 7))
test('best_jump([5], 3) gives 5', lambda: assert_equal(best_jump([5], 3), 5))
test('best_jump([10, -5, -2, 4, 0, 3], 3) gives 17', lambda: assert_equal(best_jump([10, -5, -2, 4, 0, 3], 3), 17))
test('best_jump([1, -5, -20, 4, -1, 3, -6, -3], 2) gives 0', lambda: assert_equal(best_jump([1, -5, -20, 4, -1, 3, -6, -3], 2), 0))
`
  }
});
