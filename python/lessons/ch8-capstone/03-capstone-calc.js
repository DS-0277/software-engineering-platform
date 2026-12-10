window.LESSONS.push({
  id: 'capstone-calc',
  title: 'Capstone 3: Build a Calculator Language',
  summary: 'Write a tiny programming language: a tokenizer with regular expressions, a recursive-descent parser that respects operator precedence, a tree-walking evaluator with variables and functions, and clear error messages.',
  sections: [
    {
      heading: 'How languages work',
      html: `
        <p>Python itself reads your code in stages, and you will build the same stages for a small calculator language:</p>
        <ol>
          <li><b>Tokenizer</b> (lexer): turns text like <code>"2 * (x + 3)"</code> into tokens: <code>NUM 2</code>, <code>OP *</code>, <code>LPAREN</code>, <code>NAME x</code> ...</li>
          <li><b>Parser</b>: turns the tokens into a <b>tree</b> that shows the structure, with <code>*</code> binding tighter than <code>+</code>.</li>
          <li><b>Evaluator</b>: walks the tree and computes the answer.</li>
        </ol>
        <p>This capstone uses regular expressions (Chapter 4), recursion (Chapter 3), classes and exceptions. Python's own <code>ast</code> module shows the tree Python builds for an expression:</p>`,
      examples: [
        {
          code: py`import ast
tree = ast.parse("2 * (x + 3)", mode="eval")
print(ast.dump(tree.body, indent=2))`
        }
      ]
    },
    {
      heading: 'Step 1: Tokenize with a regex',
      html: `
        <p>One regular expression with <b>named groups</b> can recognise every kind of token. <code>re.finditer</code> walks through the text; <code>m.lastgroup</code> tells you which group matched. Anything the regex does not recognise is an error.</p>`,
      examples: [
        {
          code: py`import re

TOKEN = re.compile(r"""
    (?P<NUM>\d+(?:\.\d+)?)
  | (?P<NAME>[A-Za-z_]\w*)
  | (?P<OP>\*\*|[-+*/%=(),])
  | (?P<SPACE>\s+)
  | (?P<BAD>.)
""", re.VERBOSE)

def tokens(text):
    for m in TOKEN.finditer(text):
        kind = m.lastgroup
        if kind == "SPACE":
            continue
        if kind == "BAD":
            raise SyntaxError(f"unexpected {m.group()!r} at position {m.start()}")
        yield kind, m.group()

print(list(tokens("rate = 2.5 * (x + 10)")))
try:
    list(tokens("3 $ 4"))
except SyntaxError as e:
    print("SyntaxError:", e)`
        }
      ]
    },
    {
      heading: 'Step 2: Parse with recursion',
      html: `
        <p>A <b>recursive-descent parser</b> has one function per precedence level. Each function handles its own operators and calls the next, tighter level for its operands:</p>
        <pre>expr   := term (("+" | "-") term)*
term   := factor (("*" | "/" | "%") factor)*
factor := ("-" factor) | power
power  := atom ("**" factor)?
atom   := NUM | NAME | "(" expr ")"</pre>
        <p>Because <code>expr</code> calls <code>term</code>, multiplication is grouped <b>before</b> addition. Parentheses work by calling <code>expr</code> again: recursion. The parser builds a tree of tuples like <code>("+", left, right)</code>.</p>`,
      examples: [
        {
          code: py`class Parser:
    def __init__(self, toks):
        self.toks = list(toks)
        self.i = 0

    def peek(self):
        return self.toks[self.i][1] if self.i < len(self.toks) else None

    def take(self):
        tok = self.toks[self.i]
        self.i += 1
        return tok

    def expr(self):
        node = self.term()
        while self.peek() in ("+", "-"):
            op = self.take()[1]
            node = (op, node, self.term())
        return node

    def term(self):
        node = self.atom()
        while self.peek() in ("*", "/"):
            op = self.take()[1]
            node = (op, node, self.atom())
        return node

    def atom(self):
        kind, value = self.take()
        if kind == "NUM":
            return float(value)
        if value == "(":
            node = self.expr()
            self.take()               # the closing ")"
            return node
        raise SyntaxError(f"unexpected {value!r}")

toks = [("NUM", "2"), ("OP", "+"), ("NUM", "3"), ("OP", "*"), ("NUM", "4")]
print(Parser(toks).expr())          # * is grouped first
toks = [("OP", "("), ("NUM", "2"), ("OP", "+"), ("NUM", "3"), ("OP", ")"), ("OP", "*"), ("NUM", "4")]
print(Parser(toks).expr())`
        }
      ]
    },
    {
      heading: 'Step 3: Evaluate the tree',
      html: `
        <p>Evaluating a tree is naturally recursive: a number is itself; an operator node evaluates its children, then combines them. A dict of operator functions (from the <code>operator</code> module) keeps it short, and a dict of variables gives the language memory.</p>`,
      examples: [
        {
          code: py`import operator

OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv}

def evaluate(node, env):
    if isinstance(node, float):
        return node
    if isinstance(node, str):
        if node not in env:
            raise NameError(f"unknown variable {node!r}")
        return env[node]
    op, left, right = node
    return OPS[op](evaluate(left, env), evaluate(right, env))

tree = ("+", 2.0, ("*", "x", 4.0))
print(evaluate(tree, {"x": 10}))
try:
    evaluate(tree, {})
except NameError as e:
    print("NameError:", e)`
        }
      ],
      tip: 'This is exactly how simple interpreters work. Python\'s own interpreter compiles the tree to bytecode first for speed, but the idea of walking a tree is the same.'
    }
  ],
  mistakes: [
    'Trying to calculate directly from the text with string tricks instead of building a tree.',
    'Getting precedence wrong by handling all operators in one loop.',
    'Forgetting that <code>**</code> is right-associative: <code>2 ** 3 ** 2</code> is <code>2 ** 9</code>.',
    'Not checking for leftover tokens, so <code>"2 3"</code> silently returns 2.',
    'Using <code>eval()</code> on user text: it can run any code. Writing your own evaluator is the safe way.'
  ],
  recap: [
    'Tokenize with one regex of named groups and <code>finditer</code>.',
    'One parser function per precedence level; recursion handles parentheses.',
    'Represent the program as a tree of tuples.',
    'Evaluate the tree recursively with an environment dict for variables.',
    'Raise clear SyntaxError, NameError and ZeroDivisionError messages.'
  ],
  exercises: [
    {
      id: 'cap3-tokens',
      title: 'Part 1: The tokenizer',
      instructions: `<p>Write <code>tokenize(text)</code> returning a list of <code>(kind, value)</code> tuples, with kinds <code>NUM</code> (value converted to <code>float</code>), <code>NAME</code>, and <code>OP</code> for <code>** + - * / % = ( ) ,</code>. Skip spaces. Raise <code>SyntaxError("unexpected 'X' at N")</code> for anything else (N = position). <code>**</code> must be one token.</p>`,
      starter: py`import re

def tokenize(text):
    pass

print(tokenize("x = 2 ** 3 + y1"))`,
      hint: 'Put \\*\\* before the single-character operators in the OP group, so it is tried first.',
      solution: py`import re

TOKEN = re.compile(r"(?P<NUM>\d+(?:\.\d+)?)|(?P<NAME>[A-Za-z_]\w*)|(?P<OP>\*\*|[-+*/%=(),])|(?P<SPACE>\s+)|(?P<BAD>.)")

def tokenize(text):
    result = []
    for m in TOKEN.finditer(text):
        kind = m.lastgroup
        if kind == "SPACE":
            continue
        if kind == "BAD":
            raise SyntaxError(f"unexpected {m.group()!r} at {m.start()}")
        value = float(m.group()) if kind == "NUM" else m.group()
        result.append((kind, value))
    return result

print(tokenize("x = 2 ** 3 + y1"))`,
      tests: py`
test('tokens', lambda: assert_equal(tokenize("x = 2 ** 3 + y1"), [("NAME", "x"), ("OP", "="), ("NUM", 2.0), ("OP", "**"), ("NUM", 3.0), ("OP", "+"), ("NAME", "y1")]))
test('decimals and parens', lambda: assert_equal(tokenize("(1.5,max)"), [("OP", "("), ("NUM", 1.5), ("OP", ","), ("NAME", "max"), ("OP", ")")]))
test('bad char', lambda: assert_raises(SyntaxError, tokenize, "2 # 3", match="unexpected '#' at 2"))
test('empty', lambda: assert_equal(tokenize("   "), []))
`
    },
    {
      id: 'cap3-parse',
      title: 'Part 2: The parser',
      instructions: `<p>Write <code>parse(tokens)</code> using the grammar from Step 2 (including unary minus, <code>%</code>, and right-associative <code>**</code>). Return a tree: numbers as floats, names as strings, binary operations as <code>(op, left, right)</code>, and unary minus as <code>("neg", operand)</code>. Raise <code>SyntaxError</code> for unexpected or leftover tokens and for a missing <code>")"</code>. <code>tokenize</code> is given.</p>`,
      starter: py`import re

TOKEN = re.compile(r"(?P<NUM>\d+(?:\.\d+)?)|(?P<NAME>[A-Za-z_]\w*)|(?P<OP>\*\*|[-+*/%=(),])|(?P<SPACE>\s+)|(?P<BAD>.)")

def tokenize(text):
    result = []
    for m in TOKEN.finditer(text):
        if m.lastgroup == "SPACE":
            continue
        if m.lastgroup == "BAD":
            raise SyntaxError(f"unexpected {m.group()!r} at {m.start()}")
        result.append((m.lastgroup, float(m.group()) if m.lastgroup == "NUM" else m.group()))
    return result

def parse(tokens):
    pass

print(parse(tokenize("1 + 2 * 3")))`,
      hint: 'Use a class or closures with an index. power: base = atom(); if peek is "**": take it and return ("**", base, factor()). factor: if peek is "-": take it, return ("neg", factor()). After expr(), if tokens remain: raise SyntaxError.',
      solution: py`import re

TOKEN = re.compile(r"(?P<NUM>\d+(?:\.\d+)?)|(?P<NAME>[A-Za-z_]\w*)|(?P<OP>\*\*|[-+*/%=(),])|(?P<SPACE>\s+)|(?P<BAD>.)")

def tokenize(text):
    result = []
    for m in TOKEN.finditer(text):
        if m.lastgroup == "SPACE":
            continue
        if m.lastgroup == "BAD":
            raise SyntaxError(f"unexpected {m.group()!r} at {m.start()}")
        result.append((m.lastgroup, float(m.group()) if m.lastgroup == "NUM" else m.group()))
    return result

class _Parser:
    def __init__(self, tokens):
        self.toks = tokens
        self.i = 0

    def peek(self):
        return self.toks[self.i] if self.i < len(self.toks) else (None, None)

    def take(self, expected=None):
        if self.i >= len(self.toks):
            raise SyntaxError(f"expected {expected!r}" if expected else "unexpected end of input")
        tok = self.toks[self.i]
        if expected and tok[1] != expected:
            raise SyntaxError(f"expected {expected!r}, got {tok[1]!r}")
        self.i += 1
        return tok

    def expr(self):
        node = self.term()
        while self.peek()[1] in ("+", "-"):
            op = self.take()[1]
            node = (op, node, self.term())
        return node

    def term(self):
        node = self.factor()
        while self.peek()[1] in ("*", "/", "%"):
            op = self.take()[1]
            node = (op, node, self.factor())
        return node

    def factor(self):
        if self.peek()[1] == "-":
            self.take()
            return ("neg", self.factor())
        return self.power()

    def power(self):
        base = self.atom()
        if self.peek()[1] == "**":
            self.take()
            return ("**", base, self.factor())
        return base

    def atom(self):
        kind, value = self.take()
        if kind in ("NUM", "NAME"):
            return value
        if value == "(":
            node = self.expr()
            self.take(")")
            return node
        raise SyntaxError(f"unexpected {value!r}")

def parse(tokens):
    p = _Parser(tokens)
    tree = p.expr()
    if p.i != len(tokens):
        raise SyntaxError(f"unexpected {tokens[p.i][1]!r}")
    return tree

print(parse(tokenize("1 + 2 * 3")))`,
      tests: py`
P = lambda s: parse(tokenize(s))
test('precedence', lambda: assert_equal(P("1 + 2 * 3"), ("+", 1.0, ("*", 2.0, 3.0))))
test('left to right', lambda: assert_equal(P("8 - 3 - 1"), ("-", ("-", 8.0, 3.0), 1.0)))
test('parentheses', lambda: assert_equal(P("(1 + 2) * x"), ("*", ("+", 1.0, 2.0), "x")))
test('power is right-associative', lambda: assert_equal(P("2 ** 3 ** 2"), ("**", 2.0, ("**", 3.0, 2.0))))
test('unary minus', lambda: assert_equal(P("-x % 3"), ("%", ("neg", "x"), 3.0)))
test('missing paren', lambda: assert_raises(SyntaxError, P, "(1 + 2"))
test('leftover tokens', lambda: assert_raises(SyntaxError, P, "2 3"))
test('dangling operator', lambda: assert_raises(SyntaxError, P, "2 *"))
`
    },
    {
      id: 'cap3-eval',
      title: 'Part 3: The evaluator',
      instructions: `<p>Write <code>evaluate(node, env)</code> for the trees from Part 2. Support <code>+ - * / % **</code> and <code>"neg"</code>. Names look up <code>env</code> (a dict) and raise <code>NameError("unknown name 'x'")</code> if missing. Division or <code>%</code> by zero raises <code>ZeroDivisionError("division by zero")</code>.</p>`,
      starter: py`import operator

def evaluate(node, env):
    pass

print(evaluate(("+", 1.0, ("*", "x", 3.0)), {"x": 2.0}))`,
      hint: 'OPS = {"+": operator.add, ...}. if isinstance(node, float): return node. if isinstance(node, str): look it up. if node[0] == "neg": return -evaluate(node[1], env).',
      solution: py`import operator

OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv, "%": operator.mod, "**": operator.pow}

def evaluate(node, env):
    if isinstance(node, (int, float)):
        return node
    if isinstance(node, str):
        if node not in env:
            raise NameError(f"unknown name {node!r}")
        return env[node]
    if node[0] == "neg":
        return -evaluate(node[1], env)
    op, left, right = node
    a, b = evaluate(left, env), evaluate(right, env)
    if op in ("/", "%") and b == 0:
        raise ZeroDivisionError("division by zero")
    return OPS[op](a, b)

print(evaluate(("+", 1.0, ("*", "x", 3.0)), {"x": 2.0}))`,
      tests: py`
test('arith', lambda: assert_equal(evaluate(("+", 1.0, ("*", "x", 3.0)), {"x": 2.0}), 7.0))
test('power and neg', lambda: assert_equal(evaluate(("**", 2.0, ("neg", 1.0)), {}), 0.5))
test('mod', lambda: assert_equal(evaluate(("%", 17.0, 5.0), {}), 2.0))
test('unknown name', lambda: assert_raises(NameError, evaluate, "y", {}, match="unknown name 'y'"))
test('zero', lambda: assert_raises(ZeroDivisionError, evaluate, ("/", 1.0, 0.0), {}))
`
    }
  ],
  quiz: [
    { q: 'What does a tokenizer produce?', options: ['A tree', 'A list of tokens such as numbers, names and operators', 'The final answer', 'Bytecode'], answer: 1, explain: 'The parser then turns tokens into a tree.' },
    { q: 'Why does <code>expr</code> call <code>term</code> in the grammar?', options: ['To save memory', 'So * and / are grouped before + and -', 'For speed', 'It is a style choice'], answer: 1, explain: 'Lower levels bind tighter.' },
    { q: 'How does the parser handle parentheses?', options: ['With a loop', 'atom calls expr again: recursion', 'It ignores them', 'With eval'], answer: 1, explain: 'A parenthesised expression is parsed as a whole new expression.' },
    { q: 'What is <code>2 ** 3 ** 2</code> in Python?', options: ['64', '512', '36', '18'], answer: 1, explain: '** groups from the right: 2 ** 9 = 512.' },
    { q: 'Why not just use <code>eval()</code> for a calculator?', options: ['It is slow', 'It can run any Python code typed by the user', 'It cannot do maths', 'It is deprecated'], answer: 1, explain: 'eval on untrusted input is a serious security risk.' }
  ],
  project: {
    id: 'cap3-full',
    title: 'Capstone: The calculator interpreter',
    instructions: `<p>Combine the three parts into an interpreter class <code>Calculator</code> with a method <code>run(line)</code> that returns a string:</p>
      <ul>
        <li><b>Assignment</b>: <code>NAME = expression</code> stores the value and returns <code>"x = 6"</code>.</li>
        <li><b>Expression</b>: returns the value. Show whole numbers without <code>.0</code> (<code>6</code>, not <code>6.0</code>); otherwise round to 6 decimal places and use <code>:g</code> formatting.</li>
        <li><b>Functions</b>: <code>sqrt(x)</code>, <code>abs(x)</code>, <code>round(x)</code>, <code>max(a, b, ...)</code>, <code>min(...)</code> with comma-separated arguments. Add a <code>"call"</code> node <code>("call", name, [args])</code> in the parser: a NAME followed by <code>(</code> is a call. Unknown functions raise <code>NameError("unknown function 'f'")</code>.</li>
        <li>Built-in variables <code>pi</code> and <code>e</code>, and <code>ans</code>: the last result.</li>
        <li><b>Errors</b> never escape: return <code>"Error: MESSAGE"</code> for SyntaxError, NameError, ZeroDivisionError and ValueError (e.g. <code>sqrt(-1)</code> raises ValueError "math domain error").</li>
        <li><code>vars</code> returns the user's variables sorted by name as <code>"a = 1, b = 2.5"</code> (or <code>"(none)"</code>), not including pi, e and ans.</li>
      </ul>`,
    starter: py`import re, math, operator

class Calculator:
    def run(self, line):
        pass`,
    hint: 'Detect assignment by tokens: [("NAME", n), ("OP", "="), ...]. In atom: if kind == "NAME" and the next token is "(", parse comma-separated expr() calls until ")". fmt(v): return str(int(v)) if float(v).is_integer() else f"{round(v, 6):g}".',
    solution: py`import re, math, operator

TOKEN = re.compile(r"(?P<NUM>\d+(?:\.\d+)?)|(?P<NAME>[A-Za-z_]\w*)|(?P<OP>\*\*|[-+*/%=(),])|(?P<SPACE>\s+)|(?P<BAD>.)")
OPS = {"+": operator.add, "-": operator.sub, "*": operator.mul, "/": operator.truediv, "%": operator.mod, "**": operator.pow}
FUNCS = {"sqrt": math.sqrt, "abs": abs, "round": round, "max": max, "min": min}

def tokenize(text):
    result = []
    for m in TOKEN.finditer(text):
        if m.lastgroup == "SPACE":
            continue
        if m.lastgroup == "BAD":
            raise SyntaxError(f"unexpected {m.group()!r} at {m.start()}")
        result.append((m.lastgroup, float(m.group()) if m.lastgroup == "NUM" else m.group()))
    return result

class Parser:
    def __init__(self, tokens):
        self.toks, self.i = tokens, 0

    def peek(self, k=0):
        j = self.i + k
        return self.toks[j] if j < len(self.toks) else (None, None)

    def take(self, expected=None):
        if self.i >= len(self.toks):
            raise SyntaxError(f"expected {expected!r}" if expected else "unexpected end of input")
        tok = self.toks[self.i]
        if expected and tok[1] != expected:
            raise SyntaxError(f"expected {expected!r}, got {tok[1]!r}")
        self.i += 1
        return tok

    def parse(self):
        tree = self.expr()
        if self.i != len(self.toks):
            raise SyntaxError(f"unexpected {self.toks[self.i][1]!r}")
        return tree

    def expr(self):
        node = self.term()
        while self.peek()[1] in ("+", "-"):
            op = self.take()[1]
            node = (op, node, self.term())
        return node

    def term(self):
        node = self.factor()
        while self.peek()[1] in ("*", "/", "%"):
            op = self.take()[1]
            node = (op, node, self.factor())
        return node

    def factor(self):
        if self.peek()[1] == "-":
            self.take()
            return ("neg", self.factor())
        return self.power()

    def power(self):
        base = self.atom()
        if self.peek()[1] == "**":
            self.take()
            return ("**", base, self.factor())
        return base

    def atom(self):
        kind, value = self.take()
        if kind == "NUM":
            return value
        if kind == "NAME":
            if self.peek()[1] == "(":
                self.take("(")
                args = []
                if self.peek()[1] != ")":
                    args.append(self.expr())
                    while self.peek()[1] == ",":
                        self.take()
                        args.append(self.expr())
                self.take(")")
                return ("call", value, args)
            return value
        if value == "(":
            node = self.expr()
            self.take(")")
            return node
        raise SyntaxError(f"unexpected {value!r}")

class Calculator:
    def __init__(self):
        self.vars = {}
        self.ans = 0.0

    def lookup(self, name):
        if name in self.vars:
            return self.vars[name]
        if name == "ans":
            return self.ans
        if name in ("pi", "e"):
            return getattr(math, name)
        raise NameError(f"unknown name {name!r}")

    def evaluate(self, node):
        if isinstance(node, float):
            return node
        if isinstance(node, str):
            return self.lookup(node)
        if node[0] == "neg":
            return -self.evaluate(node[1])
        if node[0] == "call":
            _, name, args = node
            if name not in FUNCS:
                raise NameError(f"unknown function {name!r}")
            return float(FUNCS[name](*(self.evaluate(a) for a in args)))
        op, left, right = node
        a, b = self.evaluate(left), self.evaluate(right)
        if op in ("/", "%") and b == 0:
            raise ZeroDivisionError("division by zero")
        return OPS[op](a, b)

    @staticmethod
    def fmt(v):
        return str(int(v)) if float(v).is_integer() else f"{round(v, 6):g}"

    def run(self, line):
        try:
            if line.strip() == "vars":
                return ", ".join(f"{k} = {self.fmt(v)}" for k, v in sorted(self.vars.items())) or "(none)"
            toks = tokenize(line)
            if not toks:
                raise SyntaxError("empty input")
            if len(toks) >= 2 and toks[0][0] == "NAME" and toks[1] == ("OP", "="):
                value = self.evaluate(Parser(toks[2:]).parse())
                self.vars[toks[0][1]] = value
                self.ans = value
                return f"{toks[0][1]} = {self.fmt(value)}"
            value = self.evaluate(Parser(toks).parse())
            self.ans = value
            return self.fmt(value)
        except (SyntaxError, NameError, ZeroDivisionError, ValueError) as e:
            return f"Error: {e}"`,
    tests: py`
def session(lines):
    c = Calculator()
    return [c.run(l) for l in lines]
test('arithmetic', lambda: assert_equal(session(["1 + 2 * 3", "(1 + 2) * 3", "2 ** 3 ** 2", "7 / 2", "-3 ** 2"]), ["7", "9", "512", "3.5", "-9"]))
test('variables and ans', lambda: assert_equal(session(["x = 3 * (2 + 1)", "x / 4", "ans * 4", "y = x - 10", "vars"]), ["x = 9", "2.25", "9", "y = -1", "x = 9, y = -1"]))
test('functions', lambda: assert_equal(session(["sqrt(16) + abs(-2)", "max(1, 7, 3)", "round(2.6)", "pi"]), ["6", "7", "3", "3.14159"]))
test('errors', lambda: assert_equal(session(["1 / 0", "foo + 1", "2 +", "3 $ 4", "sqrt(-1)", "bar(2)", ""]), ["Error: division by zero", "Error: unknown name 'foo'", "Error: unexpected end of input", "Error: unexpected '$' at 2", "Error: math domain error", "Error: unknown function 'bar'", "Error: empty input"]))
test('no vars yet', lambda: assert_equal(session(["vars"]), ["(none)"]))
`,
    stretch: ['Add comparison operators and an <code>if(cond, a, b)</code> function.', 'Let users define functions: <code>def sq(x) = x * x</code>.', 'Wrap it in a loop with <code>input()</code> to make a real REPL.']
  }
});
