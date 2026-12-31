window.LESSONS.push({
  id: 'good-surveys',
  title: 'Surveys that work',
  summary: 'Clear questions, fair scales.',
  sections: [
    {
      heading: 'Quickly made, badly made',
      html: `
<p>A survey is sent out in ten minutes. That's why there are so many bad ones. Priya's draft has 31 questions, and number 4 is: "How satisfied are you with our modern app and the friendly staff?"</p>
<p>What does "3" mean as an answer to that? The app was bad and Bea was great? Nobody knows, and no calculation can repair it afterwards.</p>
`
    },
    {
      heading: 'Six typical faults',
      html: `
<div class="tbl"><table><tr><th>Fault</th><th>Example</th><th>Better</th></tr><tr><td><b>Two in one</b></td><td>"App and staff"</td><td>Two questions</td></tr><tr><td><b>Leading</b></td><td>"our modern app"</td><td>"the app"</td></tr><tr><td><b>Unclear words</b></td><td>"Do you travel often?"</td><td>"How many times in the last 30 days?"</td></tr><tr><td><b>Unfair scale</b></td><td>Excellent, very good, good, fair</td><td>As many bad options as good ones</td></tr><tr><td><b>Missing way out</b></td><td>"Why do you use the app?" (I don't)</td><td>"I don't use it"</td></tr><tr><td><b>Memory test</b></td><td>"How often in 2025?"</td><td>"In the last 7 days?"</td></tr></table></div>
`
    },
    {
      heading: 'Before you send it',
      html: `
<ul><li><b>Short.</b> Five to eight questions. Behind each one: what do we decide differently, depending on the answer? If nothing, cross it out.</li><li><b>The important one first.</b> Many people stop halfway.</li><li><b>One open question at the end:</b> "Is there anything else we should know?" That's where you find the things you didn't think of.</li><li><b>Try it out</b> with three people who read each question aloud and think aloud. You'll be surprised what they understand.</li></ul>
<p>And look at who answers. 200 answers from 4,000 invitations are 5 of 100. Those who are very annoyed or very pleased are more likely to write. It isn't the average of the passengers.</p>
`,
      tip: 'The best survey question for a design is often: "What did you want to do here today, and did it work?"'
    }
  ],
  exercises: [
    {
      id: 'good-surveys-1',
      title: 'Find the faults',
      instructions: `<p>Six things are wrong with this survey page. Find them.</p>`,
      kind: 'frame',
      design: `s frame w=360 pad=16 gap=14 title="Survey, page 1 of 9"
  long text "Question 1 of 31" size=14 color=soft
  q1 text "How satisfied are you with our modern app and the friendly staff?" weight=600
  scale frame dir=row gap=6 wrap=yes
    s1 button "Good" kind=second pad=10
    s2 button "Very good" kind=second pad=10
    s3 button "Fantastic" kind=second pad=10
  q2 text "Do you travel often?" weight=600
  yn frame dir=row gap=8
    y button "Yes" kind=second
    n button "No" kind=second
  q3 text "How often did you use the ticket machine in 2024?" weight=600
  q3f field "" value=""
  mail field "Your name and phone number (required)"
  go button "Next page" w=fill fill=teal`,
      mark: {"long":"31 questions. After number 8, most people are gone.","q1":"Two questions in one, and \"modern\" and \"friendly\" suggest the answer.","scale":"Only good answers. Whoever is annoyed can't say so.","q2":"\"Often\" means twice a year to Marek and twice a day to Leila.","q3":"Nobody remembers that. The answers are invented.","mail":"Why should it be required? Nobody criticises openly after that, and you're collecting data you don't need."},
      fine: {"go":"The button is all right."}
    },
    {
      id: 'good-surveys-2',
      title: 'One question only',
      instructions: `<p>You may ask one single question after buying a ticket. Which one helps the design most?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Was there something that nearly stopped you?"', why: 'You get reasons, straight after it happened.' },
      { text: '"How do you like our new colours?"', why: 'What would you decide with the answer?' },
      { text: '"How likely are you to recommend us?"', why: 'A popular number, but there\'s only one ferry. And you don\'t learn what to repair.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: '"How satisfied are you with the price and the punctuality?" What\'s the fault?', options: ['It\'s leading', 'It asks two things at once', 'The scale is missing'], answer: 1, explain: 'What does a 3 mean? Split it.' },
    { q: 'What does a fair scale look like?', options: ['As many negative as positive answers', 'Always from 1 to 10', 'Without negative words, so that nobody gets annoyed while answering'], answer: 0, explain: 'Otherwise the scale decides the result.' },
    { q: '200 of 4,000 people answer. What do you have to keep in mind?', options: ['200 is too few for any statement at all', 'Nothing, as 200 is a large number', 'They may differ from those who didn\'t answer'], answer: 2, explain: 'Very annoyed and very pleased people write more often.' },
    { q: 'When do you cross out a question?', options: ['When it\'s difficult', 'When no answer would change what you do', 'When the managing director finds it unpleasant to read'], answer: 1, explain: 'Every question costs people time. It should be good for something.' }
  ],
  project:
  {
    id: 'good-surveys-p',
    title: 'Five questions',
    instructions: `<p>Write a short survey for a library, a gym or a restaurant that wants to change its opening hours.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is decided with the result?', placeholder: '...', rows: 4 }, { label: 'Question 1 with its answers', placeholder: '...', rows: 4 }, { label: 'Questions 2 to 4 with their answers', placeholder: '...', rows: 4 }, { label: 'The open question at the end', placeholder: '...', rows: 4 }, { label: 'Who probably won\'t answer, and what do you do about it?', placeholder: '...', rows: 4 }],
    checklist: ['No question contains "and" between two topics', 'Each question has an answer for people it doesn\'t apply to', 'I tried it out on somebody who read it aloud'],
    model: `<p><b>Decision:</b> open at 7 or close at 22?</p>
<p><b>1.</b> "When did you want to come in the last 7 days, but we were closed?" Before 9, after 20, on Sunday, that didn't happen.</p>
<p><b>2.</b> "What did you do instead?" (came at another time / went somewhere else / didn't go) <b>3.</b> "How many times were you here in the last 30 days?" 0, 1 to 2, 3 to 5, more. <b>4.</b> "How do you get here?"</p>
<p><b>Open:</b> "Is there anything else we should know about our hours?"</p>
<p><b>Missing:</b> people who don't come any more. A note on the door of the bakery opposite.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
