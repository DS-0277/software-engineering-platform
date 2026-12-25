window.LESSONS.push({
  id: 'counting',
  title: 'Counting Without Listing',
  summary: 'How many ways are there? Multiply, instead of writing them all down.',
  sections: [
    {
      heading: 'Two rules',
      html: `
        <p><b>And: multiply.</b> 3 shirts <b>and</b> 4 trousers make 3 · 4 = 12 outfits.</p>
        <p><b>Or: add.</b> 3 buses <b>or</b> 2 trains make 3 + 2 = 5 ways to travel.</p>
        <p>Almost everything else follows from these two.</p>`
    },
    {
      heading: 'Two questions',
      html: `
        <p>When you choose <code>k</code> out of <code>n</code> things, ask: does the <b>order</b> matter? May I take the same thing <b>again</b>?</p>`,
      examples: [
        { code: py`
import math

print("order matters:       ", math.perm(5, 3))        # 5 · 4 · 3
print("order does not count:", math.comb(5, 3))        # each group was counted 3! = 6 times
print("PIN with 4 digits:   ", 10 ** 4)
print("all orders of 5:     ", math.factorial(5))
print("subsets of 5:        ", 2 ** 5)
` }
      ]
    },
    {
      heading: 'Order does not count',
      html: `
        <p>Choose 3 of 5 people for a team. First count as if the order matters: 5 · 4 · 3 = 60. But Ann, Ben, Cleo is the same team as Cleo, Ann, Ben. Each team was counted 3! = 6 times. So 60 / 6 = <b>10</b>. We write "5 over 3" or <code>comb(5, 3)</code>.</p>
        <p><b>Pascal's triangle</b> gives the same numbers by adding only: a team of 3 from 5 either has the last person (then 2 from 4) or not (then 3 from 4).</p>`,
      examples: [
        { code: py`
def pascal(rows):
    row = [1]
    for _ in range(rows):
        print(" ".join(f"{x:2}" for x in row).center(20))
        row = [1] + [a + b for a, b in zip(row, row[1:])] + [1]

pascal(6)
` }
      ]
    },
    {
      heading: 'Count the opposite',
      html: `
        <p>How many PINs with 4 digits have <b>at least one</b> digit twice or more? That is hard to count. Count the opposite: all digits different: 10 · 9 · 8 · 7 = 5040. So 10,000 − 5040 = <b>4960</b>.</p>`,
      tip: 'In a room with only 23 people, the chance that two have the same birthday is more than one half. The same surprise makes collisions in hash tables frequent (Chapter 6).'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>A formula <code>O(1) to O(k)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(1)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>only the number is asked</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you need the things themselves: backtracking</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'counting-1',
      title: 'Ways on the grid',
      instructions: `<p>The robot from Chapter 18 goes only right and down. There are no walls. Write <code>grid_ways(rows, cols)</code> without a table, for grids with 1000 rows and columns. In total it makes <code>rows − 1 + cols − 1</code> steps. Which of them go down?</p>`,
      starter: py`
def grid_ways(rows, cols):
    pass

print(grid_ways(3, 3))
`,
      hint: 'Choose the places of the steps down: comb(all steps, rows − 1).',
      solution: py`
import math

def grid_ways(rows, cols):
    return math.comb(rows + cols - 2, rows - 1)

print(grid_ways(3, 3))
`,
      tests: py`
test('grid_ways(3, 3) gives 6', lambda: assert_equal(grid_ways(3, 3), 6))
test('grid_ways(1, 9) gives 1', lambda: assert_equal(grid_ways(1, 9), 1))
test('grid_ways(3, 7) gives 28', lambda: assert_equal(grid_ways(3, 7), 28))
test('grid_ways(1000, 1000) % 1_000_007 gives __import__("math").comb(1998, 999) % 1_000_007', lambda: assert_equal(grid_ways(1000, 1000) % 1_000_007, __import__("math").comb(1998, 999) % 1_000_007))
`
    },
    {
      id: 'counting-2',
      title: 'Mixed letters',
      instructions: `<p>Write <code>anagrams(word)</code>: how many <b>different</b> orders do the letters have? <code>"LOOP"</code> has 12, not 24, because the two O are the same.</p>`,
      starter: py`
def anagrams(word):
    pass

print(anagrams("LOOP"))
`,
      hint: 'All orders: factorial of the length. Divide by the factorial of how often each letter appears.',
      solution: py`
import math
from collections import Counter

def anagrams(word):
    ways = math.factorial(len(word))
    for n in Counter(word).values():
        ways //= math.factorial(n)
    return ways

print(anagrams("LOOP"))
`,
      tests: py`
test('anagrams("LOOP") gives 12', lambda: assert_equal(anagrams("LOOP"), 12))
test('anagrams("MISSISSIPPI") gives 34650', lambda: assert_equal(anagrams("MISSISSIPPI"), 34650))
test('anagrams("AAAA") gives 1', lambda: assert_equal(anagrams("AAAA"), 1))
test('anagrams("") gives 1', lambda: assert_equal(anagrams(""), 1))
test('anagrams("ABCDEFGHIJ") gives 3628800', lambda: assert_equal(anagrams("ABCDEFGHIJ"), 3628800))
`
    }
  ],
  quiz: [
    { q: '6 runners. In how many ways can gold, silver and bronze be given?', options: ['20', '120', '216'], answer: 1, explain: 'The order matters: 6 · 5 · 4.' },
    { q: '6 friends. In how many ways can you invite 3 of them?', options: ['20', '120', '18'], answer: 0, explain: 'The order does not matter: 120 / 6.' },
    { q: '"At least one" is hard to count. What do you do?', options: ['Guess', 'List everything', 'Count the cases with none, and subtract them from all'], answer: 2, explain: 'The opposite is often much easier.' }
  ],
  project: {
    id: 'counting-p',
    title: 'The number of a word',
    instructions: `<p>All orders of the letters are sorted like in a dictionary: for "ABC" they are ABC, ACB, BAC, BCA, CAB, CBA. Write <code>position(word)</code>: which number has this word, counting from 1? All letters are different. The word can have 20 letters, so do not list them.</p>
      <p>Look at the first letter: how many smaller letters are there? Each of them starts <code>(n − 1)!</code> words that come before.</p>`,
    starter: py`
def position(word):
    pass

print(position("BCA"))
`,
    hint: 'For each place i: smaller = number of letters <b>after</b> i that are smaller than word[i]. Add smaller · factorial(letters after i).',
    solution: py`
import math

def position(word):
    place, n = 1, len(word)
    for i, x in enumerate(word):
        smaller = sum(y < x for y in word[i + 1:])
        place += smaller * math.factorial(n - 1 - i)
    return place

print(position("BCA"))
`,
    tests: py`
test('position("BCA") gives 4', lambda: assert_equal(position("BCA"), 4))
test('position("ABC") gives 1', lambda: assert_equal(position("ABC"), 1))
test('position("CBA") gives 6', lambda: assert_equal(position("CBA"), 6))
test('position("A") gives 1', lambda: assert_equal(position("A"), 1))
test('position("ZYXWVUTSRQPONMLKJIHG") gives 2432902008176640000', lambda: assert_equal(position("ZYXWVUTSRQPONMLKJIHG"), 2432902008176640000))
test('position("PARCEL") gives 499', lambda: assert_equal(position("PARCEL"), 499))
`
  }
});
