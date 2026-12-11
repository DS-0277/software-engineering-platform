window.LESSONS.push({
  id: 'inside-cpython',
  title: 'Inside CPython',
  summary: 'What happens when you run a .py file: source to tokens to a syntax tree to bytecode, the stack-based evaluation loop, code objects, and how to read bytecode with dis.',
  sections: [
    {
      heading: 'From source to bytecode',
      html: `
        <p>"Python" the language is a specification. <b>CPython</b> is the standard implementation, written in C, and it is what runs here (compiled to WebAssembly). Running a file goes through these stages:</p>
        <ol>
          <li><b>Tokenize</b>: the text becomes tokens (names, numbers, operators, indents).</li>
          <li><b>Parse</b>: tokens become an <b>abstract syntax tree</b> (AST). Syntax errors are found here, before anything runs.</li>
          <li><b>Compile</b>: the AST becomes <b>bytecode</b>: simple instructions for a virtual machine, stored in <b>code objects</b>.</li>
          <li><b>Execute</b>: the evaluation loop runs the bytecode one instruction at a time.</li>
        </ol>
        <p>Imported modules have their bytecode cached in <code>__pycache__/*.pyc</code> files, so the first three steps are skipped next time.</p>`,
      examples: [
        {
          code: py`import ast, tokenize, io

source = "total = price * 2 + 1"
for tok in tokenize.generate_tokens(io.StringIO(source).readline):
    if tok.string.strip():
        print(tokenize.tok_name[tok.type], repr(tok.string))

tree = ast.parse(source)
print(ast.dump(tree.body[0], indent=1))`
        }
      ]
    },
    {
      heading: 'Code objects',
      html: `
        <p>Every function has a <b>code object</b> in <code>func.__code__</code>. It holds the bytecode plus everything the bytecode refers to by number: constants, variable names, and more. The bytecode itself is just bytes.</p>`,
      examples: [
        {
          code: py`def area(w, h):
    unit = "m2"
    return f"{w * h} {unit}"

code = area.__code__
print("arguments:", code.co_argcount)
print("local names:", code.co_varnames)
print("constants:", code.co_consts)
print("bytecode is", len(code.co_code), "bytes:", code.co_code[:12], "...")`
        }
      ]
    },
    {
      heading: 'Reading bytecode with dis',
      html: `
        <p>The <code>dis</code> module <b>dis</b>assembles bytecode into readable instructions. CPython's virtual machine is a <b>stack machine</b>: most instructions push values onto a value stack or pop them off. <code>a * b + 1</code> becomes:</p>
        <pre>LOAD_FAST a        push a
LOAD_FAST b        push b
BINARY_OP *        pop two, push a*b
LOAD_CONST 1       push 1
BINARY_OP +        pop two, push the sum
RETURN_VALUE       pop it and return it</pre>
        <p>Exact instruction names change between Python versions (Python 3.13 even fuses the two loads into one <code>LOAD_FAST_LOAD_FAST</code>), so read <code>dis</code> output for understanding, never write code that depends on it.</p>`,
      examples: [
        {
          code: py`import dis

def f(a, b):
    return a * b + 1

dis.dis(f)`
        },
        {
          caption: 'An if and a loop become jumps.',
          code: py`import dis

def count_positive(xs):
    n = 0
    for x in xs:
        if x > 0:
            n += 1
    return n

for ins in dis.get_instructions(count_positive):
    if "JUMP" in ins.opname or ins.opname in ("FOR_ITER", "COMPARE_OP"):
        print(ins.opname, ins.argrepr)`
        }
      ]
    },
    {
      heading: 'Why some code is faster',
      html: `
        <p>Knowing that each bytecode instruction costs time explains several classic tips:</p>
        <ul>
          <li><b>Local variables are faster than globals</b>: <code>LOAD_FAST</code> reads a slot by index; <code>LOAD_GLOBAL</code> looks the name up in dicts.</li>
          <li><b>Built-ins like <code>sum()</code> beat Python loops</b>: one call runs a loop in C instead of many bytecode instructions per item.</li>
          <li><b>Comprehensions</b> use specialised instructions like <code>LIST_APPEND</code> instead of looking up and calling <code>.append</code> each time.</li>
          <li>Constant expressions like <code>60 * 60 * 24</code> are folded at compile time.</li>
        </ul>
        <p>Since Python 3.11 the interpreter is also <b>adaptive</b>: it rewrites hot instructions into faster specialised versions (for example, an add it has seen only on ints).</p>`,
      examples: [
        {
          code: py`import dis

def seconds_per_day():
    return 60 * 60 * 24

print([i.argval for i in dis.get_instructions(seconds_per_day) if i.opname.startswith("LOAD")])

def with_loop(xs):
    t = 0
    for x in xs:
        t += x
    return t

def with_builtin(xs):
    return sum(xs)

print(len(list(dis.get_instructions(with_loop))), "instructions (most run once per item)")
print(len(list(dis.get_instructions(with_builtin))), "instructions (the loop runs in C)")`
        }
      ]
    }
  ],
  mistakes: [
    'Thinking Python runs the source text directly. It always compiles to bytecode first.',
    'Relying on exact bytecode names: they change between versions.',
    'Micro-optimising with bytecode tricks before measuring with a profiler.',
    'Deleting __pycache__ to "fix" bugs: it is only a cache and is rebuilt.'
  ],
  recap: [
    'Source → tokens → AST → bytecode → evaluation loop.',
    'Functions carry code objects (<code>__code__</code>) with bytecode, constants and names.',
    'CPython is a stack machine; <code>dis</code> shows the instructions.',
    'Locals, built-ins and comprehensions are fast because they need fewer, cheaper instructions.'
  ],
  exercises: [
    {
      id: 'cp-ops',
      title: 'Count the instructions',
      instructions: `<p>Write <code>opcounts(func)</code> that returns a dict from instruction name to how many times it appears in <code>func</code>'s bytecode. Use <code>dis.get_instructions</code>.</p>`,
      starter: py`import dis

def opcounts(func):
    return {}`,
      hint: 'from collections import Counter; return dict(Counter(i.opname for i in dis.get_instructions(func)))',
      solution: py`import dis
from collections import Counter

def opcounts(func):
    return dict(Counter(i.opname for i in dis.get_instructions(func)))`,
      tests: py`
def sample(a, b, c):
    return a + b + c
counts = opcounts(sample)
test('loads the arguments', lambda: assert_true(any(k.startswith("LOAD_FAST") for k in counts), "Expected LOAD_FAST instructions in the counts."))
test('two adds', lambda: assert_equal(counts.get("BINARY_OP"), 2))
test('one return', lambda: assert_equal(counts.get("RETURN_VALUE"), 1))
`
    },
    {
      id: 'cp-stack',
      title: 'Run a tiny stack machine',
      instructions: `<p>Write <code>run(program)</code> for a mini stack machine. <code>program</code> is a list of instructions: <code>("PUSH", n)</code>, <code>("ADD",)</code>, <code>("MUL",)</code>, <code>("SUB",)</code> (second-from-top minus top), <code>("DUP",)</code> (copy the top). Return the value left on top of the stack at the end.</p>`,
      starter: py`def run(program):
    stack = []
    return None`,
      hint: 'Loop with match ins: case ("PUSH", n): stack.append(n); case ("ADD",): b = stack.pop(); a = stack.pop(); stack.append(a + b) ...',
      solution: py`def run(program):
    stack = []
    for ins in program:
        match ins:
            case ("PUSH", n):
                stack.append(n)
            case ("DUP",):
                stack.append(stack[-1])
            case (op,):
                b, a = stack.pop(), stack.pop()
                stack.append({"ADD": a + b, "SUB": a - b, "MUL": a * b}[op])
    return stack[-1]`,
      tests: py`
test('a * b + 1', lambda: assert_equal(run([("PUSH", 6), ("PUSH", 7), ("MUL",), ("PUSH", 1), ("ADD",)]), 43))
test('subtract order', lambda: assert_equal(run([("PUSH", 10), ("PUSH", 3), ("SUB",)]), 7))
test('dup squares', lambda: assert_equal(run([("PUSH", 9), ("DUP",), ("MUL",)]), 81))
`
    }
  ],
  quiz: [
    { q: 'When is a SyntaxError detected?', options: ['When that line runs', 'While parsing, before any code runs', 'At import of the next module', 'Never'], answer: 1, explain: 'The whole file is parsed first.' },
    { q: 'What does <code>LOAD_FAST</code> do?', options: ['Imports a module quickly', 'Pushes a local variable onto the value stack', 'Calls a C function', 'Loads a file'], answer: 1, explain: 'It reads a local slot by index.' },
    { q: 'What is in a <code>.pyc</code> file?', options: ['Compressed source', 'Cached bytecode of a module', 'Machine code', 'Test results'], answer: 1, explain: 'It lets Python skip compiling unchanged modules.' },
    { q: 'Why is <code>sum(xs)</code> usually faster than a for loop that adds?', options: ['It uses threads', 'The loop runs inside C instead of many bytecode steps per item', 'It skips items', 'It caches'], answer: 1, explain: 'Fewer interpreter steps.' }
  ],
  project: {
    id: 'cp-project',
    title: 'Project: Compile expressions to stack code',
    instructions: `<p>Build a mini compiler. Write <code>compile_expr(text)</code> that uses <code>ast.parse(text, mode="eval")</code> and turns arithmetic made of integers, names, <code>+ - * //</code> and parentheses into a list of instructions:</p>
      <ul><li><code>("PUSH", n)</code> for a number, <code>("LOAD", name)</code> for a name, <code>("BINOP", "+")</code> etc. for operators (operands first, like CPython).</li>
        <li>Anything else (calls, other operators, strings) raises <code>ValueError</code>.</li></ul>
      <p>Then write <code>execute(code, env)</code> that runs the instructions with a stack, reading names from the dict <code>env</code>, and returns the result.</p>`,
    starter: py`import ast

def compile_expr(text):
    return []

def execute(code, env):
    return None`,
    hint: 'Walk the tree recursively: ast.Expression → its body; ast.Constant (int) → PUSH; ast.Name → LOAD; ast.BinOp → compile left, compile right, then BINOP with a symbol from {ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.FloorDiv: "//"}.',
    solution: py`import ast

OPS = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.FloorDiv: "//"}

def compile_expr(text):
    out = []
    def emit(node):
        if isinstance(node, ast.Expression):
            emit(node.body)
        elif isinstance(node, ast.Constant) and type(node.value) is int:
            out.append(("PUSH", node.value))
        elif isinstance(node, ast.Name):
            out.append(("LOAD", node.id))
        elif isinstance(node, ast.BinOp) and type(node.op) in OPS:
            emit(node.left)
            emit(node.right)
            out.append(("BINOP", OPS[type(node.op)]))
        else:
            raise ValueError(f"unsupported: {type(node).__name__}")
    emit(ast.parse(text, mode="eval"))
    return out

def execute(code, env):
    stack = []
    for op, *args in code:
        if op == "PUSH":
            stack.append(args[0])
        elif op == "LOAD":
            stack.append(env[args[0]])
        else:
            b, a = stack.pop(), stack.pop()
            stack.append({"+": a + b, "-": a - b, "*": a * b, "//": a // b}[args[0]])
    return stack.pop()`,
    tests: py`
test('compile', lambda: assert_equal(compile_expr("a * b + 1"), [("LOAD", "a"), ("LOAD", "b"), ("BINOP", "*"), ("PUSH", 1), ("BINOP", "+")]))
test('parentheses', lambda: assert_equal(compile_expr("(1 + 2) * 3"), [("PUSH", 1), ("PUSH", 2), ("BINOP", "+"), ("PUSH", 3), ("BINOP", "*")]))
test('execute', lambda: assert_equal(execute(compile_expr("a * b + 1"), {"a": 6, "b": 7}), 43))
test('order of operands', lambda: assert_equal(execute(compile_expr("100 // x - 1"), {"x": 7}), 13))
test('rejects calls', lambda: assert_raises(ValueError, compile_expr, "print(1)"))
test('rejects strings', lambda: assert_raises(ValueError, compile_expr, "'a' + 'b'"))
test('rejects powers', lambda: assert_raises(ValueError, compile_expr, "2 ** 8"))
`
  }
});
