/*
 * The Python course's final exam: questions from every chapter.
 */
window.FINAL_QUIZ = {
  title: 'Python Final Exam',
  summary: '33 questions from all 8 chapters, from basics to async and parsers. Score 70% or more to pass.',
  questions: [
    {
      q: 'What does <code>print("a", "b", sep="-")</code> show?',
      options: ['a b', 'a-b', 'ab', 'a - b'],
      answer: 1,
      explain: 'sep= sets the text placed between the values.'
    },
    {
      q: 'What is <code>7 // 2</code> and <code>7 % 2</code>?',
      options: ['3.5 and 0', '3 and 1', '4 and 1', '3 and 0.5'],
      answer: 1,
      explain: '// is floor division (3) and % is the remainder (1).'
    },
    {
      q: 'What does <code>"Python"[::-1]</code> give?',
      options: ['"P"', '"n"', '"nohtyP"', 'An error'],
      answer: 2,
      explain: 'A step of -1 walks the string backwards.'
    },
    {
      q: 'The user types 5 at <code>x = input()</code>. What is <code>x * 2</code>?',
      options: ['10', '"55"', '"10"', 'An error'],
      answer: 1,
      explain: 'input() returns the string "5", and a string times 2 repeats it.'
    },
    {
      q: 'Which of these values is falsy?',
      options: ['"False"', '[0]', '0.0', '-1'],
      answer: 2,
      explain: 'Zero (0 or 0.0) is falsy. The others are non-empty or non-zero.'
    },
    {
      q: 'How many lines does this print?<pre>for i in range(2, 10, 3):\n    print(i)</pre>',
      options: ['2', '3', '8', '10'],
      answer: 1,
      explain: 'range(2, 10, 3) gives 2, 5 and 8.'
    },
    {
      q: 'What does this print?<pre>a = [1, 2]\nb = a\nb.append(3)\nprint(a)</pre>',
      options: ['[1, 2]', '[1, 2, 3]', '[3]', 'An error'],
      answer: 1,
      explain: 'b = a makes a second name for the same list, so the change shows through a too.'
    },
    {
      q: 'What does <code>{"a": 1}.get("b", 0)</code> return?',
      options: ['None', 'KeyError', '0', '"b"'],
      answer: 2,
      explain: 'get() returns the default when the key is missing, instead of raising KeyError.'
    },
    {
      q: 'What is <code>{1, 2, 3} &amp; {2, 3, 4}</code>?',
      options: ['{1, 2, 3, 4}', '{2, 3}', '{1, 4}', '{1}'],
      answer: 1,
      explain: '&amp; is set intersection: the items in both sets.'
    },
    {
      q: 'What is <code>[x * x for x in range(4) if x % 2 == 0]</code>?',
      options: ['[0, 4]', '[1, 9]', '[0, 1, 4, 9]', '[4]'],
      answer: 0,
      explain: 'Only 0 and 2 pass the filter; their squares are 0 and 4.'
    },
    {
      q: 'Why is <code>def add(x, items=[])</code> a trap?',
      options: ['Lists cannot be defaults', 'The same list is shared by every call, so items pile up', 'It is a syntax error', 'items is always None'],
      answer: 1,
      explain: 'Default values are created once, when the function is defined. Use items=None and create the list inside.'
    },
    {
      q: 'What keyword lets an inner function change a variable of the enclosing function?',
      options: ['global', 'nonlocal', 'outer', 'static'],
      answer: 1,
      explain: 'nonlocal points the name at the enclosing function\'s variable (LEGB: the E).'
    },
    {
      q: 'What does <code>sorted(["bb", "a", "ccc"], key=len, reverse=True)</code> give?',
      options: ['["a", "bb", "ccc"]', '["ccc", "bb", "a"]', '["bb", "a", "ccc"]', '[3, 2, 1]'],
      answer: 1,
      explain: 'key=len sorts by length, and reverse=True puts the longest first.'
    },
    {
      q: 'Which blocks run when the try block raises a ValueError that is caught?<pre>try / except ValueError / else / finally</pre>',
      options: ['except and else', 'except and finally', 'else and finally', 'only finally'],
      answer: 1,
      explain: 'else runs only when no exception happened. finally always runs.'
    },
    {
      q: 'Why open files with <code>with open(...) as f:</code>?',
      options: ['It is faster', 'The file is closed automatically, even if an error happens', 'It reads the whole file', 'It is required for text files'],
      answer: 1,
      explain: 'The context manager closes the file when the block ends, however it ends.'
    },
    {
      q: 'What does <code>json.dumps({"ok": True})</code> produce?',
      options: ['{"ok": True}', '{"ok": true}', "{'ok': True}", 'A dict'],
      answer: 1,
      explain: 'json.dumps returns a string in JSON syntax, where True is written true.'
    },
    {
      q: 'What does <code>if __name__ == "__main__":</code> protect?',
      options: ['Code that should run only when the file is run directly, not when imported', 'Private variables', 'The main class', 'Code that runs on import'],
      answer: 0,
      explain: 'When a module is imported, __name__ is the module name, so the block is skipped.'
    },
    {
      q: 'In a regex, what does <code>\\d+</code> match in <code>"Room 101"</code>?',
      options: ['"R"', '"1"', '"101"', '"Room"'],
      answer: 2,
      explain: '\\d is a digit and + means one or more, as many as possible.'
    },
    {
      q: 'What is <code>self</code> in a method?',
      options: ['The class', 'The object the method was called on', 'A keyword that must be written', 'The parent class'],
      answer: 1,
      explain: 'obj.method() passes obj in as the first argument, named self by convention.'
    },
    {
      q: 'Given <code>class D(B, C)</code> where B and C both inherit from A, and only C and A define <code>hi()</code>, which one does <code>D().hi()</code> run?',
      options: ['A.hi', 'C.hi', 'B.hi', 'An error'],
      answer: 1,
      explain: 'The MRO is D, B, C, A, object. B has no hi, so C\'s is found before A\'s.'
    },
    {
      q: 'Which method makes <code>len(obj)</code> work?',
      options: ['__size__', '__len__', '__count__', 'length'],
      answer: 1,
      explain: 'len() calls the object\'s __len__ method.'
    },
    {
      q: 'What does <code>@dataclass</code> write for you?',
      options: ['Only __str__', '__init__, __repr__ and __eq__', 'A database table', 'Getters and setters'],
      answer: 1,
      explain: 'By default it generates __init__, __repr__ and __eq__ from the class\'s annotated fields.'
    },
    {
      q: 'What do the two calls print?<pre>g = (x for x in range(3))\nprint(list(g), list(g))</pre>',
      options: ['[0, 1, 2] [0, 1, 2]', '[0, 1, 2] []', '[] []', 'An error'],
      answer: 1,
      explain: 'A generator can only be walked once. The second list() finds it already used up.'
    },
    {
      q: 'What is a decorator?',
      options: ['A comment above a function', 'A function that takes a function and returns a replacement for it', 'A CSS style', 'A type hint'],
      answer: 1,
      explain: '@d above def f is the same as f = d(f).'
    },
    {
      q: 'What does Python do with type hints like <code>def f(x: int) -> str</code> when the code runs?',
      options: ['Checks every call and raises TypeError', 'Nothing: they are for readers and tools like mypy', 'Converts x to int', 'Makes the code faster'],
      answer: 1,
      explain: 'Hints are not enforced at run time. Static checkers and editors use them.'
    },
    {
      q: 'What does this print?<pre>x = [[0] * 2] * 2\nx[0][0] = 1\nprint(x)</pre>',
      options: ['[[1, 0], [0, 0]]', '[[1, 0], [1, 0]]', '[[1, 1], [0, 0]]', 'An error'],
      answer: 1,
      explain: '* 2 on the outer list repeats a reference to the SAME inner list.'
    },
    {
      q: 'What does <code>await asyncio.gather(a(), b())</code> do?',
      options: ['Runs a() then b() strictly one after the other', 'Runs both coroutines concurrently and waits for both results', 'Starts two threads', 'Runs only the faster one'],
      answer: 1,
      explain: 'While one coroutine waits, the event loop runs the other.'
    },
    {
      q: 'Which is usually best for CPU-heavy work in CPython?',
      options: ['threads', 'asyncio', 'multiple processes', 'more decorators'],
      answer: 2,
      explain: 'The GIL lets only one thread run Python code at a time; separate processes each have their own.'
    },
    {
      q: 'Looking up an item in a dict or set is, on average:',
      options: ['O(n)', 'O(1)', 'O(n²)', 'O(log n)'],
      answer: 1,
      explain: 'They use hash tables, so lookup time does not grow with the size.'
    },
    {
      q: 'In a test, what is a mock for?',
      options: ['Making fun of the code', 'Standing in for a slow or external part (like a web API) so the test is fast and repeatable', 'Measuring speed', 'Formatting output'],
      answer: 1,
      explain: 'Mocks replace real dependencies and record how they were called.'
    },
    {
      q: 'What is <code>2 ** 3 ** 2</code>?',
      options: ['64', '512', '36', '12'],
      answer: 1,
      explain: '** groups from the right: 2 ** 9 = 512.'
    },
    {
      q: 'Why should a calculator not use <code>eval()</code> on user input?',
      options: ['eval cannot do maths', 'It can run any Python code the user types', 'It is too slow', 'It only works on integers'],
      answer: 1,
      explain: 'Writing a tokenizer, parser and evaluator only allows the operations you choose.'
    },
    {
      q: 'What does <code>f"{3.14159:.2f}"</code> give?',
      options: ['"3.14159"', '"3.14"', '"3.1"', '"3"'],
      answer: 1,
      explain: '.2f formats with exactly two decimal places.'
    }
  ]
};
