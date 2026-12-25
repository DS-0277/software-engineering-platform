window.LESSONS.push({
  id: 'stack-queue-problems',
  title: 'Problem Set: Stacks and Queues',
  summary: 'Six problems from easy to hard. Ask each time: what is waiting, and who may leave first?',
  sections: [
    {
      heading: 'The question behind all of them',
      html: `
        <p>When you read a problem, look for something that has to <b>wait</b>. Brackets wait for their partner. Days wait for a warmer one. People wait for their turn. Then ask who leaves first: the newest (stack), the oldest (queue), or somebody at either end (deque).</p>`
    }
  ],
  exercises: [
    {
      id: 'stack-queue-problems-1',
      title: '1. Doubles cancel',
      instructions: `<p>Two equal neighbours cancel each other and disappear. Go on until nothing more can disappear: <code>"abbaca"</code> becomes <code>"ca"</code>. Write <code>cancel(text)</code>.</p>`,
      starter: py`
def cancel(text):
    pass
`,
      hint: 'If the new letter equals the last one you kept, both disappear.',
      solution: py`
def cancel(text):
    stack = []
    for c in text:
        if stack and stack[-1] == c:
            stack.pop()
        else:
            stack.append(c)
    return "".join(stack)
`,
      tests: py`
test('cancel("abbaca") gives "ca"', lambda: assert_equal(cancel("abbaca"), "ca"))
test('cancel("aa") gives ""', lambda: assert_equal(cancel("aa"), ""))
test('cancel("abc") gives "abc"', lambda: assert_equal(cancel("abc"), "abc"))
test('cancel("") gives ""', lambda: assert_equal(cancel(""), ""))
test('cancel("azxxzy") gives "ay"', lambda: assert_equal(cancel("azxxzy"), "ay"))
`
    },
    {
      id: 'stack-queue-problems-2',
      title: '2. Recent calls',
      instructions: `<p>Write a class <code>Recent</code>. <code>ping(t)</code> is called with rising times in milliseconds. It returns how many pings came in the last 3,000 ms, that is from <code>t - 3000</code> to <code>t</code>, both included.</p>`,
      starter: py`
class Recent:
    pass
`,
      hint: 'Old pings leave in the order in which they came.',
      solution: py`
from collections import deque

class Recent:
    def __init__(self):
        self.times = deque()

    def ping(self, t):
        self.times.append(t)
        while self.times[0] < t - 3000:
            self.times.popleft()
        return len(self.times)
`,
      tests: py`
@test("The example")
def _():
    r = Recent(); assert_equal([r.ping(t) for t in (1, 100, 3001, 3002)], [1, 2, 3, 3])
@test("A long break")
def _():
    r = Recent(); assert_equal([r.ping(t) for t in (0, 9000)], [1, 1])
@test("Many pings")
def _():
    from time import perf_counter
    r = Recent(); s = perf_counter()
    for t in range(30000): r.ping(t)
    assert_true(perf_counter() - s < 1, "Do not go over all old pings again.")
`
    },
    {
      id: 'stack-queue-problems-3',
      title: '3. Unpack the text',
      instructions: `<p><code>"3[a2[c]]"</code> means <code>"accaccacc"</code>: a number, and in brackets the text to repeat. Write <code>unpack(text)</code>.</p>`,
      starter: py`
def unpack(text):
    pass
`,
      hint: 'On "[" the text so far and the number have to wait. On "]" they come back: old text + number × the new text.',
      solution: py`
def unpack(text):
    stack, now, number = [], "", 0
    for c in text:
        if c.isdigit():
            number = number * 10 + int(c)
        elif c == "[":
            stack.append((now, number))
            now, number = "", 0
        elif c == "]":
            before, times = stack.pop()
            now = before + now * times
        else:
            now += c
    return now
`,
      tests: py`
test('unpack("3[a2[c]]") gives "accaccacc"', lambda: assert_equal(unpack("3[a2[c]]"), "accaccacc"))
test('unpack("abc") gives "abc"', lambda: assert_equal(unpack("abc"), "abc"))
test('unpack("2[ab]3[c]") gives "ababccc"', lambda: assert_equal(unpack("2[ab]3[c]"), "ababccc"))
test('unpack("10[a]") gives "aaaaaaaaaa"', lambda: assert_equal(unpack("10[a]"), "aaaaaaaaaa"))
test('unpack("") gives ""', lambda: assert_equal(unpack(""), ""))
`
    },
    {
      id: 'stack-queue-problems-4',
      title: '4. Colliding carts',
      instructions: `<p>Carts roll along one rail. A positive number rolls right, a negative one rolls left, and the size is its weight. All have the same speed. When two meet, the lighter one breaks. If they are equal, both break. Write <code>carts(list)</code>: what is left at the end, in order.</p>`,
      starter: py`
def carts(row):
    pass

print(carts([5, 10, -5]))
`,
      hint: 'Only a cart that rolls right can be hit by one that comes later and rolls left. Keep the survivors in order and look at the last one.',
      solution: py`
def carts(row):
    stack = []
    for c in row:
        alive = True
        while alive and c < 0 and stack and stack[-1] > 0:
            top = stack[-1]
            if top <= -c:
                stack.pop()          # the waiting cart breaks
            if top >= -c:
                alive = False        # the new cart breaks
        if alive:
            stack.append(c)
    return stack

print(carts([5, 10, -5]))
`,
      tests: py`
test('carts([5, 10, -5]) gives [5, 10]', lambda: assert_equal(carts([5, 10, -5]), [5, 10]))
test('carts([8, -8]) gives []', lambda: assert_equal(carts([8, -8]), []))
test('carts([10, 2, -5]) gives [10]', lambda: assert_equal(carts([10, 2, -5]), [10]))
test('carts([-2, -1, 1, 2]) gives [-2, -1, 1, 2]', lambda: assert_equal(carts([-2, -1, 1, 2]), [-2, -1, 1, 2]))
test('carts([1, -2, 3]) gives [-2, 3]', lambda: assert_equal(carts([1, -2, 3]), [-2, 3]))
`
    },
    {
      id: 'stack-queue-problems-5',
      title: '5. Smallest number',
      instructions: `<p>Remove <code>k</code> digits from a number so that the rest is as small as possible. The order of the digits stays. Write <code>smallest(digits, k)</code>: text in, text out, without zeros in front. Nothing left means <code>"0"</code>.</p>`,
      starter: py`
def smallest(digits, k):
    pass

print(smallest("1432219", 3))
`,
      hint: 'A digit that is followed by a smaller one should go. Keep the kept digits rising as long as you may still remove some.',
      solution: py`
def smallest(digits, k):
    stack = []
    for d in digits:
        while k and stack and stack[-1] > d:
            stack.pop()
            k -= 1
        stack.append(d)
    if k:
        stack = stack[:-k]
    return "".join(stack).lstrip("0") or "0"

print(smallest("1432219", 3))
`,
      tests: py`
test('smallest("1432219", 3) gives "1219"', lambda: assert_equal(smallest("1432219", 3), "1219"))
test('smallest("10200", 1) gives "200"', lambda: assert_equal(smallest("10200", 1), "200"))
test('smallest("10", 2) gives "0"', lambda: assert_equal(smallest("10", 2), "0"))
test('smallest("12345", 2) gives "123"', lambda: assert_equal(smallest("12345", 2), "123"))
test('smallest("9", 1) gives "0"', lambda: assert_equal(smallest("9", 1), "0"))
`
    }
  ],
  quiz: [
    { q: '"The last one opened must be closed first." What does this tell you?', options: ['Use a stack', 'Use a queue', 'Sort the brackets'], answer: 0, explain: 'Last in, first out.' },
    { q: 'Which problem needs a deque?', options: ['Undo in an editor', 'The biggest value of every window', 'Jobs of a printer'], answer: 1, explain: 'Weak candidates leave at the back and old ones at the front.' },
    { q: '"For each day, find the next warmer day." What waits, and where?', options: ['Days without an answer, on a stack with falling temperatures', 'Warm days, in a queue', 'All days, in a set'], answer: 0, explain: 'A new warm day answers those on top first.' }
  ],
  project: {
    id: 'stack-queue-problems-p',
    title: '6. The largest block',
    instructions: `<p>A grid of <code>"0"</code> and <code>"1"</code>. Write <code>largest_block(rows)</code>: the area of the largest <b>rectangle</b> that holds only <code>"1"</code>. Each row is a text. Use what you know about skylines: for every row, build the heights of the columns of ones that end there.</p>`,
    starter: py`
def largest_block(rows):
    pass

print(largest_block(["10100", "10111", "11111", "10010"]))
`,
    hint: 'heights[c] goes up by 1 when the cell is "1" and falls to 0 otherwise. For each row, find the largest rectangle under this skyline.',
    solution: py`
def largest_block(rows):
    def skyline(heights):
        best, stack = 0, []
        for i, h in enumerate(heights + [0]):
            while stack and heights[stack[-1]] >= h:
                height = heights[stack.pop()]
                left = stack[-1] + 1 if stack else 0
                best = max(best, height * (i - left))
            stack.append(i)
        return best

    best = 0
    heights = [0] * len(rows[0]) if rows else []
    for row in rows:
        heights = [h + 1 if c == "1" else 0 for h, c in zip(heights, row)]
        best = max(best, skyline(heights))
    return best

print(largest_block(["10100", "10111", "11111", "10010"]))
`,
    tests: py`
test('largest_block(["10100", "10111", "11111", "10010"]) gives 6', lambda: assert_equal(largest_block(["10100", "10111", "11111", "10010"]), 6))
test('largest_block(["0"]) gives 0', lambda: assert_equal(largest_block(["0"]), 0))
test('largest_block(["11", "11"]) gives 4', lambda: assert_equal(largest_block(["11", "11"]), 4))
test('largest_block([]) gives 0', lambda: assert_equal(largest_block([]), 0))
test('largest_block(["111"]) gives 3', lambda: assert_equal(largest_block(["111"]), 3))
`
  }
});
