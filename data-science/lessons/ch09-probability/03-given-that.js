window.LESSONS.push({
  id: 'given-that',
  title: 'Given that',
  summary: 'Conditional probability, and why the order matters.',
  sections: [
    {
      heading: 'A smaller group',
      html: `
<p>P(A) asks: how frequent is A among <b>all</b>? P(A | B) asks: how frequent is A <b>among those with B</b>? The line is read as "given that". You leave out everybody without B, and count again.</p>
<div class="ds-slot" data-i="0"></div>
<p>The last two lines sound alike and are completely different. Among those on a phone, only a few buy. Among the buyers, nearly half are on a phone. <b>P(A | B) isn't P(B | A)</b>. Mixing these up is among the most frequent mistakes in newspapers, courts and meetings.</p>
`,
      examples: [
        { caption: 'In pandas: filter first, then the share', kind: 'cell', lang: 'python', code: `import pandas as pd
v = pd.read_csv("data/ab_checkout.csv")
print("P(buys)          ", v["bought"].mean().round(3))
print("P(buys | phone)  ", v.loc[v["device"] == "phone", "bought"].mean().round(3))
print("P(phone | buys)  ", (v.loc[v["bought"] == 1, "device"] == "phone").mean().round(3))`, out: [{"k":"text","v":"P(buys)           0.107\nP(buys | phone)   0.08\nP(phone | buys)   0.475\n"}] }
      ]
    },
    {
      heading: 'All at once: crosstab',
      html: `
<div class="ds-slot" data-i="0"></div>
<p><code>normalize="index"</code> gives P(column | row), and <code>"columns"</code> gives P(row | column). If you are unsure, look at which direction adds up to 1. That is your group.</p>
`,
      examples: [
        { caption: 'normalize decides what you divide by', kind: 'cell', lang: 'python', code: `import numpy as np
print(pd.crosstab(v["device"], v["bought"], normalize="index").round(3))     # each row adds up to 1
print()
print(pd.crosstab(v["device"], v["bought"], normalize="columns").round(3))   # each column adds up to 1`, out: [{"k":"text","v":"bought        0      1\ndevice                \ncomputer  0.845  0.155\nphone     0.920  0.080\n\nbought        0      1\ndevice                \ncomputer  0.344  0.525\nphone     0.656  0.475\n"}] }
      ]
    },
    {
      heading: '"And" for dependent events',
      html: `
<p>P(A and B) = P(B) × P(A | B). In words: first through one gate, then, <b>among those who got through</b>, through the next. A funnel is nothing else.</p>
<p>40% of visitors open a product page. Of those, 25% put something into the basket. Of those, 50% pay. Together: 0.4 × 0.25 × 0.5 = 5%.</p>
`,
      tip: 'In every sentence with a percentage, ask: <b>percent of what?</b> "60% of accidents happen close to home" sounds dangerous. But where do people drive most?'
    }
  ],
  exercises: [
    {
      id: 'given-that-1',
      title: 'Turn it around',
      instructions: `<p><code>v</code> holds the visitors of the checkout test.</p>
<ol><li><code>p_buy_new</code>: the share of buyers, given that they saw the <b>new</b> version.</li><li><code>p_new_buy</code>: the share of the new version among the <b>buyers</b>.</li><li><code>table</code>: a crosstab of <code>group</code> (rows) and <code>bought</code> (columns), in which each <b>row</b> adds up to 1.</li><li><code>funnel</code>: the probability that a random visitor is on a phone <b>and</b> buys, calculated as P(phone) × P(buys | phone).</li></ol>`,
      kind: 'nb',
      data: ['ab_checkout'],
      cells: [`import pandas as pd
v = pd.read_csv("data/ab_checkout.csv")
v.head(3)`, ``],
      goals: [
      { t: 'Buyers among the new version', py: `assert near(p_buy_new, v[v.group == "new"].bought.mean()), "Filter by <code>group == \\"new\\"</code> first, then the mean of <code>bought</code>."` },
      { t: 'New version among the buyers', py: `assert near(p_new_buy, (v[v.bought == 1].group == "new").mean()), "Now filter by the buyers first."` },
      { t: 'The table', py: `assert near(np.asarray(table), pd.crosstab(v.group, v.bought, normalize="index").values), "<code>pd.crosstab(..., normalize=\\"index\\")</code>"` },
      { t: 'Two gates', py: `assert near(funnel, ((v.device == "phone") & (v.bought == 1)).mean()) and "*" in src, "<code>p_phone * p_buy_given_phone</code>"` }
    ],
      hint: 'The filter always comes first. What stays is the "given".',
      solution: `# %%
import pandas as pd
v = pd.read_csv("data/ab_checkout.csv")
# %%
p_buy_new = v.loc[v["group"] == "new", "bought"].mean()
p_new_buy = (v.loc[v["bought"] == 1, "group"] == "new").mean()
table = pd.crosstab(v["group"], v["bought"], normalize="index")
phone = v["device"] == "phone"
funnel = phone.mean() * v.loc[phone, "bought"].mean()
p_buy_new, p_new_buy, funnel`
    },
    {
      id: 'given-that-2',
      title: 'The complaint',
      instructions: `<p>Of all plants that arrive broken, 80% were sent with the carrier Heron. Omar wants to dismiss Heron. What do you need to know first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'What share of all parcels Heron carries, or better: how many of Heron\'s parcels break, and how many of the others\'.', why: 'Yes. 80% is P(Heron | broken). You need P(broken | Heron).' },
      { text: 'How much Heron costs.', why: 'Important too, but it doesn\'t answer whether they break more.' },
      { text: 'Nothing, 80% is clear.', why: 'And if Heron carries 90% of all parcels?' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does P(A | B) mean?', options: ['A or B', 'A and B', 'The share of A among the cases with B', 'A divided by the number of all'], answer: 2, explain: 'Everything without B is left out.' },
    { q: 'In a crosstab, every row adds up to 1. What does it show?', options: ['P(column | row)', 'P(row | column)', 'P(row and column)', 'Counts'], answer: 0, explain: 'What adds up to 1 is the group you divide by.' },
    { q: '"90% of our loyal customers have the card." What does this say about whether the card makes people loyal?', options: ['That it works', 'Nothing yet. How many of the others have it?', 'That 90% of the card holders are loyal', 'That 10% are disloyal'], answer: 1, explain: 'Without the other group you have nothing to compare with.' }
  ],
  project:
  {
    id: 'given-that-p',
    title: 'Percent of what?',
    instructions: `<p>The survey of Rosa's customers contains several columns. A colleague writes: "<b>Most satisfied customers are over 55. So older people like us better.</b>"</p>
<p><code>s</code> holds <code>age</code> and <code>satisfied</code> (1 or 0).</p>
<ol><li><code>a</code>: P(over 55 | satisfied). Is the first sentence right?</li><li><code>b_old</code>, <code>b_young</code>: P(satisfied | over 55) and P(satisfied | 55 or under).</li><li><code>share_old</code>: how many of all are over 55?</li><li>A bar chart with the two shares from 2, with a title that is a whole sentence.</li><li><code>reply</code>: two sentences to the colleague.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(54); _a = _n.where(_r.random(900) < .68, _r.integers(56, 85, 900), _r.integers(18, 56, 900)); s = _p.DataFrame({"age": _a, "satisfied": (_r.random(900) < _n.where(_a > 55, .71, .79)).astype(int)})`,
    cells: [`import pandas as pd
import matplotlib.pyplot as plt
s.head(3)`, ``, `reply = ""`],
    goals: [
    { t: 'Over 55 among the satisfied', py: `assert near(a, (s[s.satisfied == 1].age > 55).mean()), "Filter by the satisfied, then the share over 55."` },
    { t: 'Satisfied among old and young', py: `assert near([b_old, b_young], [s[s.age > 55].satisfied.mean(), s[s.age <= 55].satisfied.mean()]), "Now filter by age."` },
    { t: 'The share of older people', py: `assert near(share_old, (s.age > 55).mean()), "<code>(s[\\"age\\"] > 55).mean()</code>"` },
    { t: 'A chart with a message', py: `assert any(len(x.patches) == 2 and len(x.get_title() + x.get_title(loc="left")) > 20 for x in axes), "Two bars and a whole sentence as the title."` },
    { t: 'The reply', py: `assert len(reply) > 60, "Percent of what?"` }
  ],
    hint: 'Most satisfied customers are over 55 because most <b>customers</b> are.',
    solution: `# %%
import pandas as pd
import matplotlib.pyplot as plt
old = s["age"] > 55
a = (s.loc[s["satisfied"] == 1, "age"] > 55).mean()
b_old, b_young = s.loc[old, "satisfied"].mean(), s.loc[~old, "satisfied"].mean()
share_old = old.mean()
fig, ax = plt.subplots(figsize=(5, 2.8))
bars = ax.bar(["55 or under", "over 55"], [b_young, b_old])
ax.bar_label(bars, fmt="{:.0%}")
ax.set_ylim(0, 1)
ax.set_title("Younger customers are satisfied a little more often");
# %%
reply = f"It is true that {a:.0%} of the satisfied are over 55, but so are {share_old:.0%} of all customers. Within the groups, {b_old:.0%} of the older and {b_young:.0%} of the younger ones are satisfied, so it is rather the other way round."`
  }
});
