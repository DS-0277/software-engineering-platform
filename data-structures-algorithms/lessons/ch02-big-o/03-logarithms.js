window.LESSONS.push({
  id: 'logarithms',
  title: 'Logarithms Without Fear',
  summary: 'A logarithm answers one question: how often can I halve this until one is left?',
  sections: [
    {
      heading: 'Halving',
      html: `
        <p>Take 16 parcels. Put half of them away: 8. Again: 4, 2, 1. You halved <b>four</b> times. So the logarithm of 16 is 4. That is all a logarithm is in this course.</p>
        <p>We write <code>log n</code>. The number we halve by is 2, and because constants are dropped, nobody writes the 2.</p>`
    },
    {
      heading: 'Why this is so good',
      html: `
        <p>A pile twice as big needs only <b>one</b> more halving. So logarithms stay tiny even for huge inputs.</p>
        <p>Eight billion people, and 32 yes or no questions are enough to find one of them.</p>`,
      examples: [
        { code: py`
def halvings(n):
    count = 0
    while n > 1:
        n = n // 2
        count += 1
    return count

for n in (16, 1000, 1_000_000, 8_000_000_000):
    print(f"{n:>13,} -> {halvings(n)} halvings")
` }
      ]
    },
    {
      heading: 'The other direction: doubling',
      html: `
        <p>Doubling is the same story backwards. Fold a sheet of paper and it has 2, 4, 8, 16 layers. After 10 folds there are 1,024. If something doubles k times it reaches <code>2ᵏ</code>. If you want to reach n, you need <code>log n</code> doublings.</p>`
    },
    {
      heading: 'Where you will meet it',
      html: `
        <ul><li>Binary search halves the list: <code>O(log n)</code>.</li><li>A balanced tree with n nodes has about <code>log n</code> levels.</li><li>Merge sort splits the list <code>log n</code> times and does n work on each level: <code>O(n log n)</code>.</li></ul>`,
      tip: 'When you see "cut in half", "half of the rest" or "double the size", think <code>log n</code>.'
    }
  ],
  exercises: [
    {
      id: 'logarithms-1',
      title: 'How many levels?',
      instructions: `<p>A knockout tournament has <code>n</code> players, and <code>n</code> is a power of two. Each round sends half of them home. Write <code>rounds(n)</code>: how many rounds until there is one winner?</p>`,
      starter: py`
def rounds(n):
    pass

print(rounds(8))
`,
      hint: 'Halve n in a loop until it is 1 and count.',
      solution: py`
def rounds(n):
    count = 0
    while n > 1:
        n //= 2
        count += 1
    return count

print(rounds(8))
`,
      tests: py`
test('rounds(8) gives 3', lambda: assert_equal(rounds(8), 3))
test('rounds(1) gives 0', lambda: assert_equal(rounds(1), 0))
test('rounds(2) gives 1', lambda: assert_equal(rounds(2), 1))
test('rounds(1024) gives 10', lambda: assert_equal(rounds(1024), 10))
`
    },
    {
      id: 'logarithms-2',
      title: 'Folding paper',
      instructions: `<p>A sheet of paper is 0.1 mm thick. Every fold doubles the thickness. Write <code>folds(target)</code>: how many folds until it is <b>at least</b> <code>target</code> mm thick?</p>`,
      starter: py`
def folds(target):
    pass

print(folds(100))
`,
      hint: 'Start with thickness 0.1 and double while it is smaller than the target.',
      solution: py`
def folds(target):
    thickness, count = 0.1, 0
    while thickness < target:
        thickness *= 2
        count += 1
    return count

print(folds(100))
`,
      tests: py`
test('folds(100) gives 10', lambda: assert_equal(folds(100), 10))
test('folds(0.1) gives 0', lambda: assert_equal(folds(0.1), 0))
test('folds(0.2) gives 1', lambda: assert_equal(folds(0.2), 1))
test('folds(384_400_000_000) gives 42', lambda: assert_equal(folds(384_400_000_000), 42))
`
    }
  ],
  quiz: [
    { q: 'What is log 32, when we halve?', options: ['16', '5', '6'], answer: 1, explain: '32, 16, 8, 4, 2, 1: five halvings.' },
    { q: 'A search in 1 million items takes 20 steps because it halves. How many steps for 2 million?', options: ['40', '21', '20'], answer: 1, explain: 'Twice as many items need one more halving.' },
    { q: 'Which loop runs about <code>log n</code> times?', options: ['<code>while n &gt; 0: n = n - 1</code>', '<code>for i in range(n)</code>', '<code>while n &gt; 1: n = n // 2</code>'], answer: 2, explain: 'Only the last one removes half of what is left in each round.' }
  ],
  project: {
    id: 'logarithms-p',
    title: 'Guess my number',
    instructions: `<p>Write <code>questions(secret, n)</code>. The secret is between 1 and <code>n</code>. Always ask about the middle, <code>mid = (low + high) // 2</code>: "is it bigger than mid?". Return how many questions you need until only one number is left.</p>`,
    starter: py`
def questions(secret, n):
    low, high = 1, n
    # ask until low == high
    pass

print(questions(7, 16))
`,
    hint: 'While low < high: count one question. If the secret is bigger than mid, low becomes mid + 1, otherwise high becomes mid.',
    solution: py`
def questions(secret, n):
    low, high = 1, n
    count = 0
    while low < high:
        mid = (low + high) // 2
        count += 1
        if secret > mid:
            low = mid + 1
        else:
            high = mid
    return count

print(questions(7, 16))
`,
    tests: py`
test('questions(7, 16) gives 4', lambda: assert_equal(questions(7, 16), 4))
test('questions(1, 1) gives 0', lambda: assert_equal(questions(1, 1), 0))
test('questions(1000, 1024) gives 10', lambda: assert_equal(questions(1000, 1024), 10))
test('max(questions(s, 100) for s in range(1, 101)) gives 7', lambda: assert_equal(max(questions(s, 100) for s in range(1, 101)), 7))
`
  }
});
