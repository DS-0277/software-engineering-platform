(function () {
  window.LESSONS.push({
    id: 'interpreters-and-bytecode',
    title: 'Interpreters and Bytecode',
    summary: 'How interpreters run code without making machine code: walking the syntax tree, compiling to compact bytecode for a virtual machine, stack machines, the read-eval-print loop, and why interpreters are slower but more flexible. Python, Java and WebAssembly as examples.',
    sections: [
      {
        heading: 'Running code directly',
        html: `
          <p>An <b>interpreter</b> is a program that reads your program and does what it says. It never produces a machine-code file. The interpreter itself is a compiled program (CPython is written in C), so the CPU runs the interpreter, and the interpreter "runs" your code.</p>
          <p>The simplest kind is a <b>tree-walking interpreter</b>: parse the code into a syntax tree (lesson 3), then visit the tree. To work out <code>price * 2 + tax</code>, it visits <code>+</code>, which asks its left side (<code>*</code>) for a value, which asks for <code>price</code> and <code>2</code>, multiplies, and so on, then adds <code>tax</code>.</p>`
      },
      {
        heading: 'Bytecode and virtual machines',
        html: `
          <p>Walking a tree is slow: lots of jumping around memory. So most interpreters first compile the tree into <b>bytecode</b>: a list of simple instructions for an imaginary CPU, a <b>virtual machine</b> (VM). Then a tight loop runs the bytecode.</p>
          <p>Many VMs are <b>stack machines</b>: instructions push values onto a stack and operations pop their inputs and push the result. <code>price * 2 + tax</code> becomes:</p>
          <pre><code>PUSH price      stack: [price]
PUSH 2          stack: [price, 2]
MUL             stack: [price*2]
PUSH tax        stack: [price*2, tax]
ADD             stack: [price*2+tax]</code></pre>
          <p>Python does this automatically: the first time you import a module it saves the bytecode in a <code>__pycache__</code> folder (<code>.pyc</code> files), so next time it can skip parsing. You can see the bytecode with Python\'s <code>dis</code> module.</p>`
      },
      {
        heading: 'Famous virtual machines',
        html: `
          <ul>
            <li>The <b>Java Virtual Machine</b> (JVM) runs bytecode from Java, Kotlin, Scala and Clojure. "Write once, run anywhere": the same <code>.class</code> or <code>.jar</code> file runs on any OS with a JVM.</li>
            <li><b>.NET</b> runs intermediate language from C#, F# and VB.</li>
            <li><b>CPython</b> runs Python bytecode.</li>
            <li><b>WebAssembly</b> (Wasm) is a compact bytecode that browsers run safely at near-native speed. C, C++, Rust and Go can compile to it, which is how apps like Photoshop and Figma run in a browser.</li>
          </ul>
          <p>Because the virtual machine sits between your code and the real CPU, it can check every operation, so a bug cannot overwrite random memory. This makes VMs a natural <b>sandbox</b>.</p>`
      },
      {
        heading: 'The read-eval-print loop',
        html: `
          <p>Interpreters make it easy to try things one line at a time in a <b>REPL</b> (read, evaluate, print, loop): type <code>python3</code> or <code>node</code> in a terminal, or open a browser\'s DevTools console (Chapter 14), and every line you type runs at once.</p>
          <pre><code>&gt;&gt;&gt; 2 ** 10
1024
&gt;&gt;&gt; "hello".upper()
'HELLO'</code></pre>
          <p>Interpreters can also run code created while the program runs (<code>eval</code>), reload code without restarting, and give detailed error messages pointing at the exact line. Notebooks such as Jupyter are a REPL with pages.</p>`
      },
      {
        heading: 'Why interpreters are slower',
        html: `
          <p>For every bytecode instruction, the interpreter must fetch it, decode it, jump to the code that handles it, and check types (is this <code>+</code> adding numbers, joining strings, or an error?). That overhead is paid again every time a loop runs. Compiled machine code just does the addition in one instruction.</p>
          <table class="tbl">
            <tr><th>Approach</th><th>Rough speed for a tight numeric loop</th></tr>
            <tr><td>Tree-walking interpreter</td><td>slowest (roughly 50 to 200 times slower than C)</td></tr>
            <tr><td>Bytecode interpreter (CPython)</td><td>roughly 10 to 100 times slower than C</td></tr>
            <tr><td>JIT compiler (lesson 5)</td><td>often within 1 to 3 times of C</td></tr>
            <tr><td>Ahead-of-time compiled (C, Rust)</td><td>fastest</td></tr>
          </table>
          <p>These are only rough figures; real programs that spend their time waiting for disks, networks or libraries written in C show much smaller differences.</p>`
      }
    ],
    mistakes: [
      'Thinking an interpreter turns your program into machine code: it carries it out instead.',
      'Deleting __pycache__ to "fix" things: it is just a cache Python rebuilds.',
      'Assuming a slow Python program is slow because of Python, before measuring (it may be waiting on the network or disk).',
      'Running untrusted text with eval.'
    ],
    recap: [
      'An interpreter is a compiled program that carries out your code directly.',
      'Tree-walking is simplest; compiling to bytecode for a VM is faster.',
      'Stack machines push values and pop them for operations.',
      'JVM, .NET, CPython and WebAssembly are widely used virtual machines; VMs also sandbox code.',
      'REPLs make experimenting easy; per-instruction overhead makes interpreters slower.'
    ],
    exercises: [
      {
        id: 'interp-order',
        kind: 'scenario',
        type: 'order',
        title: 'Run a Python file',
        instructions: '<p>Put the steps CPython takes to run <code>python3 app.py</code> in order.</p>',
        items: [
          'Read the source file app.py',
          'Lex and parse it into a syntax tree',
          'Compile the tree into bytecode',
          'The virtual machine loop fetches and runs each bytecode instruction',
          'Print the output or an error with the line number'
        ],
        hint: 'Text, tree, bytecode, run.'
      },
      {
        id: 'interp-est',
        kind: 'estimate',
        title: 'Interpreter overhead',
        instructions: '<p>A loop body takes 2 machine instructions when compiled. An interpreter needs about 30 machine instructions to fetch, decode, check and run each of its 3 bytecode instructions for the same body. Roughly how many times slower is the interpreted loop?</p>',
        answer: 45,
        range: [40, 50],
        unit: 'times',
        steps: 'Interpreted: 3 × 30 = 90 machine instructions per loop step. Compiled: 2. 90 ÷ 2 = <b>45 times</b> slower, which is in the usual range for simple loops.',
        hint: 'Count machine instructions per loop step for each.'
      },
      {
        id: 'interp-code',
        title: 'A tree-walking interpreter',
        instructions: `<p>A syntax tree is made of objects: <code>{ num: 5 }</code>, <code>{ name: 'x' }</code>, or <code>{ op: '+', left, right }</code> with op one of <code>+ - * /</code>. Write <code>evaluate(node, env)</code> that returns the value, looking names up in the object <code>env</code>. Throw an error for an unknown name and for division by zero.</p>`,
        starter: `function evaluate(node, env = {}) {
}

const tree = { op: '+', left: { op: '*', left: { name: 'price' }, right: { num: 2 } }, right: { name: 'tax' } };
console.log(evaluate(tree, { price: 10, tax: 3 }));`,
        solution: `function evaluate(node, env = {}) {
  if ('num' in node) return node.num;
  if ('name' in node) {
    if (!(node.name in env)) throw new Error('unknown name ' + node.name);
    return env[node.name];
  }
  const a = evaluate(node.left, env);
  const b = evaluate(node.right, env);
  switch (node.op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': if (b === 0) throw new Error('division by zero'); return a / b;
  }
  throw new Error('unknown operator ' + node.op);
}

const tree = { op: '+', left: { op: '*', left: { name: 'price' }, right: { num: 2 } }, right: { name: 'tax' } };
console.log(evaluate(tree, { price: 10, tax: 3 }));`,
        tests: `
          const tree = { op: '+', left: { op: '*', left: { name: 'price' }, right: { num: 2 } }, right: { name: 'tax' } };
          test('price * 2 + tax', () => assertEqual(evaluate(tree, { price: 10, tax: 3 }), 23));
          test('number', () => assertEqual(evaluate({ num: 7 }), 7));
          test('nested minus', () => assertEqual(evaluate({ op: '-', left: { num: 10 }, right: { op: '-', left: { num: 4 }, right: { num: 1 } } }), 7));
          test('unknown name', () => assertThrows(() => evaluate({ name: 'nope' }, {})));
          test('divide by zero', () => assertThrows(() => evaluate({ op: '/', left: { num: 1 }, right: { num: 0 } })));
        `,
        hint: 'Numbers and names are the base cases; for an operator, evaluate both sides first (recursion), then combine.'
      }
    ],
    quiz: [
      { q: 'An interpreter…', options: ['Produces an .exe file', 'Reads a program and carries it out directly', 'Is part of the CPU', 'Only checks grammar'], answer: 1, explain: 'It is itself a compiled program.' },
      { q: 'What is bytecode?', options: ['Machine code for a real CPU', 'Simple instructions for a virtual machine', 'Compressed images', 'A type of RAM'], answer: 1, explain: 'Run by the VM\'s loop.' },
      { q: 'On a stack machine, ADD…', options: ['Adds two registers named in the instruction', 'Pops two values and pushes their sum', 'Jumps to a label', 'Prints a value'], answer: 1, explain: 'Inputs and outputs live on the stack.' },
      { q: 'What are the .pyc files in __pycache__?', options: ['Viruses', 'Saved Python bytecode so modules load faster next time', 'Logs', 'Compiled C code'], answer: 1, explain: 'Safe to delete; Python rebuilds them.' },
      { q: 'WebAssembly lets browsers…', options: ['Run compiled C, C++ or Rust code safely at near-native speed', 'Display images', 'Store cookies', 'Run Python only'], answer: 0, explain: 'A portable, sandboxed bytecode.' },
      { q: 'A REPL is…', options: ['A file format', 'An interactive prompt that reads, evaluates and prints each line', 'A compiler stage', 'A kind of virus'], answer: 1, explain: 'python3, node, the browser console.' }
    ],
    project: {
      id: 'interp-project',
      title: 'A stack virtual machine',
      instructions: `<p>Build both halves of a bytecode interpreter for the tree format from the exercise (<code>{ num }</code>, <code>{ name }</code>, <code>{ op, left, right }</code>):</p>
        <ul>
          <li><code>toBytecode(node)</code> returns an array of instructions: <code>['PUSH', 5]</code>, <code>['LOAD', 'x']</code>, or <code>['ADD']</code>, <code>['SUB']</code>, <code>['MUL']</code>, <code>['DIV']</code>, emitted after both sides (left first).</li>
          <li><code>runVM(code, env)</code> runs the instructions with a stack and returns the single value left on it. Throw an error if the stack is empty when an operation needs values.</li>
        </ul>`,
      starter: `function toBytecode(node) {
}

function runVM(code, env = {}) {
}

const tree = { op: '+', left: { op: '*', left: { name: 'price' }, right: { num: 2 } }, right: { name: 'tax' } };
const code = toBytecode(tree);
console.log(JSON.stringify(code), runVM(code, { price: 10, tax: 3 }));`,
      solution: `const OPCODE = { '+': 'ADD', '-': 'SUB', '*': 'MUL', '/': 'DIV' };

function toBytecode(node) {
  if ('num' in node) return [['PUSH', node.num]];
  if ('name' in node) return [['LOAD', node.name]];
  return [...toBytecode(node.left), ...toBytecode(node.right), [OPCODE[node.op]]];
}

function runVM(code, env = {}) {
  const stack = [];
  const pop = () => { if (!stack.length) throw new Error('stack underflow'); return stack.pop(); };
  for (const [op, arg] of code) {
    if (op === 'PUSH') stack.push(arg);
    else if (op === 'LOAD') { if (!(arg in env)) throw new Error('unknown name ' + arg); stack.push(env[arg]); }
    else {
      const b = pop(), a = pop();
      if (op === 'ADD') stack.push(a + b);
      else if (op === 'SUB') stack.push(a - b);
      else if (op === 'MUL') stack.push(a * b);
      else if (op === 'DIV') stack.push(a / b);
      else throw new Error('bad instruction ' + op);
    }
  }
  return stack.pop();
}

const tree = { op: '+', left: { op: '*', left: { name: 'price' }, right: { num: 2 } }, right: { name: 'tax' } };
const code = toBytecode(tree);
console.log(JSON.stringify(code), runVM(code, { price: 10, tax: 3 }));`,
      tests: `
        const tree = { op: '+', left: { op: '*', left: { name: 'price' }, right: { num: 2 } }, right: { name: 'tax' } };
        test('bytecode', () => assertEqual(JSON.stringify(toBytecode(tree)), JSON.stringify([['LOAD', 'price'], ['PUSH', 2], ['MUL'], ['LOAD', 'tax'], ['ADD']])));
        test('runs', () => assertEqual(runVM(toBytecode(tree), { price: 10, tax: 3 }), 23));
        test('order matters for minus', () => assertEqual(runVM(toBytecode({ op: '-', left: { num: 10 }, right: { num: 4 } })), 6));
        test('hand-written code', () => assertEqual(runVM([['PUSH', 6], ['PUSH', 3], ['DIV'], ['PUSH', 5], ['MUL']]), 10));
        test('underflow', () => assertThrows(() => runVM([['PUSH', 1], ['ADD']])));
      `,
      hint: 'Pop b first, then a, so that SUB computes a - b in the right order.'
    }
  });
})();
