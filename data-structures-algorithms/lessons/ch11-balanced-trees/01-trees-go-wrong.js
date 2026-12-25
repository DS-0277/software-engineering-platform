window.LESSONS.push({
  id: 'trees-go-wrong',
  title: 'When Trees Go Wrong',
  summary: 'The same seven keys can make a tree of height 2 or of height 6. It depends only on the order in which they come.',
  sections: [
    {
      heading: 'The order decides',
      html: `
        <p>Add 40, 20, 60, 10, 30, 50, 70 and you get a bushy tree. Add the same keys sorted, and you get a chain. And sorted data is common: dates, order numbers, names from a list.</p>
        <p>Random order is quite good: on average the height is only about two times the best possible one, or a little more. But you cannot ask your users to be random.</p>`,
      examples: [
        { code: py`
def height_after(keys):
    root, best = None, 0
    for key in keys:
        if root is None:
            root = [key, None, None]
            continue
        node, depth = root, 0
        while True:
            side = 1 if key < node[0] else 2
            depth += 1
            if node[side] is None:
                node[side] = [key, None, None]
                break
            node = node[side]
        best = max(best, depth)
    return best

import random
random.seed(5)
keys = list(range(1000))
print("sorted  ", height_after(keys))
random.shuffle(keys)
print("shuffled", height_after(keys))
print("best    ", (1000).bit_length() - 1)
` }
      ]
    },
    {
      heading: 'The idea of balancing',
      html: `
        <p>A <b>balanced</b> tree repairs itself after every change. Each kind has its own rule, and all of them promise the same: the height stays <code>O(log n)</code>, whatever comes in.</p>
        <ul><li><b>AVL tree</b>: the heights of two brothers differ by at most 1.</li><li><b>Red-black tree</b>: coloured nodes, a looser rule, fewer repairs.</li><li><b>B-tree</b>: many keys in one node, so the tree is very flat.</li><li><b>Skip list</b>: no tree at all, but coins.</li></ul>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Plain search tree: <code>O(log n) to O(n)</code></li><li>Balanced: always <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>keys may come in any order</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>all keys are known and never change: a sorted array is enough</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'trees-go-wrong-1',
      title: 'Best and worst height',
      instructions: `<p>Write <code>best_height(n)</code> and <code>worst_height(n)</code> for a search tree with <code>n</code> keys (<code>n &gt;= 1</code>, a single node has height 0).</p>`,
      starter: py`
def best_height(n):
    pass

def worst_height(n):
    pass
`,
      hint: 'Height h has room for 2^(h+1) - 1 keys. bit_length helps.',
      solution: py`
def best_height(n):
    return n.bit_length() - 1

def worst_height(n):
    return n - 1
`,
      tests: py`
test('[best_height(n) for n in (1, 2, 3, 4, 7, 8)] gives [0, 1, 1, 2, 2, 3]', lambda: assert_equal([best_height(n) for n in (1, 2, 3, 4, 7, 8)], [0, 1, 1, 2, 2, 3]))
test('best_height(10 ** 9) gives 29', lambda: assert_equal(best_height(10 ** 9), 29))
test('worst_height(1000) gives 999', lambda: assert_equal(worst_height(1000), 999))
`
    },
    {
      id: 'trees-go-wrong-2',
      title: 'A good order',
      instructions: `<p>You have a sorted list, and you want to add the keys to a <b>plain</b> search tree so that it becomes as low as possible. Write <code>good_order(keys)</code>: the keys in such an order.</p>`,
      starter: py`
def good_order(keys):
    pass

print(good_order([1, 2, 3, 4, 5, 6, 7]))
`,
      hint: 'The middle key first. Then a good order for the left part and one for the right part.',
      solution: py`
def good_order(keys):
    if not keys:
        return []
    mid = len(keys) // 2
    return [keys[mid]] + good_order(keys[:mid]) + good_order(keys[mid + 1:])

print(good_order([1, 2, 3, 4, 5, 6, 7]))
`,
      tests: py`
def height(keys):
    root, best = None, 0
    for k in keys:
        if root is None: root = [k, None, None]; continue
        n, d = root, 0
        while True:
            s = 1 if k < n[0] else 2; d += 1
            if n[s] is None: n[s] = [k, None, None]; break
            n = n[s]
        best = max(best, d)
    return best
for n in (1, 7, 10, 500):
    test(f"{n} keys", lambda n=n: assert_equal([sorted(good_order(list(range(n)))), height(good_order(list(range(n))))], [list(range(n)), n.bit_length() - 1]))
`
    }
  ],
  quiz: [
    { q: 'Which order makes the worst search tree?', options: ['Random order', 'Sorted order', 'The middle first'], answer: 1, explain: 'Each key goes to the same side, so the tree is a chain.' },
    { q: 'What do all balanced trees promise?', options: ['Height 1', 'No repairs', 'A height of O(log n), whatever the order of the keys'], answer: 2, explain: 'Each kind has its own rule to keep this promise.' },
    { q: 'Your keys are fixed and never change. What is the simplest good structure?', options: ['A sorted array with binary search', 'A red-black tree', 'A linked list'], answer: 0, explain: 'Balancing is only needed when keys come and go.' }
  ],
  project: {
    id: 'trees-go-wrong-p',
    title: 'Watch the height grow',
    instructions: `<p>Write <code>average_height(n, tries, seed)</code>: builds <code>tries</code> plain search trees with the keys 0 to n − 1 in random order (<code>random.Random(seed)</code> and <code>shuffle</code>) and returns the average height. Then write <code>factor(n)</code>: the average of 20 tries with seed 1, divided by the best height, rounded to one decimal.</p>`,
    starter: py`
import random

def average_height(n, tries, seed):
    pass

def factor(n):
    pass
`,
    hint: 'The height of one tree can be found while adding: count the steps of each new key and keep the maximum.',
    solution: py`
import random

def height(keys):
    left, right, depth, best = {}, {}, {}, 0
    root = keys[0]
    depth[root] = 0
    for key in keys[1:]:
        node = root
        while True:
            side = left if key < node else right
            if node not in side:
                side[node] = key
                depth[key] = depth[node] + 1
                best = max(best, depth[key])
                break
            node = side[node]
    return best

def average_height(n, tries, seed):
    r, total = random.Random(seed), 0
    for _ in range(tries):
        keys = list(range(n))
        r.shuffle(keys)
        total += height(keys)
    return total / tries

def factor(n):
    return round(average_height(n, 20, 1) / (n.bit_length() - 1), 1)
`,
    tests: py`
@test("Tiny trees")
def _(): assert_equal([average_height(1, 5, 1), average_height(2, 5, 1)], [0, 1])
@test("Between best and worst")
def _(): h = average_height(500, 5, 3); assert_true(14 < h < 26, f"The average height was {h}.")
@test("The factor is about 2")
def _(): f = factor(1000); assert_true(1.9 <= f <= 2.8, f"The factor was {f}.")
`
  }
});
