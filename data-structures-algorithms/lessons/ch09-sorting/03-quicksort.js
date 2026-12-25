window.LESSONS.push({
  id: 'quicksort',
  title: 'Quicksort',
  summary: 'Choose one parcel. Smaller ones to the left, bigger ones to the right. Repeat on both sides.',
  sections: [
    {
      heading: 'The gate',
      html: `
        <p>One parcel is the <b>pivot</b>. All others pass a gate and are compared with it: smaller to the left, bigger to the right. Then the pivot stands at its <b>final place</b>, and it never moves again. The two sides are sorted in the same way.</p>
        <p>Merge sort splits easily and works hard at joining. Quicksort works hard at splitting, and then there is nothing left to join.</p>`,
      examples: [
        { code: py`
import random

def quicksort(a, lo=0, hi=None):
    if hi is None:
        hi = len(a) - 1
    if lo >= hi:
        return a
    p = random.randint(lo, hi)            # a random pivot, moved to the end
    a[p], a[hi] = a[hi], a[p]
    pivot, border = a[hi], lo
    for i in range(lo, hi):
        if a[i] < pivot:                  # belongs to the left side
            a[i], a[border] = a[border], a[i]
            border += 1
    a[border], a[hi] = a[hi], a[border]   # the pivot goes to its final place
    quicksort(a, lo, border - 1)
    quicksort(a, border + 1, hi)
    return a

print(quicksort([33, 10, 59, 26, 41, 8]))
`, js: `
function quicksort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a;
  const p = lo + Math.floor(Math.random() * (hi - lo + 1));
  [a[p], a[hi]] = [a[hi], a[p]];
  let border = lo;
  for (let i = lo; i < hi; i++) {
    if (a[i] < a[hi]) {
      [a[i], a[border]] = [a[border], a[i]];
      border++;
    }
  }
  [a[border], a[hi]] = [a[hi], a[border]];
  quicksort(a, lo, border - 1);
  quicksort(a, border + 1, hi);
  return a;
}

console.log(quicksort([33, 10, 59, 26, 41, 8]));
` }
      ]
    },
    {
      heading: 'Good and bad pivots',
      html: `
        <p>If the pivot lands near the middle, both sides are about half: <code>log n</code> levels, <code>O(n log n)</code>. If the pivot is always the smallest, one side is empty and the other has <code>n − 1</code> items: <code>O(n²)</code>.</p>
        <p>When does this happen? If you always take the first item, a <b>sorted</b> list is the worst case. And sorted lists are very common! A random pivot makes the bad case so unlikely that you never see it.</p>`
    },
    {
      heading: 'Many equal items',
      html: `
        <p>With 10,000 equal items, no item is smaller than the pivot, and the code above gets slow again. The cure is a split in <b>three</b> parts: smaller, equal, bigger. You built this in Chapter 3, with the red, white and blue parcels.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>On average <code>O(n log n)</code></li><li>Worst case <code>O(n²)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(log n) for the calls</p></div><div style="--cc:#48691f"><b>Use it when</b><p>sorting in place, with random pivots</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>equal items must keep their order</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'quicksort-1',
      title: 'One pass of the gate',
      instructions: `<p>Write <code>partition(a, lo, hi)</code>: the pivot is <code>a[hi]</code>. Move smaller ones to the left, put the pivot at its final place and return this place.</p>`,
      starter: py`
def partition(a, lo, hi):
    pass
`,
      hint: 'border starts at lo. Each smaller item is swapped to the border, and the border moves on.',
      solution: py`
def partition(a, lo, hi):
    border = lo
    for i in range(lo, hi):
        if a[i] < a[hi]:
            a[i], a[border] = a[border], a[i]
            border += 1
    a[border], a[hi] = a[hi], a[border]
    return border
`,
      tests: py`
def right(a, lo, hi):
    before, pivot, old = a[:], a[hi], sorted(a[lo:hi + 1]); p = partition(a, lo, hi)
    return a[p] == pivot and all(x < pivot for x in a[lo:p]) and all(x >= pivot for x in a[p:hi + 1]) and sorted(a[lo:hi + 1]) == old and a[:lo] == before[:lo] and a[hi + 1:] == before[hi + 1:]
for case in (([5, 2, 9, 1, 4], 0, 4), ([1, 2, 3], 0, 2), ([3, 2, 1], 0, 2), ([9, 9, 5, 2, 7, 0], 2, 4), ([4, 4, 4], 0, 2)):
    test(f"partition{case}", lambda c=case: assert_true(right(*c), "Smaller ones left, the pivot at its place, nothing lost, and nothing outside lo to hi moved."))
`
    },
    {
      id: 'quicksort-2',
      title: 'The short version',
      instructions: `<p>Write <code>quick(a)</code>: returns a <b>new</b> sorted list with three parts (smaller, equal, bigger) and recursion. Take the middle item as the pivot. It must be quick for 50,000 equal items.</p>`,
      starter: py`
def quick(a):
    pass

print(quick([3, 1, 3, 2]))
`,
      hint: 'Three list comprehensions. Only the smaller and the bigger part need to be sorted again.',
      solution: py`
def quick(a):
    if len(a) <= 1:
        return a
    pivot = a[len(a) // 2]
    return quick([x for x in a if x < pivot]) + [x for x in a if x == pivot] + quick([x for x in a if x > pivot])

print(quick([3, 1, 3, 2]))
`,
      tests: py`
test('quick([3, 1, 3, 2]) gives [1, 2, 3, 3]', lambda: assert_equal(quick([3, 1, 3, 2]), [1, 2, 3, 3]))
test('quick([]) gives []', lambda: assert_equal(quick([]), []))
test('quick(list(range(2000))) gives list(range(2000))', lambda: assert_equal(quick(list(range(2000))), list(range(2000))))
def _same():
    from time import perf_counter
    s = perf_counter(); assert_equal(len(quick([7] * 50000)), 50000); assert_true(perf_counter() - s < 1)
test("50,000 equal items", _same)
`
    }
  ],
  quiz: [
    { q: 'What is true for the pivot after one pass?', options: ['It stands at its final place', 'It is the smallest', 'It stands in the middle'], answer: 0, explain: 'Everything smaller is left of it, everything else right of it.' },
    { q: 'When is quicksort O(n²)?', options: ['When the list is long', 'When the pivot is nearly always the smallest or the biggest', 'When there are no equal items'], answer: 1, explain: 'Then one side is empty, and only one item is done in each pass.' },
    { q: 'Why choose the pivot at random?', options: ['It is always the middle then', 'It saves memory', 'No special input, such as a sorted list, can cause the bad case any more'], answer: 2, explain: 'Only very bad luck could, and that practically never happens.' }
  ],
  project: {
    id: 'quicksort-p',
    title: 'A hybrid sort',
    instructions: `<p>Real programs combine methods. Write <code>hybrid_sort(a)</code>: sorts in place and returns <code>a</code>.</p>
      <ul><li>Pieces with 16 items or less: insertion sort.</li><li>Otherwise quicksort. The pivot is the <b>median of three</b>: the middle value of the first, middle and last item.</li><li>Always recurse into the smaller side, and handle the bigger one with a loop. So the depth stays below <code>log n</code>.</li></ul>
      <p>Sorted, reversed and equal lists with 5,000 items must all be quick.</p>`,
    starter: py`
def hybrid_sort(a):
    pass
`,
    hint: 'With many equal items use a three-way split: less, i, greater. After it, the sides are lo … less - 1 and greater + 1 … hi. While hi - lo >= 16: split, recurse into the smaller side, and set lo or hi for the other one.',
    solution: py`
def hybrid_sort(a):
    def insertion(lo, hi):
        for i in range(lo + 1, hi + 1):
            x, j = a[i], i - 1
            while j >= lo and a[j] > x:
                a[j + 1] = a[j]
                j -= 1
            a[j + 1] = x

    def sort(lo, hi):
        while hi - lo >= 16:
            pivot = sorted((a[lo], a[(lo + hi) // 2], a[hi]))[1]
            less, i, greater = lo, lo, hi
            while i <= greater:
                if a[i] < pivot:
                    a[i], a[less] = a[less], a[i]
                    less, i = less + 1, i + 1
                elif a[i] > pivot:
                    a[i], a[greater] = a[greater], a[i]
                    greater -= 1
                else:
                    i += 1
            if less - lo < hi - greater:
                sort(lo, less - 1)
                lo = greater + 1
            else:
                sort(greater + 1, hi)
                hi = less - 1
        insertion(lo, hi)

    sort(0, len(a) - 1)
    return a
`,
    tests: py`
import random
from time import perf_counter
def quickly(a):
    want = sorted(a); s = perf_counter(); assert_equal(hybrid_sort(a) == want, True, "It is not sorted.")
    assert_true(perf_counter() - s < 1, "Too slow for this kind of list.")
r = random.Random(6)
@test("Small lists")
def _(): assert_equal([hybrid_sort([]), hybrid_sort([2, 1])], [[], [1, 2]])
@test("Random")
def _(): quickly([r.randrange(10 ** 6) for _ in range(5000)])
@test("Sorted and reversed")
def _(): quickly(list(range(5000))); quickly(list(range(5000, 0, -1)))
@test("All equal, and few different values")
def _(): quickly([5] * 5000); quickly([r.randrange(3) for _ in range(5000)])
@test("No sort() on the whole list")
def _(): assert_true(".sort(" not in source and source.count("sorted(") <= 1, "sorted is only allowed for the three pivot candidates.")
`
  }
});
