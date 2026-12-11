window.LESSONS.push({
  id: 'capstone-spreadsheet',
  title: 'Capstone 6: A Spreadsheet Engine',
  summary: 'Build the engine behind a spreadsheet: a tokenizer and parser for formulas, cell references and ranges, SUM and friends, and dependency tracking that detects circular references.',
  sections: [
    {
      heading: 'The challenge',
      html: `
        <p>A spreadsheet looks simple: type <code>=A1+B1*2</code> into a cell and see a number. Underneath, it is a small programming language. In this capstone you build that engine:</p>
        <ul>
          <li>a <b>tokenizer</b> that turns formula text into tokens,</li>
          <li>a <b>recursive-descent parser</b> that respects operator precedence and parentheses,</li>
          <li><b>cell references</b> (<code>A1</code>) and <b>ranges</b> (<code>A1:B3</code>) with functions like <code>SUM</code>,</li>
          <li><b>dependency tracking</b>: a cell is recalculated from the cells it uses, and a cycle (<code>A1</code> uses <code>B1</code>, which uses <code>A1</code>) is reported instead of looping forever.</li>
        </ul>
        <p>It pulls together recursion, Maps and Sets, graphs, error handling and clean design.</p>`
    },
    {
      heading: 'Step 1: tokens',
      html: `
        <p>A <b>tokenizer</b> (lexer) walks through the text and groups characters into meaningful pieces: numbers, cell references, function names, operators and parentheses. Spaces are skipped.</p>
        <pre>"SUM(A1:A3) * 2"  →  SUM  (  A1  :  A3  )  *  2</pre>`,
      examples: [
        {
          code: `function tokenize(text) {
  const re = /\\s*(\\d+(?:\\.\\d+)?|[A-Z]+\\d+|[A-Z]+|[-+*/():,])/gy;
  const tokens = [];
  let m;
  while (re.lastIndex < text.length && (m = re.exec(text))) tokens.push(m[1]);
  if (re.lastIndex < text.trimEnd().length) throw new Error("Unexpected character at " + re.lastIndex);
  return tokens;
}
console.log(tokenize("SUM(A1:A3) * 2"));
console.log(tokenize("(1 + 2.5) / B12"));`
        }
      ]
    },
    {
      heading: 'Step 2: parsing with precedence',
      html: `
        <p>A <b>recursive-descent parser</b> has one function per precedence level. Lower precedence calls higher precedence, so <code>*</code> binds tighter than <code>+</code> automatically:</p>
        <pre>expression := term (("+" | "-") term)*
term       := factor (("*" | "/") factor)*
factor     := number | cell | function call | "(" expression ")" | "-" factor</pre>
        <p>Each function reads tokens and returns a value (or, in a real compiler, a tree). Parentheses work because <code>factor</code> calls <code>expression</code> again: that is the recursion.</p>`,
      examples: [
        {
          code: `function calc(text) {
  const tokens = text.match(/\\d+(?:\\.\\d+)?|[-+*/()]/g);
  let i = 0;
  const peek = () => tokens[i], next = () => tokens[i++];
  function expression() {
    let v = term();
    while (peek() === "+" || peek() === "-") v = next() === "+" ? v + term() : v - term();
    return v;
  }
  function term() {
    let v = factor();
    while (peek() === "*" || peek() === "/") v = next() === "*" ? v * factor() : v / factor();
    return v;
  }
  function factor() {
    const t = next();
    if (t === "(") { const v = expression(); next(); return v; }
    if (t === "-") return -factor();
    return Number(t);
  }
  return expression();
}
console.log(calc("2 + 3 * 4"), calc("(2 + 3) * 4"), calc("10 - 4 - 3"), calc("-(1 + 2) * 2"));`
        }
      ]
    },
    {
      heading: 'Step 3: cells, ranges and cycles',
      html: `
        <p>When the parser meets a cell reference, it asks the sheet for that cell's value, which may itself be a formula. That makes evaluation naturally <b>recursive</b>.</p>
        <p>A range like <code>A1:B2</code> expands to every cell in the rectangle (<code>A1, B1, A2, B2</code>). Column letters become numbers like digits in base 26: A = 1, Z = 26, AA = 27.</p>
        <p>To catch cycles, keep a Set of cells <b>currently being evaluated</b>. If evaluating <code>A1</code> leads back to <code>A1</code> before it finished, that is a circular reference: report <code>#CYCLE!</code> instead of overflowing the stack. This is the same "in progress" trick as topological sort in the npm lesson.</p>
        <p>Real spreadsheets also remember which cells <b>depend on</b> each cell, so editing one cell recalculates only the cells affected.</p>`,
      tip: 'Build in layers and test each one: tokenizer, then numbers and operators, then cells, then ranges and functions, then cycles. Each layer is a few lines on top of a working one.'
    }
  ],
  exercises: [
    {
      id: 'sheet-col',
      title: 'Column letters to numbers',
      instructions: `<p>Write <code>colToNumber(letters)</code>: <code>"A"</code> → 1, <code>"Z"</code> → 26, <code>"AA"</code> → 27, <code>"AZ"</code> → 52, <code>"BA"</code> → 53. And <code>numberToCol(n)</code> that goes back the other way.</p>`,
      starter: `function colToNumber(letters) {

}

function numberToCol(n) {

}`,
      hint: 'colToNumber: n = n * 26 + (code - 64) for each letter. numberToCol: while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); }',
      solution: `function colToNumber(letters) {
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n;
}

function numberToCol(n) {
  let s = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}`,
      tests: `
        test('letters to numbers', () => assertEqual(['A', 'Z', 'AA', 'AZ', 'BA', 'ZZ'].map(colToNumber), [1, 26, 27, 52, 53, 702]));
        test('numbers to letters', () => assertEqual([1, 26, 27, 52, 53, 702, 703].map(numberToCol), ['A', 'Z', 'AA', 'AZ', 'BA', 'ZZ', 'AAA']));
      `
    },
    {
      id: 'sheet-range',
      title: 'Expand a range',
      instructions: `<p>Write <code>expandRange(range)</code> that turns <code>"A1:B3"</code> into the list of cells row by row: <code>["A1", "B1", "A2", "B2", "A3", "B3"]</code>. The corners may be given in any order (<code>"B3:A1"</code> gives the same list). Single-letter columns are enough here.</p>`,
      starter: `function expandRange(range) {

}`,
      hint: 'Parse each corner with /^([A-Z])(\\d+)$/. Take the min and max of the columns (char codes) and of the rows, then loop rows outside, columns inside.',
      solution: `function expandRange(range) {
  const [a, b] = range.split(":").map((ref) => {
    const m = /^([A-Z])(\\d+)$/.exec(ref);
    return { col: m[1].charCodeAt(0), row: Number(m[2]) };
  });
  const cells = [];
  for (let r = Math.min(a.row, b.row); r <= Math.max(a.row, b.row); r++) {
    for (let c = Math.min(a.col, b.col); c <= Math.max(a.col, b.col); c++) cells.push(String.fromCharCode(c) + r);
  }
  return cells;
}`,
      tests: `
        test('rectangle', () => assertEqual(expandRange('A1:B3'), ['A1', 'B1', 'A2', 'B2', 'A3', 'B3']));
        test('reversed corners', () => assertEqual(expandRange('B3:A1'), ['A1', 'B1', 'A2', 'B2', 'A3', 'B3']));
        test('one column', () => assertEqual(expandRange('C2:C4'), ['C2', 'C3', 'C4']));
      `
    }
  ],
  quiz: [
    { q: 'Why does a recursive-descent parser handle * before +?', options: ['It sorts the tokens', 'The + level calls the * level, so * groups first', 'It uses eval', 'It reads right to left'], answer: 1, explain: 'Each precedence level calls the next tighter one.' },
    { q: 'How do you detect a circular reference like A1 = B1, B1 = A1?', options: ['Count to 1000', 'Track the cells currently being evaluated; seeing one again is a cycle', 'Sort the cells', 'It cannot be detected'], answer: 1, explain: 'The same "in progress" set as topological sort.' },
    { q: 'What number is column "AA"?', options: ['26', '27', '52', '2'], answer: 1, explain: 'Z is 26, so AA comes right after.' }
  ],
  project: {
    id: 'capstone-spreadsheet-project',
    title: 'Capstone: Spreadsheet engine',
    instructions: `<p>Write <code>createSheet()</code> returning <code>{ set(cell, input), get(cell), display(cell) }</code>. Cells are named like <code>A1</code> or <code>B12</code> (single letters A–Z for columns are enough).</p>
      <ol>
        <li><code>set(cell, input)</code> stores raw input text. <code>""</code> clears the cell.</li>
        <li><code>get(cell)</code> returns the cell's value:
          <ul>
            <li>an empty or unknown cell is <code>0</code>;</li>
            <li>input that is a number (like <code>"42"</code> or <code>"-1.5"</code>) is that number;</li>
            <li>input starting with <code>=</code> is a <b>formula</b>, evaluated as below;</li>
            <li>any other input is the text itself (a string).</li>
          </ul></li>
        <li>Formulas support numbers, cell references, <code>+ - * /</code> with normal precedence, unary minus, parentheses, and the functions <code>SUM</code>, <code>AVG</code>, <code>MIN</code>, <code>MAX</code>. Function arguments are separated by commas and can be ranges (<code>A1:A3</code>), cells, or expressions: <code>=SUM(A1:A3, 10, B1*2)</code>. In a formula, a text cell counts as 0 when used with operators, and ranges skip text cells.</li>
        <li>Errors: a circular reference makes <code>get</code> return the string <code>"#CYCLE!"</code> for every cell in the cycle; a formula that cannot be parsed returns <code>"#ERROR!"</code>; dividing by zero returns <code>"#DIV/0!"</code>. A formula that uses a cell holding an error returns that same error.</li>
        <li><code>display(cell)</code>: numbers rounded to at most 2 decimals (<code>1/3</code> → <code>"0.33"</code>, <code>2</code> → <code>"2"</code>), everything else as text.</li>
      </ol>
      <p>Values always reflect the current inputs: after <code>set("A1", "5")</code>, any formula using A1 gives the new result.</p>`,
    starter: `function createSheet() {
  const inputs = new Map();

  return {
    set(cell, input) {},
    get(cell) {},
    display(cell) {}
  };
}`,
    hint: 'Evaluate on demand in get(), with a Set "evaluating" for cycle detection. Signal errors by throwing a special object like { sheetError: "#DIV/0!" } and catching it in get(). The parser: tokenize, then expression/term/factor; factor handles numbers, "(", "-", cell refs and NAME "(" args ")". In args, a range is CELL ":" CELL.',
    solution: `function createSheet() {
  const inputs = new Map();
  const evaluating = new Set();
  const fail = (code) => { throw { sheetError: code }; };

  function tokenize(text) {
    const re = /\\s*(\\d+(?:\\.\\d+)?|[A-Z]+\\d+|[A-Z]+|[-+*/():,])/gy;
    const tokens = [];
    let m;
    while (re.lastIndex < text.length && (m = re.exec(text))) tokens.push(m[1]);
    if (re.lastIndex < text.trimEnd().length) fail("#ERROR!");
    return tokens;
  }

  function expandRange(a, b) {
    const pa = /^([A-Z])(\\d+)$/.exec(a), pb = /^([A-Z])(\\d+)$/.exec(b);
    if (!pa || !pb) fail("#ERROR!");
    const cells = [];
    const [c1, c2] = [pa[1].charCodeAt(0), pb[1].charCodeAt(0)].sort((x, y) => x - y);
    const [r1, r2] = [Number(pa[2]), Number(pb[2])].sort((x, y) => x - y);
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) cells.push(String.fromCharCode(c) + r);
    return cells;
  }

  const FUNCS = {
    SUM: (xs) => xs.reduce((s, x) => s + x, 0),
    AVG: (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : fail("#DIV/0!")),
    MIN: (xs) => (xs.length ? Math.min(...xs) : 0),
    MAX: (xs) => (xs.length ? Math.max(...xs) : 0)
  };

  function valueOf(cell) {
    const v = evaluate(cell);
    if (typeof v === "string") return null;   // text
    return v;
  }

  function evalFormula(text) {
    const tokens = tokenize(text);
    let i = 0;
    const peek = () => tokens[i];
    const next = () => tokens[i++];
    const expect = (t) => { if (next() !== t) fail("#ERROR!"); };

    function expression() {
      let v = term();
      while (peek() === "+" || peek() === "-") v = next() === "+" ? v + term() : v - term();
      return v;
    }
    function term() {
      let v = factor();
      while (peek() === "*" || peek() === "/") {
        const op = next();
        const r = factor();
        if (op === "/" && r === 0) fail("#DIV/0!");
        v = op === "*" ? v * r : v / r;
      }
      return v;
    }
    function factor() {
      const t = next();
      if (t === undefined) fail("#ERROR!");
      if (t === "(") { const v = expression(); expect(")"); return v; }
      if (t === "-") return -factor();
      if (/^\\d/.test(t)) return Number(t);
      if (/^[A-Z]+\\d+$/.test(t)) { const v = valueOf(t); return v === null ? 0 : v; }
      if (/^[A-Z]+$/.test(t) && FUNCS[t]) {
        expect("(");
        const values = [];
        if (peek() !== ")") {
          do {
            if (/^[A-Z]+\\d+$/.test(peek()) && tokens[i + 1] === ":") {
              const from = next(); next(); const to = next();
              for (const c of expandRange(from, to)) { const v = valueOf(c); if (v !== null) values.push(v); }
            } else {
              values.push(expression());
            }
          } while (peek() === "," && next());
        }
        expect(")");
        return FUNCS[t](values);
      }
      fail("#ERROR!");
    }

    const result = expression();
    if (i !== tokens.length) fail("#ERROR!");
    return result;
  }

  function evaluate(cell) {
    const raw = (inputs.get(cell) || "").trim();
    if (raw === "") return 0;
    if (!raw.startsWith("=")) return /^-?\\d+(\\.\\d+)?$/.test(raw) ? Number(raw) : raw;
    if (evaluating.has(cell)) fail("#CYCLE!");
    evaluating.add(cell);
    try {
      return evalFormula(raw.slice(1));
    } finally {
      evaluating.delete(cell);
    }
  }

  return {
    set(cell, input) {
      if (input === "") inputs.delete(cell);
      else inputs.set(cell, String(input));
    },
    get(cell) {
      try {
        return evaluate(cell);
      } catch (e) {
        if (e && e.sheetError) return e.sheetError;
        throw e;
      }
    },
    display(cell) {
      const v = this.get(cell);
      return typeof v === "number" ? String(Math.round(v * 100) / 100) : String(v);
    }
  };
}`,
    tests: `
      test('plain values', () => { const s = createSheet(); s.set('A1', '42'); s.set('A2', 'hello'); s.set('A3', '-1.5'); assertEqual([s.get('A1'), s.get('A2'), s.get('A3'), s.get('Z9')], [42, 'hello', -1.5, 0]); });
      test('arithmetic and precedence', () => { const s = createSheet(); s.set('A1', '=2 + 3 * 4'); s.set('A2', '=(2 + 3) * 4'); s.set('A3', '=10 - 4 - 3'); s.set('A4', '=-(1 + 2) * 2'); assertEqual([s.get('A1'), s.get('A2'), s.get('A3'), s.get('A4')], [14, 20, 3, -6]); });
      test('cell references update', () => { const s = createSheet(); s.set('A1', '5'); s.set('B1', '=A1 * 2'); s.set('C1', '=B1 + A1'); assertEqual(s.get('C1'), 15); s.set('A1', '10'); assertEqual(s.get('C1'), 30); s.set('A1', ''); assertEqual(s.get('C1'), 0); });
      test('functions and ranges', () => { const s = createSheet(); ['1', '2', '3'].forEach((v, i) => s.set('A' + (i + 1), v)); s.set('B1', '4'); s.set('A4', 'note'); s.set('C1', '=SUM(A1:A4)'); s.set('C2', '=AVG(A1:A3)'); s.set('C3', '=MAX(A1:B1, 1)'); s.set('C4', '=SUM(A1:A3, 10, B1 * 2)'); s.set('C5', '=MIN(A3, B1) + SUM()'); assertEqual([s.get('C1'), s.get('C2'), s.get('C3'), s.get('C4'), s.get('C5')], [6, 2, 4, 24, 3]); });
      test('text counts as 0 with operators', () => { const s = createSheet(); s.set('A1', 'hi'); s.set('A2', '=A1 + 1'); assertEqual(s.get('A2'), 1); });
      test('cycles', () => { const s = createSheet(); s.set('A1', '=B1 + 1'); s.set('B1', '=A1 + 1'); s.set('C1', '=C1'); s.set('D1', '=A1 * 2'); assertEqual([s.get('A1'), s.get('B1'), s.get('C1'), s.get('D1')], ['#CYCLE!', '#CYCLE!', '#CYCLE!', '#CYCLE!']); s.set('B1', '3'); assertEqual(s.get('D1'), 8); });
      test('errors', () => { const s = createSheet(); s.set('A1', '=1 / 0'); s.set('A2', '=A1 + 1'); s.set('A3', '=2 +'); s.set('A4', '=FOO(1)'); s.set('A5', '=(1 + 2'); s.set('A6', '=1 $ 2'); assertEqual([s.get('A1'), s.get('A2'), s.get('A3'), s.get('A4'), s.get('A5'), s.get('A6')], ['#DIV/0!', '#DIV/0!', '#ERROR!', '#ERROR!', '#ERROR!', '#ERROR!']); });
      test('display', () => { const s = createSheet(); s.set('A1', '=1/3'); s.set('A2', '=4/2'); s.set('A3', 'text'); s.set('A4', '=1/0'); assertEqual([s.display('A1'), s.display('A2'), s.display('A3'), s.display('A4')], ['0.33', '2', 'text', '#DIV/0!']); });
    `,
    stretch: ['Add comparison operators and an <code>IF(condition, a, b)</code> function.', 'Render it: a grid of inputs where each cell shows display() and editing one cell refreshes the others.']
  }
});
