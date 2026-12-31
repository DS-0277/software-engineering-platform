window.LESSONS.push({
  id: 'thinking-reading',
  title: 'Thinking and reading',
  summary: 'Memory, focus, dyslexia, stress.',
  sections: [
    {
      heading: 'The invisible majority',
      html: `
<p>Leila has worked fourteen hours. Sam has ADHD. Marek has two children pulling at both sleeves. Somebody in the queue has dyslexia, and nobody can see it. Limits in memory, attention and reading are the most common of all, and the ones least talked about.</p>
<p>The good news: what helps here helps <b>everybody</b>, and costs no technology. Only discipline.</p>
`
    },
    {
      heading: 'What\'s difficult for whom?',
      html: `
<div class="tbl"><table><tr><th>Situation</th><th>What gets difficult</th><th>What helps</th></tr><tr><td><b>Dyslexia</b></td><td>long lines, block letters, blocks of text, italics</td><td>short lines, plenty of line spacing, left-aligned, read-aloud function</td></tr><tr><td><b>ADHD, tiredness</b></td><td>movement, much at once, long steps</td><td>one task per page, nothing blinking, a saved state</td></tr><tr><td><b>Dementia, brain injury</b></td><td>remembering, new patterns</td><td>the same place for the same thing, words with icons, no codes to memorise</td></tr><tr><td><b>Autism</b></td><td>figurative language, surprises</td><td>say exactly what happens next, no jokes in instructions</td></tr><tr><td><b>Fear, stress</b></td><td>everything</td><td>calm words, a way back, a telephone number</td></tr></table></div>
<p>Everybody is different: there's no "font for dyslexia" that helps everyone. Studies of special fonts don't show a clear benefit. Size, spacing and short lines do.</p>
`
    },
    {
      heading: 'Six rules for calm',
      html: `
<ol><li><b>One page, one question.</b> What do I have to do now?</li><li><b>Nobody has to remember anything.</b> Show the chosen sailing on the payment page again.</li><li><b>Nothing moves by itself.</b> And nothing disappears by itself.</li><li><b>Say what comes next:</b> "Then you'll pay. It costs nothing until then."</li><li><b>Time without end,</b> or at least "Would you like more time?".</li><li><b>A person at the end:</b> "Rather by phone? 555 0142, until 18:00."</li></ol>
`
    },
    {
      heading: 'Signing in is a memory test',
      html: `
<p>"Type characters 3, 7 and 9 of your password" is an insurmountable wall for many. WCAG 2.2 (3.3.8) forbids sign-ins that depend only on memory or puzzles. Pasting, password managers, codes by link and passkeys are the way out (Chapter 19).</p>
`,
      tip: 'Test your design when you\'re really tired yourself, in the evening after work. What annoys you then is broken.'
    }
  ],
  exercises: [
    {
      id: 'thinking-reading-1',
      title: 'Tell a tired person what to do',
      instructions: `<p>This is the text above the payment. Rewrite it for somebody after a night shift.</p>`,
      kind: 'doc',
      title: 'Text above the payment', facts: '<b>Now:</b> "Kindly be advised that your reservation is being held on a provisional basis for a limited period of 10 minutes, following which it\'ll automatically be forfeited unless the transaction has been completed in its entirety." <b>What\'s true:</b> the places are reserved for 10 minutes. If the time runs out, you can get another 10 minutes with one tap. Nothing is charged until you press "Pay". Help: 555 0142.',
parts: [
  { id: 'now', label: 'What\'s the situation?', hint: 'One sentence, at most 14 words.', rows: 2, need: [[['10 minutes'], 'how long'], [{ max: 14 }, 'at most 14 words'], [{ not: ['provisional', 'forfeit', 'transaction', 'advised'] }, 'no office words']] },
  { id: 'fear', label: 'What about the money, and the time?', hint: 'Take away two fears.', rows: 3, need: [[['nothing', 'not charged', 'no money', 'only pay'], 'nothing is charged yet'], [['more time', 'another 10'], 'more time is possible'], [{ max: 30 }, 'at most 30 words']] },
  { id: 'help', label: 'Who helps?', hint: 'A number.', rows: 2, need: [[['555 0142'], 'the number'], [{ max: 12 }, 'at most 12 words']] }
],
check: ['I read it aloud, and never ran out of breath.', 'Nobody has to remember anything.'],
      solution: `now: We're keeping your two places for 10 minutes.
fear: Need more time? One tap gives you another 10 minutes. Nothing is charged until you press "Pay".
help: Rather by phone? Ring 555 0142.`
    },
    {
      id: 'thinking-reading-2',
      title: 'Calm or restless?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Calm', 'Restless'],
      items: [
      { text: 'The chosen sailing is shown again at the top of the payment page', bucket: 'Calm', why: 'Nobody has to remember it.' },
      { text: 'Offers that change every 4 seconds', bucket: 'Restless', why: 'Movement pulls the eye away.' },
      { text: '"Step 2 of 3" and a list of what\'s still to come', bucket: 'Calm', why: 'No surprises.' },
      { text: '"Only 4:59 left!" in red, counting down', bucket: 'Restless', why: 'Stress costs mistakes.' },
      { text: 'A half-finished form is still there tomorrow', bucket: 'Calm', why: 'Breaks are allowed.' },
      { text: '"Oops, our hamsters have run away!" as an error message', bucket: 'Restless', why: 'What does it mean, and what now?' }
    ]
    },
    {
      id: 'thinking-reading-3',
      title: 'Which font for people with dyslexia?',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A special dyslexia font for everybody', why: 'No clear benefit in studies, and it disturbs others.' },
      { text: 'A clear font in a good size, with short lines and air', why: 'That\'s what\'s proven to help.' },
      { text: 'Everything in capital letters', why: 'The shapes of the words get lost.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What helps nearly everybody who has trouble with attention or memory?', options: ['More colours and animations, so that the important things catch the eye again and again', 'One task per page, nothing moving by itself, nothing to remember', 'A thicker manual'], answer: 1, explain: 'Calm helps the tired as much as people with ADHD.' },
    { q: 'A sign-in demands "characters 3, 7 and 9 of your password". What\'s the problem?', options: ['It\'s too short', 'It\'s a memory test. Paste, code by link or passkey must be possible', 'Numbers are difficult to translate, and in some countries people count from the back'], answer: 1, explain: 'WCAG 2.2, criterion 3.3.8.' },
    { q: 'Which text layout is easiest to read for many people with dyslexia?', options: ['Left-aligned, short lines, good spacing', 'Justified text in italics', 'Capital letters in the middle of the page'], answer: 0, explain: 'Quiet edges, no holes between the words.' }
  ],
  project:
  {
    id: 'thinking-reading-p',
    title: 'One page made calm',
    instructions: `<p>Choose the most restless page of your project (or of an app) and calm it down.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does the person have to do here, in one sentence?', placeholder: '...', rows: 4 }, { label: 'What moves, blinks or counts? What do you do with it?', placeholder: '...', rows: 4 }, { label: 'What has to be remembered? Where do you show it instead?', placeholder: '...', rows: 4 }, { label: 'What goes?', placeholder: '...', rows: 4 }, { label: 'Before and after, in words or as a sketch', placeholder: '...', rows: 4 }],
    checklist: ['The page has one task, and one large button'],
    model: `<p><b>A shop's basket page.</b></p>
<p><b>Task:</b> check what I'm buying, and go on.</p>
<p><b>Moves:</b> "12 people are looking at this now!" goes. <b>To remember:</b> the voucher code from the e-mail, now filled in by itself. <b>Goes:</b> "You might also like", three banners.</p>
<p><b>Before:</b> 5 buttons, 2 of them moving. <b>After:</b> three articles, a sum, "Continue".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
