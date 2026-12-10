/*
 * The Python course's final exam: questions from every chapter.
 */
window.FINAL_QUIZ = {
  title: 'Python Final Exam',
  summary: 'Questions from every chapter. Score 70% or more to pass.',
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
    }
  ]
};
