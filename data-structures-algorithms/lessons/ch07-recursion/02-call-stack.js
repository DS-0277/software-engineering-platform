window.LESSONS.push({
  id: 'call-stack',
  title: 'The Call Stack',
  summary: 'Where do all the waiting calls live? On a stack of notes, one for each call.',
  sections: [
    {
      heading: 'A note for each call',
      html: `
        <p>When a function calls another one, it has to wait. The computer writes a note, a <b>frame</b>: which function, which values, and where to go on afterwards. The notes lie on a stack. The newest call lies on top, and it finishes first.</p>
        <p>Look at the order. Everything <b>before</b> the inner call happens on the way down. Everything <b>after</b> it happens on the way back, in reverse order. This one idea explains most recursive tricks.</p>`,
      examples: [
        { code: py`
def countdown(n, depth=0):
    print("  " * depth + f"start {n}")
    if n > 0:
        countdown(n - 1, depth + 1)
    print("  " * depth + f"end {n}")

countdown(3)
` }
      ]
    },
    {
      heading: 'The stack has a limit',
      html: `
        <p>Each frame needs memory, so recursion of depth <code>n</code> costs <code>O(n)</code> memory, even if you create no list. And the stack is not endless. Python stops at about 1000 calls.</p>
        <p>A <code>RecursionError</code> nearly always means: the base case is missing, or the problem does not get smaller.</p>`,
      examples: [
        { caption: 'No base case is ever reached', expectError: true, code: py`
def forever(n):
    return forever(n + 1)

forever(0)
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>One <code>O(1) step per call</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(depth), for the waiting calls</p></div><div style="--cc:#48691f"><b>Use it when</b><p>the depth is small, such as in a balanced tree</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the depth can reach many thousands: use a loop</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'call-stack-1',
      title: 'Up and down',
      instructions: `<p>Write <code>up_down(n)</code> with recursion: returns the list <code>[n, …, 1, 0, 1, …, n]</code>. For 2: <code>[2, 1, 0, 1, 2]</code>.</p>`,
      starter: py`
def up_down(n):
    pass

print(up_down(2))
`,
      hint: 'up_down(0) is [0]. Otherwise n stands before and after the answer for n - 1.',
      solution: py`
def up_down(n):
    if n == 0:
        return [0]
    return [n] + up_down(n - 1) + [n]

print(up_down(2))
`,
      tests: py`
test('up_down(0) gives [0]', lambda: assert_equal(up_down(0), [0]))
test('up_down(2) gives [2, 1, 0, 1, 2]', lambda: assert_equal(up_down(2), [2, 1, 0, 1, 2]))
test('up_down(4) gives [4, 3, 2, 1, 0, 1, 2, 3, 4]', lambda: assert_equal(up_down(4), [4, 3, 2, 1, 0, 1, 2, 3, 4]))
`
    },
    {
      id: 'call-stack-2',
      title: 'Turn a stack upside down',
      instructions: `<p>Write <code>reverse_stack(stack)</code>: reverses the list in place. You may use only <code>append</code>, <code>pop</code>, recursion and one helper function. No other list, no <code>reverse</code>, no slices.</p>`,
      starter: py`
def reverse_stack(stack):
    pass
`,
      hint: 'Take the top off, reverse the rest, then put the old top at the bottom. "Put at the bottom" is a second recursive function: if empty, append, else pop, go deeper, append back.',
      solution: py`
def put_at_bottom(stack, x):
    if not stack:
        stack.append(x)
        return
    top = stack.pop()
    put_at_bottom(stack, x)
    stack.append(top)

def reverse_stack(stack):
    if stack:
        top = stack.pop()
        reverse_stack(stack)
        put_at_bottom(stack, top)
`,
      tests: py`
@test("Three trays")
def _():
    s = [1, 2, 3]; reverse_stack(s); assert_equal(s, [3, 2, 1])
@test("Empty and one")
def _():
    a, b = [], [7]; reverse_stack(a); reverse_stack(b); assert_equal([a, b], [[], [7]])
@test("The same list, and no short cuts")
def _(): assert_true(not calls("reverse") and not calls("reversed") and not uses("Slice"), "Only append, pop and recursion.")
`
    }
  ],
  quiz: [
    { q: 'What is a stack frame?', options: ['The note for one running call: its values and where to go on', 'The first line of a function', 'An error message'], answer: 0, explain: 'One for each call that has not finished.' },
    { q: 'When does code after the recursive call run?', options: ['Before the inner call', 'On the way back, when the inner call has finished', 'Never'], answer: 1, explain: 'So it runs in reverse order.' },
    { q: 'What does recursion of depth n cost in memory?', options: ['O(1)', 'O(n²)', 'O(n), because n calls are waiting'], answer: 2, explain: 'Each waiting call keeps its frame.' }
  ],
  project: {
    id: 'call-stack-p',
    title: 'Your own stack trace',
    instructions: `<p>Write <code>trace(n)</code> which returns the messages of <code>countdown(n)</code> as a list, for example for 1: <code>["start 1", "start 0", "end 0", "end 1"]</code>. Do it <b>without recursion</b>: use your own stack of notes. Each note is a pair like <code>("start", 2)</code>.</p>`,
    starter: py`
def trace(n):
    pass

print(trace(1))
`,
    hint: 'Begin with the note ("start", n). When you take a "start" note, push the "end" note first and then the "start" note of the smaller number, because the top is done first.',
    solution: py`
def trace(n):
    log, notes = [], [("start", n)]
    while notes:
        what, k = notes.pop()
        log.append(f"{what} {k}")
        if what == "start":
            notes.append(("end", k))
            if k > 0:
                notes.append(("start", k - 1))
    return log

print(trace(1))
`,
    tests: py`
test('trace(0) gives ["start 0", "end 0"]', lambda: assert_equal(trace(0), ["start 0", "end 0"]))
test('trace(1) gives ["start 1", "start 0", "end 0", "end 1"]', lambda: assert_equal(trace(1), ["start 1", "start 0", "end 0", "end 1"]))
test('trace(3)[4] gives "end 0"', lambda: assert_equal(trace(3)[4], "end 0"))
test('len(trace(5000)) gives 10002', lambda: assert_equal(len(trace(5000)), 10002))
`
  }
});
