window.LESSONS.push({
  id: 'simple-sorts',
  title: 'Simple Sorts',
  summary: 'Three ways that everybody understands at once. They are slow for big lists, but one of them is still used every day.',
  sections: [
    {
      heading: 'Three simple ideas',
      html: `
        <ul><li><b>Bubble sort</b>: compare neighbours and swap them when they are in the wrong order. Repeat. The biggest one moves to the end, like a bubble.</li><li><b>Selection sort</b>: find the smallest and put it first. Then find the smallest of the rest.</li><li><b>Insertion sort</b>: take the next one and push it back to its place among the ones before it. This is how you sort playing cards in your hand.</li></ul>`,
      examples: [
        { code: py`
def insertion_sort(a):
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:       # bigger ones move one place on
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a

def selection_sort(a):
    for i in range(len(a)):
        smallest = i
        for j in range(i + 1, len(a)):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a

print(insertion_sort([5, 2, 9, 1, 7]))
print(selection_sort([5, 2, 9, 1, 7]))
` }
      ]
    },
    {
      heading: 'What do they cost?',
      html: `
        <p>All three compare pairs in two nested loops: <code>O(n²)</code>. Ten times more items take a hundred times longer.</p>
        <p>But look closely at insertion sort. If the list is already nearly sorted, each item moves only a few places. Then it is close to <code>O(n)</code>. And for very short lists it is quicker than the clever sorts, because it is so simple. So real sorting programs use it for small pieces.</p>
        <p>Selection sort has one strength too: it swaps at most <code>n − 1</code> times. This helps when moving things is expensive.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Bubble and insertion: <code>O(n²), nearly sorted O(n)</code></li><li>Selection: always <code>O(n²)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>insertion sort: short or nearly sorted lists</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>more than about 50 items in random order</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'simple-sorts-1',
      title: 'Bubble sort',
      instructions: `<p>Write <code>bubble_sort(a)</code>: sorts in place and returns <b>the number of rounds</b> through the list. Stop when a round made no swap. That last round counts too.</p>`,
      starter: py`
def bubble_sort(a):
    pass

print(bubble_sort([3, 1, 2]))
`,
      hint: 'Use a flag swapped. Each round goes over the neighbours. Repeat as long as the last round swapped something.',
      solution: py`
def bubble_sort(a):
    rounds, swapped = 0, True
    while swapped:
        swapped = False
        rounds += 1
        for i in range(len(a) - rounds):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
    return rounds

print(bubble_sort([3, 1, 2]))
`,
      tests: py`
def go(a): return [bubble_sort(a), a]
@test("Three items")
def _(): assert_equal(go([3, 1, 2]), [2, [1, 2, 3]])
@test("Already sorted: one round")
def _(): assert_equal(go([1, 2, 3, 4]), [1, [1, 2, 3, 4]])
@test("Backwards")
def _(): assert_equal(go([4, 3, 2, 1]), [4, [1, 2, 3, 4]])
@test("No sorted() inside")
def _(): assert_true(not calls("sorted") and ".sort(" not in source)
`
    },
    {
      id: 'simple-sorts-2',
      title: 'Insert one',
      instructions: `<p>The list is sorted up to position <code>i - 1</code>. Write <code>insert_back(a, i)</code>: moves item <code>i</code> back to its place and returns how many items had to move on.</p>`,
      starter: py`
def insert_back(a, i):
    pass
`,
      hint: 'This is one round of insertion sort. Count the steps of the while loop.',
      solution: py`
def insert_back(a, i):
    x, j = a[i], i - 1
    while j >= 0 and a[j] > x:
        a[j + 1] = a[j]
        j -= 1
    a[j + 1] = x
    return i - 1 - j
`,
      tests: py`
def go(a, i): return [insert_back(a, i), a]
@test("It moves back two places")
def _(): assert_equal(go([2, 5, 9, 4, 1], 3), [2, [2, 4, 5, 9, 1]])
@test("It is already right")
def _(): assert_equal(go([2, 5, 9], 2), [0, [2, 5, 9]])
@test("To the very front")
def _(): assert_equal(go([2, 5, 0], 2), [2, [0, 2, 5]])
@test("Equal ones stay in order")
def _(): assert_equal(go([2, 2], 1), [0, [2, 2]])
`
    }
  ],
  quiz: [
    { q: 'Which simple sort is fast on a nearly sorted list?', options: ['Selection sort', 'Insertion sort', 'All are the same'], answer: 1, explain: 'Each item moves only a few places back. Selection sort always searches everything.' },
    { q: '1,000 items take 1 second with an O(n²) sort. How long do 10,000 take?', options: ['10 seconds', '100 seconds', '1000 seconds'], answer: 1, explain: 'Ten times more items, a hundred times more pairs.' },
    { q: 'What does selection sort do least of all?', options: ['Swap', 'Compare', 'Read'], answer: 0, explain: 'One swap for each place at most.' }
  ],
  project: {
    id: 'simple-sorts-p',
    title: 'How far from sorted?',
    instructions: `<p>An <b>inversion</b> is a pair in the wrong order. The number of inversions is exactly the number of moves that insertion sort makes. Write <code>inversions(a)</code>: count them without changing the list, with two loops. Then write <code>best_sort(a)</code>: <code>"insertion"</code> if there are at most <code>2 * len(a)</code> inversions, else <code>"merge"</code>.</p>`,
    starter: py`
def inversions(a):
    pass

def best_sort(a):
    pass

print(inversions([3, 1, 2]))
`,
    hint: 'Count all pairs i < j with a[i] > a[j].',
    solution: py`
def inversions(a):
    return sum(a[i] > a[j] for i in range(len(a)) for j in range(i + 1, len(a)))

def best_sort(a):
    return "insertion" if inversions(a) <= 2 * len(a) else "merge"

print(inversions([3, 1, 2]))
`,
    tests: py`
test('inversions([3, 1, 2]) gives 2', lambda: assert_equal(inversions([3, 1, 2]), 2))
test('inversions([1, 2, 3]) gives 0', lambda: assert_equal(inversions([1, 2, 3]), 0))
test('inversions([4, 3, 2, 1]) gives 6', lambda: assert_equal(inversions([4, 3, 2, 1]), 6))
test('inversions([2, 2]) gives 0', lambda: assert_equal(inversions([2, 2]), 0))
test('best_sort([2, 1, 3, 5, 4]) gives "insertion"', lambda: assert_equal(best_sort([2, 1, 3, 5, 4]), "insertion"))
test('best_sort(list(range(20, 0, -1))) gives "merge"', lambda: assert_equal(best_sort(list(range(20, 0, -1))), "merge"))
`
  }
});
