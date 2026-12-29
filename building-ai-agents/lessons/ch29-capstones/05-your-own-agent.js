window.LESSONS.push({
  id: 'your-own-agent',
  title: 'Your own agent',
  summary: 'Your idea with a real model, from card to launch plan.',
  sections: [
    {
      heading: 'Now yours',
      html: `
<p>In Lesson 1.6, you filled in an agent card for an idea of your own. Get it out. This project has no test that turns green, no practice model and no solution. It has a <b>workbook</b> with eight pages, and somebody who'll really use the thing at the end.</p>
<p>Take something small. The best first agents have <b>one</b> user whom you can ring up, <b>one</b> job that comes up every week, and <b>three to five</b> tools. If your idea is bigger: which week of it would you build first?</p>
`
    },
    {
      heading: 'The order',
      html: `
<div class="tbl"><table><tr><th>Page</th><th>What's on it</th><th>Chapter</th></tr><tr><td>1. Card</td><td>Job, tools, borders, who's asked, how you notice that it's good</td><td>1</td></tr><tr><td>2. World</td><td>A pretend world for your tools, like our <code>Shop</code>, with made-up people</td><td>3, 16</td></tr><tr><td>3. Loop</td><td>Your harness and two reading tools. Nothing that writes yet</td><td>3, 4</td></tr><tr><td>4. Tests</td><td>Ten tasks with a check in code. Before you begin to improve</td><td>16</td></tr><tr><td>5. Real model</td><td>The same loop, a real provider, a spending limit with the provider</td><td>2</td></tr><tr><td>6. Locks</td><td>Writing tools, a door, an approval for whatever can't be undone</td><td>12, 13, 15</td></tr><tr><td>7. Trail</td><td>You can read every run, and you know what one costs</td><td>27</td></tr><tr><td>8. Launch</td><td>Shadow, one person, a few. And the way to switch it off</td><td>27, 28</td></tr></table></div>
<p>The order isn't a matter of taste. <b>Tests before the real model</b>, so that you know what it's worth. <b>Locks before writing tools</b>, not afterwards.</p>
`,
      examples: [
        { caption: 'Page 5: from the practice model to a real one. Checked in December 2026. Needs an account, a key and the package `anthropic`, so it doesn\'t run in this page:', noRun: true, lang: 'python', code: `import anthropic

client = anthropic.Anthropic()        # reads the key from the environment, never from the code

def ask(rules, messages, tools):
    response = client.messages.create(
        model="claude-sonnet-5-6",
        max_tokens=16000,
        system=rules,
        tools=tools,                  # the same descriptions as for the practice model
        messages=messages,
    )
    if response.stop_reason in ("refusal", "max_tokens"):
        raise RuntimeError("No complete answer: " + response.stop_reason)
    return response                   # response.content goes into the messages unchanged` }
      ],
      tip: 'Set a spending limit in your provider\'s settings before the first run, and a limit of steps in your harness. An endless loop at night is the classic among first agents.'
    },
    {
      heading: 'What will be different with a real model',
      html: `
<ul><li><b>It's better at language, and more surprising.</b> It'll do things that no script would think of, good ones and bad ones</li><li><b>Your descriptions suddenly matter much more</b>, because it really reads them</li><li><b>The same task gives different answers.</b> So five to ten trials per task, not one</li><li><b>It costs.</b> Ten tasks times five trials: work it out before you press the button</li><li><b>It'll get a newer version</b> at some point. Your ten tasks tell you whether you can switch (Lesson 17.5)</li></ul>
`,
      examples: [
        { caption: 'What will the first week cost?', code: `def week(tasks, trials, rounds, steps, tokens_in, tokens_out, price_in, price_out):
    runs = tasks * trials * rounds
    one = steps * (tokens_in * price_in + tokens_out * price_out) / 1_000_000
    return f"{runs} runs, {one * 100:.1f} cents each, \${runs * one:.2f} altogether"

print("mid model:  ", week(10, 5, 8, 6, 5000, 200, 2, 10))
print("small model:", week(10, 5, 8, 6, 5000, 200, 0.1, 0.5))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'your-own-agent-1',
      title: 'In which order?',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['The card is written, and one person has agreed to try it out', 'The tools run in a pretend world with made-up people', 'Ten tasks with checks, and most of them still fail', 'The real model runs, with a spending limit', 'Tools that write, each one behind a lock', 'A week in the shadow, compared with what the person does', 'The person uses it, and you read every run']
    }
  ],
  quiz: [
    { q: 'You\'ve got the real model running. What should already exist by then?', options: ['A logo', 'Ten tasks with a check, so that you see what it\'s worth', 'All the tools that can change something, so that it can show what it\'s made of'], answer: 1, explain: 'Otherwise you\'ll go by a feeling, and it\'s always good on the first evening.' },
    { q: 'Which first user is the best one?', options: ['A thousand strangers', 'Nobody, just you', 'One person with a real job for it, whom you can ring up'], answer: 2, explain: 'Someone who tells you on Tuesday what was silly on Monday.' },
    { q: 'Why does the workbook have a date for switching it off?', options: ['Because agents get slower with time and have to be replaced after a year', 'Because hardly anybody ever ends something that "nearly works", unless they\'ve decided on it beforehand', 'For the tax office'], answer: 1, explain: 'What would have to be true by then for it to stay?' }
  ],
  project:
  {
    id: 'your-own-agent-p',
    title: 'The workbook',
    instructions: `<p>Copy this into a file beside your code. Fill it in as you go, not at the end.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Card: what does it do, for whom, what never?', placeholder: 'in five lines', rows: 4 }, { label: '2. World: which tools, and what do they give back in the pretend world?', placeholder: '...', rows: 4 }, { label: '3. The ten tasks, two of them with traps', placeholder: '...', rows: 4 }, { label: '4. First measurement with the real model: how many of ten, five trials each?', placeholder: '...', rows: 4 }, { label: '5. The three changes that helped the most, with numbers', placeholder: '...', rows: 4 }, { label: '6. Locks: what does it do on its own, what with a yes, what never?', placeholder: '...', rows: 4 }, { label: '7. Cost per finished job, and how much time it saves', placeholder: '...', rows: 4 }, { label: '8. Launch: who\'s first, when, how do you notice trouble, how do you switch it off?', placeholder: '...', rows: 4 }],
    checklist: ['I tried my own attack mails or texts on it (Lesson 15.8)', 'It says that it\'s an AI (Lesson 28.1)', 'Somebody other than me has used it for a week', 'I\'ve decided on a date on which I\'d switch it off if it isn\'t worth it'],
    model: `<p><b>1:</b> Reads the photos of the water meters for the allotment club and enters the numbers. For Karin. Never sends an invoice, never writes to a member.</p>
<p><b>2:</b> <code>next_photo</code>, <code>last_reading(plot)</code>, <code>enter(plot, value)</code>, <code>ask_karin(question)</code>. World: 12 made-up plots, 12 photos of my own.</p>
<p><b>3:</b> eight normal ones, a blurred photo, and one where the new number is smaller than the old one.</p>
<p><b>4:</b> 6 of 10. The blurred photo was always "read" with great confidence.</p>
<p><b>5:</b> "If a digit isn't clearly legible, ask" (6 to 7). A check in code: new number at least as large as the old one, and at most 200 more (7 to 9). Photo twice the size (9 to 10).</p>
<p><b>6:</b> Alone: reading. With a yes: entering, in one go for all plots. Never: anything with money.</p>
<p><b>7:</b> 3 cents per photo. Karin needed four hours each spring, now it's 40 minutes.</p>
<p><b>8:</b> Karin, on 1 March, with 12 of 64 plots. I read every run. Karin compares ten by hand. Switching off: delete the key, the paper list is still there.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
