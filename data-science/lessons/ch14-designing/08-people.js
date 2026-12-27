window.LESSONS.push({
  id: 'people',
  title: 'Testing on people',
  summary: 'Consent, harm and tests you should not run.',
  sections: [
    {
      heading: 'Plants don\'t mind',
      html: `
<p>A plant doesn't care which feed it gets. People do. An A/B test is an experiment on people, even if it is "only" about a button. Most of them are harmless. Some aren't.</p>
<p>Four questions before every test on people:</p>
<ol><li><b>Harm</b>: what is the worst thing that can happen to one person? And to the weakest of them?</li><li><b>Expectation</b>: would they be surprised or angry if they read about it in the newspaper?</li><li><b>Choice</b>: do they know about it, and can they say no?</li><li><b>Fairness</b>: does one group carry the risk and another the benefit?</li></ol>
`
    },
    {
      heading: 'When ordinary consent is enough, and when not',
      html: `
<p>The terms of use and the privacy notice usually cover a different button colour, order or wording. For the following you need more, namely real, informed consent or advice from a lawyer or an ethics board:</p>
<ul><li>health, money troubles, mood, children</li><li>prices that differ from person to person</li><li>withholding something that people need or have been promised</li><li>data that they gave for another purpose</li></ul>
<p>In the European Union, data protection law (GDPR) also applies to test data: you need a legal reason, only as much data as necessary, and a date for deletion.</p>
`
    },
    {
      heading: 'Protection built into the design',
      html: `
<div class="ds-slot" data-i="0"></div>
<ul><li><b>Ramp-up</b>: first 1%, then 5%, then 20%. A disaster only hits a few.</li><li><b>Stop rule for harm</b>, written down beforehand, with a person who is allowed to press the button.</li><li><b>Leave out</b> those for whom it could be dangerous.</li><li><b>Make good</b>: whoever got the worse version isn't left with the damage.</li></ul>
`,
      examples: [
        { caption: 'Start small, look for harm, then grow', kind: 'cell', lang: 'python', code: `steps = [(1, 500), (5, 2500), (20, 10000), (50, 25000)]       # share in percent, visitors per group
rate = 0.02                                                       # complaints normally: 2%
for share, n in steps:
    seen = 3.6 * (rate * (1 - rate) * 2 / n) ** 0.5               # one-sided 2.5%, power 95%
    print(f"{share:>2}% of the visitors, {n:>6,} per group: finds a rise in complaints of {100 * seen:.1f} points or more")`, out: [{"k":"text","v":" 1% of the visitors,    500 per group: finds a rise in complaints of 3.2 points or more\n 5% of the visitors,  2,500 per group: finds a rise in complaints of 1.4 points or more\n20% of the visitors, 10,000 per group: finds a rise in complaints of 0.7 points or more\n50% of the visitors, 25,000 per group: finds a rise in complaints of 0.5 points or more\n"}] }
      ],
      tip: '"Not testing" isn\'t automatically more ethical. Whoever introduces a change for everybody without a test is also experimenting, only without learning anything from it.'
    }
  ],
  exercises: [
    {
      id: 'people-1',
      title: 'The stop rule',
      instructions: `<p>A new checkout is being ramped up. <code>days</code> holds for each day <code>n_new</code>, <code>errors_new</code>, <code>n_old</code>, <code>errors_old</code> (payment errors). The rule in the plan: "Stop as soon as the 99% interval of the difference in the error rate (cumulative) lies entirely above 0."</p>
<ol><li><code>c</code>: the cumulative sums of all four columns (<code>cumsum</code>).</li><li>Columns <code>diff</code> and <code>low</code> in <code>c</code>: the difference in the error rate, and diff − 2.576 · standard error.</li><li><code>stop_day</code>: the first day (the <code>day</code> column) with <code>low &gt; 0</code>.</li><li><code>hit</code>: how many visitors of the new group had an error up to and including that day.</li><li><code>later</code>: how many would it have been by the end of the table?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1503); _s = _n.array([90, 90, 450, 450, 460, 1800, 1850, 1800, 4500, 4500]); days = _p.DataFrame({"day": range(1, 11), "n_new": _s, "errors_new": _r.binomial(_s, .034), "n_old": _s, "errors_old": _r.binomial(_s, .018)})`,
      cells: [`import numpy as np, pandas as pd
days`, ``],
      goals: [
      { t: 'Added up', py: `assert near(c["n_new"].tolist(), days.n_new.cumsum().tolist()) and near(c["errors_old"].tolist(), days.errors_old.cumsum().tolist()), "<code>days[cols].cumsum()</code>"` },
      { t: 'Difference and lower limit', py: `k = days.drop(columns="day").cumsum(); a_, b_ = k.errors_new / k.n_new, k.errors_old / k.n_old; assert near(c["diff"], a_ - b_) and near(c["low"], a_ - b_ - 2.576 * (a_ * (1 - a_) / k.n_new + b_ * (1 - b_) / k.n_old) ** .5), "√(p₁q₁/n₁ + p₂q₂/n₂)"` },
      { t: 'The day', py: `assert stop_day == int(days.day[(c["low"] > 0).to_numpy()].iloc[0]), "<code>days.loc[c[\\"low\\"] > 0, \\"day\\"].iloc[0]</code>"` },
      { t: 'How many people?', py: `assert hit == int(days.errors_new[days.day <= stop_day].sum()) and later == int(days.errors_new.sum()), "Sum of <code>errors_new</code> up to the stop day, and altogether."` }
    ],
      done: 'The stop rule spared most of the people the error, because the ramp-up kept the first groups small.',
      hint: '<code>c = days[["n_new", "errors_new", "n_old", "errors_old"]].cumsum()</code>',
      solution: `# %%
import numpy as np, pandas as pd
c = days[["n_new", "errors_new", "n_old", "errors_old"]].cumsum()
a, b = c["errors_new"] / c["n_new"], c["errors_old"] / c["n_old"]
c["diff"] = a - b
c["low"] = c["diff"] - 2.576 * np.sqrt(a * (1 - a) / c["n_new"] + b * (1 - b) / c["n_old"])
stop_day = int(days.loc[c["low"] > 0, "day"].iloc[0])
hit = int(days.loc[days["day"] <= stop_day, "errors_new"].sum())
later = int(days["errors_new"].sum())
print(stop_day, hit, later)
c.round(4)`
    },
    {
      id: 'people-2',
      title: 'Harmless, or a case for a second look?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Harmless', 'Second look'],
      items: [
      { text: 'Two orders of the product photos', bucket: 'Harmless', why: 'Nobody is harmed.' },
      { text: 'The newsletter on Tuesday or on Thursday', bucket: 'Harmless', why: 'They subscribed to it anyway.' },
      { text: 'Higher prices for people with an expensive phone', bucket: 'Second look', why: 'Unfair, and possibly illegal.' },
      { text: 'A sadder newsletter, to see whether people buy more to comfort themselves', bucket: 'Second look', why: 'Plays with their mood without their knowledge.' },
      { text: 'Leaving out the allergy warning in one group, to see if anyone notices', bucket: 'Second look', why: 'Can injure someone.' },
      { text: 'Hiding the "cancel subscription" link', bucket: 'Second look', why: 'Works against the people you are testing on.' }
    ]
    }
  ],
  quiz: [
    { q: 'Which question matters most in a test on people?', options: ['Is the button pretty enough?', 'What is the worst thing that can happen to one person?', 'How many clicks does it bring?', 'Is it legal in at least one country?'], answer: 1, explain: 'The average can look fine while a few are seriously harmed.' },
    { q: 'What does a ramp-up do?', options: ['It makes the result more precise', 'It keeps the number of people small who would be hit by a mistake', 'It saves the analysis', 'It replaces consent'], answer: 1, explain: 'First 1%, then more, as long as nothing alarming happens.' },
    { q: '"We just introduce it for everybody without a test, then it isn\'t an experiment." What do you say?', options: ['True, and therefore safer', 'It is still a change made to people, only nobody will notice whether it harms them', 'Tests are always unethical', 'Only doctors do experiments'], answer: 1, explain: 'The careful test is often the more considerate way.' }
  ],
  project:
  {
    id: 'people-p',
    title: 'An honest refusal',
    instructions: `<p>Omar asks: "Let's show half of the customers a wrong 'Only 2 left!' on the product page. If they buy more, we will do it everywhere." Write the answer: friendly, clear, and with a better idea.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What I like about the idea', placeholder: 'You want to know whether ...', rows: 4 }, { label: 'Why we won\'t test it like this', placeholder: 'It would ... because ...', rows: 4 }, { label: 'A better test for the same question', placeholder: 'We could ...', rows: 4 }, { label: 'What we would measure as a guardrail', placeholder: '...', rows: 4 }],
    checklist: ['The refusal names who would be harmed, and how', 'It doesn\'t only say "forbidden"', 'The better test answers Omar\'s real question', 'It remains friendly'],
    model: `<p><b>What I like about it:</b> You want to know whether customers buy sooner when they know that something is running out. That is a good question.</p>
<p><b>Why not like this:</b> The number would be made up. Whoever hurries because of it has been deceived by us, and wouldn't come back if they found out. In many countries, false scarcity is also illegal. Even if sales rose, we couldn't use the result.</p>
<p><b>A better test:</b> We show the <b>true</b> stock when there really are fewer than five left, for half of the visitors. This answers your question, and it helps the customers too.</p>
<p><b>Guardrail:</b> Returns and complaints. If people only buy in a hurry, more will be sent back.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
