/*
 * The SQL course's final exam: questions from every chapter.
 */
window.FINAL_QUIZ = {
  title: 'SQL Final Exam',
  summary: 'Questions from every chapter. Score 70% or more to pass.',
  questions: [
    { q: 'Which clause picks the rows to keep?', options: ['SELECT', 'FROM', 'WHERE', 'ORDER BY'], answer: 2, explain: 'WHERE keeps the rows where its condition is true.' },
    { q: 'How do you find rows where <code>email</code> is missing?', options: ['email = NULL', 'email IS NULL', "email = ''", 'email == NULL'], answer: 1, explain: '= NULL is never true. IS NULL is the right test.' },
    { q: 'Which query returns the 3 most expensive books?', options: ['SELECT * FROM books LIMIT 3', 'SELECT * FROM books ORDER BY price DESC LIMIT 3', 'SELECT TOP 3 FROM books', 'SELECT * FROM books ORDER BY price LIMIT 3'], answer: 1, explain: 'Sort from most to least expensive, then keep 3.' }
  ]
};
