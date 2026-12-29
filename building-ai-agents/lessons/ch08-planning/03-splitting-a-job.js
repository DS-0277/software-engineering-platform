window.LESSONS.push({
  id: 'splitting-a-job',
  title: 'Splitting a big job',
  summary: 'Steps with a visible result.',
  sections: [
    {
      heading: 'A step has something to show',
      html: `
<p>"Look after the parts" isn't a step. When is it finished? "A list of the parts that will run out in March, with quantity and price" is one: you can look at it, check it, and pass it on.</p>
<p>A good step has</p>
<ol><li>a <b>result</b> that can be shown: a list, a file, a booking, a number</li><li>a <b>check</b>: how do I see that it's right?</li><li>an <b>input</b>: which results does it need?</li><li>a <b>size</b> that fits into one go: five to fifteen minutes of agent work</li></ol>
<p>And if a step fails, you only do <b>this one</b> again, not the whole job.</p>
`
    },
    {
      heading: 'Where to cut',
      html: `
<ul><li><b>Not in the middle of a decision.</b> If two steps have to agree on the same question, they're one step</li><li><b>Reading first, changing later.</b> Then you can stop at any time without damage</li><li><b>The riskiest thing first.</b> If the supplier can't deliver, you want to know on the first day</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'splitting-a-job-1',
      title: 'Which steps can start now?',
      instructions: `<p>Write <code>ready(steps, done)</code>. <code>steps</code> is a dictionary from name to a list of names it needs. <code>done</code> is the set of finished ones. Give back a sorted list of the steps that aren't done and whose needs are all done. And if nothing is ready although something is still open, raise a <code>ValueError("stuck: a, b")</code> with the open steps, sorted: then two are waiting for each other, or a name is misspelt.</p>`,
      starter: `def ready(steps, done):
    return []

S = {"numbers": [], "parts": ["numbers"], "prices": [], "proposal": ["parts", "prices"]}
print(ready(S, set()), ready(S, {"numbers", "prices"}))
`,
      hint: '<code>[s for s, needs in steps.items() if s not in done and set(needs) &lt;= set(done)]</code>',
      solution: `def ready(steps, done):
    left = sorted(s for s in steps if s not in done)
    now = [s for s in left if set(steps[s]) <= set(done)]
    if left and not now:
        raise ValueError("stuck: " + ", ".join(left))
    return now

S = {"numbers": [], "parts": ["numbers"], "prices": [], "proposal": ["parts", "prices"]}
print(ready(S, set()), ready(S, {"numbers", "prices"}))
`,
      tests: `K = {"numbers": [], "parts": ["numbers"], "prices": [], "proposal": ["parts", "prices"]}
test("Two can start at once", lambda: assert_equal(ready(K, set()), ["numbers", "prices"]))
test("The next one becomes free", lambda: assert_equal(ready(K, {"numbers", "prices"}), ["parts"]))
test("All done", lambda: assert_equal(ready(K, set(K)), []))
test("Two wait for each other", lambda: assert_raises(ValueError, lambda: ready({"a": ["b"], "b": ["a"]}, set())))
test("A misspelt name is noticed", lambda: assert_raises(ValueError, lambda: ready({"a": ["numbres"]}, set())))
`
    }
  ],
  quiz: [
    { q: 'How do you recognise a good step?', options: ['It\'s as small as possible, so that nothing can go wrong while it\'s carried out', 'It has a result that can be shown and checked', 'It begins with "look after"'], answer: 1, explain: '"Look after the parts" is never finished.' },
    { q: 'Which step comes early?', options: ['The one that could upset the whole plan', 'The easiest one', 'The most expensive one'], answer: 0, explain: 'You want to know about bad news on the first day.' },
    { q: 'One of six steps fails. What do you do again?', options: ['Everything from the start, so that all of the results are equally fresh', 'Nothing', 'Only this one, because the results of the others are there'], answer: 2, explain: 'That\'s half the value of cutting it up.' }
  ],
  project:
  {
    id: 'splitting-a-job-p',
    title: 'Cut up a big job',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The job', placeholder: '...', rows: 4 }, { label: '2. Four to six steps, each with its result', placeholder: '...', rows: 4 }, { label: '3. For each: how do I see that it\'s right?', placeholder: '...', rows: 4 }, { label: '4. Which can go on at the same time?', placeholder: '...', rows: 4 }, { label: '5. Which is the riskiest, and when does it come?', placeholder: '...', rows: 4 }],
    checklist: ['No step is called "take care of" or "look at"', 'Nothing is changed before somebody has said yes'],
    model: `<p><b>1:</b> the work day of the garden club.</p>
<p><b>2:</b> a list of jobs with number of people. A list of tools that are missing. A price for wood. An invitation. A plan of who does what.</p>
<p><b>3:</b> the list of jobs has been signed by Karin. The price has a date and a source.</p>
<p><b>4:</b> tools and price for wood.</p>
<p><b>5:</b> the wood. It takes three weeks to arrive, so it comes first.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
