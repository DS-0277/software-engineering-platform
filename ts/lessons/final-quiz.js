/*
 * The TypeScript course's final exam: questions from every chapter.
 */
window.FINAL_QUIZ = {
  title: 'TypeScript Final Exam',
  summary: 'Questions from every chapter, from basic types to type-level programming. Score 70% or more to pass.',
  questions: [
    {
      q: 'What happens to type annotations when TypeScript is compiled?',
      options: ['They become run-time checks', 'They are erased: only JavaScript runs', 'They become comments', 'They are kept for the browser'],
      answer: 1,
      explain: 'Types exist only at compile time. The emitted JavaScript has none.'
    },
    {
      q: 'What type does <code>const level = "high"</code> get?',
      options: ['<code>string</code>', '<code>"high"</code>', '<code>any</code>', '<code>unknown</code>'],
      answer: 1,
      explain: 'A const keeps the literal type, because it can never change.'
    },
    {
      q: 'Which type must be narrowed before you can use it?',
      options: ['<code>any</code>', '<code>unknown</code>', '<code>never</code>', '<code>void</code>'],
      answer: 1,
      explain: 'unknown accepts anything but allows nothing until you check what it is.'
    },
    {
      q: 'Why can an object with extra properties be passed where <code>{ name: string }</code> is expected?',
      options: ['TypeScript ignores objects', 'Structural typing: it has the required shape', 'Extra properties are deleted', 'It cannot'],
      answer: 1,
      explain: 'Compatibility is about shape. (Fresh object literals still get an excess property check.)'
    },
    {
      q: 'What is the type of <code>[1, 2, 3].find(n =&gt; n &gt; 5)</code>?',
      options: ['<code>number</code>', '<code>number | undefined</code>', '<code>boolean</code>', '<code>number[]</code>'],
      answer: 1,
      explain: 'find may find nothing.'
    }
  ]
};
