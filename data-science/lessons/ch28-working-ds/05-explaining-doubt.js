window.LESSONS.push({
  id: 'explaining-doubt',
  title: 'Explaining doubt',
  summary: 'Chances, ranges and limits for people who want one number.',
  sections: [
    {
      heading: '"Just tell me the number"',
      html: `
<p>Tess has two minutes and wants to know: will the subscription box make a profit? You have an interval from −$4,000 to $19,000. If you say "about $7,500", you hide the most important thing: that it may be a loss. If you say "it depends", you don't help. The way in between:</p>
<ol><li><b>The answer first,</b> in one sentence: "Probably yes: in about 8 of 10 cases there is a profit."</li><li><b>The range,</b> in words that lead to a decision: "Between a loss of $4,000 and a gain of $19,000."</li><li><b>What it depends on:</b> "Mainly on how many stay after the third month."</li><li><b>What you suggest,</b> and when you will know more.</li></ol>
`
    },
    {
      heading: 'How to say chances',
      html: `
<ul><li><b>Frequencies instead of percentages:</b> "in 8 of 10 cases" is understood better than "p = 0.8".</li><li><b>Words are elastic.</b> For some, "probably" means 55%, for others 90%. Write the number beside it.</li><li><b>Both sides:</b> "20% leave" and "80% stay" feel different. Give both when it matters.</li><li><b>Absolute, not only relative:</b> "twice as many" can be 1 in 1,000 instead of 2 in 1,000.</li><li><b>No false precision:</b> $7,483.20 looks measured. "About $7,500" is more honest.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>Both sentences are true. Only the second one tells you whether you have to do something.</p>
`,
      examples: [
        { caption: 'What two notations do', kind: 'cell', lang: 'python', code: `before, after, n = 0.0010, 0.0020, 40_000
print(f"relative: +{after / before - 1:.0%}")
print(f"absolute: {before * n:.0f} instead of {after * n:.0f} of {n:,} parcels damaged, {1000 * (after - before):.0f} more per 1,000")`, out: [{"k":"text","v":"relative: +100%\nabsolute: 40 instead of 80 of 40,000 parcels damaged, 1 more per 1,000\n"}] }
      ]
    },
    {
      heading: 'What doesn\'t fit into the interval',
      html: `
<p>A confidence interval only contains <b>chance</b>. It doesn't contain: missing customers, a wrong question, a changed world. Say this separately: "This only holds if the autumn customers behave like the ones in spring."</p>
`
    },
    {
      heading: 'When you were wrong',
      html: `
<p>You will be wrong. Say so early, plainly, and with the consequence: "The number from Monday was too high: 212 visitors were counted twice. The result stays the same, the effect is smaller: 0.9 instead of 1.2 points. The corrected report is in the folder. We now check for duplicates automatically." Nobody loses trust because of such a message. They lose it if somebody else finds it.</p>
`,
      tip: 'Read your summary to somebody who knows nothing about it, and ask: "What would you do now?" If the answer surprises you, rewrite it.'
    }
  ],
  exercises: [
    {
      id: 'explaining-doubt-1',
      title: 'From numbers to a sentence',
      instructions: `<p><code>sim</code> contains 10,000 simulated yearly profits of a new plant box in dollars.</p>
<ol><li><code>p_loss</code>: the share of cases with a loss. <code>mid</code>: the median. <code>low</code>, <code>high</code>: the 10% and 90% quantile.</li><li><code>nice(x)</code>: a text for a dollar amount, rounded to two leading digits: 7483 becomes <code>"$7,500"</code>, −4210 becomes <code>"-$4,200"</code>, 0 becomes <code>"$0"</code>.</li><li><code>in_ten(p)</code>: a text: <code>"about 3 in 10"</code> for 0.28; below 0.05: <code>"fewer than 1 in 20"</code>; above 0.95: <code>"more than 19 in 20"</code>.</li><li><code>summary</code>: a text with at least two sentences that uses <code>in_ten(p_loss)</code>, <code>nice(mid)</code>, <code>nice(low)</code> and <code>nice(high)</code>.</li><li><code>dots</code>: draw a picture with 100 dots (10 × 10): the share with a loss in one colour, the others in another. (<code>ax.scatter</code>)</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
sim = _n.random.default_rng(2851).normal(7400, 9000, 10000)`,
      cells: [`import numpy as np, matplotlib.pyplot as plt
sim[:5].round(0)`, ``],
      goals: [
      { t: 'Four numbers', py: `assert near(p_loss, (sim < 0).mean()) and near(mid, np.median(sim)) and near([low, high], np.quantile(sim, [.1, .9]).tolist()), "<code>np.quantile(sim, [0.1, 0.9])</code>"` },
      { t: 'Rounded amounts', py: `assert nice(7483) == "$7,500" and nice(-4210) == "-$4,200" and nice(0) == "$0" and nice(18911) == "$19,000" and nice(86) == "$86", "<code>round(x, 1 - int(np.floor(np.log10(abs(x)))))</code>"` },
      { t: 'Frequencies', py: `assert in_ten(.28) == "about 3 in 10" and in_ten(.02) == "fewer than 1 in 20" and in_ten(.97) == "more than 19 in 20" and in_ten(.5) == "about 5 in 10", "<code>f\\"about {round(10 * p)} in 10\\"</code>"` },
      { t: 'A sentence and a picture', py: `assert all(t in summary for t in [in_ten(p_loss), nice(mid), nice(low), nice(high)]) and summary.count(".") >= 2 and len(figs) >= 1, "Use the two functions in an f-string"` }
    ],
      hint: '<code>sign = "-" if x &lt; 0 else ""</code>, then <code>f"{sign}${abs(r):,.0f}"</code>',
      solution: `# %%
import numpy as np, matplotlib.pyplot as plt
sim[:5].round(0)
# %%
p_loss = (sim < 0).mean()
low, mid, high = np.quantile(sim, [0.1, 0.5, 0.9])
def nice(x):
    if x == 0:
        return "$0"
    r = round(x, 1 - int(np.floor(np.log10(abs(x)))))
    return f"{'-' if x < 0 else ''}\${abs(r):,.0f}"
def in_ten(p):
    if p < 0.05:
        return "fewer than 1 in 20"
    if p > 0.95:
        return "more than 19 in 20"
    return f"about {round(10 * p)} in 10"

summary = f"The box will probably make a profit, most likely around {nice(mid)} a year. In {in_ten(p_loss)} cases it makes a loss. In 8 of 10 cases, the result lies between {nice(low)} and {nice(high)}."
fig, ax = plt.subplots(figsize=(3.4, 3.4))
k = round(100 * p_loss)
ax.scatter(np.arange(100) % 10, 9 - np.arange(100) // 10, s=120, c=["#b04a1c"] * k + ["#5f8f7a"] * (100 - k))
ax.set_axis_off(); ax.set_title(f"{k} of 100 cases: a loss")
summary`
    },
    {
      id: 'explaining-doubt-2',
      title: 'The boss wants one number',
      instructions: `<p>"No ranges, please. One number for the budget." What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Refuse', why: 'Then somebody else guesses.' },
      { text: '"Plan with $7,500. But keep a reserve of $4,000, since in 2 of 10 cases it becomes a loss"', why: 'Yes. One number for the plan, one for the risk.' },
      { text: 'Give the middle and keep quiet about the range', why: 'If it turns out badly, nobody was warned.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'How do you say a probability of 0.8 in a way that most people understand?', options: ['p = 0.8', '"In about 8 of 10 cases"', '"Very probably"', '"Significant"'], answer: 1, explain: 'Frequencies are concrete, words are elastic.' },
    { q: '"The risk has doubled." What is missing?', options: ['The p-value', 'From how much to how much, in absolute numbers', 'The name of the method', 'Nothing'], answer: 1, explain: 'From 1 to 2 in 1,000, or from 20 to 40 in 100?' },
    { q: 'You notice a mistake in your report from last week. What do you do?', options: ['Quietly exchange the file', 'Tell those concerned: what was wrong, what follows from it, what you have changed', 'Wait until somebody notices', 'Delete the report'], answer: 1, explain: 'Early, plainly, with the consequence.' }
  ],
  project:
  {
    id: 'explaining-doubt-p',
    title: 'Two minutes for Tess',
    instructions: `<p>Write the summary of an A/B test for Tess. The facts: a welcome voucher of 15% for half of 30,000 visitors. Orders: 8.3% instead of 7.7% (difference 0.6 points, 95% interval 0.0 to 1.2). Margin per visitor: $0.32 less (interval −0.55 to −0.09). For new customers, the effect on orders is larger.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The answer in one sentence', placeholder: 'Yes, no, or "yes, but"', rows: 4 }, { label: 'The two numbers with ranges, in words', placeholder: 'Frequencies, dollars per 1,000 visitors', rows: 4 }, { label: 'What the numbers can\'t say', placeholder: 'For example the long run', rows: 4 }, { label: 'Your suggestion, and what happens next |', placeholder: '', rows: 4 }],
    checklist: ['The answer is in the first sentence', 'The range is mentioned, without the word "significant"', 'The limit of the study is named', 'There is a concrete suggestion'],
    model: `<p><b>The voucher for everybody doesn't pay off.</b> It brings a few more orders, but costs more than it earns.</p>
<p>Of 1,000 visitors, about 83 order instead of 77, so 6 more. This number is uncertain: between 0 and 12 more would fit our data. At the same time, we earn about $320 less per 1,000 visitors (between $90 and $550 less).</p>
<p>We only watched for three weeks. Whether new customers come back more often later, and make up for the cost, we can't see from this.</p>
<p><b>Suggestion:</b> the voucher only for the first order. There the effect was strongest. We test this for four weeks from July on, and decide on the basis of the margin after 90 days.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
