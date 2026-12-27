window.LESSONS.push({
  id: 'experiment-cases',
  title: 'Experiment and product cases',
  summary: '"The test is flat. What now?", step by step.',
  sections: [
    {
      heading: 'The case interview',
      html: `
<p>"Our app has 2 million users. Would you introduce this button?" There is no solution in a drawer. They watch <b>how</b> you think. A frame that carries you through most cases:</p>
<ol><li><b>Clarify:</b> What is the goal? For whom? What happens today?</li><li><b>Measure:</b> one main metric, two or three guardrails (what must not get worse).</li><li><b>Design:</b> who is assigned, how, how many, how long?</li><li><b>Trouble:</b> what could go wrong? (Friends influence each other, novelty, only some see it.)</li><li><b>Decide:</b> what do you do if it comes out positive, negative, flat?</li></ol>
`
    },
    {
      heading: '"The test is flat. What now?"',
      html: `
<p>"Not significant" isn't an answer. Go through it in order:</p>
<ol><li><b>Is the test sound?</b> Split, logging, did the new version arrive at all?</li><li><b>How wide is the interval?</b> From −0.1 to +0.1: there is really nothing there. From −3 to +4: we know nothing.</li><li><b>Was the smallest effect that matters excluded?</b> Then you may stop with a good conscience.</li><li><b>Do the planned segments cancel each other out?</b> Only the ones named in advance.</li><li><b>What do we learn?</b> Perhaps the assumption behind it was wrong, and this helps the next idea.</li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Two flat tests, two meanings', kind: 'cell', lang: 'python', code: `import numpy as np
def interval(p1, p2, n):
    d, se = p2 - p1, np.sqrt(p1 * (1 - p1) / n + p2 * (1 - p2) / n)
    return f"{100 * d:+.2f} points, from {100 * (d - 1.96 * se):+.2f} to {100 * (d + 1.96 * se):+.2f}"
print("400,000 per group:", interval(0.0800, 0.0803, 400_000))
print("  1,500 per group:", interval(0.0800, 0.0833, 1_500))`, out: [{"k":"text","v":"400,000 per group: +0.03 points, from -0.09 to +0.15\n  1,500 per group: +0.33 points, from -1.63 to +2.29\n"}] }
      ]
    },
    {
      heading: 'Numbers from the head',
      html: `
<p>Have a few rules of thumb ready. For 80% power at 5%: <b>n per group ≈ 16 · p(1 − p) / d²</b> for shares, and 16 · sd² / d² for means. With p = 10% and a smallest effect of 1 point: 16 · 0.09 / 0.0001 = 14,400 per group.</p>
`,
      tip: 'Think aloud, and say what you assume: "I assume that a visitor always sees the same version. Is that right?"'
    }
  ],
  exercises: [
    {
      id: 'experiment-cases-1',
      title: 'On the back of an envelope',
      instructions: `<p>Write small helpers that you could also do in your head, and use them on a case: a shop with 6,000 visitors a day, 8% buy, average order $34 with a standard deviation of $21.</p>
<ol><li><code>n_share(p, d)</code>: 16 · p(1 − p) / d², rounded up. <code>n_mean(sd, d)</code>: 16 · sd² / d², rounded up.</li><li><code>days</code>: how many whole days does a test last that is to find an increase of 0.5 points, if <b>all</b> visitors take part (half and half)? Then round up to whole weeks: <code>weeks</code>.</li><li><code>half</code>: how many times more visitors do you need if the smallest effect is to be half as large?</li><li><code>money</code>: what does +0.5 points bring in a year in revenue (365 days, $34 per order)?</li><li><code>flat(low, high, smallest)</code>: returns <code>"nothing there"</code> if the whole interval lies between −smallest and +smallest, <code>"works"</code> if low > 0, <code>"harms"</code> if high < 0, otherwise <code>"we don't know"</code>. Check in this order: works, harms, nothing there. But: an interval that lies completely between 0 and +smallest: also <code>"nothing there"</code> (too small to matter).</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
visitors, p, order, sd = 6000, 0.08, 34, 21`, ``],
      goals: [
      { t: 'Two rules of thumb', py: `assert n_share(.1, .01) == 14400 and n_mean(20, 2) == 1600, "<code>int(np.ceil(round(x, 6)))</code>, because of decimal places"` },
      { t: 'How long?', py: `assert days == int(np.ceil(2 * n_share(.08, .005) / 6000)) and weeks == int(np.ceil(days / 7)), "Two groups"` },
      { t: 'Half the effect, and the money', py: `assert half == 4 and near(money, 6000 * .005 * 34 * 365, 1), "d is squared in the formula"` },
      { t: 'Reading a flat test', py: `assert [flat(.2, .9, .5), flat(-.9, -.2, .5), flat(-.1, .1, .5), flat(-3, 4, .5), flat(.1, .4, .5)] == ["works", "harms", "nothing there", "we don't know", "nothing there"], "Begin with the case \\"too small to matter\\""` }
    ],
      hint: 'In <code>flat</code>, first check <code>-smallest &lt; low and high &lt; smallest</code>.',
      solution: `# %%
import numpy as np
visitors, p, order, sd = 6000, 0.08, 34, 21
# %%
def n_share(p, d):
    return int(np.ceil(round(16 * p * (1 - p) / d ** 2, 6)))
def n_mean(sd, d):
    return int(np.ceil(round(16 * sd ** 2 / d ** 2, 6)))

days = int(np.ceil(2 * n_share(p, 0.005) / visitors))
weeks = int(np.ceil(days / 7))
half = n_share(p, 0.0025) / n_share(p, 0.005)
money = visitors * 0.005 * order * 365
def flat(low, high, smallest):
    if -smallest < low and high < smallest:
        return "nothing there"
    if low > 0:
        return "works"
    if high < 0:
        return "harms"
    return "we don't know"

n_share(p, 0.005), days, weeks, half, money`
    },
    {
      id: 'experiment-cases-2',
      title: 'Main metric or guardrail?',
      instructions: `<p>The case: a new page for the plant box, in order to get more subscribers.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Main metric', 'Guardrail', 'Neither'],
      items: [
      { text: 'Share of the visitors who subscribe and are still there after 60 days', bucket: 'Main metric', why: 'This is what it\'s about.' },
      { text: 'Loading time of the page', bucket: 'Guardrail', why: 'Must not get worse.' },
      { text: 'Calls to customer service', bucket: 'Guardrail', why: 'Confusion shows here first.' },
      { text: 'Single orders per visitor', bucket: 'Guardrail', why: 'The box should not only replace them.' },
      { text: 'Clicks on the picture', bucket: 'Neither', why: 'Interesting, but nobody decides on this.' },
      { text: 'Number of visitors today', bucket: 'Neither', why: 'The page doesn\'t change it.' }
    ]
    }
  ],
  quiz: [
    { q: 'A test is flat, the interval goes from −3 to +4 points. What do you say?', options: ['The change has no effect', 'We don\'t know yet: useful and harmful effects would both fit', 'It works a little', 'The test was faulty'], answer: 1, explain: 'A wide interval is not proof of "nothing".' },
    { q: 'What is a guardrail metric for?', options: ['To have more numbers', 'To notice if something important gets worse, although the main metric rises', 'To replace the main metric', 'To shorten the test'], answer: 1, explain: 'For example loading time or cancellations.' },
    { q: 'You want to find half the effect. How many more visitors do you need, roughly?', options: ['Twice as many', 'Half as many', 'Four times as many', 'The same number'], answer: 2, explain: 'The effect is squared.' }
  ],
  project:
  {
    id: 'experiment-cases-p',
    title: 'A case on paper',
    instructions: `<p>Take 25 minutes. The case: "A food delivery app wants to show how long the kitchen is waiting at the moment. Should it?"</p>`,
    kind: 'decision',
    prompts: [{ label: 'Clarify: what is the goal, what could be the harm? |', placeholder: '', rows: 4 }, { label: 'Metrics: one main, three guardrails |', placeholder: '', rows: 4 }, { label: 'Design: what is assigned, and why not simply users?', placeholder: 'Restaurants and drivers are shared', rows: 4 }, { label: 'Size and duration, roughly |', placeholder: '', rows: 4 }, { label: 'What do you do if it is flat? If it is positive, but restaurants complain? |', placeholder: '', rows: 4 }],
    checklist: ['One main metric, defined with a period', 'The spillover between users is recognised', 'There is a plan for each of the possible results'],
    model: `<p><b>Clarify:</b> The aim is probably fewer annoyed customers, not more orders today. Harm: people avoid full kitchens, small restaurants lose orders.</p>
<p><b>Main metric:</b> share of customers who order again within 28 days. <b>Guardrails:</b> orders per week, share of orders cancelled, revenue of the smallest quarter of the restaurants.</p>
<p><b>Design:</b> If half of the users see the waiting time and avoid full kitchens, the kitchens get emptier for the others too. The groups influence each other. So I'd assign <b>city areas by week</b>: every area switches between "with" and "without" by lot, several times.</p>
<p><b>Size:</b> With 40 areas and 8 weeks I have 320 area-weeks. The spread between them decides, so I'd first look at old data. Shorter than four weeks makes no sense, since the metric needs 28 days.</p>
<p><b>Results:</b> Flat with a narrow interval: don't introduce it, less work. Flat with a wide one: longer, or measure more precisely with the values from before. Positive, but the small restaurants lose: show it only from 40 minutes of waiting on, and test this version.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
