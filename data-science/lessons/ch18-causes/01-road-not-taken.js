window.LESSONS.push({
  id: 'road-not-taken',
  title: 'The road not taken',
  summary: 'Potential outcomes, and what "effect" means.',
  sections: [
    {
      heading: 'One plant, two gardens',
      html: `
<p>Juno gave a tomato plant the new feed. It bears 5 kg. Was that because of the feed? To know it, you would have to see <b>the same plant in the same summer without feed</b>. This second plant doesn't exist.</p>
<p>For each case there are two <b>potential outcomes</b>: Y₁ (with) and Y₀ (without). The effect is Y₁ − Y₀. You only ever see one of the two.</p>
`
    },
    {
      heading: 'Whose effect?',
      html: `
<p>As a single effect can't be seen, we ask about averages:</p>
<div class="tbl"><table><tr><th>name</th><th>what it is</th></tr><tr><td><b>ATE</b></td><td>the mean effect if you compare "everyone with" and "everyone without"</td></tr><tr><td><b>ATT</b></td><td>the mean effect only among those who really <b>got</b> the treatment</td></tr></table></div>
<p>The two differ if the treatment went to those who benefit the most. "Was it worth it for our card holders?" asks for the ATT, "Should everyone get a card?" asks for the ATE.</p>
`
    },
    {
      heading: 'Why the simple comparison is wrong',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><b>Simple comparison = ATT + the difference that would have been there anyway.</b> This second part is the <b>selection bias</b>. When lots are drawn, it is zero on average. In this chapter, nobody has drawn lots. We have to find another way to get rid of it.</p>
`,
      examples: [
        { caption: 'We play a world in which we know both outcomes', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(181)
n = 10_000
keen = rng.normal(0, 1, n)
without = 30 + 8 * keen + rng.normal(0, 4, n)       # Y0: spend without a card
with_card = without + 5 + 1.5 * keen                # Y1: the card helps keen ones a little more
card = rng.random(n) < 1 / (1 + np.exp(-1.2 * keen))  # the keen ones take the card
seen = np.where(card, with_card, without)
print(f"ATE:                {(with_card - without).mean():.1f}")
print(f"ATT:                {(with_card - without)[card].mean():.1f}")
print(f"simple comparison:  {seen[card].mean() - seen[~card].mean():.1f}")
print(f"difference without any card: {without[card].mean() - without[~card].mean():.1f}")`, out: [{"k":"text","v":"ATE:                5.0\nATT:                5.7\nsimple comparison:  13.2\ndifference without any card: 7.5\n"}] }
      ],
      tip: 'Say it before you calculate: "What would have happened to <b>these</b> customers without the card, and who shows me that?"'
    }
  ],
  exercises: [
    {
      id: 'road-not-taken-1',
      title: 'Both worlds at once',
      instructions: `<p><code>P</code> holds 400 plants of a made-up world with <b>both</b> outcomes: <code>y0</code>, <code>y1</code>, and <code>fed</code> (1 = got the feed).</p>
<ol><li><code>P["seen"]</code>: what we could see in reality.</li><li><code>ate</code>, <code>att</code>: the two true effects.</li><li><code>naive</code>: the simple comparison of <code>seen</code>.</li><li><code>bias</code>: the difference in <code>y0</code> between the fed and the others. Check: <code>naive = att + bias</code>.</li><li><code>drawn</code>: draw lots 1,000 times instead (200 of 400 get the feed). A list with the 1,000 simple comparisons. <code>off</code>: the distance of their mean from <code>ate</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1811); _w = _r.normal(0, 1, 400); _y0 = 3.4 + .5 * _w + _r.normal(0, .5, 400); P = _p.DataFrame({"y0": _y0.round(2), "y1": (_y0 + .6 - .35 * _w).round(2), "fed": (_r.random(400) < 1 / (1 + _n.exp(1.6 * _w))).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(1)
P.head(3)`, ``],
      goals: [
      { t: 'What we see', py: `assert near(P["seen"].tolist(), np.where(P.fed == 1, P.y1, P.y0).tolist()), "<code>np.where(P[\\"fed\\"] == 1, P[\\"y1\\"], P[\\"y0\\"])</code>"` },
      { t: 'The true effects', py: `e_ = P.y1 - P.y0; assert near(ate, e_.mean()) and near(att, e_[P.fed == 1].mean()), "The mean of y1 − y0, once for all and once for the fed ones"` },
      { t: 'Taken apart', py: `assert near(bias, P[P.fed == 1].y0.mean() - P[P.fed == 0].y0.mean()) and near(naive, att + bias), "The bias only uses <code>y0</code>."` },
      { t: 'Lots', py: `assert len(drawn) == 1000 and abs(np.mean(drawn) - ate) < .02 and near(off, abs(np.mean(drawn) - ate), 1e-3), "<code>rng.permutation</code> of 200 ones and 200 zeros"` }
    ],
      hint: '<code>z = rng.permutation([1] * 200 + [0] * 200).astype(bool)</code>, then the mean of <code>y1[z]</code> minus the mean of <code>y0[~z]</code>',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(1)
# %%
P["seen"] = np.where(P["fed"] == 1, P["y1"], P["y0"])
e, f = P["y1"] - P["y0"], P["fed"] == 1
ate, att = e.mean(), e[f].mean()
naive = P.loc[f, "seen"].mean() - P.loc[~f, "seen"].mean()
bias = P.loc[f, "y0"].mean() - P.loc[~f, "y0"].mean()
y0, y1 = P["y0"].to_numpy(), P["y1"].to_numpy()
def draw():
    z = rng.permutation([1] * 200 + [0] * 200).astype(bool)
    return y1[z].mean() - y0[~z].mean()

drawn = [draw() for _ in range(1000)]
off = abs(np.mean(drawn) - ate)
print(f"ATE {ate:.2f}, ATT {att:.2f}, simple {naive:.2f} = {att:.2f} + {bias:.2f}, lots {np.mean(drawn):.2f}")`
    },
    {
      id: 'road-not-taken-2',
      title: 'What is the missing half?',
      instructions: `<p>Milo takes the new route on 20 days and needs 48 minutes on average. Before that he needed 55. Which outcome is missing, strictly speaking?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How long he needs on Sundays.', why: 'It has nothing to do with these 20 days.' },
      { text: 'The 55 minutes. He has them.', why: 'He measured them on <b>other</b> days.' },
      { text: 'How long the old route would have taken on those same 20 days.', why: 'Yes. Perhaps there was less traffic then. Everything in this chapter is about replacing this number well.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What is a potential outcome?', options: ['A forecast', 'What would happen with, or without, the treatment', 'The best possible result', 'The mean of the group'], answer: 1, explain: 'Two for each case, and one of them always stays invisible.' },
    { q: 'When do ATT and ATE differ?', options: ['Always', 'When the treated ones benefit more or less than the others', 'When the sample is small', 'Never'], answer: 1, explain: 'With an equal effect for everyone, both are the same.' },
    { q: 'Simple comparison = ATT + ...?', options: ['chance', 'ATE', 'the difference that would exist without any treatment', 'the number of cases'], answer: 2, explain: 'The selection bias.' }
  ],
  project:
  {
    id: 'road-not-taken-p',
    title: 'From claim to question',
    instructions: `<p>Take the sentence <b>"Customers with an account spend twice as much, so everyone should have to create an account."</b> Take it apart.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The treatment, and what "without" means exactly', placeholder: 'Creating an account, compared with ...', rows: 4 }, { label: 'The two potential outcomes of one customer', placeholder: 'What would they spend with, what without?', rows: 4 }, { label: 'ATE or ATT: what does the boss need for the decision?', placeholder: 'Everyone should have to ...', rows: 4 }, { label: 'Two reasons for a difference that would exist without any account', placeholder: 'Who creates an account?', rows: 4 }, { label: 'How would you find out with lots?', placeholder: 'Who gets what?', rows: 4 }],
    checklist: ['It is about the same customers in the same period.', 'The two reasons act before the account is created.'],
    model: `<p><b>Treatment:</b> the customer has to create an account at the checkout, instead of being able to order as a guest.</p>
<p><b>Potential outcomes:</b> what this one customer spends in the next 12 months if they must create an account, and what they spend in the same 12 months as a guest.</p>
<p><b>ATE.</b> The decision affects everybody, also those who don't want an account today. For the present account holders (ATT) nothing would change.</p>
<p><b>Differences anyway:</b> those who buy often create an account because it saves typing. And newcomers who are only looking don't create one.</p>
<p><b>With lots:</b> half of the new visitors must create an account, the other half can choose. We compare the spend per <b>visitor</b>, so that those who give up are counted, too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
