window.LESSONS.push({
  id: 'merge-sort',
  title: 'Merge Sort',
  summary: 'Two sorted rows are easy to join. So split until everything is sorted, and then only join.',
  sections: [
    {
      heading: 'Join two sorted belts',
      html: `
        <p>Two belts bring parcels, each belt sorted. Look only at the two parcels at the front. The smaller one goes first. Then look at the two fronts again. After <code>n</code> steps, all is in one sorted row.</p>`
    },
    {
      heading: 'The trick',
      html: `
        <p>How do we get two sorted belts? With the same trick on each half. A row with one parcel is always sorted, and this is the base case.</p>`,
      examples: [
        { code: py`
def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:           # in a tie, left goes first
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]  # one of them is empty

def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
`, js: `
function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    result.push(left[i] <= right[j] ? left[i++] : right[j++]);
  }
  return result.concat(left.slice(i), right.slice(j));
}

function mergeSort(a) {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  return merge(mergeSort(a.slice(0, mid)), mergeSort(a.slice(mid)));
}

console.log(mergeSort([38, 27, 43, 3, 9, 82, 10]));
` }
      ]
    },
    {
      heading: 'Always the same cost',
      html: `
        <p>There are <code>log n</code> levels, and on each level all <code>n</code> items are merged once: <code>O(n log n)</code>. There is no bad luck. Sorted, reversed or random, it costs the same.</p>
        <p>The price: it needs a second list, <code>O(n)</code> memory. And one strength more: it reads the data only from front to back. So it is the method for data that does not fit into memory. Sort pieces, write them to files, and then merge the files.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Always <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you need a sure time, equal items must keep their order, linked lists, huge files</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>memory is very tight</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'merge-sort-1',
      title: 'Merge into the free places',
      instructions: `<p><code>a</code> has <code>m</code> sorted numbers and then <code>len(b)</code> free places (<code>None</code>). Write <code>merge_into(a, m, b)</code>: afterwards <code>a</code> holds all numbers sorted. No new list. Tip: work from the <b>back</b>.</p>`,
      starter: py`
def merge_into(a, m, b):
    pass
`,
      hint: 'Put the bigger of the two last items at the last free place. Then nothing is overwritten that you still need.',
      solution: py`
def merge_into(a, m, b):
    i, j, k = m - 1, len(b) - 1, len(a) - 1
    while j >= 0:
        if i >= 0 and a[i] > b[j]:
            a[k] = a[i]
            i -= 1
        else:
            a[k] = b[j]
            j -= 1
        k -= 1
`,
      tests: py`
def go(a, m, b): merge_into(a, m, b); return a
@test("Mixed")
def _(): assert_equal(go([1, 5, 9, None, None], 3, [2, 6]), [1, 2, 5, 6, 9])
@test("All new ones are smaller")
def _(): assert_equal(go([7, 8, None, None], 2, [1, 2]), [1, 2, 7, 8])
@test("One side is empty")
def _(): assert_equal([go([None], 0, [4]), go([4], 1, [])], [[4], [4]])
`
    },
    {
      id: 'merge-sort-2',
      title: 'Count inversions quickly',
      instructions: `<p>In Lesson 1 you counted the pairs in the wrong order with two loops. Write <code>count_inversions(a)</code> in <code>O(n log n)</code>. While merging: when an item from the right goes first, it jumps over <b>all</b> items that are still waiting on the left.</p>`,
      starter: py`
def count_inversions(a):
    pass

print(count_inversions([3, 1, 2]))
`,
      hint: 'Let a helper return (sorted list, count). When right[j] is taken, add len(left) - i.',
      solution: py`
def count_inversions(a):
    def sort(a):
        if len(a) <= 1:
            return a, 0
        mid = len(a) // 2
        left, x = sort(a[:mid])
        right, y = sort(a[mid:])
        out, i, j, count = [], 0, 0, x + y
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                out.append(left[i])
                i += 1
            else:
                out.append(right[j])
                j += 1
                count += len(left) - i
        return out + left[i:] + right[j:], count

    return sort(a)[1]

print(count_inversions([3, 1, 2]))
`,
      tests: py`
test('count_inversions([3, 1, 2]) gives 2', lambda: assert_equal(count_inversions([3, 1, 2]), 2))
test('count_inversions([1, 2, 3]) gives 0', lambda: assert_equal(count_inversions([1, 2, 3]), 0))
test('count_inversions([2, 2, 1]) gives 2', lambda: assert_equal(count_inversions([2, 2, 1]), 2))
test('count_inversions(list(range(20000, 0, -1))) gives 20000 * 19999 // 2', lambda: assert_equal(count_inversions(list(range(20000, 0, -1))), 20000 * 19999 // 2))
`
    }
  ],
  quiz: [
    { q: 'Why is <code>&lt;=</code> used and not <code>&lt;</code> when merging?', options: ['So that equal items keep their old order', 'It is faster', 'It avoids an error'], answer: 0, explain: 'In a tie the left one goes first, and it was first before.' },
    { q: 'How much extra memory does merge sort on an array need?', options: ['None', 'log n', 'O(n)'], answer: 2, explain: 'It writes the merged row into a second list.' },
    { q: 'You must sort a 500 GB file with 16 GB of memory. What do you do?', options: ['It is impossible', 'Sort pieces that fit, save them, and merge the files', 'Use insertion sort'], answer: 1, explain: 'Merging needs only the front of each file in memory.' }
  ],
  project: {
    id: 'merge-sort-p',
    title: 'Merge sort without recursion',
    instructions: `<p>Write <code>sort_bottom_up(a)</code>: returns a new sorted list. First see the list as rows of length 1. Merge neighbours into rows of 2, then 4, then 8, until one row is left. No recursion. Then write <code>rounds(n)</code>: how many rounds does it need for <code>n</code> items?</p>`,
    starter: py`
def sort_bottom_up(a):
    pass

def rounds(n):
    pass
`,
    hint: 'Keep a list of rows. While there is more than one, merge rows 0 and 1, 2 and 3 … A single last row goes on as it is.',
    solution: py`
def merge(left, right):
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

def sort_bottom_up(a):
    rows = [[x] for x in a]
    while len(rows) > 1:
        rows = [merge(rows[i], rows[i + 1]) if i + 1 < len(rows) else rows[i] for i in range(0, len(rows), 2)]
    return rows[0] if rows else []

def rounds(n):
    count = 0
    while n > 1:
        n = (n + 1) // 2
        count += 1
    return count
`,
    tests: py`
test('sort_bottom_up([5, 2, 9, 1, 7]) gives [1, 2, 5, 7, 9]', lambda: assert_equal(sort_bottom_up([5, 2, 9, 1, 7]), [1, 2, 5, 7, 9]))
test('sort_bottom_up([]) gives []', lambda: assert_equal(sort_bottom_up([]), []))
test('sort_bottom_up([3]) gives [3]', lambda: assert_equal(sort_bottom_up([3]), [3]))
test('[rounds(n) for n in (1, 2, 3, 8, 9)] gives [0, 1, 2, 3, 4]', lambda: assert_equal([rounds(n) for n in (1, 2, 3, 8, 9)], [0, 1, 2, 3, 4]))
def _all():
    import random
    r = random.Random(1)
    for _ in range(50):
        a = [r.randrange(30) for _ in range(r.randrange(40))]; b = a[:]; assert_equal(sort_bottom_up(a), sorted(b)); assert_equal(a, b, "The old list must not change.")
test("50 random lists", _all)
`
  }
});
