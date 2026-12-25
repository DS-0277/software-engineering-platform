window.LESSONS.push({
  id: 'binary-search',
  title: 'Linear and Binary Search',
  summary: 'Look at every parcel, or open the shelf in the middle.',
  sections: [
    {
      heading: 'Linear search',
      html: `
        <p>The shelf has no order. So you look at one parcel after the other. In the worst case, that is all <code>n</code> of them. For an unsorted list there is nothing better.</p>`
    },
    {
      heading: 'Binary search',
      html: `
        <p>Now the shelf is <b>sorted</b>. Open it in the middle. Is the number there too small? Then everything to the left is too small as well, and you never look there again. Each look throws away <b>half</b> of the rest.</p>`,
      examples: [
        { code: py`
def binary_search(numbers, target):
    lo, hi = 0, len(numbers) - 1
    while lo <= hi:                      # something is left
        mid = (lo + hi) // 2
        if numbers[mid] == target:
            return mid
        if numbers[mid] < target:
            lo = mid + 1                 # mid is too small, so leave it out
        else:
            hi = mid - 1                 # mid is too big, so leave it out
    return -1

shelf = [4, 12, 25, 31, 48, 52, 70, 88]
print(binary_search(shelf, 70), binary_search(shelf, 50))
`, js: `
function binarySearch(numbers, target) {
  let lo = 0, hi = numbers.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);   // no // in JavaScript
    if (numbers[mid] === target) return mid;
    if (numbers[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}

const shelf = [4, 12, 25, 31, 48, 52, 70, 88];
console.log(binarySearch(shelf, 70), binarySearch(shelf, 50));
` }
      ]
    },
    {
      heading: 'Why it is right',
      html: `
        <p>The invariant: <b>if the target is in the list, it lies between <code>lo</code> and <code>hi</code>.</b> It is true at the start. Each step throws away only a part that cannot hold the target. When <code>lo</code> passes <code>hi</code>, no place is left.</p>`
    },
    {
      heading: 'Three classic mistakes',
      html: `
        <ul><li><code>while lo &lt; hi</code>: then a list with one item is never looked at.</li><li><code>lo = mid</code> without <code>+ 1</code>: with two items left, <code>mid</code> can be <code>lo</code> again, and the loop never ends.</li><li>The list is not sorted. Then you get wrong answers without any error.</li></ul>`,
      tip: 'In languages with small whole numbers, such as Java or C, <code>lo + hi</code> can become too big. There you write <code>lo + (hi - lo) / 2</code>.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Linear <code>O(n)</code></li><li>Binary <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>binary: the data is sorted and you can jump to any place</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>binary: a linked list, or data that you search only once and would have to sort first</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'binary-search-1',
      title: 'Count the looks',
      instructions: `<p>Write <code>looks(numbers, target)</code>: how many times does binary search look at an item (<code>numbers[mid]</code>) until it finds the target or gives up?</p>`,
      starter: py`
def looks(numbers, target):
    pass

print(looks([4, 12, 25, 31, 48, 52, 70, 88], 70))
`,
      hint: 'Take the code from the lesson and add 1 in each round of the loop.',
      solution: py`
def looks(numbers, target):
    lo, hi, count = 0, len(numbers) - 1, 0
    while lo <= hi:
        mid = (lo + hi) // 2
        count += 1
        if numbers[mid] == target:
            break
        if numbers[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return count

print(looks([4, 12, 25, 31, 48, 52, 70, 88], 70))
`,
      tests: py`
test('looks([4, 12, 25, 31, 48, 52, 70, 88], 31) gives 1', lambda: assert_equal(looks([4, 12, 25, 31, 48, 52, 70, 88], 31), 1))
test('looks([4, 12, 25, 31, 48, 52, 70, 88], 70) gives 3', lambda: assert_equal(looks([4, 12, 25, 31, 48, 52, 70, 88], 70), 3))
test('looks([], 5) gives 0', lambda: assert_equal(looks([], 5), 0))
test('looks(range(1000000), -1) gives 19', lambda: assert_equal(looks(range(1000000), -1), 19))
`
    },
    {
      id: 'binary-search-2',
      title: 'Search the other way round',
      instructions: `<p>The list is sorted from <b>big to small</b>. Write <code>search_down(numbers, target)</code>: the position or -1, in <code>O(log n)</code>.</p>`,
      starter: py`
def search_down(numbers, target):
    pass

print(search_down([9, 7, 4, 1], 4))
`,
      hint: 'Only the comparison changes: when numbers[mid] is bigger than the target, the target lies to the right.',
      solution: py`
def search_down(numbers, target):
    lo, hi = 0, len(numbers) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if numbers[mid] == target:
            return mid
        if numbers[mid] > target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

print(search_down([9, 7, 4, 1], 4))
`,
      tests: py`
test('search_down([9, 7, 4, 1], 4) gives 2', lambda: assert_equal(search_down([9, 7, 4, 1], 4), 2))
test('search_down([9, 7, 4, 1], 9) gives 0', lambda: assert_equal(search_down([9, 7, 4, 1], 9), 0))
test('search_down([9, 7, 4, 1], 5) gives -1', lambda: assert_equal(search_down([9, 7, 4, 1], 5), -1))
test('search_down(range(10 ** 9, 0, -1), 1) gives 10 ** 9 - 1', lambda: assert_equal(search_down(range(10 ** 9, 0, -1), 1), 10 ** 9 - 1))
`
    }
  ],
  quiz: [
    { q: 'How many looks does binary search need at most for a million items?', options: ['1000', '20', '500,000'], answer: 1, explain: '2²⁰ is a little more than a million.' },
    { q: 'When is linear search the right choice?', options: ['The list is unsorted and you search it only once', 'Always for more than 1000 items', 'When the target is at the end'], answer: 0, explain: 'Sorting first would cost more than looking at everything once.' },
    { q: 'Why is it <code>lo = mid + 1</code> and not <code>lo = mid</code>?', options: ['It is a bit faster', 'mid could be too big', 'mid was already checked, and otherwise the loop could stand still'], answer: 2, explain: 'With lo = 3 and hi = 4, mid is 3 again and again.' }
  ],
  project: {
    id: 'binary-search-p',
    title: 'The number on the clock tower',
    instructions: `<p>Somebody thinks of a number from 1 to <code>n</code>. <code>ask(x)</code> answers <code>"higher"</code>, <code>"lower"</code> or <code>"right"</code>. Write <code>guess(n, ask)</code>, which returns the number and uses as few questions as possible: at most <code>n.bit_length()</code>.</p>`,
    starter: py`
def guess(n, ask):
    pass

print(guess(100, lambda x: "right" if x == 42 else "higher" if x < 42 else "lower"))
`,
    hint: 'Keep lo and hi, and ask about the middle. "higher" means the number is bigger than x. Store the answer so that you ask only once in each round.',
    solution: py`
def guess(n, ask):
    lo, hi = 1, n
    while True:
        mid = (lo + hi) // 2
        answer = ask(mid)
        if answer == "right":
            return mid
        if answer == "higher":
            lo = mid + 1
        else:
            hi = mid - 1

print(guess(100, lambda x: "right" if x == 42 else "higher" if x < 42 else "lower"))
`,
    tests: py`
def play(n, secret):
    asked = []
    def ask(x):
        asked.append(x)
        assert_true(len(asked) <= n.bit_length(), "Too many questions.")
        return "right" if x == secret else "higher" if x < secret else "lower"
    return guess(n, ask)
@test("All numbers from 1 to 100")
def _(): assert_equal([play(100, s) for s in range(1, 101)], list(range(1, 101)))
@test("A very big range")
def _(): assert_equal(play(10 ** 18, 123456789), 123456789)
@test("Only one number")
def _(): assert_equal(play(1, 1), 1)
`
  }
});
