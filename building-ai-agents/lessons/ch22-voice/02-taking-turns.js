window.LESSONS.push({
  id: 'taking-turns',
  title: 'Taking turns',
  summary: 'Pauses, interruptions and delay.',
  sections: [
    {
      heading: 'When has somebody finished?',
      html: `
<p>"I'd like to book ... um ... for Friday."</p>
<p>After "book", there's a pause of 0.8 seconds. Is the caller finished? A person can tell from the voice that there's more to come. A simple machine counts the silence: after half a second, it's my turn. And it starts talking right into the middle.</p>
<p>If you wait longer, you never interrupt anybody, but <b>every</b> answer comes late.</p>
`
    },
    {
      heading: 'Three ways to notice the end',
      html: `
<ol><li><b>Count silence.</b> Simple, and always a compromise</li><li><b>Look at the text as well.</b> "I'd like to book" isn't a finished sentence, "Is my bike ready" is one. Small models do that well</li><li><b>Listen to the voice.</b> At the end of a sentence, the voice goes down. Models that work directly with sound can use that</li></ol>
`
    },
    {
      heading: 'And if the caller interrupts?',
      html: `
<p>"Your bike's ready, a full service costs eighty-five dollars, and you can collect it from ..." "I'll come at five!"</p>
<p>Then the voice has to <b>stop at once</b>, within a quarter of a second. And then something that's often forgotten: the agent believes it's said everything. But the caller only heard it up to "collect it from". So write into the history only <b>what was really spoken</b>, with a note: "interrupted here".</p>
<p>In the second case, the caller doesn't know when you close. If this isn't in the history, Pip will say later: "As I said, until six."</p>
`,
      examples: [
        { caption: 'What did the caller really hear?', code: `def heard(sentence, ms_spoken, ms_per_word=330):
    words = sentence.split()
    n = min(len(words), ms_spoken // ms_per_word)
    return " ".join(words[:n]) + (" [interrupted]" if n < len(words) else "")

ANSWER = "Your bike is ready. A full service costs 85 dollars. We close at 18:00 today."
for ms in (1300, 3400, 9000):
    print(f"{ms / 1000:3.1f} s: {heard(ANSWER, ms)}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'taking-turns-1',
      title: 'Finished or thinking?',
      instructions: `<p>Write <code>is_finished(text, silence_ms)</code>. Give back <code>True</code> if it's the agent's turn:</p>
<ul><li>From 1,500 ms of silence on: always</li><li>Below 300 ms: never</li><li>In between: if the last word (without <code>.</code>, <code>,</code>, <code>?</code>, <code>!</code> at its end, upper and lower case doesn't matter) is one of <code>um</code>, <code>and</code>, <code>or</code>, <code>for</code>, <code>the</code>, <code>to</code>, <code>on</code>, <code>my</code>, <code>a</code>: <code>False</code></li><li>otherwise from 500 ms on <code>True</code>, and if the text ends with <code>?</code>, already from 300 ms on</li></ul>
<p>An empty text (only spaces) is never finished, however long the silence.</p>`,
      starter: `def is_finished(text, silence_ms):
    return silence_ms > 500

print(is_finished("I'd like to book, um", 800), is_finished("Is my bike ready?", 350))
`,
      hint: 'Check in this order: empty, 1500, 300, last word, then the rest.',
      solution: `OPEN = {"um", "and", "or", "for", "the", "to", "on", "my", "a"}

def is_finished(text, silence_ms):
    words = text.split()
    if not words or silence_ms < 300:
        return False
    if silence_ms >= 1500:
        return True
    if words[-1].rstrip(".,?!").lower() in OPEN:
        return False
    return silence_ms >= 500 or text.rstrip().endswith("?")

print(is_finished("I'd like to book, um", 800), is_finished("Is my bike ready?", 350))
`,
      tests: `test("Still thinking", lambda: assert_equal((is_finished("I'd like to book, um", 800), is_finished("on Friday AND", 1400)), (False, False)))
test("A question goes faster", lambda: assert_equal((is_finished("Is my bike ready?", 350), is_finished("My bike is ready", 350), is_finished("My bike is ready", 500)), (True, False, True)))
test("At some point it's enough", lambda: assert_equal(is_finished("for the", 1500), True))
test("A breath", lambda: assert_equal(is_finished("Ready?", 200), False))
test("Nobody's said anything", lambda: assert_equal(is_finished("  ", 9000), False))
`
    }
  ],
  quiz: [
    { q: 'You set the waiting time to 2 seconds. What happens?', options: ['Nothing, that\'s polite', 'Pip never interrupts anybody, but every answer comes too late', 'Pip gets friendlier, because callers notice that somebody\'s really listening to them'], answer: 1, explain: 'So take the text into account, too.' },
    { q: 'The caller interrupts after the third word. What goes into the history?', options: ['The whole answer', 'Nothing', 'Only what was really spoken, with a note'], answer: 2, explain: 'Otherwise the agent believes something\'s been said that nobody has heard.' },
    { q: '"I\'d like to book, um ..." and 0.8 seconds of silence. Whose turn is it?', options: ['Still the caller\'s', 'Pip\'s', 'Nobody\'s'], answer: 0, explain: '"um" is a sign that there\'s more to come.' }
  ],
  project:
  {
    id: 'taking-turns-p',
    title: 'Listen to yourself',
    instructions: `<p>Record a minute of a phone conversation with a friend (ask first!), or listen closely.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where are pauses in the middle of a sentence? How long?', placeholder: '...', rows: 4 }, { label: '2. Who interrupted whom, and what did the other one do?', placeholder: '...', rows: 4 }, { label: '3. What does your agent do after 10 seconds of silence?', placeholder: '...', rows: 4 }],
    checklist: ['The other person agreed to the recording'],
    model: `<p><b>1:</b> after "well" and before names, up to two seconds.</p>
<p><b>2:</b> I interrupted three times with "yes", without wanting to take over. So "yes" in between isn't a turn.</p>
<p><b>3:</b> "Are you still there?", and after another 10 it says goodbye kindly.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
