window.LESSONS.push({
  id: 'keep-the-start-still',
  title: 'Keep the beginning still',
  summary: 'Order, caching, and what breaks it.',
  sections: [
    {
      heading: 'Read once, remembered cheaply',
      html: `
<p>Providers have a trick against the constant re-reading: the <b>cache</b>. If the <b>beginning</b> of your request is exactly the same as before, that part costs only a fraction. With Claude, for example, reading from the cache costs a tenth of the normal price or even less (checked in December 2026).</p>
<p>The word that matters is <i>beginning</i>. It's compared from the front, character by character. At the first difference, it's over, and everything after that is read anew at the full price.</p>
`
    },
    {
      heading: 'The order that follows from it',
      html: `
<ol><li>What <b>never</b> changes: tools, then rules</li><li>What <b>rarely</b> changes: facts about the customer</li><li>What <b>keeps growing</b>: the messages, always only added at the end</li><li>What changes <b>every time</b>: the time of day, right at the end</li></ol>
<p>And these are the usual ways to break the cache without noticing:</p>
<ul><li>the time with seconds in the rules</li><li>a list of tools in random order, or a tool that appears only now and then</li><li>tidying up old messages in the middle</li><li>switching the model during the conversation</li></ul>
<p>(Simplified: some providers charge a little extra for writing into the cache.)</p>
`,
      examples: [
        { caption: 'What one line costs', code: `IN, CACHED = 2.00 / 1e6, 0.10 / 1e6            # dollars per token: normal, and from the cache

def run_cost(steps, fixed, grows, still):
    """fixed: tokens of rules and tools, grows: new tokens per step, still: is the beginning always the same?"""
    cost = read = 0
    for step in range(steps):
        size = fixed + grows * step
        cost += (read * CACHED + (size - read) * IN) if still else size * IN
        read = size
    return cost

for steps in (3, 10, 40):
    good, bad = run_cost(steps, 8000, 700, True), run_cost(steps, 8000, 700, False)
    print(f"{steps:3} steps: \${good:.3f} with a still beginning, \${bad:.3f} with the clock at the top ({bad / good:.0f} times as much)")` }
      ],
      tip: 'Your provider tells you in every reply how many tokens came from the cache. Put this number into your record. If it suddenly drops to zero, somebody has put something at the top.'
    }
  ],
  exercises: [
    {
      id: 'keep-the-start-still-1',
      title: 'From still to lively',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Descriptions of the tools', 'Rules of the agent', 'Facts about the customer in this conversation', 'The messages so far', '"It is now 14:32"']
    },
    {
      id: 'keep-the-start-still-2',
      title: 'Where does the cache end?',
      instructions: `<p>Write <code>cached(before, now)</code>. Both are lists of texts (the blocks of a request). Give back how many tokens of <code>now</code> come from the cache: all blocks from the front that are exactly equal in both. Use <code>tokens(text)</code>. Then <code>first_change(before, now)</code>: the position of the first block of <code>before</code> that's different or missing in <code>now</code>, or <code>None</code> if <code>now</code> only added something.</p>`,
      starter: `from spoke import tokens

def cached(before, now):
    return 0

def first_change(before, now):
    return None

a = ["tools" * 40, "rules" * 40, "It is 14:32", "question"]
b = ["tools" * 40, "rules" * 40, "It is 14:33", "question"]
print(cached(a, b), first_change(a, b))
`,
      hint: 'Go through <code>zip(before, now)</code> and stop at the first difference.',
      solution: `from spoke import tokens

def first_change(before, now):
    for i, block in enumerate(before):
        if i >= len(now) or now[i] != block:
            return i
    return None

def cached(before, now):
    end = first_change(before, now)
    return sum(tokens(b) for b in before[:end])

a = ["tools" * 40, "rules" * 40, "It is 14:32", "question"]
b = ["tools" * 40, "rules" * 40, "It is 14:33", "question"]
print(cached(a, b), first_change(a, b))
`,
      tests: `T = "abcd" * 10
test("Only added at the end: everything counts", lambda: assert_equal((cached([T, T], [T, T, "x"]), first_change([T, T], [T, T, "x"])), (20, None)))
test("The clock at the top ruins everything", lambda: assert_equal((cached(["14:32", T], ["14:33", T]), first_change(["14:32", T], ["14:33", T])), (0, 0)))
test("Deleted in the middle", lambda: assert_equal((cached([T, "old", T], [T, T]), first_change([T, "old", T], [T, T])), (10, 1)))
`
    }
  ],
  quiz: [
    { q: 'From where does the cache compare?', options: ['From the beginning, up to the first difference', 'From the end', 'It looks for equal pieces anywhere in the text and puts them together cleverly'], answer: 0, explain: 'One changed line at the top makes everything after it expensive.' },
    { q: 'Where does the current time belong?', options: ['In the first line of the rules', 'At the very end', 'In the description of a tool'], answer: 1, explain: 'What changes most often stands last.' },
    { q: 'You delete an old result from the middle of the conversation. What happens to the cache?', options: ['Nothing', 'It gets faster', 'Everything after that place is read anew once'], answer: 2, explain: 'So tidy up rarely, and a lot at once.' }
  ],
  project:
  {
    id: 'keep-the-start-still-p',
    title: 'Your order',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your blocks, from still to lively', placeholder: '...', rows: 4 }, { label: '2. What in it changes with every request?', placeholder: '...', rows: 4 }, { label: '3. Where is it now, and where does it belong?', placeholder: '...', rows: 4 }, { label: '4. How do you notice if the cache breaks one day?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s nothing lively above something still'],
    model: `<p><b>1:</b> tools, rules, water plan of the year, member, messages, date.</p>
<p><b>2:</b> the date, once a day.</p>
<p><b>3:</b> it stood in the first line of the rules. Now it's at the end.</p>
<p><b>4:</b> the share of cached tokens is in the daily report. Below 60% I look into it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
