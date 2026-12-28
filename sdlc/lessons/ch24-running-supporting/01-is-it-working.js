window.LESSONS.push({
  id: 'is-it-working',
  title: 'Is it working?',
  summary: 'Signals that tell you how people are doing, not just how the machine is.',
  sections: [
    {
      heading: 'Everything\'s green, and the telephone\'s ringing',
      html: `
<p>Tuesday, 11 May. On Kofi's page, all lights are green: processor 12%, memory 40%, disk half empty. At the front desk, Paul has the sixth person on the phone: "I can't pay." The payment service had changed a certificate. The machine felt wonderful. The people didn't.</p>
<p><b>Watch what matters to people first</b>, and the machine second.</p>
`
    },
    {
      heading: 'Four signals, and a fifth one of your own',
      html: `
<p>A well-known short list from Google's operations teams, the <b>four golden signals</b>:</p>
<ul><li><b>How long?</b> Time until the answer (p95, Lesson 21.1)</li><li><b>How much?</b> Requests per minute</li><li><b>How many fail?</b> Share of errors</li><li><b>How full?</b> What's closest to its limit: memory, connections, disk</li></ul>
<p>And above that, at least one signal <b>from the business</b>. For Plant Clinic: <i>bookings per hour, compared with the same hour last week</i>. That number even falls when no program reports an error.</p>
`
    },
    {
      heading: 'Logs, numbers, traces',
      html: `
<ul><li><b>Metrics</b> are numbers over time: <i>that</i> something's wrong</li><li><b>Traces</b> follow one request through all the parts: <i>where</i> it's stuck</li><li><b>Logs</b> are sentences with a time: <i>what exactly</i> happened</li></ul>
<p>Many use <b>OpenTelemetry</b> for all three: an open standard, so that you can change the tool later without touching the code. And careful with logs: no names, no photos, no payment data. A visit's number is enough.</p>
`,
      tip: 'Wake a person only for something that hurts people <i>now</i> and that a person can do something about <i>now</i>. Everything else can wait until morning. Whoever\'s woken up three times for nothing sleeps through the fourth.'
    }
  ],
  exercises: [
    {
      id: 'is-it-working-1',
      title: 'Wake Kofi, or tell him in the morning?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Wake him', 'In the morning'],
      items: [
      { text: 'Nobody has been able to pay for ten minutes', bucket: 'Wake him', why: 'Hurts people, and he can do something' },
      { text: 'The disk is 70% full', bucket: 'In the morning', why: 'Lasts for another six weeks' },
      { text: 'Saturday, 9:00, half of the requests fail', bucket: 'Wake him', why: 'That\'s what the phone\'s for' },
      { text: 'One photo couldn\'t be made smaller', bucket: 'In the morning', why: 'One person, there\'s a second attempt' },
      { text: 'The certificate runs out in 30 days', bucket: 'In the morning', why: 'Time enough, but write it down' },
      { text: 'The backup hasn\'t arrived for two days, and a big change is planned for tonight', bucket: 'Wake him', why: 'Without a way back, no change' }
    ]
    }
  ],
  quiz: [
    { q: 'All machines are green, but no bookings are coming in. What was missing?', options: ['A signal from the business', 'A faster server', 'More logs'], answer: 0, explain: 'Look at what people manage to do.' },
    { q: 'What are the four golden signals?', options: ['Red, yellow, green, off', 'How long, how much, how many fail, how full', 'Analysis, design, code, test'], answer: 1, explain: 'Latency, traffic, errors, saturation.' },
    { q: 'What do you wake somebody for?', options: ['For everything, to be on the safe side', 'Never', 'For what hurts people now and can be repaired now'], answer: 2, explain: 'The rest waits until morning.' }
  ],
  project:
  {
    id: 'is-it-working-p',
    title: 'Your control room',
    instructions: `<p>Choose what you want to see on one page, no scrolling.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. One number from the business. Compared with what?', placeholder: '...', rows: 4 }, { label: '2. The four signals for your product, each with a limit', placeholder: '...', rows: 4 }, { label: '3. What wakes somebody? At most three things', placeholder: '...', rows: 4 }, { label: '4. What mustn\'t get into the logs?', placeholder: '...', rows: 4 }, { label: '5. Who checks from outside whether it\'s there?', placeholder: '...', rows: 4 }],
    checklist: ['The first number is about people, not machines', 'Each alarm says what to do', 'The check comes from somewhere else, not from the same machine'],
    model: `<p><b>Business:</b> borrowings per opening day, compared with the last four. If there are none by noon, something's wrong, or it's snowing.</p>
<p><b>Signals:</b> time to open the list under 1 second; one computer; errors 0; disk under 80%.</p>
<p><b>Wakes:</b> nothing. We're closed at night.</p>
<p><b>Not in the logs:</b> names and telephone numbers.</p>
<p><b>From outside:</b> Ana, at 9:00, with her eyes.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
