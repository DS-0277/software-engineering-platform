window.LESSONS.push({
  id: 'errors',
  title: 'Errors & Debugging',
  summary: 'Handle problems gracefully with try/catch, throw your own errors, and find bugs faster.',
  sections: [
    {
      heading: 'What is an error?',
      html: `
        <p>When something goes wrong, JavaScript <b>throws an error</b>. If nothing catches it, the program stops right there. Errors are objects with a <code>name</code> (the type), a <code>message</code> (what happened), and a <code>stack</code> (where).</p>
        <p>Common types you will meet:</p>
        <ul>
          <li><code>ReferenceError</code>: you used a variable that does not exist</li>
          <li><code>TypeError</code>: you used a value the wrong way (like calling something that is not a function)</li>
          <li><code>SyntaxError</code>: the code is not written correctly (or bad JSON)</li>
          <li><code>RangeError</code>: a number is outside the allowed range</li>
        </ul>`,
      examples: [
        {
          caption: 'Run this to see the error messages. (Each line is wrapped so the program can continue.)',
          code: `function tryIt(fn) {
  try { fn(); } catch (e) { console.log(e.name + ": " + e.message); }
}

tryIt(() => missingVariable);
tryIt(() => null.name);
tryIt(() => (5)());
tryIt(() => JSON.parse("{ bad"));
tryIt(() => new Array(-1));`
        }
      ]
    },
    {
      heading: 'try, catch, finally',
      html: `
        <p>Put risky code in <code>try</code>. If it throws, JavaScript jumps to <code>catch</code> and gives you the error. The optional <code>finally</code> block <b>always runs</b>, whether there was an error or not. It is the place for clean-up.</p>`,
      examples: [
        {
          code: `function readAge(text) {
  try {
    const data = JSON.parse(text);
    return data.age;
  } catch (error) {
    console.log("Could not read:", error.name);
    return null;
  } finally {
    console.log("finished reading");
  }
}

console.log(readAge('{"age": 30}'));
console.log(readAge("not json"));`
        }
      ],
      tip: 'Only catch errors you can actually do something about. Hiding every error with an empty <code>catch {}</code> makes bugs very hard to find.'
    },
    {
      heading: 'Throwing your own errors',
      html: `
        <p>Use <code>throw</code> when your function gets input it cannot handle. Always throw an <code>Error</code> object (not a plain text) so it has a stack and a type.</p>`,
      examples: [
        {
          code: `function divide(a, b) {
  if (b === 0) {
    throw new Error("Cannot divide by zero");
  }
  return a / b;
}

try {
  console.log(divide(10, 2));
  console.log(divide(1, 0));
} catch (error) {
  console.log("Caught:", error.message);
}`
        }
      ]
    },
    {
      heading: 'Custom error types',
      html: `
        <p><i>Preview:</i> this section uses a <b>class</b>, a blueprint for making objects (Lesson 4.1 teaches classes fully). <code>extends Error</code> means "a new kind of error", <code>constructor</code> runs when you write <code>new</code>, and <code>super(message)</code> passes the message up to the normal <code>Error</code>. You can copy this shape for the exercise and the project.</p>
        <p>You can make your own error types by extending <code>Error</code>. Then <code>catch</code> can check <code>instanceof</code> to react differently to different problems.</p>`,
      examples: [
        {
          code: `class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function checkAge(age) {
  if (typeof age !== "number") throw new ValidationError("Age must be a number", "age");
  if (age < 0) throw new RangeError("Age cannot be negative");
  return true;
}

for (const value of ["x", -5, 30]) {
  try {
    console.log(checkAge(value));
  } catch (error) {
    if (error instanceof ValidationError) {
      console.log("Fix the field:", error.field);
    } else {
      console.log("Other problem:", error.message);
    }
  }
}`
        }
      ]
    },
    {
      heading: 'Debugging tips',
      html: `
        <ul>
          <li><b>Read the message</b> and the line number. Most errors tell you exactly what is wrong.</li>
          <li><b>Print what you have:</b> <code>console.log(value)</code>, <code>console.table(array)</code>, and <code>console.error(...)</code> show what your data really looks like.</li>
          <li><b>Shrink the problem:</b> delete code until the bug disappears, then add back.</li>
          <li>In a real browser, the <b>debugger</b> (the <code>debugger</code> keyword, or breakpoints in DevTools) pauses your program so you can look around.</li>
          <li>Check your assumptions: is it really a number? <code>typeof</code> and <code>Array.isArray</code> help.</li>
        </ul>`,
      examples: [
        {
          code: `const people = [{ name: "Ada", age: 36 }, { name: "Alan", age: 41 }];
console.table(people);
console.log("typeof age:", typeof people[0].age);
console.log("is array?", Array.isArray(people));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'err-safe-div',
      title: 'Throw on bad input',
      instructions: `<p>Finish <code>sqrtOf(n)</code>. It returns the square root of <code>n</code>. If <code>n</code> is not a number or is negative, <b>throw</b> an <code>Error</code> with the message <code>"Invalid number"</code>.</p>`,
      starter: `function sqrtOf(n) {

}`,
      hint: 'if (typeof n !== "number" || n < 0) { throw new Error("Invalid number"); } return Math.sqrt(n);',
      solution: `function sqrtOf(n) {
  if (typeof n !== "number" || n < 0) {
    throw new Error("Invalid number");
  }
  return Math.sqrt(n);
}`,
      tests: `
        test('sqrtOf(16) is 4', () => assertEqual(sqrtOf(16), 4));
        test('negative numbers throw', () => assertThrows(() => sqrtOf(-1), 'Invalid number'));
        test('text throws', () => assertThrows(() => sqrtOf('9'), 'Invalid number'));
      `
    },
    {
      id: 'err-try',
      title: 'Catch and recover',
      instructions: `<p>Finish <code>parseOrZero(text)</code>. Use <code>JSON.parse</code> on the text. If it works, return the result. If it throws, return <code>0</code>.</p>`,
      starter: `function parseOrZero(text) {

}`,
      hint: 'try { return JSON.parse(text); } catch (e) { return 0; }',
      solution: `function parseOrZero(text) {
  try {
    return JSON.parse(text);
  } catch (error) {
    return 0;
  }
}`,
      tests: `
        test('parses a number', () => assertEqual(parseOrZero('42'), 42));
        test('parses an object', () => assertEqual(parseOrZero('{"a":1}'), { a: 1 }));
        test('bad text gives 0', () => assertEqual(parseOrZero('oops'), 0));
        test('uses try/catch', () => assert(source.includes('try') && source.includes('catch'), 'Use try...catch.'));
      `
    },
    {
      id: 'err-custom',
      title: 'Your own error type',
      instructions: `<p>Create a class <code>NotFoundError</code> that extends <code>Error</code>. Its constructor takes an <code>item</code> name and sets the message to <code>"ITEM was not found"</code>. Also set <code>this.name = "NotFoundError"</code>. Then finish <code>getUser(users, id)</code> so it returns the user with that id, or throws a <code>NotFoundError</code> with the text <code>"user 7"</code> when missing (for id 7).</p>`,
      starter: `class NotFoundError extends Error {

}

function getUser(users, id) {

}`,
      hint: 'constructor(item) { super(item + " was not found"); this.name = "NotFoundError"; }  In getUser: const u = users.find((u) => u.id === id); if (!u) throw new NotFoundError("user " + id);',
      solution: `class NotFoundError extends Error {
  constructor(item) {
    super(item + " was not found");
    this.name = "NotFoundError";
  }
}

function getUser(users, id) {
  const user = users.find((u) => u.id === id);
  if (!user) {
    throw new NotFoundError("user " + id);
  }
  return user;
}`,
      tests: `
        const users = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Ben' }];
        test('finds a user', () => assertEqual(getUser(users, 2).name, 'Ben'));
        test('throws a NotFoundError', () => { try { getUser(users, 7); } catch (e) { assert(e instanceof NotFoundError, 'Throw a NotFoundError'); assertEqual(e.message, 'user 7 was not found'); assertEqual(e.name, 'NotFoundError'); return; } throw new Error('It did not throw'); });
        test('it is also a normal Error', () => assert(new NotFoundError('x') instanceof Error, 'Extend Error.'));
      `
    },
    {
      id: 'err-finally',
      title: 'Always clean up',
      instructions: `<p>Finish <code>withLog(fn, log)</code>. It calls <code>fn()</code> and returns its result. Push <code>"start"</code> into the <code>log</code> array before calling, and <code>"end"</code> afterwards <b>even if <code>fn</code> throws</b>. If <code>fn</code> throws, the error should still go out to the caller (do not catch it). Use <code>try...finally</code>.</p>`,
      starter: `function withLog(fn, log) {

}`,
      hint: 'log.push("start"); try { return fn(); } finally { log.push("end"); }',
      solution: `function withLog(fn, log) {
  log.push("start");
  try {
    return fn();
  } finally {
    log.push("end");
  }
}`,
      tests: `
        test('returns the result and logs', () => { const log = []; assertEqual(withLog(() => 5, log), 5); assertEqual(log, ['start', 'end']); });
        test('logs end even when fn throws', () => { const log = []; try { withLog(() => { throw new Error('boom'); }, log); } catch (e) {} assertEqual(log, ['start', 'end']); });
        test('the error is passed on', () => assertThrows(() => withLog(() => { throw new Error('boom'); }, []), 'boom'));
      `
    }
  ],
  mistakes: [
    'An empty <code>catch {}</code> that silently hides problems. At least log the error.',
    'Throwing a plain string (<code>throw "oops"</code>). Throw <code>new Error("oops")</code> so there is a stack and a type.',
    'Wrapping huge amounts of code in one <code>try</code>. Keep it small so you know what failed.'
  ],
  recap: [
    'Errors are objects with <code>name</code>, <code>message</code>, and <code>stack</code>. Know <code>TypeError</code>, <code>ReferenceError</code>, <code>SyntaxError</code>, <code>RangeError</code>.',
    '<code>try</code> runs risky code, <code>catch (error)</code> handles it, <code>finally</code> always runs.',
    '<code>throw new Error(...)</code> signals a problem. Extend <code>Error</code> for custom types, and test with <code>instanceof</code>.',
    'Debug with <code>console.log</code>, <code>console.table</code>, and breakpoints.'
  ],
  quiz: [
    {
      q: 'When does a <code>finally</code> block run?',
      options: ['Only if there is an error', 'Only if there is no error', 'Always', 'Never automatically'],
      answer: 2,
      explain: 'finally runs whether the try block succeeded or threw an error. It is used for clean-up.'
    },
    {
      q: 'Which error do you get from <code>undefinedName + 1</code> when <code>undefinedName</code> was never declared?',
      options: ['TypeError', 'ReferenceError', 'SyntaxError', 'RangeError'],
      answer: 1,
      explain: 'Using a variable that does not exist is a ReferenceError.'
    },
    {
      q: 'What is the best way to signal a problem from your own function?',
      options: ['return "error"', 'throw "error"', 'throw new Error("...")', 'console.log("error")'],
      answer: 2,
      explain: 'Throwing an Error object stops the code and gives a message, a type, and a stack to the caller.'
    },
    {
      q: 'What does <code>error instanceof ValidationError</code> check?',
      options: ['If the error has a message', 'If the error was made by the ValidationError class', 'If the error is a string', 'If the error is empty'],
      answer: 1,
      explain: 'instanceof tells you whether an object was created from a given class (or one that extends it).'
    }
  ],
  project: {
    id: 'errors-project',
    title: 'Project: Form validator',
    instructions: `<p>Build the validation logic of a sign-up form. Signing up needs <code>{ username, email, age }</code>.</p>
      <ol>
        <li>Create <code>class ValidationError extends Error</code>. It takes <code>(field, message)</code>, keeps <code>this.field</code>, and sets <code>this.name = "ValidationError"</code>. The error message is just <code>message</code>.</li>
        <li><code>validate(data)</code>: throws a <code>ValidationError</code> for the <b>first</b> problem it finds, checking in this order:
          <ul><li><code>username</code> must be a text of at least 3 characters: message <code>"Username too short"</code></li>
          <li><code>email</code> must include an <code>@</code>: message <code>"Invalid email"</code></li>
          <li><code>age</code> must be a number from 13 to 120: message <code>"Age out of range"</code></li></ul>
          If everything is fine it returns <code>true</code>.</li>
        <li><code>tryValidate(data)</code>: calls <code>validate</code> and <b>never throws</b>. It returns <code>{ ok: true }</code> on success, or <code>{ ok: false, field, message }</code> for a ValidationError. Any <b>other</b> kind of error must be re-thrown (<code>throw error</code>).</li>
      </ol>`,
    starter: `class ValidationError extends Error {

}

function validate(data) {

}

function tryValidate(data) {

}`,
    hint: 'tryValidate: try { validate(data); return { ok: true }; } catch (error) { if (error instanceof ValidationError) { return { ok: false, field: error.field, message: error.message }; } throw error; }',
    solution: `class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function validate(data) {
  if (typeof data.username !== "string" || data.username.length < 3) {
    throw new ValidationError("username", "Username too short");
  }
  if (typeof data.email !== "string" || !data.email.includes("@")) {
    throw new ValidationError("email", "Invalid email");
  }
  if (typeof data.age !== "number" || data.age < 13 || data.age > 120) {
    throw new ValidationError("age", "Age out of range");
  }
  return true;
}

function tryValidate(data) {
  try {
    validate(data);
    return { ok: true };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { ok: false, field: error.field, message: error.message };
    }
    throw error;
  }
}`,
    tests: `
      const good = { username: 'ada', email: 'ada@x.com', age: 30 };
      test('a good form is valid', () => assertEqual(validate(good), true));
      test('short username', () => assertThrows(() => validate({ ...good, username: 'ab' }), 'Username too short'));
      test('bad email', () => assertThrows(() => validate({ ...good, email: 'nope' }), 'Invalid email'));
      test('age too low', () => assertThrows(() => validate({ ...good, age: 5 }), 'Age out of range'));
      test('age as text is rejected', () => assertThrows(() => validate({ ...good, age: '30' }), 'Age out of range'));
      test('the error is a ValidationError with a field', () => {
        try { validate({ ...good, email: 'x' }); } catch (e) { assert(e instanceof ValidationError && e instanceof Error, 'Throw a ValidationError'); assertEqual(e.field, 'email'); assertEqual(e.name, 'ValidationError'); return; }
        throw new Error('Did not throw');
      });
      test('reports the first problem only', () => assertThrows(() => validate({ username: 'a', email: 'b', age: 1 }), 'Username too short'));
      test('tryValidate ok', () => assertEqual(tryValidate(good), { ok: true }));
      test('tryValidate reports a problem', () => assertEqual(tryValidate({ ...good, email: 'x' }), { ok: false, field: 'email', message: 'Invalid email' }));
      test('tryValidate re-throws other errors', () => assertThrows(() => tryValidate(null)));
    `,
    stretch: [
      'Collect <b>all</b> problems instead of stopping at the first one, and return them in an array.',
      'Add a rule that the email must contain a dot after the @.'
    ]
  }
});
