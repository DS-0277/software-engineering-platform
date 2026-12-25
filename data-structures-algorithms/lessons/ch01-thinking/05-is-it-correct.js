window.LESSONS.push({
  id: 'is-it-correct',
  title: 'Is It Correct?',
  summary: 'Tests on small inputs, a fact that stays true in every round, and a slow twin that checks the fast one.',
  sections: [
    {
      heading: 'A fact that never breaks',
      html: `
        <p>A loop is easy to trust when you can name something that is true at the start of <b>every</b> round. This is called an <b>invariant</b>.</p>
        <p>For "find the biggest number" the invariant is: <code>best</code> is the biggest of all items seen so far. It is true at the start. Every round keeps it true. So at the end, when all items have been seen, <code>best</code> is the answer.</p>`
    },
    {
      heading: 'Say it with assert',
      html: `
        <p><code>assert</code> stops the program when a fact is not true. Put your invariant in the loop while you build it. Take it out when you are sure.</p>`,
      examples: [
        { code: py`
def biggest(items):
    best = items[0]
    for i in range(1, len(items)):
        assert best == max(items[:i]), f"broken before round {i}"
        if items[i] > best:
            best = items[i]
    return best

print(biggest([3, 9, 4, 12, 1]))
` }
      ]
    },
    {
      heading: 'The slow twin',
      html: `
        <p>Write the simplest version you can think of, even if it is slow. Then let both versions answer hundreds of small random questions. If they ever disagree, you have found a bug <b>and</b> a small example of it.</p>
        <p>When the first number is the biggest, <code>second</code> starts too high and nothing can push it down.</p>`,
      examples: [
        { code: py`
import random

def slow(numbers):                       # simple, surely right
    return sorted(numbers)[-2]

def clever(numbers):                     # one pass, but is it right?
    best = second = numbers[0]
    for x in numbers[1:]:
        if x > best:
            best, second = x, best
        elif x > second:
            second = x
    return second

random.seed(1)
for round in range(1000):
    numbers = [random.randint(1, 9) for _ in range(random.randint(2, 4))]
    if slow(numbers) != clever(numbers):
        print("round", round, "input", numbers)
        print("slow says", slow(numbers), "and clever says", clever(numbers))
        break
` }
      ],
      tip: 'Use very small random numbers and very short lists. Small inputs hit the strange cases more often, and a bug in three numbers is easy to understand.'
    }
  ],
  exercises: [
    {
      id: 'is-it-correct-1',
      title: 'Repair the clever one',
      instructions: `<p>Repair <code>second(numbers)</code>, which returns the second value of the list when sorted from big to small. <code>[9, 9, 4]</code> gives 9. There are always at least two numbers. Do not sort.</p>`,
      starter: py`
def second(numbers):
    best = second = numbers[0]
    for x in numbers[1:]:
        if x > best:
            best, second = x, best
        elif x > second:
            second = x
    return second

print(second([9, 4, 3]))
`,
      hint: 'Start with the first two numbers: the bigger one is best, the smaller one is second. Then loop over the rest.',
      solution: py`
def second(numbers):
    a, b = numbers[0], numbers[1]
    best, second = max(a, b), min(a, b)
    for x in numbers[2:]:
        if x > best:
            best, second = x, best
        elif x > second:
            second = x
    return second

print(second([9, 4, 3]))
`,
      tests: py`
test('second([9, 4, 3]) gives 4', lambda: assert_equal(second([9, 4, 3]), 4))
test('second([3, 9, 4]) gives 4', lambda: assert_equal(second([3, 9, 4]), 4))
test('second([9, 9, 4]) gives 9', lambda: assert_equal(second([9, 9, 4]), 9))
test('second([1, 2]) gives 1', lambda: assert_equal(second([1, 2]), 1))
test('second([-5, -9, -7]) gives -7', lambda: assert_equal(second([-5, -9, -7]), -7))
test("It does not sort", lambda: assert_true(not calls("sorted", ) and not calls("sort"), "Go over the list once instead."))
`
    },
    {
      id: 'is-it-correct-2',
      title: 'Build the twin tester',
      instructions: `<p>Write <code>find_bug(slow, fast, inputs)</code>. Call both functions with each input, and return the first input where they disagree. Return <code>None</code> if they always agree.</p>`,
      starter: py`
def find_bug(slow, fast, inputs):
    pass

print(find_bug(sum, lambda items: items[0] * len(items), [[2, 2], [1, 2], [5]]))
`,
      hint: 'Functions can be passed like any other value. Inside the loop, compare slow(x) with fast(x).',
      solution: py`
def find_bug(slow, fast, inputs):
    for x in inputs:
        if slow(x) != fast(x):
            return x
    return None

print(find_bug(sum, lambda items: items[0] * len(items), [[2, 2], [1, 2], [5]]))
`,
      tests: py`
test('find_bug(sum, lambda items: items[0] * len(items), [[2, 2], [1, 2], [5]]) gives [1, 2]', lambda: assert_equal(find_bug(sum, lambda items: items[0] * len(items), [[2, 2], [1, 2], [5]]), [1, 2]))
test('find_bug(max, lambda items: sorted(items)[-1], [[2, 1], [3]]) gives None', lambda: assert_equal(find_bug(max, lambda items: sorted(items)[-1], [[2, 1], [3]]), None))
test('find_bug(len, lambda items: 1, []) gives None', lambda: assert_equal(find_bug(len, lambda items: 1, []), None))
`
    }
  ],
  quiz: [
    { q: 'What is an invariant?', options: ['A variable that never changes', 'A fact that is true at the start of every round of a loop', 'A test with random numbers'], answer: 1, explain: 'Variables may change. The fact about them stays true.' },
    { q: 'Your fast version and your slow version disagree on <code>[2, 2, 1]</code>. What have you learned?', options: ['The slow version is wrong', 'There is a mistake, and you have a tiny input that shows it', 'Python has a bug'], answer: 1, explain: 'Usually the fast one is wrong, because the slow one is simple. Either way you can now follow three numbers by hand.' },
    { q: 'Why use short lists of small numbers for random tests?', options: ['They contain repeated values, empty cases and ties more often', 'Python cannot make long random lists', 'Long lists hide the answer'], answer: 0, explain: 'The strange cases are where bugs live.' }
  ],
  project: {
    id: 'is-it-correct-p',
    title: 'Is it really sorted?',
    instructions: `<p>Write <code>is_correct_sort(before, after)</code>. It is <code>True</code> when <code>after</code> is a correct sorted version of <code>before</code>: every item is at least as big as the one before it, and <code>after</code> holds exactly the same items, counted. Do not call <code>sorted</code> or <code>sort</code>.</p>`,
    starter: py`
def is_correct_sort(before, after):
    pass

print(is_correct_sort([3, 1, 2], [1, 2, 3]))
`,
    hint: 'Two facts must be true. Compare neighbours for the order, and compare Counter(before) with Counter(after) for the items.',
    solution: py`
from collections import Counter

def is_correct_sort(before, after):
    for i in range(1, len(after)):
        if after[i - 1] > after[i]:
            return False
    return Counter(before) == Counter(after)

print(is_correct_sort([3, 1, 2], [1, 2, 3]))
`,
    tests: py`
test('is_correct_sort([3, 1, 2], [1, 2, 3]) gives True', lambda: assert_equal(is_correct_sort([3, 1, 2], [1, 2, 3]), True))
test('is_correct_sort([3, 1, 2], [1, 3, 2]) gives False', lambda: assert_equal(is_correct_sort([3, 1, 2], [1, 3, 2]), False))
test('is_correct_sort([3, 1, 2], [1, 2, 2]) gives False', lambda: assert_equal(is_correct_sort([3, 1, 2], [1, 2, 2]), False))
test('is_correct_sort([2, 2, 1], [1, 2]) gives False', lambda: assert_equal(is_correct_sort([2, 2, 1], [1, 2]), False))
test('is_correct_sort([], []) gives True', lambda: assert_equal(is_correct_sort([], []), True))
test("It does not sort", lambda: assert_true(not calls("sorted") and not calls("sort"), "Check the two facts instead."))
`
  }
});
