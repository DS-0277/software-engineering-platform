window.LESSONS.push({
  id: 'start',
  title: 'Welcome to TypeScript',
  summary: 'What TypeScript is, why millions of developers use it, and how your code is checked and then run as JavaScript.',
  sections: [
    {
      heading: 'What is TypeScript?',
      html: `
        <p><b>TypeScript</b> is JavaScript with <b>types</b>. Every JavaScript program is already a TypeScript program; TypeScript lets you add notes that say what kind of value each thing holds, and then a tool called the <b>type checker</b> reads your whole program and tells you about mistakes <b>before you run it</b>.</p>
        <ul>
          <li>It was made by Microsoft (led by Anders Hejlsberg, who also designed C#) and released in 2012. It is free and open source.</li>
          <li>Browsers and Node.js run JavaScript, so TypeScript is <b>turned into</b> plain JavaScript before it runs. The types are only there to help you while you write the code.</li>
          <li>Today it is one of the most used languages in the world: most big web apps, React and Angular projects, VS Code itself, and countless libraries are written in TypeScript.</li>
        </ul>
        <p>Why bother? Because in a big program the most common bugs are simple ones: a typo in a property name, a <code>string</code> where a <code>number</code> was needed, a value that might be <code>undefined</code>. TypeScript finds these the moment you type them, and your editor can then offer smart autocomplete and safe renames because it knows the shape of everything.</p>`,
      tip: 'This course assumes you know a little JavaScript (variables, functions, arrays, objects). If you do not, the JavaScript course in the Code Library is the perfect place to start. Everything in JavaScript works in TypeScript too.'
    },
    {
      heading: 'Your first TypeScript',
      html: `
        <p>Here is a small program. The only new thing is <code>: string</code> and <code>: number</code> after the names. They are <b>type annotations</b>: "this variable will always hold a string", "this one a number".</p>
        <p>Press <b>Run</b>. The course first asks the real TypeScript compiler to check your code, then runs the JavaScript it makes. The first run takes a few seconds while TypeScript starts.</p>`,
      examples: [
        {
          code: ts`const language: string = "TypeScript";
const year: number = 2012;

console.log("Hello from " + language + "!");
console.log("It was released in", year);`,
          expect: 'Hello from TypeScript!\nIt was released in 2012'
        }
      ]
    },
    {
      heading: 'Mistakes are caught before the code runs',
      html: `
        <p>Now the interesting part. Below, <code>price</code> should be a number, but someone typed a string. In plain JavaScript, <code>"20" * 2</code> quietly becomes 40 but <code>"20" + 2</code> becomes <code>"202"</code>: a bug you might not notice for weeks.</p>
        <p>Run it: TypeScript refuses, points at the exact line and column, and explains the problem. <b>Nothing runs</b> until the types make sense.</p>`,
      examples: [
        {
          code: ts`const price: number = "20";
const withTax = price + 2;
console.log(withTax);`,
          expectError: true
        },
        {
          caption: 'A typo in a property name is caught too. Fix it (title, not titel) and run again:',
          code: ts`const book = { title: "Dune", pages: 412 };
console.log(book.titel.toUpperCase());`,
          expectError: true
        }
      ],
      tip: 'Read type errors from the top. The first line says what is wrong; the arrow (^) shows where; the "Tip" line gives a hint in plain English.'
    },
    {
      heading: 'How TypeScript runs: check, erase, run',
      html: `
        <p>TypeScript code goes through three steps:</p>
        <ol>
          <li><b>Check.</b> The type checker reads every file and reports type errors.</li>
          <li><b>Erase.</b> The compiler removes the type annotations (and turns newer syntax into older JavaScript if you ask it to). What is left is ordinary JavaScript.</li>
          <li><b>Run.</b> A browser or Node.js runs that JavaScript. At this point the types are gone.</li>
        </ol>
        <p>The tool that does steps 1 and 2 is called <code>tsc</code>, the TypeScript compiler. In this course it runs inside your browser. In the widget below, edit the TypeScript on the left and watch the JavaScript on the right: the types simply disappear.</p>`
    },
    {
      heading: 'Types disappear at run time',
      html: `
        <p>Because types are erased, they <b>cannot</b> change what your program does, and you cannot ask about them while the program runs. They are a compile-time safety net, not a run-time feature.</p>
        <p>This has a surprising consequence: if data comes from outside (a web request, a file, the user), TypeScript has to <b>trust</b> what you said about it. Later in the course you will learn to check such data properly.</p>`,
      examples: [
        {
          caption: 'At run time, typeof only sees JavaScript values. The annotation ": number" is long gone:',
          code: ts`const score: number = 42;
console.log(typeof score);   // the JavaScript typeof operator

// TypeScript also uses the word "typeof", but in a TYPE position it means
// "the type of this variable". You will meet that in Chapter 4.`,
          expect: 'number'
        }
      ]
    },
    {
      heading: 'Static typing, gradual typing',
      html: `
        <p>Languages are often described in two ways:</p>
        <table class="tbl">
          <tr><th></th><th>Dynamic typing</th><th>Static typing</th></tr>
          <tr><td>When are types checked?</td><td>While the program runs</td><td>Before it runs</td></tr>
          <tr><td>Examples</td><td>JavaScript, Python, Ruby</td><td>TypeScript, Java, C#, Go, Rust</td></tr>
          <tr><td>A type mistake is found</td><td>when that line happens to run (maybe by a user!)</td><td>as soon as you write it</td></tr>
        </table>
        <p>TypeScript is <b>gradually</b> typed: you do not have to annotate everything. It works out (<b>infers</b>) most types by itself, and you can switch a single file from JavaScript to TypeScript at a time. You will see in the next lesson that most of the time you write very few annotations.</p>`
    },
    {
      heading: 'TypeScript on your own computer',
      html: `
        <p>This course runs everything in the browser, so you do not need to install anything. When you start a real project you will typically:</p>
        <ol>
          <li>Install Node.js, then TypeScript into the project: <code>npm install --save-dev typescript</code></li>
          <li>Create a settings file with <code>npx tsc --init</code>. It is called <code>tsconfig.json</code> (Chapter 7 covers it).</li>
          <li>Run <code>npx tsc</code> to check the project and write <code>.js</code> files, or <code>npx tsc --noEmit</code> to only check.</li>
        </ol>
        <p>Modern tools can also run <code>.ts</code> files directly: Node.js strips the types itself (<code>node app.ts</code>), and Deno and Bun understand TypeScript out of the box. They skip the type check for speed, so you still run <code>tsc --noEmit</code> (or your editor) to find type errors.</p>
        <p><b>TypeScript 7</b> is a new compiler rewritten in Go and about ten times faster. It checks the same language. This course uses the JavaScript version (TypeScript 6), because only that one can run inside a web page.</p>`,
      examples: [
        {
          noRun: true,
          caption: 'Commands you would type in a terminal (read only):',
          code: ts`npm install --save-dev typescript   # add TypeScript to a project
npx tsc --init                      # create tsconfig.json
npx tsc                             # check, then write .js files
npx tsc --noEmit --watch            # only check, again after every save
node hello.ts                       # Node.js 22.18+ can run .ts files directly`
        }
      ]
    }
  ],
  mistakes: [
    'Thinking TypeScript runs in the browser by itself. It is always turned into JavaScript first; the types are gone when the code runs.',
    'Expecting types to check data at run time, for example data from a server. Types only describe what you <i>promise</i>; checking real data needs real code (Chapter 6).',
    'Ignoring type errors because "the JavaScript still runs". In real projects the compiler can still write JavaScript even with errors, but each error is usually a real bug.',
    'Annotating everything. TypeScript infers most types; you will learn where annotations are worth it in the next lesson.'
  ],
  recap: [
    'TypeScript = JavaScript + static types, checked before the code runs.',
    'Type annotations look like <code>name: type</code>, for example <code>const year: number = 2012</code>.',
    'The compiler (<code>tsc</code>) checks your code, erases the types, and the JavaScript that is left is what runs.',
    'Types cannot be seen at run time; <code>typeof</code> in normal code is JavaScript\'s operator.',
    'It is gradually typed: TypeScript infers most types, so you add annotations where they help.'
  ],
  exercises: [
    {
      id: 'start-hello',
      title: 'Hello, TypeScript',
      instructions: `<p>Create a <code>const</code> called <code>message</code> with the type annotation <code>: string</code> and the value <code>"Hello, TypeScript!"</code>. Then print it with <code>console.log</code>.</p>`,
      starter: ts`// create message here, then print it
`,
      hint: 'const message: string = "Hello, TypeScript!"; then console.log(message);',
      solution: ts`const message: string = "Hello, TypeScript!";
console.log(message);`,
      tests: ts`
// @check: message is a string
typeIs<Equal<typeof message, string>>();
// @end
test('message has the right text', () => assertEqual(message, "Hello, TypeScript!"));
test('it is printed', () => assertEqual(output(), ["Hello, TypeScript!"]));
test('message is annotated with : string', () => assert(/message\s*:\s*string/.test(source), 'Write const message: string = ...'));
`
    },
    {
      id: 'start-fix-type',
      title: 'Fix the type error',
      instructions: `<p>This code has a type error. <code>age</code> is meant to be a <b>number</b>. Fix the value (do not change the annotation) so that the program prints <code>31</code>.</p>`,
      starter: ts`let age: number = "30";
age = age + 1;
console.log(age);`,
      hint: 'Remove the quotes: 30 is a number, "30" is a string.',
      solution: ts`let age: number = 30;
age = age + 1;
console.log(age);`,
      tests: ts`
test('age is 31', () => assertEqual(age, 31));
test('prints 31', () => assertEqual(output(), ["31"]));
test('the annotation is still : number', () => assert(/age\s*:\s*number/.test(source), 'Keep let age: number.'));
`
    },
    {
      id: 'start-fix-typo',
      title: 'Find the typo',
      instructions: `<p>TypeScript has found a mistake in this code. Run it, read the error, and fix the typo so that it prints <code>Grace Hopper is 85</code>.</p>`,
      starter: ts`const person = { firstName: "Grace", lastName: "Hopper", age: 85 };
console.log(person.firstName + " " + person.lastname + " is " + person.age);`,
      hint: 'Capital letters matter: the property is lastName with a capital N.',
      solution: ts`const person = { firstName: "Grace", lastName: "Hopper", age: 85 };
console.log(person.firstName + " " + person.lastName + " is " + person.age);`,
      tests: ts`
test('prints the full sentence', () => assertEqual(output(), ["Grace Hopper is 85"]));
`
    }
  ],
  quiz: [
    {
      q: 'What is TypeScript?',
      options: ['A new language that replaces JavaScript in browsers', 'JavaScript with static types that is turned into JavaScript', 'A library you import into JavaScript', 'A database'],
      answer: 1,
      explain: 'TypeScript adds types to JavaScript. The compiler checks them and outputs plain JavaScript.'
    },
    {
      q: 'When does TypeScript find a type error?',
      options: ['When the line runs', 'Before the code runs, when it is checked', 'Only in production', 'Never: types are just comments'],
      answer: 1,
      explain: 'That is the point of static typing: mistakes are found while you write the code, not when a user hits them.'
    },
    {
      q: 'What happens to type annotations when TypeScript becomes JavaScript?',
      options: ['They become run-time checks', 'They are removed (erased)', 'They become comments', 'They are turned into classes'],
      answer: 1,
      explain: 'Types are erased. The JavaScript that runs has no types in it.'
    },
    {
      q: 'Which of these is a type annotation?',
      options: ['<code>let x = 5</code>', '<code>let x: number = 5</code>', '<code>let x == number</code>', '<code>number x = 5</code>'],
      answer: 1,
      explain: 'The annotation goes after the name, with a colon: name: type.'
    },
    {
      q: 'What does <code>tsc --noEmit</code> do?',
      options: ['Deletes all .js files', 'Only type-checks, without writing JavaScript files', 'Runs the program', 'Installs TypeScript'],
      answer: 1,
      explain: '--noEmit means "check, but do not write output". Handy when another tool (Node, a bundler) handles the JavaScript.'
    },
    {
      q: 'Is every JavaScript program also valid TypeScript syntax?',
      options: ['Yes: TypeScript is a superset of JavaScript', 'No, they are unrelated', 'Only programs that use classes', 'Only in strict mode'],
      answer: 0,
      explain: 'TypeScript is a superset: it adds to JavaScript\'s syntax. (The checker may still report type errors in some JavaScript.)'
    }
  ],
  project: {
    id: 'start-receipt',
    title: 'Project: A café receipt',
    instructions: `<p>Write a tiny receipt for a café order. Use type annotations on every variable.</p>
      <ol>
        <li>Create <code>item: string</code> = <code>"Flat white"</code>, <code>price: number</code> = <code>3.5</code> and <code>quantity: number</code> = <code>2</code>.</li>
        <li>Create <code>total: number</code>, worked out as price times quantity.</li>
        <li>Create <code>isPaid: boolean</code> = <code>false</code>, then set it to <code>true</code> on a later line (so it must be a <code>let</code>).</li>
        <li>Print exactly these two lines:<br><code>2 x Flat white = 7</code><br><code>Paid: true</code></li>
      </ol>`,
    starter: ts`const item: string = "Flat white";
`,
    hint: 'console.log(quantity + " x " + item + " = " + total); then console.log("Paid: " + isPaid);',
    solution: ts`const item: string = "Flat white";
const price: number = 3.5;
const quantity: number = 2;
const total: number = price * quantity;
let isPaid: boolean = false;
isPaid = true;

console.log(quantity + " x " + item + " = " + total);
console.log("Paid: " + isPaid);`,
    tests: ts`
// @check: the variables have the right types
expectType<string>(item);
expectType<number>(price);
expectType<number>(quantity);
expectType<number>(total);
expectType<boolean>(isPaid);
// @end
test('total is 7', () => assertEqual(total, 7));
test('isPaid ends as true', () => assertEqual(isPaid, true));
test('total is worked out, not typed in', () => assert(/price\s*\*\s*quantity|quantity\s*\*\s*price/.test(source), 'Use price * quantity.'));
test('prints the receipt', () => assertEqual(output(), ["2 x Flat white = 7", "Paid: true"]));
test('every variable is annotated', () => assert(['item', 'price', 'quantity', 'total', 'isPaid'].every((n) => new RegExp(n + '\\s*:\\s*\\w').test(source)), 'Add : type after each name.'));
`,
    stretch: [
      'Add a <code>discount: number</code> (for example 0.1 for 10%) and print the total after the discount.',
      'Try assigning a string to <code>total</code> and read the error TypeScript gives you.'
    ]
  }
});
