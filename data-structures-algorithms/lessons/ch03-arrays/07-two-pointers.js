window.LESSONS.push({
  id: 'two-pointers',
  title: 'Two Pointers',
  summary: 'Two positions walk through one list. Because each only moves forward, one pass is enough.',
  sections: [
    {
      heading: 'From both ends',
      html: `
        <p>A <b>sorted</b> list, and you want two numbers with the sum 20. Trying all pairs is <code>O(n²)</code>. Put one finger on the smallest and one on the biggest.</p>
        <ul><li>Sum too small? Only a bigger small number can help. Move the left finger right.</li><li>Sum too big? Move the right finger left.</li></ul>
        <p>Every step removes one number for good. So there are at most n steps.</p>`
    },
    {
      heading: 'Write it',
      html: `
        <p>Why may we throw a number away? If the smallest plus the <b>biggest</b> is too small, then the smallest is too small with every partner. It can never be part of an answer.</p>`,
      examples: [
        { code: py`
def pair_with_sum(numbers, target):        # numbers are sorted
    left, right = 0, len(numbers) - 1
    while left < right:
        s = numbers[left] + numbers[right]
        if s == target:
            return left, right
        if s < target:
            left += 1
        else:
            right -= 1
    return None

print(pair_with_sum([2, 5, 8, 11, 12, 15, 19], 20))
` }
      ]
    },
    {
      heading: 'In the same direction',
      html: `
        <p>Two pointers can also walk the same way: one <b>reads</b>, one <b>writes</b>. The writer follows and only takes what is worth keeping. Here is how to remove doubles from a sorted list in place.</p>`,
      examples: [
        { code: py`
def unique(numbers):                       # sorted
    if not numbers:
        return 0
    write = 1
    for read in range(1, len(numbers)):
        if numbers[read] != numbers[write - 1]:
            numbers[write] = numbers[read]
            write += 1
    return write

a = [1, 1, 2, 3, 3, 3, 7]
n = unique(a)
print(a[:n])
` }
      ],
      tip: 'Think of two pointers when the list is <b>sorted</b>, when you look for a pair, or when you must work in place.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Whole search <code>O(n)</code></li><li>Sorting first, if needed <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>sorted input, pairs, palindromes, merging, working in place</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the input is not sorted and you need the original positions: use a dictionary</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'two-pointers-1',
      title: 'Merge two sorted lists',
      instructions: `<p>Write <code>merge(a, b)</code>. Both are sorted. Return one sorted list. Use one pointer in each list. Do not sort.</p>`,
      starter: py`
def merge(a, b):
    pass

print(merge([1, 4, 9], [2, 3, 10, 11]))
`,
      hint: 'While both have something left, take the smaller front item and move that pointer. Then add what is left of the other list.',
      solution: py`
def merge(a, b):
    result, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            result.append(a[i])
            i += 1
        else:
            result.append(b[j])
            j += 1
    return result + a[i:] + b[j:]

print(merge([1, 4, 9], [2, 3, 10, 11]))
`,
      tests: py`
test('merge([1, 4, 9], [2, 3, 10, 11]) gives [1, 2, 3, 4, 9, 10, 11]', lambda: assert_equal(merge([1, 4, 9], [2, 3, 10, 11]), [1, 2, 3, 4, 9, 10, 11]))
test('merge([], [1]) gives [1]', lambda: assert_equal(merge([], [1]), [1]))
test('merge([2, 2], [2]) gives [2, 2, 2]', lambda: assert_equal(merge([2, 2], [2]), [2, 2, 2]))
test('merge([], []) gives []', lambda: assert_equal(merge([], []), []))
test("It does not sort", lambda: assert_true(not calls("sorted") and not calls("sort"), "Both lists are sorted already."))
`
    },
    {
      id: 'two-pointers-2',
      title: 'The biggest water tank',
      instructions: `<p><code>walls[i]</code> is the height of a wall at position <code>i</code>. Choose two walls. The water between them reaches the lower one: the area is <code>distance × lower height</code>. Write <code>biggest_tank(walls)</code> in <code>O(n)</code>.</p>`,
      starter: py`
def biggest_tank(walls):
    pass

print(biggest_tank([1, 8, 6, 2, 5, 4, 8, 3, 7]))
`,
      hint: 'Start with the two outer walls. The lower wall limits the water, so keeping it can never help. Move the pointer at the lower wall.',
      solution: py`
def biggest_tank(walls):
    left, right, best = 0, len(walls) - 1, 0
    while left < right:
        best = max(best, (right - left) * min(walls[left], walls[right]))
        if walls[left] < walls[right]:
            left += 1
        else:
            right -= 1
    return best

print(biggest_tank([1, 8, 6, 2, 5, 4, 8, 3, 7]))
`,
      tests: py`
test('biggest_tank([1, 8, 6, 2, 5, 4, 8, 3, 7]) gives 49', lambda: assert_equal(biggest_tank([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49))
test('biggest_tank([1, 1]) gives 1', lambda: assert_equal(biggest_tank([1, 1]), 1))
test('biggest_tank([4, 3, 2, 1, 4]) gives 16', lambda: assert_equal(biggest_tank([4, 3, 2, 1, 4]), 16))
test('biggest_tank([5]) gives 0', lambda: assert_equal(biggest_tank([5]), 0))
`
    }
  ],
  quiz: [
    { q: 'Why does the pair search need a sorted list?', options: ['Then we know in which direction the sum gets bigger or smaller', 'Unsorted lists have no pairs', 'To find doubles'], answer: 0, explain: 'Without order, moving a finger tells you nothing.' },
    { q: 'The two pointers of a pair search start at both ends. How many steps at most?', options: ['<code>n²</code>', 'About <code>n</code>', '<code>log n</code>'], answer: 1, explain: 'Each step moves one pointer inwards, and they meet after at most n steps.' },
    { q: 'In read and write pointers, which one can be ahead?', options: ['The writer', 'The reader', 'Neither'], answer: 1, explain: 'The writer never passes the reader, so nothing unread is overwritten.' }
  ],
  project: {
    id: 'two-pointers-p',
    title: 'Three numbers that make zero',
    instructions: `<p>Write <code>three_sum(numbers)</code>: all different triples that add up to 0. Each triple is sorted, and the result is a sorted list of tuples without repeats. Sort first. Then fix one number and use two pointers for the other two: <code>O(n²)</code>.</p>`,
    starter: py`
def three_sum(numbers):
    pass

print(three_sum([-1, 0, 1, 2, -1, -4]))
`,
    hint: 'Skip the fixed number if it equals the one before it. After a hit, move both pointers and skip equal values, or collect the triples in a set.',
    solution: py`
def three_sum(numbers):
    a = sorted(numbers)
    found = set()
    for i in range(len(a) - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        left, right = i + 1, len(a) - 1
        while left < right:
            s = a[i] + a[left] + a[right]
            if s == 0:
                found.add((a[i], a[left], a[right]))
                left += 1
                right -= 1
            elif s < 0:
                left += 1
            else:
                right -= 1
    return sorted(found)

print(three_sum([-1, 0, 1, 2, -1, -4]))
`,
    tests: py`
test('three_sum([-1, 0, 1, 2, -1, -4]) gives [(-1, -1, 2), (-1, 0, 1)]', lambda: assert_equal(three_sum([-1, 0, 1, 2, -1, -4]), [(-1, -1, 2), (-1, 0, 1)]))
test('three_sum([0, 0, 0, 0]) gives [(0, 0, 0)]', lambda: assert_equal(three_sum([0, 0, 0, 0]), [(0, 0, 0)]))
test('three_sum([1, 2, 3]) gives []', lambda: assert_equal(three_sum([1, 2, 3]), []))
test('three_sum([]) gives []', lambda: assert_equal(three_sum([]), []))
def _quick():
    from time import perf_counter
    start = perf_counter(); three_sum(list(range(-300, 300)))
    assert_true(perf_counter() - start < 3, "Three loops inside each other are too slow here.")
test("600 numbers are no problem", _quick)
`
  }
});
