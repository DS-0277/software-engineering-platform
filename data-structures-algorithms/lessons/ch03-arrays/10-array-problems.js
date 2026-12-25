window.LESSONS.push({
  id: 'array-problems',
  title: 'Problem Set: Arrays',
  summary: 'Six problems from easy to hard. The title does not tell you which pattern fits. That is part of the problem.',
  sections: [
    {
      heading: 'How to work on a problem set',
      html: `
        <p>Give yourself 20 minutes for each problem before you open the hint. Say the simple way first, even if it is slow. Then ask: what do I work out again and again? Five problems wait in <b>Practice</b>. The sixth, the hardest, is the <b>Project</b>.</p>`
    },
    {
      heading: 'Signals to look for',
      html: `
        <ul><li>"Sorted" or "pair": two pointers.</li><li>"Longest", "shortest", "neighbours": sliding window.</li><li>"Sum from here to there", many times: prefix sums.</li><li>"Seen before", "how often": a set or a dictionary.</li><li>"In place": a read and a write position.</li></ul>`
    }
  ],
  exercises: [
    {
      id: 'array-problems-1',
      title: '1. Plus one',
      instructions: `<p>A number is stored as a list of digits: 129 is <code>[1, 2, 9]</code>. Write <code>plus_one(digits)</code>, which returns the digits of the next number. Do not turn the list into a number.</p>`,
      starter: py`
def plus_one(digits):
    pass
`,
      hint: 'Start at the last digit. A 9 becomes 0 and carries on to the left. Anything else goes up by 1 and you are done.',
      solution: py`
def plus_one(digits):
    digits = digits[:]
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits
`,
      tests: py`
test('plus_one([1, 2, 9]) gives [1, 3, 0]', lambda: assert_equal(plus_one([1, 2, 9]), [1, 3, 0]))
test('plus_one([9, 9]) gives [1, 0, 0]', lambda: assert_equal(plus_one([9, 9]), [1, 0, 0]))
test('plus_one([0]) gives [1]', lambda: assert_equal(plus_one([0]), [1]))
test('plus_one([4, 5]) gives [4, 6]', lambda: assert_equal(plus_one([4, 5]), [4, 6]))
`
    },
    {
      id: 'array-problems-2',
      title: '2. Squares in order',
      instructions: `<p>The list is sorted and may contain negative numbers. Return the squares, sorted, in <code>O(n)</code>: <code>squares([-4, -1, 0, 3, 10])</code> gives <code>[0, 1, 9, 16, 100]</code>.</p>`,
      starter: py`
def squares(numbers):
    pass
`,
      hint: 'The biggest square is at one of the two ends. Fill the result from the back.',
      solution: py`
def squares(numbers):
    result = [0] * len(numbers)
    left, right = 0, len(numbers) - 1
    for i in range(len(numbers) - 1, -1, -1):
        if abs(numbers[left]) > abs(numbers[right]):
            result[i] = numbers[left] ** 2
            left += 1
        else:
            result[i] = numbers[right] ** 2
            right -= 1
    return result
`,
      tests: py`
test('squares([-4, -1, 0, 3, 10]) gives [0, 1, 9, 16, 100]', lambda: assert_equal(squares([-4, -1, 0, 3, 10]), [0, 1, 9, 16, 100]))
test('squares([-3, -2]) gives [4, 9]', lambda: assert_equal(squares([-3, -2]), [4, 9]))
test('squares([]) gives []', lambda: assert_equal(squares([]), []))
test('squares([5]) gives [25]', lambda: assert_equal(squares([5]), [25]))
test("It does not sort", lambda: assert_true(not calls("sorted") and not calls("sort"), "One pass is enough."))
`
    },
    {
      id: 'array-problems-3',
      title: '3. Everything but me',
      instructions: `<p>Write <code>others(numbers)</code>: a list where place <code>i</code> holds the product of all <b>other</b> numbers. Do not divide. <code>O(n)</code>.</p>`,
      starter: py`
def others(numbers):
    pass
`,
      hint: 'The product of all others is the product of everything to the left times the product of everything to the right. One pass from each side.',
      solution: py`
def others(numbers):
    result = [1] * len(numbers)
    left = 1
    for i in range(len(numbers)):
        result[i] = left
        left *= numbers[i]
    right = 1
    for i in range(len(numbers) - 1, -1, -1):
        result[i] *= right
        right *= numbers[i]
    return result
`,
      tests: py`
test('others([1, 2, 3, 4]) gives [24, 12, 8, 6]', lambda: assert_equal(others([1, 2, 3, 4]), [24, 12, 8, 6]))
test('others([0, 4, 5]) gives [20, 0, 0]', lambda: assert_equal(others([0, 4, 5]), [20, 0, 0]))
test('others([0, 0, 2]) gives [0, 0, 0]', lambda: assert_equal(others([0, 0, 2]), [0, 0, 0]))
test('others([7, 3]) gives [3, 7]', lambda: assert_equal(others([7, 3]), [3, 7]))
test("It does not divide", lambda: assert_true(not uses("Div") and not uses("FloorDiv"), "Think of the left and the right side."))
`
    },
    {
      id: 'array-problems-4',
      title: '4. One swap away',
      instructions: `<p>A text of small letters. You may change up to <code>k</code> letters into any other letter. Write <code>longest_same(text, k)</code>: the longest row of equal letters you can make.</p>`,
      starter: py`
def longest_same(text, k):
    pass
`,
      hint: 'In a window, you must change everything except the most common letter. The window is fine while length - most common <= k.',
      solution: py`
from collections import defaultdict

def longest_same(text, k):
    counts = defaultdict(int)
    left = best = 0
    for right, c in enumerate(text):
        counts[c] += 1
        while right - left + 1 - max(counts.values()) > k:
            counts[text[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
`,
      tests: py`
test('longest_same("abab", 2) gives 4', lambda: assert_equal(longest_same("abab", 2), 4))
test('longest_same("aababba", 1) gives 4', lambda: assert_equal(longest_same("aababba", 1), 4))
test('longest_same("abc", 0) gives 1', lambda: assert_equal(longest_same("abc", 0), 1))
test('longest_same("", 3) gives 0', lambda: assert_equal(longest_same("", 3), 0))
test('longest_same("aaaa", 1) gives 4', lambda: assert_equal(longest_same("aaaa", 1), 4))
`
    },
    {
      id: 'array-problems-5',
      title: '5. Even score',
      instructions: `<p>Two players, A and B, score one after another: <code>"ABBA"</code>. Write <code>longest_even(scores)</code>: the length of the longest row of neighbours in which both scored equally often.</p>`,
      starter: py`
def longest_even(scores):
    pass
`,
      hint: 'Count A as +1 and B as -1. A part is even when the running total is the same at its start and at its end. Remember the first place where each total appeared.',
      solution: py`
def longest_even(scores):
    first = {0: -1}
    total = best = 0
    for i, s in enumerate(scores):
        total += 1 if s == "A" else -1
        if total in first:
            best = max(best, i - first[total])
        else:
            first[total] = i
    return best
`,
      tests: py`
test('longest_even("ABBA") gives 4', lambda: assert_equal(longest_even("ABBA"), 4))
test('longest_even("AAABAB") gives 4', lambda: assert_equal(longest_even("AAABAB"), 4))
test('longest_even("AAA") gives 0', lambda: assert_equal(longest_even("AAA"), 0))
test('longest_even("") gives 0', lambda: assert_equal(longest_even(""), 0))
test('longest_even("ABBBAAB") gives 6', lambda: assert_equal(longest_even("ABBBAAB"), 6))
`
    }
  ],
  quiz: [
    { q: '"Find the shortest part of the list whose sum is at least 100. All numbers are positive." Which pattern?', options: ['Prefix sums with a dictionary', 'Sliding window', 'Two pointers from both ends'], answer: 1, explain: 'A row of neighbours, "shortest", and positive numbers: the window has a clear direction.' },
    { q: '"Answer 10,000 questions about the sum between two days." Which pattern?', options: ['Prefix sums', 'Kadane', 'Dutch flag'], answer: 0, explain: 'Prepare once, then each answer is one subtraction.' },
    { q: 'You have a correct <code>O(n²)</code> solution. What is the best question to ask next?', options: ['Can I write it shorter?', 'What do I work out again and again?', 'Which library does it?'], answer: 1, explain: 'The repeated work is what a window, a running total or a dictionary removes.' }
  ],
  project: {
    id: 'array-problems-p',
    title: '6. Rain on the roofs',
    instructions: `<p><code>heights</code> are the heights of houses with width 1, side by side. After heavy rain, how much water stays between them? Write <code>rain(heights)</code> in <code>O(n)</code>. For <code>[0,1,0,2,1,0,1,3,2,1,2,1]</code> it is 6.</p>`,
    starter: py`
def rain(heights):
    pass

print(rain([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))
`,
    hint: 'Above each house the water reaches the smaller of two numbers: the highest house on its left and the highest on its right. Two pointers can keep both: always work on the side whose highest is lower.',
    solution: py`
def rain(heights):
    left, right = 0, len(heights) - 1
    high_left = high_right = water = 0
    while left < right:
        if heights[left] < heights[right]:
            high_left = max(high_left, heights[left])
            water += high_left - heights[left]
            left += 1
        else:
            high_right = max(high_right, heights[right])
            water += high_right - heights[right]
            right -= 1
    return water

print(rain([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))
`,
    tests: py`
test('rain([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]) gives 6', lambda: assert_equal(rain([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), 6))
test('rain([4, 2, 0, 3, 2, 5]) gives 9', lambda: assert_equal(rain([4, 2, 0, 3, 2, 5]), 9))
test('rain([1, 2, 3]) gives 0', lambda: assert_equal(rain([1, 2, 3]), 0))
test('rain([]) gives 0', lambda: assert_equal(rain([]), 0))
test('rain([3, 0, 3]) gives 3', lambda: assert_equal(rain([3, 0, 3]), 3))
`
  }
});
