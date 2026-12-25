window.LESSONS.push({
  id: 'stacks-at-work',
  title: 'Stacks at Work',
  summary: 'Matching brackets, undo and redo, and how a computer works out 2 + 3 × 4.',
  sections: [
    {
      heading: 'Matching brackets',
      html: `
        <p><code>{[()]}</code> is fine. <code>([)]</code> is not, because the last one opened must be closed first. "Last … first" is the sign of a stack.</p>
        <p>Push every opening bracket. For every closing one, the top must be its partner. At the end, the stack must be empty.</p>`,
      examples: [
        { code: py`
def balanced(text):
    partner = {")": "(", "]": "[", "}": "{"}
    stack = []
    for c in text:
        if c in "([{":
            stack.append(c)
        elif c in partner:
            if not stack or stack.pop() != partner[c]:
                return False
    return not stack

for t in ("{[()]}", "([)]", "((", ")"):
    print(t, balanced(t))
` }
      ]
    },
    {
      heading: 'Two stacks: undo and redo',
      html: `
        <p>Every change goes on the undo stack. Undo takes it off and puts it on the redo stack. A <b>new</b> change clears the redo stack, because the old future no longer fits.</p>`
    },
    {
      heading: 'Working out an expression',
      html: `
        <p>In <code>2 + 3 * 4</code> the <code>*</code> comes first, although <code>+</code> is read first. The <b>shunting yard</b> idea of Dijkstra uses a stack for operators that have to wait. An operator waits until the next one is not stronger.</p>
        <p>First we turn the expression into <b>postfix</b> form: <code>2 3 4 * +</code>. There every operator follows its two numbers, and brackets are no longer needed. Then a second stack works out the numbers.</p>`,
      examples: [
        { code: py`
def postfix(tokens):
    stack = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b, a = stack.pop(), stack.pop()     # the second one comes off first
            stack.append({"+": a + b, "-": a - b, "*": a * b, "/": a / b if b else None}[t])
        else:
            stack.append(float(t))
    return stack.pop()

print(postfix("2 3 4 * +".split()))
print(postfix("8 2 - 3 /".split()))
` }
      ],
      tip: 'Watch the order for minus and divide. The number on top is the <b>right</b> one.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>One pass over the text <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n) for the stack</p></div><div style="--cc:#48691f"><b>Use it when</b><p>things that open and close, or wait for each other</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>the order of arrival decides: use a queue</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'stacks-at-work-1',
      title: 'Postfix with whole numbers',
      instructions: `<p>Write <code>calculate(tokens)</code> for a list of texts such as <code>["2", "1", "+", "3", "*"]</code>. Division gives a whole number, cut towards zero: <code>-7 / 2</code> is <code>-3</code>.</p>`,
      starter: py`
def calculate(tokens):
    pass

print(calculate(["2", "1", "+", "3", "*"]))
`,
      hint: 'int(a / b) cuts towards zero, but // rounds down.',
      solution: py`
def calculate(tokens):
    stack = []
    for t in tokens:
        if t in ("+", "-", "*", "/"):
            b, a = stack.pop(), stack.pop()
            if t == "+":
                stack.append(a + b)
            elif t == "-":
                stack.append(a - b)
            elif t == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(t))
    return stack.pop()

print(calculate(["2", "1", "+", "3", "*"]))
`,
      tests: py`
test('calculate(["2", "1", "+", "3", "*"]) gives 9', lambda: assert_equal(calculate(["2", "1", "+", "3", "*"]), 9))
test('calculate(["4", "13", "5", "/", "+"]) gives 6', lambda: assert_equal(calculate(["4", "13", "5", "/", "+"]), 6))
test('calculate(["-7", "2", "/"]) gives -3', lambda: assert_equal(calculate(["-7", "2", "/"]), -3))
test('calculate(["5"]) gives 5', lambda: assert_equal(calculate(["5"]), 5))
test('calculate(["10", "3", "-"]) gives 7', lambda: assert_equal(calculate(["10", "3", "-"]), 7))
`
    },
    {
      id: 'stacks-at-work-2',
      title: 'Tidy path',
      instructions: `<p>Computers write paths like <code>/home/ann/../ben/./docs//</code>. <code>..</code> goes one folder up, <code>.</code> and empty parts do nothing. Write <code>tidy(path)</code>, which returns the short form: <code>/home/ben/docs</code>. The top is <code>/</code>, and going up from there stays there.</p>`,
      starter: py`
def tidy(path):
    pass

print(tidy("/home/ann/../ben/./docs//"))
`,
      hint: 'Split at "/". Push names, pop on "..", skip "" and ".".',
      solution: py`
def tidy(path):
    stack = []
    for part in path.split("/"):
        if part == "..":
            if stack:
                stack.pop()
        elif part and part != ".":
            stack.append(part)
    return "/" + "/".join(stack)

print(tidy("/home/ann/../ben/./docs//"))
`,
      tests: py`
test('tidy("/home/ann/../ben/./docs//") gives "/home/ben/docs"', lambda: assert_equal(tidy("/home/ann/../ben/./docs//"), "/home/ben/docs"))
test('tidy("/../..") gives "/"', lambda: assert_equal(tidy("/../.."), "/"))
test('tidy("/a/b/c") gives "/a/b/c"', lambda: assert_equal(tidy("/a/b/c"), "/a/b/c"))
test('tidy("/a/./b/../../c/") gives "/c"', lambda: assert_equal(tidy("/a/./b/../../c/"), "/c"))
`
    }
  ],
  quiz: [
    { q: 'Why is <code>not stack</code> checked at the end of the bracket program?', options: ['Some opened brackets may never have been closed', 'To empty the stack', 'To count the brackets'], answer: 0, explain: '"((" has no wrong closing bracket, but it is not balanced.' },
    { q: 'What is <code>6 2 - 3 *</code> in postfix?', options: ['0', '12', '18'], answer: 1, explain: '6 - 2 = 4, then 4 × 3.' },
    { q: 'You undo two changes and then type something new. What happens to redo?', options: ['It still works for both', 'It is cleared', 'It redoes the new change'], answer: 1, explain: 'The old future no longer belongs to the new text.' }
  ],
  project: {
    id: 'stacks-at-work-p',
    title: 'A small calculator',
    instructions: `<p>Write <code>evaluate(text)</code> for whole numbers with <code>+</code>, <code>-</code>, <code>*</code>, brackets and spaces, for example <code>"2 * (3 + 4) - 5"</code>. Do not use <code>eval</code>. Use two stacks, one for numbers and one for operators.</p>`,
    starter: py`
def evaluate(text):
    pass

print(evaluate("2 * (3 + 4) - 5"))
`,
    hint: 'Before you push an operator, work out all waiting operators that are at least as strong. On ")" work out everything back to "(". At the end work out the rest.',
    solution: py`
def evaluate(text):
    strength = {"+": 1, "-": 1, "*": 2}
    numbers, waiting = [], []

    def work():
        op, b, a = waiting.pop(), numbers.pop(), numbers.pop()
        numbers.append(a + b if op == "+" else a - b if op == "-" else a * b)

    i = 0
    while i < len(text):
        c = text[i]
        if c.isdigit():
            j = i
            while j < len(text) and text[j].isdigit():
                j += 1
            numbers.append(int(text[i:j]))
            i = j
            continue
        if c == "(":
            waiting.append(c)
        elif c == ")":
            while waiting[-1] != "(":
                work()
            waiting.pop()
        elif c in strength:
            while waiting and waiting[-1] != "(" and strength[waiting[-1]] >= strength[c]:
                work()
            waiting.append(c)
        i += 1
    while waiting:
        work()
    return numbers[0]

print(evaluate("2 * (3 + 4) - 5"))
`,
    tests: py`
test('evaluate("2 * (3 + 4) - 5") gives 9', lambda: assert_equal(evaluate("2 * (3 + 4) - 5"), 9))
test('evaluate("2 + 3 * 4") gives 14', lambda: assert_equal(evaluate("2 + 3 * 4"), 14))
test('evaluate("10 - 4 - 3") gives 3', lambda: assert_equal(evaluate("10 - 4 - 3"), 3))
test('evaluate("42") gives 42', lambda: assert_equal(evaluate("42"), 42))
test('evaluate("((7))") gives 7', lambda: assert_equal(evaluate("((7))"), 7))
test('evaluate("12*(2-(3-1))") gives 0', lambda: assert_equal(evaluate("12*(2-(3-1))"), 0))
test("It does not use eval", lambda: assert_true(not calls("eval") and not calls("exec"), "Use two stacks."))
`
  }
});
