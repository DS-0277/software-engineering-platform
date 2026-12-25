window.LESSONS.push({
  id: 'thinking-recursively',
  title: 'Thinking Recursively',
  summary: 'Solve one small piece, and let somebody else solve the rest. That somebody is you.',
  sections: [
    {
      heading: 'Crates inside crates',
      html: `
        <p>You open a crate. In it lie some letters and more crates. How many letters are there in total? Count the letters you see. Then do <b>exactly the same</b> with each inner crate, and add up.</p>`
    },
    {
      heading: 'Two parts, always',
      html: `
        <ol><li>The <b>base case</b>: a problem so small that you know the answer at once. An empty list has the sum 0.</li><li>The <b>recursive step</b>: make the problem smaller, call yourself, and use the answer.</li></ol>`,
      examples: [
        { code: py`
def total(numbers):
    if not numbers:                          # base case
        return 0
    return numbers[0] + total(numbers[1:])   # a smaller problem

def count_letters(crate):
    letters = 0
    for thing in crate:
        if isinstance(thing, list):
            letters += count_letters(thing)  # a crate inside the crate
        else:
            letters += 1
    return letters

print(total([4, 7, 1]))
print(count_letters(["a", ["b", "c", ["d"]], [], "e"]))
` }
      ]
    },
    {
      heading: 'Trust the call',
      html: `
        <p>Do not follow every call down in your head. That only makes you dizzy. Ask three questions:</p>
        <ul><li>Is the smallest case right?</li><li>Does each call get a <b>smaller</b> problem, so that it reaches the smallest case?</li><li>If the inner call gives the right answer, is mine right too?</li></ul>
        <p>Three times yes, and the function is correct. It is the same thinking as a loop invariant.</p>`
    },
    {
      heading: 'When does it fit?',
      html: `
        <p>Recursion fits when the data looks the same at every size: folders in folders, trees, nested lists. It also fits when a problem falls into smaller problems of the same kind.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>total: <code>O(n) calls, but O(n²) with the copies</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n) waiting calls</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the data is nested, or the problem contains itself</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>a simple loop does it just as well</p></div></div>`,
      tip: '<code>numbers[1:]</code> copies the list each time. Give the position to the call instead: <code>total(numbers, i + 1)</code>.'
    }
  ],
  exercises: [
    {
      id: 'thinking-recursively-1',
      title: 'Reverse a text',
      instructions: `<p>Write <code>backwards(text)</code> with recursion and without a loop or a slice with a step.</p>`,
      starter: py`
def backwards(text):
    pass

print(backwards("town"))
`,
      hint: 'The empty text is its own reverse. Otherwise: reverse everything after the first letter, then add the first letter at the end.',
      solution: py`
def backwards(text):
    if text == "":
        return ""
    return backwards(text[1:]) + text[0]

print(backwards("town"))
`,
      tests: py`
test('backwards("town") gives "nwot"', lambda: assert_equal(backwards("town"), "nwot"))
test('backwards("") gives ""', lambda: assert_equal(backwards(""), ""))
test('backwards("a") gives "a"', lambda: assert_equal(backwards("a"), "a"))
test("It calls itself", lambda: assert_true(source.count("backwards(") >= 3 and not uses("For") and not uses("While"), "Use recursion here, not a loop."))
`
    },
    {
      id: 'thinking-recursively-2',
      title: 'How deep?',
      instructions: `<p>Write <code>depth(crate)</code>: how deep are the lists nested? <code>[]</code> and <code>[1, 2]</code> have depth 1. <code>[1, [2, [3]]]</code> has depth 3.</p>`,
      starter: py`
def depth(crate):
    pass

print(depth([1, [2, [3]]]))
`,
      hint: '1 for this list, plus the deepest of the lists inside. If there are none, that is 0.',
      solution: py`
def depth(crate):
    return 1 + max([depth(x) for x in crate if isinstance(x, list)], default=0)

print(depth([1, [2, [3]]]))
`,
      tests: py`
test('depth([]) gives 1', lambda: assert_equal(depth([]), 1))
test('depth([1, 2]) gives 1', lambda: assert_equal(depth([1, 2]), 1))
test('depth([1, [2, [3]]]) gives 3', lambda: assert_equal(depth([1, [2, [3]]]), 3))
test('depth([[], [[]], 5]) gives 3', lambda: assert_equal(depth([[], [[]], 5]), 3))
`
    }
  ],
  quiz: [
    { q: 'What is the base case?', options: ['The first call', 'A problem so small that the answer is known without another call', 'The biggest problem'], answer: 1, explain: 'Without it, the calls never end.' },
    { q: 'What must be true for each recursive call?', options: ['Its problem is smaller than mine', 'It is faster than mine', 'It returns a list'], answer: 0, explain: 'Only then do we surely reach the base case.' },
    { q: 'How do you best check a recursive function?', options: ['Follow every call to the end in your head', 'Only by running it', 'Check the base case, then check one step while trusting the inner call'], answer: 2, explain: 'The inner call is the same function, so if both parts are right, all is right.' }
  ],
  project: {
    id: 'thinking-recursively-p',
    title: 'Flatten the shelf',
    instructions: `<p>Write <code>flatten(things)</code>: takes a list with lists inside lists, and returns one flat list in the same order. Then write <code>deep_sum(things)</code>, which adds each number times its depth: <code>[1, [2, [3]]]</code> gives 1×1 + 2×2 + 3×3 = 14.</p>`,
    starter: py`
def flatten(things):
    pass

def deep_sum(things, depth=1):
    pass
`,
    hint: 'In both: for each thing, is it a list? Then call yourself. For deep_sum the inner call gets depth + 1.',
    solution: py`
def flatten(things):
    flat = []
    for t in things:
        if isinstance(t, list):
            flat.extend(flatten(t))
        else:
            flat.append(t)
    return flat

def deep_sum(things, depth=1):
    return sum(deep_sum(t, depth + 1) if isinstance(t, list) else t * depth for t in things)
`,
    tests: py`
test('flatten([1, [2, [3, 4]], [], [[5]]]) gives [1, 2, 3, 4, 5]', lambda: assert_equal(flatten([1, [2, [3, 4]], [], [[5]]]), [1, 2, 3, 4, 5]))
test('flatten([]) gives []', lambda: assert_equal(flatten([]), []))
test('deep_sum([1, [2, [3]]]) gives 14', lambda: assert_equal(deep_sum([1, [2, [3]]]), 14))
test('deep_sum([[1, 1], 2, [1, 1]]) gives 10', lambda: assert_equal(deep_sum([[1, 1], 2, [1, 1]]), 10))
`
  }
});
