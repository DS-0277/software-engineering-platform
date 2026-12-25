window.LESSONS.push({
  id: 'divide-and-conquer',
  title: 'Divide and Conquer',
  summary: 'Split the problem, solve the parts, put the answers together.',
  sections: [
    {
      heading: 'Three steps',
      html: `
        <ol><li><b>Divide</b>: cut the problem into parts, usually two halves.</li><li><b>Conquer</b>: solve each part with recursion.</li><li><b>Combine</b>: make one answer from the answers of the parts.</li></ol>`
    },
    {
      heading: 'Fast powers',
      html: `
        <p>How many multiplications does <code>2¹⁰⁰⁰</code> need? The simple way takes 999. But 2¹⁰⁰⁰ is 2⁵⁰⁰ × 2⁵⁰⁰, and you need 2⁵⁰⁰ only <b>once</b>. Then half again, and again.</p>
        <p>Only 10 rounds, because 1000 can be halved about 10 times. That is <code>O(log n)</code>.</p>
        <p>Watch out: <code>power(x, n // 2) * power(x, n // 2)</code> looks the same but calls twice. Then the work is <code>O(n)</code> again.</p>`,
      examples: [
        { code: py`
steps = 0

def power(x, n):
    global steps
    if n == 0:
        return 1
    half = power(x, n // 2)          # only one call
    steps += 1
    if n % 2 == 0:
        return half * half
    return half * half * x           # one x was left over

print(power(2, 1000) == 2 ** 1000, steps, "rounds")
` }
      ]
    },
    {
      heading: 'Halves that touch each other',
      html: `
        <p>The largest sum of a stretch: it lies fully in the left half, or fully in the right half, or it <b>crosses the middle</b>. The first two are recursion. For the crossing one, start in the middle and go outwards on both sides. This way takes <code>O(n log n)</code>. Kadane's method from Chapter 3 is faster here, but the pattern works for many problems where no such trick is known.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Fast power <code>O(log n)</code></li><li>Halves with linear combining <code>O(n log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(log n) deep</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the parts do not depend on each other</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the parts overlap: write the answers down (Chapter 18)</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'divide-and-conquer-1',
      title: 'Biggest by halves',
      instructions: `<p>Write <code>biggest(numbers, lo, hi)</code>: the biggest number between <code>lo</code> and <code>hi</code>, both included. Split into halves. No <code>max</code> over the list, no slices. (<code>max</code> of two values is fine.)</p>`,
      starter: py`
def biggest(numbers, lo, hi):
    pass

print(biggest([3, 9, 2, 7], 0, 3))
`,
      hint: 'One number is its own maximum. Otherwise take the bigger of the left half (lo to mid) and the right half (mid + 1 to hi).',
      solution: py`
def biggest(numbers, lo, hi):
    if lo == hi:
        return numbers[lo]
    mid = (lo + hi) // 2
    return max(biggest(numbers, lo, mid), biggest(numbers, mid + 1, hi))

print(biggest([3, 9, 2, 7], 0, 3))
`,
      tests: py`
test('biggest([3, 9, 2, 7], 0, 3) gives 9', lambda: assert_equal(biggest([3, 9, 2, 7], 0, 3), 9))
test('biggest([5], 0, 0) gives 5', lambda: assert_equal(biggest([5], 0, 0), 5))
test('biggest([3, 9, 2, 7], 2, 3) gives 7', lambda: assert_equal(biggest([3, 9, 2, 7], 2, 3), 7))
test('biggest(list(range(5000)), 0, 4999) gives 4999', lambda: assert_equal(biggest(list(range(5000)), 0, 4999), 4999))
`
    },
    {
      id: 'divide-and-conquer-2',
      title: 'Who has the majority?',
      instructions: `<p>One value appears in more than half of the places. Write <code>majority(items)</code> with divide and conquer. If the two halves name different values, count both.</p>`,
      starter: py`
def majority(items):
    pass

print(majority([2, 2, 1, 2, 3, 2]))
`,
      hint: 'The majority of the whole must be the majority of at least one half. One item: it is the majority. Different answers: return the one with the bigger count.',
      solution: py`
def majority(items):
    if len(items) == 1:
        return items[0]
    mid = len(items) // 2
    a, b = majority(items[:mid]), majority(items[mid:])
    return a if a == b or items.count(a) > items.count(b) else b

print(majority([2, 2, 1, 2, 3, 2]))
`,
      tests: py`
test('majority([2, 2, 1, 2, 3, 2]) gives 2', lambda: assert_equal(majority([2, 2, 1, 2, 3, 2]), 2))
test('majority([7]) gives 7', lambda: assert_equal(majority([7]), 7))
test('majority(["a", "b", "b"]) gives "b"', lambda: assert_equal(majority(["a", "b", "b"]), "b"))
test('majority([1, 2] * 100 + [2]) gives 2', lambda: assert_equal(majority([1, 2] * 100 + [2]), 2))
`
    }
  ],
  quiz: [
    { q: 'What are the three steps?', options: ['Divide, conquer, combine', 'Sort, search, print', 'Start, loop, stop'], answer: 0, explain: 'Combining is often where the real work is.' },
    { q: 'Why must fast power call itself only once?', options: ['Two calls are forbidden', 'Two calls do the same work twice, and the gain is lost', 'Because of the memory'], answer: 1, explain: 'T(n/2) once gives log n rounds. Twice gives n.' },
    { q: 'The largest stretch crosses the middle. How do you find it?', options: ['With recursion', 'It cannot cross', 'Walk from the middle to both sides and take the best sum of each'], answer: 2, explain: 'It must contain the two middle items, so both sides can be decided separately.' }
  ],
  project: {
    id: 'divide-and-conquer-p',
    title: 'Fast powers of anything',
    instructions: `<p>Fast power works for everything that can be multiplied, also for 2 × 2 tables. Write <code>mul(a, b)</code> for two tables <code>[[a, b], [c, d]]</code>, <code>mat_power(m, n)</code> with halving, and then <code>fib(n)</code> with this fact: the table <code>[[1, 1], [1, 0]]</code> to the power <code>n</code> has fib(n) at the top right.</p>`,
    starter: py`
def mul(a, b):
    pass

def mat_power(m, n):
    pass

def fib(n):
    pass
`,
    hint: 'In mul, place (r, c) is a[r][0] * b[0][c] + a[r][1] * b[1][c]. The power 0 is the table [[1, 0], [0, 1]], which changes nothing.',
    solution: py`
def mul(a, b):
    return [[a[r][0] * b[0][c] + a[r][1] * b[1][c] for c in range(2)] for r in range(2)]

def mat_power(m, n):
    if n == 0:
        return [[1, 0], [0, 1]]
    half = mat_power(m, n // 2)
    whole = mul(half, half)
    return mul(whole, m) if n % 2 else whole

def fib(n):
    return mat_power([[1, 1], [1, 0]], n)[0][1]
`,
    tests: py`
test('mul([[1, 2], [3, 4]], [[0, 1], [1, 0]]) gives [[2, 1], [4, 3]]', lambda: assert_equal(mul([[1, 2], [3, 4]], [[0, 1], [1, 0]]), [[2, 1], [4, 3]]))
test('mat_power([[2, 0], [0, 3]], 5) gives [[32, 0], [0, 243]]', lambda: assert_equal(mat_power([[2, 0], [0, 3]], 5), [[32, 0], [0, 243]]))
test('[fib(n) for n in range(8)] gives [0, 1, 1, 2, 3, 5, 8, 13]', lambda: assert_equal([fib(n) for n in range(8)], [0, 1, 1, 2, 3, 5, 8, 13]))
test('len(str(fib(20000))) gives 4180', lambda: assert_equal(len(str(fib(20000))), 4180))
`
  }
});
