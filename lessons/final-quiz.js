window.FINAL_QUIZ = {
  "title": "Final Exam",
  "summary": "25 mixed questions from every chapter. Take your time!",
  "questions": [
    {
      "q": "Which keyword should you use for a value that will change later, like a score?",
      "options": [
        "const",
        "let",
        "static",
        "new"
      ],
      "answer": 1,
      "explain": "let allows the value to change. const does not."
    },
    {
      "q": "What does <code>typeof \"42\"</code> return?",
      "options": [
        "\"number\"",
        "\"string\"",
        "\"boolean\"",
        "\"undefined\""
      ],
      "answer": 1,
      "explain": "Anything inside quotes is a string, even if it looks like a number."
    },
    {
      "q": "What does <code>console.log(10 % 3);</code> print?",
      "options": [
        "3",
        "3.33",
        "1",
        "0"
      ],
      "answer": 2,
      "explain": "% gives the remainder. 10 divided by 3 is 3 with 1 left over."
    },
    {
      "q": "What does <code>console.log(5 === \"5\");</code> print?",
      "options": [
        "true",
        "false",
        "undefined",
        "An error"
      ],
      "answer": 1,
      "explain": "=== also compares the type. A number is not the same as text."
    },
    {
      "q": "What does <code>console.log(0.1 + 0.2 === 0.3);</code> print?",
      "options": [
        "true",
        "false",
        "0.3",
        "An error"
      ],
      "answer": 1,
      "explain": "Decimals are stored with tiny rounding errors, so the sum is 0.30000000000000004."
    },
    {
      "q": "What does <code>[1, 2, 3].map(n =&gt; n * 2)</code> return?",
      "options": [
        "[1, 2, 3]",
        "[2, 4, 6]",
        "12",
        "[2, 4, 6] and changes the original"
      ],
      "answer": 1,
      "explain": "map builds a new array by transforming every item. The original is not changed."
    },
    {
      "q": "Which array method returns a single combined value?",
      "options": [
        "filter",
        "map",
        "reduce",
        "find"
      ],
      "answer": 2,
      "explain": "reduce combines all items into one value, like a total."
    },
    {
      "q": "What does <code>const { name } = { name: \"Ada\", age: 36 };</code> do?",
      "options": [
        "Creates a variable name equal to \"Ada\"",
        "Deletes age",
        "Throws an error",
        "Creates an object"
      ],
      "answer": 0,
      "explain": "Destructuring pulls a property out into a variable of the same name."
    },
    {
      "q": "What does <code>[...a, ...b]</code> do?",
      "options": [
        "Compares two arrays",
        "Makes a new array with the items of both",
        "Deletes both arrays",
        "Throws an error"
      ],
      "answer": 1,
      "explain": "The spread operator copies items out, so you can combine arrays."
    },
    {
      "q": "Which collection stores only unique values?",
      "options": [
        "Array",
        "Map",
        "Set",
        "Object"
      ],
      "answer": 2,
      "explain": "A Set ignores duplicates."
    },
    {
      "q": "What does <code>JSON.parse('{\"a\":1}')</code> return?",
      "options": [
        "A string",
        "An object {a: 1}",
        "A number",
        "undefined"
      ],
      "answer": 1,
      "explain": "JSON.parse turns JSON text into a real JavaScript value."
    },
    {
      "q": "What is a <b>closure</b>?",
      "options": [
        "A way to close the browser",
        "A function that remembers the variables around where it was created",
        "A type of loop",
        "A syntax error"
      ],
      "answer": 1,
      "explain": "A closure keeps access to its outer variables even after the outer function has finished."
    },
    {
      "q": "What decides the value of <code>this</code> in a normal function?",
      "options": [
        "Where it was written",
        "How it is called",
        "The file name",
        "Nothing, it is always window"
      ],
      "answer": 1,
      "explain": "For normal functions, this depends on how the function is called. Arrow functions use the surrounding this."
    },
    {
      "q": "What is a <b>higher-order function</b>?",
      "options": [
        "A very long function",
        "A function that takes or returns another function",
        "A function with many parameters",
        "A function in a class"
      ],
      "answer": 1,
      "explain": "Functions like map and filter take a function as an argument."
    },
    {
      "q": "Which block always runs, whether or not an error happened?",
      "options": [
        "try",
        "catch",
        "finally",
        "else"
      ],
      "answer": 2,
      "explain": "finally runs at the end no matter what."
    },
    {
      "q": "What does <code>class B extends A</code> mean?",
      "options": [
        "B is a copy of A",
        "B inherits from A",
        "B replaces A",
        "B is private"
      ],
      "answer": 1,
      "explain": "extends makes B inherit the methods and fields of A."
    },
    {
      "q": "What does the <code>#</code> in <code>#balance</code> mean?",
      "options": [
        "A comment",
        "A private field, only usable inside the class",
        "A number",
        "A static field"
      ],
      "answer": 1,
      "explain": "A # name is private to the class."
    },
    {
      "q": "What is the output order? <code>console.log(1); setTimeout(() =&gt; console.log(2), 0); console.log(3);</code>",
      "options": [
        "1 2 3",
        "1 3 2",
        "2 1 3",
        "3 2 1"
      ],
      "answer": 1,
      "explain": "Timer callbacks wait until the current code is finished, so 1 and 3 print first."
    },
    {
      "q": "What does <code>await</code> do?",
      "options": [
        "Stops the whole program",
        "Pauses the async function until a promise settles",
        "Creates a promise",
        "Runs code in a new thread"
      ],
      "answer": 1,
      "explain": "await pauses only the async function, not the whole program."
    },
    {
      "q": "What does <code>Promise.all([p1, p2])</code> do?",
      "options": [
        "Runs them one after the other",
        "Waits for all of them and gives an array of results",
        "Returns the fastest",
        "Cancels them"
      ],
      "answer": 1,
      "explain": "Promise.all waits until every promise has finished, and fails if any one fails."
    },
    {
      "q": "Does <code>fetch()</code> reject its promise on a 404 response?",
      "options": [
        "Yes, always",
        "No, you must check response.ok",
        "Only for GET",
        "Only in Node"
      ],
      "answer": 1,
      "explain": "fetch only rejects on network failure. A 404 is a normal response with ok set to false."
    },
    {
      "q": "What does a generator function (<code>function*</code>) let you do?",
      "options": [
        "Run faster",
        "Pause and resume with yield",
        "Create classes",
        "Avoid errors"
      ],
      "answer": 1,
      "explain": "yield pauses the function and gives a value out. It continues when you ask for the next one."
    },
    {
      "q": "What does <code>obj?.a?.b</code> do when <code>a</code> is missing?",
      "options": [
        "Throws an error",
        "Returns undefined",
        "Returns null",
        "Returns false"
      ],
      "answer": 1,
      "explain": "Optional chaining stops safely and returns undefined."
    },
    {
      "q": "Which DOM property should you use to put <b>untrusted</b> text on a page safely?",
      "options": [
        "innerHTML",
        "textContent",
        "outerHTML",
        "insertAdjacentHTML"
      ],
      "answer": 1,
      "explain": "textContent treats the value as plain text, so no HTML or scripts run."
    },
    {
      "q": "What does <code>localStorage.setItem(\"list\", [1,2])</code> store?",
      "options": [
        "An array",
        "The text \"1,2\"",
        "An object",
        "Nothing"
      ],
      "answer": 1,
      "explain": "localStorage stores strings only. Use JSON.stringify to store arrays and objects."
    }
  ]
};
