window.LESSONS.push({
  id: 'recursion',
  title: 'The Call Stack & Recursion',
  summary: 'How JavaScript keeps track of function calls, and how a function can solve a problem by calling itself on a smaller piece of it.',
  sections: [
    {
      heading: 'The call stack',
      html: `
        <p>JavaScript runs one thing at a time, and it keeps a to-do list of unfinished function calls called the <b>call stack</b>:</p>
        <ul>
          <li>When a function is called, a new <b>frame</b> is pushed on top. The frame holds that call's parameters and local variables.</li>
          <li>When the function returns, its frame is popped off, and the code below it continues from where it left off.</li>
          <li>The frame on top is always the one running right now.</li>
        </ul>
        <p>It is a <b>stack</b> because, like a stack of plates, the last frame added is the first removed.</p>`,
      examples: [
        {
          code: `function c() { console.log("in c: the stack is main → a → b → c"); }
function b() { console.log("b starts"); c(); console.log("b ends"); }
function a() { console.log("a starts"); b(); console.log("a ends"); }
a();
console.log("back in main");`
        }
      ]
    },
    {
      heading: 'Recursion: a function that calls itself',
      html: `
        <p>A <b>recursive</b> function solves a problem by calling itself on a <b>smaller</b> version of the same problem. Every recursive function needs two parts:</p>
        <ol>
          <li>A <b>base case</b>: a problem so small the answer is obvious. It returns without calling itself.</li>
          <li>A <b>recursive case</b>: it breaks the problem into a smaller piece and calls itself on that piece.</li>
        </ol>
        <p>Example: the factorial <code>5! = 5 × 4 × 3 × 2 × 1</code>. Notice that <code>5! = 5 × 4!</code>. That is the recursive case. And <code>1! = 1</code> is the base case.</p>`,
      examples: [
        {
          code: `function factorial(n) {
  if (n <= 1) return 1;            // base case
  return n * factorial(n - 1);     // recursive case: a smaller problem
}
console.log(factorial(5));   // 120`
        },
        {
          caption: 'Watch the frames stack up and unwind by adding logs:',
          code: `function countdown(n, depth = 0) {
  const pad = "  ".repeat(depth);
  if (n === 0) { console.log(pad + "liftoff! (base case)"); return; }
  console.log(pad + "countdown(" + n + ") calls countdown(" + (n - 1) + ")");
  countdown(n - 1, depth + 1);
  console.log(pad + "countdown(" + n + ") finished");
}
countdown(3);`
        }
      ]
    },
    {
      heading: 'Stack overflow',
      html: `
        <p>The stack has a limit (around ten thousand frames). If a recursive function never reaches its base case, it keeps adding frames until JavaScript gives up with <code>RangeError: Maximum call stack size exceeded</code>. That is a <b>stack overflow</b>.</p>
        <p>The usual causes: a missing base case, a base case that is never reached (for example, it checks <code>n === 0</code> but n jumps from 1 to -1), or forgetting to make the problem smaller.</p>`,
      examples: [
        {
          caption: 'The base case is never reached for odd numbers:',
          code: `function halve(n) {
  if (n === 0) return "done";
  return halve(n - 2);
}
console.log(halve(4));
console.log(halve(5));`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Recursion on nested data',
      html: `
        <p>Recursion shines when data is shaped like a tree: folders inside folders, comments with replies, menus with sub-menus. A loop does not know how deep to go, but a recursive function just handles one level and calls itself for the children.</p>`,
      examples: [
        {
          code: `const folder = {
  name: "root", size: 1,
  children: [
    { name: "photos", size: 40, children: [{ name: "2024", size: 100, children: [] }] },
    { name: "notes", size: 2, children: [] }
  ]
};

function totalSize(node) {
  let total = node.size;
  for (const child of node.children) {
    total += totalSize(child);    // the same question, one level down
  }
  return total;
}
console.log(totalSize(folder));   // 143`
        },
        {
          caption: 'Flatten a nested array of any depth:',
          code: `function flatten(list) {
  const out = [];
  for (const item of list) {
    if (Array.isArray(item)) out.push(...flatten(item));
    else out.push(item);
  }
  return out;
}
console.log(flatten([1, [2, [3, [4]], 5]]));`
        }
      ]
    },
    {
      heading: 'Recursion or a loop?',
      html: `
        <p>Anything recursive can also be written with a loop (sometimes with your own stack). Choose by clarity:</p>
        <ul>
          <li>Use a <b>loop</b> for simple counting and walking through flat lists. It is usually faster and can not overflow.</li>
          <li>Use <b>recursion</b> for tree-shaped data and "divide and conquer" problems, where it is much shorter and clearer.</li>
          <li>Watch out for recursion that repeats the same work, like the naive Fibonacci below. You will learn to fix it with <b>memoization</b> in the algorithms chapter.</li>
        </ul>`,
      examples: [
        {
          code: `let calls = 0;
function fib(n) {
  calls++;
  if (n < 2) return n;
  return fib(n - 1) + fib(n - 2);
}
console.log(fib(20), "took", calls, "calls!");

function fibLoop(n) {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}
console.log(fibLoop(20), "with a simple loop");`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'rec-sum',
      title: 'Sum to n, recursively',
      instructions: `<p>Write <code>sumTo(n)</code> <b>recursively</b> (no loops): it returns <code>1 + 2 + ... + n</code>, and <code>0</code> when n is 0.</p>`,
      starter: `function sumTo(n) {

}`,
      hint: 'Base case: if (n === 0) return 0. Recursive case: return n + sumTo(n - 1).',
      solution: `function sumTo(n) {
  if (n === 0) return 0;
  return n + sumTo(n - 1);
}`,
      tests: `
        test('sumTo(4) is 10', () => assertEqual(sumTo(4), 10));
        test('sumTo(0) is 0', () => assertEqual(sumTo(0), 0));
        test('sumTo(100) is 5050', () => assertEqual(sumTo(100), 5050));
        test('no loops', () => assert(!/\\b(for|while)\\b/.test(source), 'Solve it with recursion, not a loop.'));
      `
    },
    {
      id: 'rec-reverse',
      title: 'Reverse a string',
      instructions: `<p>Write <code>reverse(text)</code> recursively. Hint: the reverse of <code>"abc"</code> is the reverse of <code>"bc"</code> followed by <code>"a"</code>.</p>`,
      starter: `function reverse(text) {

}`,
      hint: 'if (text.length <= 1) return text; return reverse(text.slice(1)) + text[0];',
      solution: `function reverse(text) {
  if (text.length <= 1) return text;
  return reverse(text.slice(1)) + text[0];
}`,
      tests: `
        test('reverse("abc")', () => assertEqual(reverse('abc'), 'cba'));
        test('reverse("")', () => assertEqual(reverse(''), ''));
        test('reverse("racecar")', () => assertEqual(reverse('racecar'), 'racecar'));
        test('no loops and no .reverse()', () => assert(!/\\b(for|while)\\b|reverse\\(\\)/.test(source), 'Use recursion.'));
      `
    },
    {
      id: 'rec-depth',
      title: 'How deep is it?',
      instructions: `<p>Write <code>depth(list)</code> that returns how deeply an array is nested. <code>[1, 2]</code> has depth 1, <code>[1, [2]]</code> has depth 2, <code>[]</code> has depth 1, and <code>[[[ ]]]</code> has depth 3.</p>`,
      starter: `function depth(list) {

}`,
      hint: 'Start with let deepest = 0. For each item that is an array, deepest = Math.max(deepest, depth(item)). Return 1 + deepest.',
      solution: `function depth(list) {
  let deepest = 0;
  for (const item of list) {
    if (Array.isArray(item)) deepest = Math.max(deepest, depth(item));
  }
  return 1 + deepest;
}`,
      tests: `
        test('flat', () => assertEqual(depth([1, 2]), 1));
        test('empty', () => assertEqual(depth([]), 1));
        test('two levels', () => assertEqual(depth([1, [2]]), 2));
        test('three levels', () => assertEqual(depth([[[]]]), 3));
        test('uneven', () => assertEqual(depth([1, [2, [3, [4]]], [5]]), 4));
      `
    }
  ],
  mistakes: [
    'Forgetting the base case, or writing one that is never reached.',
    'Forgetting to <code>return</code> the recursive call\'s result: <code>factorial(n - 1)</code> instead of <code>return n * factorial(n - 1)</code>.',
    'Not making the problem smaller each time (calling <code>f(n)</code> from inside <code>f(n)</code>).',
    'Using recursion for very long flat lists, where a loop is simpler and can not overflow.'
  ],
  recap: [
    'The call stack holds one frame per unfinished call; the top frame is the one running.',
    'A recursive function has a base case and a recursive case that works on a smaller problem.',
    'Infinite recursion ends in <code>RangeError: Maximum call stack size exceeded</code>.',
    'Recursion is perfect for tree-shaped data; loops are better for simple, flat repetition.'
  ],
  project: {
    id: 'rec-project',
    title: 'Project: A comment thread',
    instructions: `<p>Comments can have replies, and replies can have replies. Each comment is <code>{ author, text, replies: [...] }</code>. Write two recursive functions:</p>
      <ol>
        <li><code>countComments(comments)</code>: the total number of comments at every level.</li>
        <li><code>renderThread(comments, depth = 0)</code>: return an array of lines, one per comment, each indented by two spaces per level, like <code>"  Bo: I agree"</code>.</li>
      </ol>`,
    starter: `function countComments(comments) {

}

function renderThread(comments, depth = 0) {

}`,
    hint: 'countComments: for each comment add 1 + countComments(c.replies). renderThread: push "  ".repeat(depth) + c.author + ": " + c.text, then push ...renderThread(c.replies, depth + 1).',
    solution: `function countComments(comments) {
  let total = 0;
  for (const c of comments) total += 1 + countComments(c.replies);
  return total;
}

function renderThread(comments, depth = 0) {
  const lines = [];
  for (const c of comments) {
    lines.push("  ".repeat(depth) + c.author + ": " + c.text);
    lines.push(...renderThread(c.replies, depth + 1));
  }
  return lines;
}`,
    tests: `
      const thread = [
        { author: 'Ada', text: 'Hello', replies: [
          { author: 'Bo', text: 'Hi!', replies: [{ author: 'Ada', text: 'How are you?', replies: [] }] },
          { author: 'Cy', text: 'Hey', replies: [] }
        ] },
        { author: 'Di', text: 'New topic', replies: [] }
      ];
      test('counts every comment', () => assertEqual(countComments(thread), 5));
      test('empty thread', () => { assertEqual(countComments([]), 0); assertEqual(renderThread([]), []); });
      test('renders with indentation', () => assertEqual(renderThread(thread), ['Ada: Hello', '  Bo: Hi!', '    Ada: How are you?', '  Cy: Hey', 'Di: New topic']));
    `,
    stretch: ['Write <code>findByAuthor(comments, name)</code> that returns every comment text by that author, at any depth.']
  },
  quiz: [
    { q: 'What is on top of the call stack?', options: ['The first function ever called', 'The function running right now', 'The global variables', 'The next timer'], answer: 1, explain: 'The newest frame is always the one running.' },
    { q: 'What are the two parts every recursive function needs?', options: ['A loop and a counter', 'A base case and a recursive case', 'A try and a catch', 'Parameters and a return'], answer: 1, explain: 'The base case stops; the recursive case shrinks the problem.' },
    { q: 'What error does infinite recursion cause?', options: ['SyntaxError', 'TypeError', 'RangeError: Maximum call stack size exceeded', 'No error, it just runs forever'], answer: 2, explain: 'The stack fills up.' },
    { q: 'Which task is recursion especially good for?', options: ['Printing 1 to 10', 'Walking folders inside folders', 'Adding two numbers', 'Reading a single variable'], answer: 1, explain: 'Tree-shaped data is where recursion shines.' }
  ]
});
