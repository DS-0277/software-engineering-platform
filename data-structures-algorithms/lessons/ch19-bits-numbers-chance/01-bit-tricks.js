window.LESSONS.push({
  id: 'bit-tricks',
  title: 'Bit Tricks',
  summary: 'A number is a row of switches. With a few signs you flip exactly the one you want.',
  sections: [
    {
      heading: 'A row of switches',
      html: `
        <p>The computer stores the number 13 as <code>1101</code>: 8 + 4 + 1. (How this works is explained in the <a href="../computer-fundamentals/index.html">Computer Fundamentals course</a>.) Think of each bit as a switch that is on or off. Bit 0 is on the <b>right</b>.</p>
        <ul><li><code>a &amp; b</code> <b>and</b>: on, if both are on</li><li><code>a | b</code> <b>or</b>: on, if at least one is on</li><li><code>a ^ b</code> <b>xor</b>: on, if the two are <b>different</b></li><li><code>a &lt;&lt; n</code> moves all bits to the left: times 2ⁿ</li><li><code>a &gt;&gt; n</code> moves them to the right: divided by 2ⁿ, rounded down</li></ul>`,
      examples: [
        { code: py`
lamps = 0b1101                     # 13
print(bin(lamps), lamps.bit_count(), "are on")

print("is 2 on?", lamps >> 2 & 1)
print("turn 1 on: ", bin(lamps | 1 << 1))
print("turn 3 off:", bin(lamps & ~(1 << 3)))
print("flip 0:    ", bin(lamps ^ 1 << 0))
` }
      ]
    },
    {
      heading: 'Three tricks worth knowing',
      html: `
        <p><b><code>x &amp; (x − 1)</code> turns off the lowest lamp that is on.</b> So a number above 0 is a power of two exactly when <code>x &amp; (x − 1)</code> is 0. Powers of two have only one lamp.</p>
        <p><b><code>x &amp; -x</code> keeps only the lowest lamp that is on.</b> You need it for the Fenwick tree in Chapter 20.</p>
        <p><b><code>x ^ x</code> is 0.</b> Whatever appears twice disappears. If you xor all numbers of a list in which everything comes twice and one number only once, exactly this number is left. No set, no memory!</p>`,
      examples: [
        { code: py`
def lonely(numbers):
    left = 0
    for n in numbers:
        left ^= n
    return left

print(lonely([4, 7, 9, 7, 4]))
for x in (8, 12):
    print(x, bin(x & (x - 1)), bin(x & -x))
` }
      ]
    },
    {
      heading: 'Sets as numbers',
      html: `
        <p>A small set can live in one number: bit <code>i</code> is on if thing <code>i</code> is in the set. Then <code>|</code> joins two sets, <code>&amp;</code> finds what they share, and one loop from 0 to <code>2ⁿ − 1</code> visits all subsets. You used this for the travelling postman in Chapter 18.</p>`,
      tip: 'In Python <code>&amp;</code>, <code>|</code> and <code>^</code> come <b>after</b> <code>&lt;&lt;</code> and <code>+</code>, but <b>before</b> <code>==</code>. So <code>x &amp; 1 == 0</code> works in Python. In JavaScript and C it does not, so brackets are a good habit: <code>(x &amp; 1) == 0</code>.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Each operation <code>O(1)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>one number for a whole set</p></div><div style="--cc:#48691f"><b>Use it when</b><p>small sets, flags, "appears twice"</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>big or readable data: use a set</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'bit-tricks-1',
      title: 'Power of two',
      instructions: `<p>Write <code>is_power_of_two(n)</code> without a loop. Numbers below 1 are not powers of two.</p>`,
      starter: py`
def is_power_of_two(n):
    pass
`,
      hint: 'Turn off the lowest lamp. Is anything left?',
      solution: py`
def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0
`,
      tests: py`
test('[n for n in range(-3, 70) if is_power_of_two(n)] gives [1, 2, 4, 8, 16, 32, 64]', lambda: assert_equal([n for n in range(-3, 70) if is_power_of_two(n)], [1, 2, 4, 8, 16, 32, 64]))
test('is_power_of_two(2 ** 80) gives True', lambda: assert_equal(is_power_of_two(2 ** 80), True))
test('is_power_of_two(2 ** 80 + 1) gives False', lambda: assert_equal(is_power_of_two(2 ** 80 + 1), False))
test("No loop")(lambda: assert_true(not uses("For", "While"), "Solve it without a loop."))
`
    },
    {
      id: 'bit-tricks-2',
      title: 'Count the lamps',
      instructions: `<p>Write <code>lamps_up_to(n)</code>: a list that says for each number from 0 to <code>n</code> how many bits are on. Use the answers that you already have: <code>i &gt;&gt; 1</code> is <code>i</code> without its last bit.</p>`,
      starter: py`
def lamps_up_to(n):
    pass

print(lamps_up_to(5))
`,
      hint: 'on[i] = on[i >> 1] + (i & 1)',
      solution: py`
def lamps_up_to(n):
    on = [0]
    for i in range(1, n + 1):
        on.append(on[i >> 1] + (i & 1))
    return on

print(lamps_up_to(5))
`,
      tests: py`
test('lamps_up_to(5) gives [0, 1, 1, 2, 1, 2]', lambda: assert_equal(lamps_up_to(5), [0, 1, 1, 2, 1, 2]))
test('lamps_up_to(0) gives [0]', lambda: assert_equal(lamps_up_to(0), [0]))
test('lamps_up_to(1023)[-1] gives 10', lambda: assert_equal(lamps_up_to(1023)[-1], 10))
test('sum(lamps_up_to(1023)) gives 5120', lambda: assert_equal(sum(lamps_up_to(1023)), 5120))
`
    }
  ],
  quiz: [
    { q: 'What is <code>6 ^ 3</code>? (110 and 011)', options: ['9', '5', '2'], answer: 1, explain: '101: only the places that differ are on.' },
    { q: 'How do you turn on bit 4 of x?', options: ['<code>x | 1 &lt;&lt; 4</code>', '<code>x &amp; 1 &lt;&lt; 4</code>', '<code>x + 4</code>'], answer: 0, explain: '"or" turns it on and leaves all other bits alone.' },
    { q: 'You xor a list where each number appears twice. What comes out?', options: ['The sum', 'The biggest number', '0'], answer: 2, explain: 'Every pair cancels out.' }
  ],
  project: {
    id: 'bit-tricks-p',
    title: 'Two lonely numbers',
    instructions: `<p>In a list every number appears twice, but <b>two</b> different numbers appear only once. Write <code>two_lonely(numbers)</code>: these two, sorted, as a list. Without a dictionary, set or sorting the input. If you xor everything, you get <code>a ^ b</code>. Any lamp that is on there is a place where <code>a</code> and <code>b</code> <b>differ</b>. Use it to split all numbers into two groups.</p>`,
    starter: py`
def two_lonely(numbers):
    pass

print(two_lonely([1, 2, 1, 3, 2, 5]))
`,
    hint: 'mixed = xor of all. lamp = mixed & -mixed. Xor all numbers that have this lamp on: this gives one of them. The other is mixed ^ one.',
    solution: py`
def two_lonely(numbers):
    mixed = 0
    for n in numbers:
        mixed ^= n
    lamp = mixed & -mixed
    one = 0
    for n in numbers:
        if n & lamp:
            one ^= n
    return sorted([one, one ^ mixed])

print(two_lonely([1, 2, 1, 3, 2, 5]))
`,
    tests: py`
test('two_lonely([1, 2, 1, 3, 2, 5]) gives [3, 5]', lambda: assert_equal(two_lonely([1, 2, 1, 3, 2, 5]), [3, 5]))
test('two_lonely([0, 9]) gives [0, 9]', lambda: assert_equal(two_lonely([0, 9]), [0, 9]))
test('two_lonely(list(range(1000)) + list(range(998))) gives [998, 999]', lambda: assert_equal(two_lonely(list(range(1000)) + list(range(998))), [998, 999]))
test("No set and no dictionary")(lambda: assert_true(not calls("set") and not calls("Counter") and not uses("Dict", "Set"), "Use xor instead."))
`
  }
});
