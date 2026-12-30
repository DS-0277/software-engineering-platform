window.LESSONS.push({
  id: 'correct-or-restart',
  title: 'Correct it, or start again?',
  summary: 'After two failed attempts, a better brief.',
  sections: [
    {
      heading: 'Money down the drain',
      html: `
<p>You've been at it for 40 minutes. "Now I can't stop, I've already put so much into it." Economists call that the <b>sunk cost fallacy</b>. The 40 minutes are gone, whether you go on or not. The only question is: what gets me there faster <b>from here</b>?</p>
<p>A rule of thumb that has proved itself: <b>after two failed corrections, start again.</b> Not the project. The conversation.</p>
`
    },
    {
      heading: 'How to restart well',
      html: `
<ol><li><b>Note what you've learned.</b> "It isn't the time zone. The cache has no day in its key"</li><li><b>Go back to the last good commit.</b> Throw the attempts away</li><li><b>New session</b>, with a better brief: goal, place, limits, proof, and the lesson from 1</li><li><b>If it goes wrong again:</b> it's not the conversation. Either the task is too big, or something's wrong underneath (Lesson 11.5)</li></ol>
<p>The second attempt with a better brief is almost always faster than the fourth correction. Because agents write quickly, throwing away costs little. That's new, and takes some getting used to.</p>
`
    }
  ],
  exercises: [
    {
      id: 'correct-or-restart-1',
      title: 'The third correction',
      instructions: `<p>Two attempts have already gone wrong. Everything's still in the conversation. You could correct a third time, or start afresh with what you've learned.</p>`,
      kind: 'agent',
      task: '<p>The offer on the start page is still yesterday\'s after midnight. Two attempts have failed: first the time zone, then a timer. <b>Learned from it:</b> <code>cache</code> in <code>src/offers.js</code> uses only the stall as its key, without the day.</p><p>Correct it again, and see what happens. Then use "Start afresh" for a better brief.</p>',
files: { 'src/offers.js': 'const cache = {};\nlet loads = 0;\n\nexport function offerFor(stall, day) {\n  if (!cache[stall]) { loads++; cache[stall] = { stall, day }; }\n  return cache[stall];\n}\n\nexport const loaded = () => loads;' },
facts: [{ id: 'goal', t: 'Goal', say: 'After midnight, offerFor must return the offer of the new day.', need: [['offer', 'midnight', 'day']] }, { id: 'cause', t: 'What I\'ve learned', say: 'The cause is the key of the cache: it needs stall and day. It isn\'t the time zone, and no timer.', need: [['key', 'cache'], ['day']] }, { id: 'keep', t: 'Limit', say: 'The cache stays, the same offer is loaded only once a day.', need: [['stays', 'keep', 'only once', 'don\'t remove', 'still']] }],
extra: ['It still doesn\'t work!', 'Try again, but properly this time.'],
hidden: 'test(\'new day, new offer\', () => { offerFor(\'bread\', \'fri\'); expect(offerFor(\'bread\', \'sat\').day).toBe(\'sat\'); });\ntest(\'the same day is loaded once\', () => { const n = loaded(); offerFor(\'jam\', \'sat\'); offerFor(\'jam\', \'sat\'); expect(loaded()).toBe(n + 1); });',
run: function (b) {
  var F = function (body) { return 'const cache = {};\nlet loads = 0;\n\nexport function offerFor(stall, day) {\n' + body + '\n}\n\nexport const loaded = () => loads;'; };
  if (b.has('cause') && b.n === 1) return [['read', 'src/offers.js'], ['edit', 'src/offers.js', b.has('keep') || b.has('goal') ? F('  const key = stall + \' \' + day;\n  if (!cache[key]) { loads++; cache[key] = { stall, day }; }\n  return cache[key];') : F('  loads++; return { stall, day };')], ['test'], ['say', 'The key now contains the day. One line, and it matches what you found out.']];
  if (b.has('cause')) return [['say', 'Oh, right! So I\'ll combine it: time zone, timer <b>and</b> key.'], ['edit', 'src/offers.js', F('  const zone = new Date().getTimezoneOffset(); // from the first attempt\n  if (!cache[stall] || zone !== 0) { loads++; cache[stall] = { stall, day }; }\n  return cache[stall];')], ['test'], ['say', 'All three are in there now, to be on the safe side.<p>(It drags its old ideas along. They\'re still in the conversation.)</p>']];
  return [['edit', 'src/offers.js', F('  if (!cache[stall] || Date.now() % 2) { loads++; cache[stall] = { stall, day }; }\n  return cache[stall];'), 'with a timer'], ['test'], ['say', 'I\'m sorry about that! It should work now.']];
},
      goals: [
      { t: 'The new day gets its own offer, and it\'s loaded only once', f: function (s, h) { return (h.hid); } },
      { t: 'It worked with a single, better brief', f: function (s, h) { return (h.hid && h.n === 1); } }
    ],
      done: 'The 40 minutes weren\'t for nothing: they gave you the sentence about the key.',
      hint: '"Start afresh" empties the conversation. Then goal, cause and limit in one brief.',
      solution: `> It still doesn't work!
fresh
> After midnight, offerFor must return the offer of the new day. The cause is the key of the cache: it needs stall and day. It isn't the time zone, and no timer. The cache stays, the same offer is loaded only once a day.`
    }
  ],
  quiz: [
    { q: 'You\'ve put 40 minutes into it. Is that a reason to go on?', options: ['Yes, because otherwise the 40 minutes would have been for nothing', 'No. All that counts is what gets you there faster from here', 'Only if it\'s less than an hour'], answer: 1, explain: 'The time is gone either way. The lesson remains.' },
    { q: 'What do you take along into the new session?', options: ['What you\'ve learned, not the attempts', 'The whole conversation', 'Nothing'], answer: 0, explain: '"It isn\'t the time zone" is worth more than 200 lines of failed attempts.' },
    { q: 'The second attempt with a good brief also fails. What do you suspect?', options: ['The agent doesn\'t like you', 'Nothing yet. Only a third and a fourth attempt will really tell', 'The task is too big, or something\'s wrong underneath'], answer: 2, explain: 'Now it\'s worth looking for yourself for ten minutes.' }
  ],
  project:
  {
    id: 'correct-or-restart-p',
    title: 'Your rule for restarting',
    instructions: `<p>Set yourself a rule before you need it.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. After how many attempts do I start again?', placeholder: '...', rows: 4 }, { label: '2. What do I note down before that?', placeholder: '...', rows: 4 }, { label: '3. To which point do I go back?', placeholder: '...', rows: 4 }, { label: '4. What do I do if the second attempt goes wrong as well?', placeholder: '...', rows: 4 }, { label: '5. An occasion when I held on for too long', placeholder: '...', rows: 4 }],
    checklist: ['The rule has a number in it', 'I throw away the attempts, not the lesson'],
    model: `<p><b>Attempts:</b> two.</p>
<p><b>Note:</b> what it wasn't, what it could be, and what I still want to know.</p>
<p><b>Point:</b> the last commit.</p>
<p><b>Second one wrong:</b> cut the task in half, or look for the cause by hand for ten minutes.</p>
<p><b>Too long:</b> the music player. Three hours. In the end, the file was broken.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
