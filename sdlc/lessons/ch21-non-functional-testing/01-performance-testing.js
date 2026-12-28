window.LESSONS.push({
  id: 'performance-testing',
  title: 'Performance testing',
  summary: 'Response time, throughput, and why averages mislead.',
  sections: [
    {
      heading: 'Fast enough for whom?',
      html: `
<p>Three numbers say nearly everything:</p>
<ul><li><b>Response time:</b> how long does one person wait?</li><li><b>Throughput:</b> how many requests a second can it manage?</li><li><b>Error rate:</b> how many go wrong?</li></ul>
<p>They belong together. "0.3 seconds" is worthless without "with how many visitors?".</p>
`
    },
    {
      heading: 'The average lies',
      html: `
<p>99 people wait 0.2 seconds, one waits 20. The average is 0.4 seconds: "Great!" The one person sees it differently.</p>
<p>That's why people use <b>percentiles</b>. You put all times in order, from fast to slow:</p>
<ul><li><b>p50</b> (the median): half were faster</li><li><b>p95</b>: 95 of 100 were faster than this</li><li><b>p99</b>: the slowest one in a hundred</li></ul>
<p>And the slowest ones are often your <b>best</b> customers: Karim with 40 plants, because his list is the longest.</p>
`
    },
    {
      heading: 'A goal that can be tested',
      html: `
<p>From Lesson 5.3: "The page with free times is there in under 2 seconds for 95 of 100 people, on an average phone, with 100 visitors at the same time." In k6, that's one line:</p>
`,
      examples: [
        { caption: 'A load test with a border: red if it gets too slow', noRun: true, lang: 'js', code: `import http from 'k6/http';

export const options = {
  vus: 100,                 // 100 visitors at the same time
  duration: '5m',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  http.get('https://staging.example.org/times?day=2027-05-04');
}` }
      ],
      tip: 'Measure where the customers are: on an old phone, in a mobile network. On your own computer, everything is always fast.'
    }
  ],
  exercises: [
    {
      id: 'performance-testing-1',
      title: 'Which number answers the question?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['p95', 'Throughput', 'Error rate'],
      items: [
      { text: '"How is it for nearly everybody?"', bucket: 'p95', why: 'The usual goal.' },
      { text: '"How many bookings can we manage per second at the fair?"', bucket: 'Throughput', why: 'Amount per time.' },
      { text: '"How many people saw an error?"', bucket: 'Error rate', why: 'Fast errors aren\'t a success.' },
      { text: '"Why does Karim complain when the average is good?"', bucket: 'p95', why: 'Look at the slow end.' },
      { text: '"Do we need a second machine?"', bucket: 'Throughput', why: 'Where\'s the limit?' }
    ]
    },
    {
      id: 'performance-testing-2',
      title: '0.4 seconds',
      instructions: `<p>"The average is 0.4 seconds, we're done." What do you ask?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Can it be 0.3?"', why: 'Perhaps the average isn\'t the problem at all.' },
      { text: '"On which computer?"', why: 'Also a good question. But the more important ones are still missing.' },
      { text: 'Nothing, that\'s fast', why: 'For whom?' },
      { text: '"And p95 and p99? With how many visitors? And how many errors?"', why: 'Three questions, and the picture is complete.' }
    ],
      answer: 3,
      explain: 'One number hides the people at the slow end.'
    }
  ],
  quiz: [
    { q: 'What does "p95 = 2 seconds" mean?', options: ['95 seconds', '95 of 100 requests were faster than 2 seconds', 'The average is 2 seconds'], answer: 1, explain: 'And five were slower.' },
    { q: 'Why do averages mislead?', options: ['A few very slow ones disappear among many fast ones', 'They\'re always wrong', 'They\'re hard to calculate'], answer: 0, explain: 'Look at p95 and p99.' },
    { q: 'The page answers very quickly, with an error. Is that good?', options: ['Yes, fast is fast', 'It doesn\'t matter', 'No, that\'s why the error rate belongs to every measurement'], answer: 2, explain: 'Errors are often faster than right answers.' }
  ],
  project:
  {
    id: 'performance-testing-p',
    title: 'Your speed goals',
    instructions: `<p>Write speed goals for three places in your product.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three places, and who\'s waiting there', placeholder: '...', rows: 4 }, { label: '2. For each: a time, a percentage, a number of visitors', placeholder: '...', rows: 4 }, { label: '3. How long does it take today? Measure it ten times', placeholder: '...', rows: 4 }, { label: '4. Who\'s your slowest customer? Why?', placeholder: '...', rows: 4 }, { label: '5. Where would the goal be checked automatically?', placeholder: '...', rows: 4 }],
    checklist: ['No goal is about the average', 'I\'ve really measured', 'One goal is tried out on an old device'],
    model: `<p><b>Places:</b> search, borrow, print the list for Ana.</p>
<p><b>Goals:</b> search: 1 second for 95 of 100, with 5 at a time. Borrow: 2 seconds. List: 10 seconds, she fetches a coffee.</p>
<p><b>Today:</b> 0.3 to 0.4, once 6.1 (the first in the morning).</p>
<p><b>Slowest:</b> whoever comes first in the morning. The server wakes up.</p>
<p><b>Automatically:</b> once a night.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
