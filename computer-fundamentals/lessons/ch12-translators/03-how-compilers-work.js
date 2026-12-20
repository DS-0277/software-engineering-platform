(function () {
  window.LESSONS.push({
    id: 'how-compilers-work',
    title: 'How a Compiler Works',
    summary: 'The stages inside a compiler: lexing into tokens, parsing into a syntax tree, checking names and types, turning the tree into an intermediate form, optimising it (constant folding, dead code, inlining) and generating machine code, with compile errors and warnings along the way. You will build a tiny compiler for the toy computer.',
    sections: [
      {
        heading: 'A pipeline of stages',
        html: `
          <p>A compiler is a chain of smaller programs, each turning one form of the code into the next:</p>
          <ol>
            <li><b>Lexing</b> (scanning): characters → <b>tokens</b>.</li>
            <li><b>Parsing</b>: tokens → a <b>syntax tree</b>.</li>
            <li><b>Semantic analysis</b>: check that names exist and types fit.</li>
            <li><b>Intermediate representation</b> (IR): a simpler, machine-neutral form.</li>
            <li><b>Optimisation</b>: make the IR faster or smaller without changing what it does.</li>
            <li><b>Code generation</b>: IR → machine code (or assembly) for the target CPU.</li>
          </ol>
          <p>The early stages (the <b>front end</b>) depend on the language; the late stages (the <b>back end</b>) depend on the CPU. <b>LLVM</b> is a shared back end: Clang (C and C++), Rust and Swift all produce LLVM IR, and LLVM turns it into x86, ARM and more.</p>`
      },
      {
        heading: 'Lexing and parsing',
        html: `
          <p><b>Lexing</b> groups characters into meaningful pieces and throws away spaces and comments. <code>total = price * 2 + tax</code> becomes the tokens:</p>
          <pre><code>NAME(total)  EQUALS  NAME(price)  STAR  NUMBER(2)  PLUS  NAME(tax)</code></pre>
          <p><b>Parsing</b> checks the tokens follow the language\'s <b>grammar</b> and builds an <b>abstract syntax tree</b> (AST) that shows the structure. Multiplication binds tighter than addition, so <code>price * 2</code> sits lower in the tree and is worked out first:</p>
          <pre><code>        =
       / \\
   total   +
          / \\
         *   tax
        / \\
    price   2</code></pre>
          <p>A grammar mistake, such as <code>total = price * + tax</code>, is a <b>syntax error</b>: the parser cannot build a tree.</p>`
      },
      {
        heading: 'Checking meaning',
        html: `
          <p>A program can be grammatically correct and still make no sense. <b>Semantic analysis</b> walks the tree and checks:</p>
          <ul>
            <li>every name refers to something that exists (<i>"cannot find value <code>totl</code> in this scope"</i>);</li>
            <li>types fit together, in languages with static types such as C, Java, Rust and TypeScript (<i>"cannot add a string to a number"</i>);</li>
            <li>functions get the right number of arguments.</li>
          </ul>
          <p>Compilers also give <b>warnings</b>: code that is legal but probably wrong, such as an unused variable or a value that can never be reached. Good teams treat warnings as errors to fix.</p>`
      },
      {
        heading: 'Optimisation',
        html: `
          <p>The optimiser rewrites the code to do the same thing with less work. Some classic tricks:</p>
          <table class="tbl">
            <tr><th>Trick</th><th>Before</th><th>After</th></tr>
            <tr><td>Constant folding</td><td><code>x = 60 * 60 * 24</code></td><td><code>x = 86400</code></td></tr>
            <tr><td>Dead code removal</td><td><code>if (false) { log() }</code></td><td>(nothing)</td></tr>
            <tr><td>Inlining</td><td><code>y = square(n)</code></td><td><code>y = n * n</code> (no function call)</td></tr>
            <tr><td>Loop-invariant motion</td><td>working out <code>len(list)</code> inside every loop step</td><td>working it out once before the loop</td></tr>
            <tr><td>Strength reduction</td><td><code>i * 8</code></td><td><code>i &lt;&lt; 3</code> (a shift)</td></tr>
          </table>
          <p>You choose how hard it tries with flags such as <code>-O0</code> (none, quick to compile, easy to debug) to <code>-O3</code> (aggressive). <b>Debug builds</b> and <b>release builds</b> of the same program can differ several times in speed.</p>`
      },
      {
        heading: 'Generating machine code',
        html: `
          <p>The back end picks real instructions for each IR operation, decides which values live in the CPU\'s few <b>registers</b> and which must go to memory (<b>register allocation</b>), and orders instructions to keep the pipeline busy (Chapter 4).</p>
          <p>For our toy computer it is simple. The expression <code>a + b - c</code> becomes:</p>
          <pre><code>LOAD a
ADD b
SUB c
OUT
HALT</code></pre>
          <p>plus a <code>DAT</code> cell for each variable. In the project you will write exactly this compiler: tokens in, toy assembly out, then run it on the CF machine.</p>`
      }
    ],
    mistakes: [
      'Thinking a program that compiles is correct: the compiler checks form and types, not your logic.',
      'Ignoring compiler warnings.',
      'Measuring performance on a debug (-O0) build.',
      'Confusing a syntax error (grammar) with a type or name error (meaning).'
    ],
    recap: [
      'Stages: lexing, parsing, semantic analysis, IR, optimisation, code generation.',
      'Tokens are the words; the AST is the sentence structure.',
      'Syntax errors break the grammar; semantic errors break names or types; warnings flag likely bugs.',
      'Optimisations: constant folding, dead code removal, inlining, loop-invariant motion, strength reduction.',
      'Front ends are per language, back ends per CPU; LLVM is a shared back end.'
    ],
    exercises: [
      {
        id: 'comp-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which stage finds it?',
        instructions: '<p>Which compiler stage reports each problem?</p>',
        buckets: ['Lexer', 'Parser', 'Semantic analysis'],
        items: [
          { text: 'A stray @ character where none is allowed', bucket: 'Lexer', why: 'It is not a valid token.' },
          { text: 'x = (1 + 2', bucket: 'Parser', why: 'A missing bracket breaks the grammar.' },
          { text: 'Using a variable that was never declared', bucket: 'Semantic analysis', why: 'Grammar is fine; the name does not exist.' },
          { text: 'Passing a string to a function that needs a number (in a typed language)', bucket: 'Semantic analysis', why: 'A type check.' },
          { text: 'if x > 3 { with the closing brace missing', bucket: 'Parser', why: 'Grammar.' },
          { text: 'A number written as 12.3.4', bucket: 'Lexer', why: 'Not a valid number token.' }
        ],
        hint: 'Characters, then structure, then meaning.'
      },
      {
        id: 'comp-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Constant folding',
        instructions: '<p>A program has <code>const secondsPerWeek = 7 * 24 * 60 * 60;</code> inside a loop that runs a million times. With optimisation on, how often does the multiplication happen while the program runs?</p>',
        options: [
          { text: 'Never: the compiler works it out once (604800) while compiling', why: 'Constant folding.' },
          { text: 'A million times', why: 'Only without optimisation.' },
          { text: 'Once per loop step, four multiplications each', why: 'The values never change, so the compiler does it in advance.' },
          { text: 'It depends on the CPU speed', why: 'It is decided at compile time.' }
        ],
        answer: 0,
        hint: 'Can the answer change while the program runs?'
      },
      {
        id: 'comp-code',
        title: 'A lexer',
        instructions: `<p>Write <code>lex(text)</code> returning an array of tokens for simple expressions. Each token is an object: <code>{ type: 'num', value: 42 }</code> for whole numbers, <code>{ type: 'name', value: 'price' }</code> for names (letters, digits and _, not starting with a digit), and <code>{ type: 'op', value: '+' }</code> for any of <code>+ - * / ( ) =</code>. Skip spaces. Throw an error naming any other character.</p>`,
        starter: `function lex(text) {
}

console.log(lex('total = price * 2 + tax'));`,
        solution: `function lex(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < text.length && /[0-9]/.test(text[j])) j++;
      tokens.push({ type: 'num', value: Number(text.slice(i, j)) });
      i = j;
    } else if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < text.length && /[A-Za-z0-9_]/.test(text[j])) j++;
      tokens.push({ type: 'name', value: text.slice(i, j) });
      i = j;
    } else if ('+-*/()='.includes(c)) {
      tokens.push({ type: 'op', value: c });
      i++;
    } else {
      throw new Error('unexpected character ' + c);
    }
  }
  return tokens;
}

console.log(lex('total = price * 2 + tax'));`,
        tests: `
          const t = lex('total = price * 2 + tax');
          test('count', () => assertEqual(t.length, 7));
          test('types', () => assertEqual(t.map((x) => x.type).join(), 'name,op,name,op,num,op,name'));
          test('number value', () => assertEqual(t[4].value, 2));
          test('multi-digit and underscores', () => assertEqual(JSON.stringify(lex('max_2 - 345')), JSON.stringify([{ type: 'name', value: 'max_2' }, { type: 'op', value: '-' }, { type: 'num', value: 345 }])));
          test('bad character', () => assertThrows(() => lex('a @ b')));
        `,
        hint: 'Look at one character; if it starts a number or name, keep reading while the next characters still belong to it.'
      }
    ],
    quiz: [
      { q: 'What does a lexer produce?', options: ['Machine code', 'Tokens', 'A syntax tree', 'An executable'], answer: 1, explain: 'The parser then builds the tree.' },
      { q: 'An abstract syntax tree shows…', options: ['The program\'s structure, such as which operation happens first', 'The file size', 'The CPU temperature', 'The comments'], answer: 0, explain: 'Precedence is visible in the tree.' },
      { q: 'x = 60 * 60 becoming x = 3600 at compile time is…', options: ['Inlining', 'Constant folding', 'Linking', 'Garbage collection'], answer: 1, explain: 'No multiplication at run time.' },
      { q: 'What is LLVM?', options: ['A web browser', 'A shared compiler back end used by Clang, Rust and Swift', 'A Linux distribution', 'A database'], answer: 1, explain: 'It turns LLVM IR into machine code for many CPUs.' },
      { q: 'Your program compiled with no errors. That means…', options: ['It has no bugs', 'It follows the grammar and type rules; the logic can still be wrong', 'It is fully optimised', 'It will run on any computer'], answer: 1, explain: 'Compilers check form, not intent.' },
      { q: 'Why might a program run much faster in a release build than in a debug build?', options: ['Release builds use a different language', 'The optimiser is turned on (for example -O2 or -O3)', 'Debug builds run on the GPU', 'There is no difference'], answer: 1, explain: 'Debug builds keep code simple to step through.' }
    ],
    project: {
      id: 'comp-project',
      title: 'A tiny compiler for the toy computer',
      instructions: `<p>Write <code>compile(expr)</code> that compiles an expression of names and whole numbers joined by <code>+</code> and <code>-</code> (for example <code>'a + b - 3'</code>) into toy assembly that prints the result. Rules:</p>
        <ul>
          <li>The first term becomes <code>LOAD</code>, each later term <code>ADD</code> or <code>SUB</code>, then <code>OUT</code> and <code>HALT</code>.</li>
          <li>Each distinct name gets a data cell <code>name DAT 0</code>, in order of first use; the values are filled in from an object passed as the second argument, <code>compile(expr, values)</code>.</li>
          <li>Each number gets a cell named <code>k</code> plus the number, such as <code>k3 DAT 3</code> (one cell per distinct number).</li>
          <li><b>Constant folding</b>: if every term is a number, emit just a cell with the answer: <code>LOAD k</code>, <code>OUT</code>, <code>HALT</code>, <code>k DAT answer</code>.</li>
        </ul>
        <p>Return the assembly text, one instruction per line. Check it with <code>CF.run(compile(...)).outputs</code>.</p>`,
      starter: `function compile(expr, values = {}) {
}

const asm = compile('a + b - 3', { a: 20, b: 25 });
console.log(asm);
console.log(CF.run(asm).outputs);`,
      solution: `function compile(expr, values = {}) {
  const tokens = expr.match(/[A-Za-z_]\\w*|\\d+|[+-]/g) || [];
  const terms = [];
  let sign = '+';
  for (const t of tokens) {
    if (t === '+' || t === '-') sign = t;
    else { terms.push({ sign, t }); sign = '+'; }
  }
  if (!terms.length) throw new Error('empty expression');
  const isNum = (t) => /^\\d+$/.test(t);
  if (terms.every((x) => isNum(x.t))) {
    const answer = terms.reduce((acc, x) => acc + (x.sign === '-' ? -1 : 1) * Number(x.t), 0);
    return ['LOAD k', 'OUT', 'HALT', 'k DAT ' + answer].join('\\n');
  }
  const cell = (t) => (isNum(t) ? 'k' + t : t);
  const lines = terms.map((x, i) => (i === 0 ? (x.sign === '-' ? null : 'LOAD ') : x.sign === '-' ? 'SUB ' : 'ADD ') + cell(x.t));
  if (lines[0] === null) throw new Error('cannot start with a minus');
  lines.push('OUT', 'HALT');
  const seen = [];
  for (const x of terms) if (!seen.includes(x.t)) seen.push(x.t);
  for (const t of seen) lines.push(cell(t) + ' DAT ' + (isNum(t) ? t : values[t] || 0));
  return lines.join('\\n');
}

const asm = compile('a + b - 3', { a: 20, b: 25 });
console.log(asm);
console.log(CF.run(asm).outputs);`,
      tests: `
        test('shape', () => assertEqual(compile('a + b - 3', { a: 20, b: 25 }).split('\\n').slice(0, 5).join('|'), 'LOAD a|ADD b|SUB k3|OUT|HALT'));
        test('runs', () => assertEqual(CF.run(compile('a + b - 3', { a: 20, b: 25 })).outputs[0], 42));
        test('repeated name gets one cell', () => assertEqual(compile('x + x + x', { x: 5 }).split('\\n').filter((l) => /DAT/.test(l)).length, 1));
        test('repeated name runs', () => assertEqual(CF.run(compile('x + x + x', { x: 5 })).outputs[0], 15));
        test('constant folding', () => assertEqual(compile('100 - 58 + 0'), 'LOAD k\\nOUT\\nHALT\\nk DAT 42'));
        test('missing value is 0', () => assertEqual(CF.run(compile('a - 1')).outputs[0], -1));
      `,
      hint: 'Lex first (a regular expression like /[A-Za-z_]\\w*|\\d+|[+-]/g is enough here), then turn the tokens into a list of signed terms.'
    }
  });
})();
