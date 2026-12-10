window.LESSONS.push({
  id: 'loops',
  title: 'Loops',
  summary: 'Repeat work with while and for, count with range, control loops with break, continue and else, and nest loops.',
  sections: [
    {
      heading: 'Why loops?',
      html: `
        <p>A <b>loop</b> repeats a block of code. Instead of writing <code>print</code> 100 times, you write it once and loop. Python has two loops:</p>
        <ul>
          <li><code>for</code>: go through each item of a collection (a string, a list, a range of numbers...).</li>
          <li><code>while</code>: keep going <b>as long as</b> a condition is true.</li>
        </ul>`,
      examples: [
        {
          code: py`for fruit in ["apple", "banana", "cherry"]:
    print("I like", fruit)

for letter in "Hi!":
    print(letter)`
        }
      ]
    },
    {
      heading: 'for with range()',
      html: `
        <p><code>range()</code> makes a sequence of whole numbers to loop over:</p>
        <ul>
          <li><code>range(5)</code>: 0, 1, 2, 3, 4 (5 numbers, starting at 0, stopping <b>before</b> 5)</li>
          <li><code>range(2, 6)</code>: 2, 3, 4, 5</li>
          <li><code>range(0, 10, 3)</code>: 0, 3, 6, 9 (a step of 3)</li>
          <li><code>range(5, 0, -1)</code>: 5, 4, 3, 2, 1 (counting down)</li>
        </ul>`,
      examples: [
        {
          code: py`for i in range(5):
    print("Lap", i)

print(list(range(2, 6)))
print(list(range(0, 10, 3)))
print(list(range(5, 0, -1)))`
        },
        {
          caption: 'The "accumulator" pattern: start with an empty total, then add to it each time round.',
          code: py`total = 0
for n in range(1, 101):
    total += n
print("1 + 2 + ... + 100 =", total)`
        }
      ]
    },
    {
      heading: 'while loops',
      html: `
        <p>A <code>while</code> loop checks its condition, runs the block, then checks again. Use it when you do not know in advance how many times to repeat.</p>
        <p>Make sure something inside the loop eventually makes the condition false, or it runs <b>forever</b> (here it would be stopped after 5 seconds).</p>`,
      examples: [
        {
          code: py`count = 3
while count > 0:
    print(count, "...")
    count -= 1
print("Lift off!")`
        },
        {
          caption: 'How many times can you halve 1000 before it drops below 1?',
          code: py`n = 1000
steps = 0
while n >= 1:
    n /= 2
    steps += 1
print(steps, "halvings")`
        }
      ]
    },
    {
      heading: 'break, continue and else',
      html: `
        <ul>
          <li><code>break</code> leaves the loop immediately.</li>
          <li><code>continue</code> skips the rest of this round and goes on to the next one.</li>
          <li>A loop can have an <code>else</code> block. It runs when the loop finishes <b>without</b> a <code>break</code>. Perfect for "search, and say if nothing was found".</li>
        </ul>`,
      examples: [
        {
          code: py`for n in range(1, 10):
    if n == 6:
        break           # stop the whole loop
    if n % 2 == 0:
        continue        # skip even numbers
    print(n)`
        },
        {
          code: py`target = 7
for n in [2, 4, 6, 8]:
    if n == target:
        print("Found it!")
        break
else:
    print(target, "is not in the list")`
        },
        {
          caption: 'The "loop until the user says stop" pattern:',
          code: py`while True:
    word = input("Word (or 'stop'): ")
    if word == "stop":
        break
    print(word.upper())
print("Bye")`,
          inputs: ['hello', 'python', 'stop']
        }
      ]
    },
    {
      heading: 'Nested loops',
      html: `
        <p>A loop inside a loop is <b>nested</b>. The inner loop runs completely for <b>each</b> round of the outer loop. So 3 outer rounds &times; 4 inner rounds = 12 runs of the inner block. Watch it in 3D below.</p>`,
      examples: [
        {
          code: py`for row in range(1, 4):
    line = ""
    for col in range(1, 5):
        line += f"{row * col:4}"
    print(line)`
        },
        {
          code: py`for i in range(1, 6):
    print("*" * i)`
        }
      ]
    },
    {
      heading: 'Useful loop helpers',
      html: `
        <ul>
          <li><code>enumerate(items)</code> gives you the position <b>and</b> the item each time.</li>
          <li><code>zip(a, b)</code> walks through two collections side by side.</li>
          <li><code>reversed(x)</code> and <code>sorted(x)</code> loop in reverse or sorted order.</li>
        </ul>
        <p>Chapter 2 uses these a lot.</p>`,
      examples: [
        {
          code: py`names = ["Ada", "Grace", "Linus"]
for i, name in enumerate(names, start=1):
    print(i, name)

scores = [91, 88, 75]
for name, score in zip(names, scores):
    print(f"{name}: {score}")

for name in sorted(names, reverse=True):
    print(name)`
        }
      ]
    }
  ],
  mistakes: [
    'An infinite <code>while</code> loop: forgetting to change the variable the condition checks.',
    'Off by one: <code>range(1, 10)</code> stops at 9. Use <code>range(1, 11)</code> for 1 to 10.',
    'Changing a list while looping over it. Loop over a copy, or build a new list.',
    'Putting <code>total = 0</code> <b>inside</b> the loop, so it resets every round.'
  ],
  recap: [
    '<code>for x in collection:</code> visits each item; <code>range(start, stop, step)</code> makes numbers.',
    '<code>while condition:</code> repeats while the condition is true.',
    '<code>break</code> exits, <code>continue</code> skips ahead, loop <code>else</code> runs if there was no break.',
    'Nested loops: the inner loop runs fully for each outer round.',
    '<code>enumerate</code> adds positions; <code>zip</code> pairs collections.'
  ],
  exercises: [
    {
      id: 'loop-sum-evens',
      title: 'Sum of even numbers',
      instructions: `<p>Finish <code>sum_evens(n)</code>. Return the sum of all even numbers from 0 up to and including <code>n</code>. <code>sum_evens(10)</code> is 0+2+4+6+8+10 = 30. Use a loop.</p>`,
      starter: py`def sum_evens(n):
    total = 0
    return total`,
      hint: 'for i in range(0, n + 1, 2): total += i',
      solution: py`def sum_evens(n):
    total = 0
    for i in range(0, n + 1, 2):
        total += i
    return total`,
      tests: py`
test('sum_evens(10) is 30', lambda: assert_equal(sum_evens(10), 30))
test('sum_evens(7) is 12', lambda: assert_equal(sum_evens(7), 12))
test('sum_evens(0) is 0', lambda: assert_equal(sum_evens(0), 0))
test('uses a loop', lambda: assert_true(uses("For") or uses("While"), "Use a for or while loop."))
`
    },
    {
      id: 'loop-fizzbuzz',
      title: 'FizzBuzz',
      instructions: `<p>The classic interview question. Print the numbers from 1 to 15, but print <code>Fizz</code> for multiples of 3, <code>Buzz</code> for multiples of 5, and <code>FizzBuzz</code> for multiples of both.</p>`,
      starter: py`for n in range(1, 16):
    print(n)`,
      hint: 'Check n % 15 == 0 (both) first, then n % 3, then n % 5, else print n.',
      solution: py`for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    elif n % 3 == 0:
        print("Fizz")
    elif n % 5 == 0:
        print("Buzz")
    else:
        print(n)`,
      tests: py`
expected = ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]
test('prints 15 lines', lambda: assert_equal(len(output()), 15))
test('the right words', lambda: assert_equal(output(), expected))
`
    },
    {
      id: 'loop-digits',
      title: 'Count the digits',
      instructions: `<p>Finish <code>count_digits(n)</code> using a <code>while</code> loop: keep dividing <code>n</code> by 10 (with <code>//</code>) and count the steps. <code>count_digits(4096)</code> is 4. Treat 0 as 1 digit.</p>`,
      starter: py`def count_digits(n):
    count = 0
    return count`,
      hint: 'if n == 0: return 1. Then: while n > 0: n //= 10; count += 1',
      solution: py`def count_digits(n):
    if n == 0:
        return 1
    count = 0
    while n > 0:
        n //= 10
        count += 1
    return count`,
      tests: py`
test('4096', lambda: assert_equal(count_digits(4096), 4))
test('7', lambda: assert_equal(count_digits(7), 1))
test('0', lambda: assert_equal(count_digits(0), 1))
test('10**12', lambda: assert_equal(count_digits(10**12), 13))
test('uses while', lambda: assert_true(uses("While"), "Use a while loop."))
`
    },
    {
      id: 'loop-prime',
      title: 'Is it prime?',
      instructions: `<p>A prime number has exactly two divisors: 1 and itself (2, 3, 5, 7, 11...). Finish <code>is_prime(n)</code>. Numbers below 2 are not prime. Tip: you only need to test divisors up to the square root of <code>n</code>.</p>`,
      starter: py`def is_prime(n):
    return True`,
      hint: 'if n < 2: return False. for d in range(2, int(n ** 0.5) + 1): if n % d == 0: return False. After the loop: return True.',
      solution: py`def is_prime(n):
    if n < 2:
        return False
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            return False
    return True`,
      tests: py`
test('primes', lambda: assert_equal([n for n in range(30) if is_prime(n)], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]))
test('1 is not prime', lambda: assert_equal(is_prime(1), False))
test('a big prime: 7919', lambda: assert_equal(is_prime(7919), True))
test('a big non-prime: 7917', lambda: assert_equal(is_prime(7917), False))
`
    }
  ],
  quiz: [
    { q: 'What numbers does <code>range(3)</code> give?', options: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3', '3'], answer: 1, explain: 'range(3) starts at 0 and stops before 3.' },
    { q: 'What does <code>list(range(10, 0, -3))</code> give?', options: ['[10, 7, 4, 1]', '[10, 7, 4]', '[1, 4, 7, 10]', '[]'], answer: 0, explain: 'Start at 10, step -3, stop before 0: 10, 7, 4, 1.' },
    { q: 'How many times does the inner <code>print</code> run?<pre>for a in range(3):\n    for b in range(4):\n        print(a, b)</pre>', options: ['3', '4', '7', '12'], answer: 3, explain: 'The inner loop runs 4 times for each of the 3 outer rounds.' },
    { q: 'What does <code>continue</code> do?', options: ['Leaves the loop', 'Skips to the next round', 'Pauses', 'Restarts the loop from the beginning'], answer: 1, explain: 'continue skips the rest of the current round only.' },
    { q: 'When does a loop\'s <code>else</code> block run?', options: ['When the loop never runs', 'When the loop ends without break', 'After every round', 'Only after break'], answer: 1, explain: 'The else runs if the loop finished normally, with no break.' },
    { q: 'What does <code>enumerate(["a", "b"])</code> give as you loop?', options: ['"a", "b"', '(0, "a"), (1, "b")', '(1, "a"), (2, "b")', '0, 1'], answer: 1, explain: 'enumerate pairs each item with its position, starting at 0 by default.' }
  ],
  project: {
    id: 'loop-guess',
    title: 'Project: Number guessing game',
    instructions: `<p>Write a guessing game. The secret number is <code>secret = 37</code> (in a real game you would use <code>random.randint(1, 100)</code>). The player has up to <b>7 tries</b>.</p>
      <ul>
        <li>Each try, read a guess with <code>input("Guess: ")</code> and convert it to an int.</li>
        <li>Print <code>Too low</code> or <code>Too high</code>, or, when it is right, <code>Correct! You got it in N tries.</code> and stop.</li>
        <li>If all 7 tries are used up, print <code>Out of tries. It was 37.</code></li>
      </ul>
      <p>The checker plays these guesses: 50, 25, 37. Try other guesses in the Input box (one per line), for example seven wrong ones.</p>`,
    starter: py`secret = 37

guess = int(input("Guess: "))
`,
    inputs: ['50', '25', '37'],
    hint: 'for attempt in range(1, 8): read the guess; if it equals secret, print the success message and break; elif lower, "Too low"; else "Too high". Put the "Out of tries" message in the loop\'s else block.',
    solution: py`secret = 37

for attempt in range(1, 8):
    guess = int(input("Guess: "))
    if guess == secret:
        print(f"Correct! You got it in {attempt} tries.")
        break
    elif guess < secret:
        print("Too low")
    else:
        print("Too high")
else:
    print(f"Out of tries. It was {secret}.")`,
    tests: py`
lines = [l for l in output() if not l.startswith("Guess:")]   # skip the typed guesses
test('says Too high for 50', lambda: assert_equal(lines[0], "Too high"))
test('says Too low for 25', lambda: assert_equal(lines[1], "Too low"))
test('wins on the third try', lambda: assert_equal(lines[-1], "Correct! You got it in 3 tries."))
test('stops asking after the right answer', lambda: assert_equal(len(lines), 3))
test('uses a loop', lambda: assert_true(uses("For") or uses("While"), "Use a loop for the tries."))
`,
    stretch: ['Use <code>random.randint(1, 100)</code> for a real secret.', 'Tell the player when they are within 5 ("Very close!").', 'Keep a list of guesses and print them at the end.']
  }
});
