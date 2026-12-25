window.LESSONS.push({
  id: 'memory-cost',
  title: 'Memory Cost',
  summary: 'Time is not the only price. Count the extra space too, and learn when to pay with one to save the other.',
  sections: [
    {
      heading: 'Extra space',
      html: `
        <p>We count the memory that an algorithm needs <b>besides</b> its input. This is its <b>space complexity</b>.</p>
        <ul><li>A few variables: <code>O(1)</code> space, however long the list is.</li><li>A new list, set or dictionary with one entry for each item: <code>O(n)</code> space.</li><li>A table with a row and a column for each item: <code>O(n²)</code> space.</li></ul>`
    },
    {
      heading: 'In place or a new list?',
      html: `
        <p>An algorithm works <b>in place</b> when it changes the input and needs only a few extra variables. That saves memory, but the original is gone.</p>`,
      examples: [
        { code: py`
def reversed_copy(items):          # O(n) extra space, the input stays
    return items[::-1]

def reverse_in_place(items):       # O(1) extra space, the input changes
    left, right = 0, len(items) - 1
    while left < right:
        items[left], items[right] = items[right], items[left]
        left += 1
        right -= 1

parcels = [1, 2, 3, 4, 5]
print(reversed_copy(parcels), parcels)
reverse_in_place(parcels)
print(parcels)
` }
      ]
    },
    {
      heading: 'Trading memory for time',
      html: `
        <p>To find a double in a list you can compare all pairs: <code>O(n²)</code> time and <code>O(1)</code> space. Or you can remember what you have seen in a set: <code>O(n)</code> time and <code>O(n)</code> space. Most of the time memory is cheap and waiting is not, so we take the set.</p>`,
      examples: [
        { code: py`
import tracemalloc

def peak(make):
    tracemalloc.start()
    thing = make()
    size = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    return size // 1024

n = 50_000
print("sum with one variable:", peak(lambda: sum(i for i in range(n))), "KB")
print("a list of n numbers:  ", peak(lambda: [i for i in range(n)]), "KB")
print("a set of n numbers:   ", peak(lambda: {i for i in range(n)}), "KB")
` }
      ],
      tip: 'Recursive functions use memory too. Every open call waits on the call stack. Chapter 7 shows this.'
    }
  ],
  exercises: [
    {
      id: 'memory-cost-1',
      title: 'First double, with a memory',
      instructions: `<p>Write <code>first_double(items)</code>: the first item that has been seen before, or <code>None</code>. Use <code>O(n)</code> time.</p>`,
      starter: py`
def first_double(items):
    pass

print(first_double([3, 1, 4, 1, 3]))
`,
      hint: 'Keep a set of what you have seen. Ask before you add.',
      solution: py`
def first_double(items):
    seen = set()
    for item in items:
        if item in seen:
            return item
        seen.add(item)
    return None

print(first_double([3, 1, 4, 1, 3]))
`,
      tests: py`
test('first_double([3, 1, 4, 1, 3]) gives 1', lambda: assert_equal(first_double([3, 1, 4, 1, 3]), 1))
test('first_double([1, 2, 3]) gives None', lambda: assert_equal(first_double([1, 2, 3]), None))
test('first_double([]) gives None', lambda: assert_equal(first_double([]), None))
test('first_double(["b", "a", "a", "b"]) gives "a"', lambda: assert_equal(first_double(["b", "a", "a", "b"]), "a"))
`
    },
    {
      id: 'memory-cost-2',
      title: 'In place',
      instructions: `<p>Write <code>double_all(items)</code>, which doubles every number <b>in place</b> and returns nothing. The same list object must hold the new values.</p>`,
      starter: py`
def double_all(items):
    pass

numbers = [1, 2, 3]
double_all(numbers)
print(numbers)
`,
      hint: 'Write to items[i]. A line like items = [...] would only make a new list with the same name.',
      solution: py`
def double_all(items):
    for i in range(len(items)):
        items[i] *= 2

numbers = [1, 2, 3]
double_all(numbers)
print(numbers)
`,
      tests: py`
@test("The same list holds the new values")
def _():
    a = [1, 2, 3]; double_all(a); assert_equal(a, [2, 4, 6])
@test("An empty list stays empty")
def _():
    a = []; double_all(a); assert_equal(a, [])
@test("It returns nothing")
def _(): assert_equal(double_all([1]), None)
`
    }
  ],
  quiz: [
    { q: 'What does "in place" mean?', options: ['The input itself is changed, with only a few extra variables', 'The result is stored on disk', 'The function returns a copy'], answer: 0, explain: 'In place saves memory, but you lose the original order or values.' },
    { q: 'A function builds a set of all items it has seen. How much extra space?', options: ['<code>O(1)</code>', '<code>O(n)</code>', '<code>O(n²)</code>'], answer: 1, explain: 'In the worst case every item is new, so the set holds all n.' },
    { q: 'When is <code>O(n)</code> extra memory a good price?', options: ['Never', 'When n is 3', 'When it turns <code>O(n²)</code> time into <code>O(n)</code> time'], answer: 2, explain: 'Remembering things is the most common way to make a program fast.' }
  ],
  project: {
    id: 'memory-cost-p',
    title: 'Rotate without a second list',
    instructions: `<p>Write <code>rotate(items, k)</code>. Move every item <code>k</code> places to the right, in place, with <code>O(1)</code> extra space. Items that fall off the end come back at the front. The trick: reverse the whole list, then reverse the first <code>k</code>, then reverse the rest. <code>k</code> can be larger than the list.</p>`,
    starter: py`
def rotate(items, k):
    pass

a = [1, 2, 3, 4, 5]
rotate(a, 2)
print(a)
`,
    hint: 'Write a helper flip(left, right) that reverses a part in place. Use k % len(items), and leave early for an empty list.',
    solution: py`
def rotate(items, k):
    if not items:
        return
    k %= len(items)

    def flip(left, right):
        while left < right:
            items[left], items[right] = items[right], items[left]
            left += 1
            right -= 1

    flip(0, len(items) - 1)
    flip(0, k - 1)
    flip(k, len(items) - 1)

a = [1, 2, 3, 4, 5]
rotate(a, 2)
print(a)
`,
    tests: py`
def after(items, k):
    rotate(items, k); return items
@test("Two places to the right")
def _(): assert_equal(after([1, 2, 3, 4, 5], 2), [4, 5, 1, 2, 3])
@test("k larger than the list")
def _(): assert_equal(after([1, 2, 3], 4), [3, 1, 2])
@test("k = 0 changes nothing")
def _(): assert_equal(after([1, 2], 0), [1, 2])
@test("An empty list is fine")
def _(): assert_equal(after([], 3), [])
`
  }
});
