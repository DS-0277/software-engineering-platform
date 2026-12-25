window.LESSONS.push({
  id: 'rotated-lists',
  title: 'Rotated Lists and Peaks',
  summary: 'The list is not quite sorted. Half of it still is, and that is enough.',
  sections: [
    {
      heading: 'A rotated list',
      html: `
        <p>Somebody took a sorted list, cut it, and swapped the two parts: <code>[6, 7, 9, 1, 2, 4]</code>. Binary search as before fails. But cut it anywhere: <b>at least one half is properly sorted</b>. And in a sorted half you can check at once whether the target can lie there.</p>
        <p>This needs different numbers. With many doubles, such as <code>[1, 1, 1, 0, 1]</code>, you sometimes cannot tell which half is sorted.</p>`,
      examples: [
        { code: py`
def search_rotated(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[lo] <= a[mid]:                      # the left half is sorted
            if a[lo] <= target < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:                                    # the right half is sorted
            if a[mid] < target <= a[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1

print(search_rotated([6, 7, 9, 1, 2, 4], 2))
` }
      ]
    },
    {
      heading: 'Peaks',
      html: `
        <p>A peak is an item that is bigger than both neighbours. The list has no order at all, and still you find <b>one</b> peak in <code>O(log n)</code>. Look at the middle and its right neighbour. If the neighbour is higher, go right: uphill there must be a peak, at the latest at the end. Otherwise go left.</p>
        <p>Binary search does not really need a sorted list. It needs <b>a question that tells you which half to keep</b>.</p>`,
      examples: [
        { code: py`
def find_peak(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1                 # uphill to the right
        else:
            hi = mid                     # mid itself may be the peak
    return lo

print(find_peak([1, 3, 8, 6, 2, 7, 5]))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><p>O(log n)</p></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>you can prove which half holds an answer</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><ul><li>many equal values: up to <code>O(n)</code></li></ul></div></div>`
    }
  ],
  exercises: [
    {
      id: 'rotated-lists-1',
      title: 'Where was it cut?',
      instructions: `<p>Write <code>cut_at(a)</code>: the position of the smallest number in a rotated list of different numbers. For a list that was not rotated: 0. <code>O(log n)</code>.</p>`,
      starter: py`
def cut_at(a):
    pass

print(cut_at([6, 7, 9, 1, 2, 4]))
`,
      hint: 'Compare a[mid] with a[hi]. If it is bigger, the smallest is to the right of mid. Otherwise it is at mid or to the left.',
      solution: py`
def cut_at(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        else:
            hi = mid
    return lo

print(cut_at([6, 7, 9, 1, 2, 4]))
`,
      tests: py`
test('cut_at([6, 7, 9, 1, 2, 4]) gives 3', lambda: assert_equal(cut_at([6, 7, 9, 1, 2, 4]), 3))
test('cut_at([1, 2, 3]) gives 0', lambda: assert_equal(cut_at([1, 2, 3]), 0))
test('cut_at([2, 1]) gives 1', lambda: assert_equal(cut_at([2, 1]), 1))
test('cut_at([5]) gives 0', lambda: assert_equal(cut_at([5]), 0))
test('cut_at(list(range(500, 1000)) + list(range(500))) gives 500', lambda: assert_equal(cut_at(list(range(500, 1000)) + list(range(500))), 500))
`
    },
    {
      id: 'rotated-lists-2',
      title: 'The mountain',
      instructions: `<p>The numbers rise and then fall, like <code>[1, 4, 9, 7, 2]</code>. Write <code>search_mountain(a, target)</code>: a position of the target, or -1, in <code>O(log n)</code>.</p>`,
      starter: py`
def search_mountain(a, target):
    pass

print(search_mountain([1, 4, 9, 7, 2], 7))
`,
      hint: 'First find the top. Then search the rising part, and if it is not there, the falling part.',
      solution: py`
def search_mountain(a, target):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < a[mid + 1]:
            lo = mid + 1
        else:
            hi = mid
    top = lo

    def search(lo, hi, rising):
        while lo <= hi:
            mid = (lo + hi) // 2
            if a[mid] == target:
                return mid
            if (a[mid] < target) == rising:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1

    found = search(0, top, True)
    return found if found >= 0 else search(top + 1, len(a) - 1, False)

print(search_mountain([1, 4, 9, 7, 2], 7))
`,
      tests: py`
test('search_mountain([1, 4, 9, 7, 2], 7) gives 3', lambda: assert_equal(search_mountain([1, 4, 9, 7, 2], 7), 3))
test('search_mountain([1, 4, 9, 7, 2], 1) gives 0', lambda: assert_equal(search_mountain([1, 4, 9, 7, 2], 1), 0))
test('search_mountain([1, 4, 9, 7, 2], 2) gives 4', lambda: assert_equal(search_mountain([1, 4, 9, 7, 2], 2), 4))
test('search_mountain([1, 4, 9, 7, 2], 5) gives -1', lambda: assert_equal(search_mountain([1, 4, 9, 7, 2], 5), -1))
test('search_mountain([3], 3) gives 0', lambda: assert_equal(search_mountain([3], 3), 0))
`
    }
  ],
  quiz: [
    { q: 'A rotated list is cut in the middle. What is always true?', options: ['Both halves are sorted', 'At least one half is sorted', 'The left half is sorted'], answer: 1, explain: 'The cut can be in only one of the halves.' },
    { q: 'Why does "go uphill" always find a peak?', options: ['It rises until it falls, or until the end, and both make a peak', 'The list is sorted', 'The peak is in the middle'], answer: 0, explain: 'Behind the end you imagine a deep valley.' },
    { q: 'What does binary search really need?', options: ['Numbers', 'A sorted list', 'A question that shows which half still holds an answer'], answer: 2, explain: 'Sorted lists are only the most common case.' }
  ],
  project: {
    id: 'rotated-lists-p',
    title: 'Search in a rotated list with doubles',
    instructions: `<p>Write <code>contains(a, target)</code>: <code>True</code> or <code>False</code> for a rotated list that may have <b>equal</b> numbers. When <code>a[lo]</code>, <code>a[mid]</code> and <code>a[hi]</code> are all equal, you cannot decide, so make the range one smaller on both sides. Then write <code>rotations(a)</code>: how many places was the sorted list (different numbers) turned to the <b>right</b>? <code>[4, 5, 1, 2, 3]</code> gives 2.</p>`,
    starter: py`
def contains(a, target):
    pass

def rotations(a):
    pass
`,
    hint: 'contains is the function from the lesson plus one more case. rotations is the position of the smallest number.',
    solution: py`
def contains(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return True
        if a[lo] == a[mid] == a[hi]:
            lo, hi = lo + 1, hi - 1
        elif a[lo] <= a[mid]:
            if a[lo] <= target < a[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        elif a[mid] < target <= a[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
    return False

def rotations(a):
    lo, hi = 0, len(a) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] > a[hi]:
            lo = mid + 1
        else:
            hi = mid
    return lo
`,
    tests: py`
test('contains([1, 1, 1, 0, 1], 0) gives True', lambda: assert_equal(contains([1, 1, 1, 0, 1], 0), True))
test('contains([2, 5, 6, 0, 0, 1, 2], 3) gives False', lambda: assert_equal(contains([2, 5, 6, 0, 0, 1, 2], 3), False))
test('contains([], 1) gives False', lambda: assert_equal(contains([], 1), False))
test('rotations([4, 5, 1, 2, 3]) gives 2', lambda: assert_equal(rotations([4, 5, 1, 2, 3]), 2))
test('rotations([1, 2, 3]) gives 0', lambda: assert_equal(rotations([1, 2, 3]), 0))
def _all():
    import random
    r = random.Random(3)
    for _ in range(300):
        a = sorted(r.randrange(6) for _ in range(r.randrange(1, 12))); k = r.randrange(len(a)); a = a[k:] + a[:k]
        assert_equal([contains(a, t) for t in range(7)], [t in a for t in range(7)])
test("300 random lists", _all)
`
  }
});
