window.LESSONS.push({
  id: 'capstone-card',
  title: 'Did the loyalty card work?',
  summary: 'A causal study without an experiment, with its weak points stated.',
  sections: [
    {
      heading: 'The brief',
      html: `
<p>Rosa: "In spring we introduced the new loyalty card in all shops. Whoever has one spends much more. So let us get everybody to take one!" Nobody drew lots. Those who wanted a card took one, all of them in month 7.</p>
<p><code>card_spring.csv</code> has 2,000 customers × 12 months: <code>customer</code>, <code>moved</code> (1 = moved house in the last months), <code>distance_km</code> (to the shop), <code>card</code> (1 = took the card in month 7), <code>month</code>, <code>spend</code> (dollars in the month).</p>
`
    },
    {
      heading: 'Your route',
      html: `
<ol><li><b>Name the comparison that Rosa makes</b>, and why it misleads.</li><li><b>Difference in differences</b> (Lesson 18.5): is the result better? And does it pass a placebo test?</li><li><b>Find the weak point:</b> which customers were already growing, and also took the card more often?</li><li><b>Repair it</b>, and estimate again, with an interval.</li><li><b>Attack your own result:</b> how strong would a hidden cause have to be? (Lesson 18.9)</li><li><b>Write</b> what you know, and what you don't.</li></ol>
`
    },
    {
      heading: 'The assumption behind everything',
      html: `
<p>The difference in differences says: without the card, both groups would have <b>changed</b> in the same way. They needn't have been equal, only parallel. You can never see this directly. But you can check whether they were parallel <b>before</b>. If not, look for the reason.</p>
`,
      tip: 'With such studies, the most important sentence of the report is: "This is only true if ..."'
    }
  ],
  exercises: [
    {
      id: 'capstone-card-1',
      title: 'Part 1: three comparisons and a placebo',
      instructions: `<ol><li><code>D</code>: a Series: per month, the mean of <code>spend</code> with card minus without card. Draw it with a line at 6.5.</li><li><code>rosa</code>: <code>D</code> in month 12. <code>already</code>: the mean of <code>D</code> in months 1 to 3, long before the card.</li><li><code>did</code>: mean of <code>D</code> in months 7 to 12 minus mean of <code>D</code> in months 1 to 6.</li><li><code>placebo</code>: only the time before the card: mean of <code>D</code> in months 4 to 6 minus mean in months 1 to 3. Without problems, this would be close to 0.</li><li><code>growth</code>: a Series for the customers <b>without</b> a card: how much did the mean spending rise from months 1–3 to months 4–6 more if ... Index <code>moved</code>: <code>moved</code> = 1 compared with 0. Index <code>far</code>: <code>distance_km</code> > 6 compared with the others.</li><li><code>culprit</code>: <code>"moved"</code> or <code>"far"</code>: which of them was growing already <b>and</b> has clearly more card holders?</li></ol>`,
      kind: 'nb',
      data: ['card_spring'],
      cells: [`import numpy as np, pandas as pd, matplotlib.pyplot as plt
c = pd.read_csv("data/card_spring.csv")
c.head(3)`, ``],
      goals: [
      { t: 'The gap per month', py: `w_ = c.groupby(["month", "card"]).spend.mean().unstack(); w_ = w_[1] - w_[0]; assert near(D.tolist(), w_.tolist()) and len(figs) >= 1 and near(rosa, w_[12]) and near(already, w_.loc[1:3].mean()), "<code>groupby([\\"month\\", \\"card\\"])[\\"spend\\"].mean().unstack()</code>"` },
      { t: 'Difference in differences, and the placebo', py: `assert near(did, D.loc[7:12].mean() - D.loc[1:6].mean()) and near(placebo, D.loc[4:6].mean() - D.loc[1:3].mean()) and placebo > .3, "With <code>.loc[7:12]</code>, both ends are included"` },
      { t: 'Who was growing?', py: `u_ = c[(c.card == 0) & (c.month <= 6)]; g_ = lambda z: (lambda t: (t[True] - t[False])[1] - (t[True] - t[False])[0])(u_.assign(z=z.loc[u_.index].astype(int), late=u_.month > 3).groupby(["z", "late"]).spend.mean().unstack()); assert near(growth["moved"], g_(c.moved)) and near(growth["far"], g_(c.distance_km > 6)), "(late − early) for the one group minus (late − early) for the other"` },
      { t: 'The weak point', py: `assert culprit == "moved", "Compare the share of card holders as well: <code>c.groupby(\\"moved\\")[\\"card\\"].mean()</code>"` }
    ],
      hint: '<code>t = u.groupby([z, u["month"] &gt; 3])["spend"].mean().unstack()</code>',
      solution: `# %%
import numpy as np, pandas as pd, matplotlib.pyplot as plt
c = pd.read_csv("data/card_spring.csv")
# %%
m = c.groupby(["month", "card"])["spend"].mean().unstack()
D = m[1] - m[0]
fig, ax = plt.subplots(figsize=(7, 3))
ax.plot(D, marker="o"); ax.axvline(6.5, color="brown", linestyle="--"); ax.set_ylim(0); ax.set_xlabel("month"); ax.set_ylabel("$ more with card")
rosa, already = D[12], D.loc[1:3].mean()
did = D.loc[7:12].mean() - D.loc[1:6].mean()
placebo = D.loc[4:6].mean() - D.loc[1:3].mean()
u = c[(c["card"] == 0) & (c["month"] <= 6)]
def more_growth(z):
    t = u.groupby([z[u.index].astype(int).rename("z"), u["month"] > 3])["spend"].mean().unstack()
    rise = t[True] - t[False]
    return rise[1] - rise[0]

growth = pd.Series({"moved": more_growth(c["moved"]), "far": more_growth(c["distance_km"] > 6)})
culprit = "moved"
print(np.round([rosa, already, did, placebo], 2), growth.round(2).to_dict())
c.groupby("moved")["card"].mean().round(2).to_dict()`
    },
    {
      id: 'capstone-card-2',
      title: 'Part 2: repair it, and attack it',
      instructions: `<p>Customers who have just moved were buying more every month anyway, and took the card more often. So compare only like with like: within <code>moved</code> = 0 and within <code>moved</code> = 1.</p>
<ol><li><code>P</code>: one row per customer: <code>moved</code>, <code>card</code>, <code>early</code> (mean of <code>spend</code> in months 1–3), <code>mid</code> (4–6), <code>after</code> (7–12), <code>before</code> (1–6).</li><li><code>within(t, a, b)</code>: for each value of <code>moved</code>: (mean of <code>a</code> − <code>b</code> with card) − (mean of <code>a</code> − <code>b</code> without card). Then the mean of the two, weighted with how many <b>card holders</b> are in each group.</li><li><code>main</code> = <code>within(P, "after", "before")</code>. <code>placebo</code> = <code>within(P, "mid", "early")</code>: is it closer to 0 now?</li><li><code>ci</code>: a bootstrap interval for <code>main</code>: draw customers (500 repetitions, seed 0; quantiles 2.5% and 97.5%).</li><li><code>hidden</code>: suppose there is another unknown cause that makes the card holders grow by g dollars <b>per month</b> more. Between "before" and "after" lie 6 months on average, so it would fake 6 · g. How large would g have to be to explain <code>main</code> completely?</li><li><code>worth</code>: the card costs $1.10 per customer and month, and the margin is 40% of the spending. The profit per card holder and <b>year</b> for <code>main</code>, and for both ends of <code>ci</code>: a list of three numbers, smallest first.</li></ol>`,
      kind: 'nb',
      data: ['card_spring'],
      cells: [`import numpy as np, pandas as pd
c = pd.read_csv("data/card_spring.csv")`, ``],
      goals: [
      { t: 'One row per customer', py: `z_ = c[c.customer == 5]; assert len(P) == 2000 and near(P["after"].iloc[4], z_[z_.month >= 7].spend.mean()) and near(P["early"].iloc[4], z_[z_.month <= 3].spend.mean()) and near(P["before"].iloc[4], z_[z_.month <= 6].spend.mean()), "For each period: filter, group by customer, mean"` },
      { t: 'Like with like', py: `d_ = P.assign(d=P["after"] - P["before"]).groupby(["moved", "card"]).d.mean().unstack(); n_ = P[P.card == 1].moved.value_counts(normalize=True).sort_index(); assert near(main, ((d_[1] - d_[0]) * n_).sum()) and near(placebo, within(P, "mid", "early")) and abs(placebo) < .6, "Weights: the share of the card holders in each group"` },
      { t: 'How exact?', py: `assert len(ci) == 2 and ci[0] < main < ci[1] and .6 < ci[1] - ci[0] < 1.6, "<code>P.iloc[rng.integers(0, len(P), len(P))]</code>"` },
      { t: 'A hidden cause, and the money', py: `assert near(hidden, main / 6) and near(list(worth), [12 * (.4 * k - 1.1) for k in (ci[0], main, ci[1])], .01), "12 · (0.40 · effect − 1.10)"` }
    ],
      hint: '<code>def period(low, high): return c[c["month"].between(low, high)].groupby("customer")["spend"].mean()</code>',
      solution: `# %%
import numpy as np, pandas as pd
c = pd.read_csv("data/card_spring.csv")
# %%
def period(low, high):
    return c[c["month"].between(low, high)].groupby("customer")["spend"].mean()

P = c.groupby("customer")[["moved", "card"]].first().assign(early=period(1, 3), mid=period(4, 6), before=period(1, 6), after=period(7, 12))
def within(t, a, b):
    m = (t[a] - t[b]).groupby([t["moved"], t["card"]]).mean().unstack()
    share = t.loc[t["card"] == 1, "moved"].value_counts(normalize=True)
    return ((m[1] - m[0]) * share).sum()

main, placebo = within(P, "after", "before"), within(P, "mid", "early")
rng = np.random.default_rng(0)
ci = tuple(np.quantile([within(P.iloc[rng.integers(0, len(P), len(P))], "after", "before") for _ in range(500)], [0.025, 0.975]))
hidden = main / 6
worth = [12 * (0.40 * k - 1.10) for k in (ci[0], main, ci[1])]
print(np.round([main, placebo, *ci, hidden], 2), np.round(worth, 1))`
    }
  ],
  quiz: [
    { q: 'Card holders already spent more before there was a card. What does this show?', options: ['The card works backwards', 'These are different people: the simple comparison mixes selection and effect', 'The data are wrong', 'Nothing'], answer: 1, explain: 'Selection isn\'t an effect.' },
    { q: 'The placebo test before the card isn\'t zero. What does this tell you?', options: ['The card worked before it existed', 'The groups weren\'t developing in parallel, so the difference in differences would be wrong', 'The data are too few', 'The effect is larger than thought'], answer: 1, explain: 'Look for the reason, and compare like with like.' },
    { q: 'How could you find out for certain whether the card works?', options: ['With a larger model', 'By inviting a random half and comparing all invited with all not invited', 'By asking card holders whether they like it', 'By waiting another year'], answer: 1, explain: 'Chance makes the groups comparable.' }
  ],
  project:
  {
    id: 'capstone-card-p',
    title: 'Part 3: the report for Rosa',
    instructions: `<p>Rosa believes the card brings $13 a month. Write the report, with your numbers.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What the simple comparison shows, and why it is too large |', placeholder: '', rows: 4 }, { label: 'Your estimate with a range', placeholder: 'In dollars per month and per year', rows: 4 }, { label: '"This is only true if ..."', placeholder: 'The assumption in plain words', rows: 4 }, { label: 'What speaks for it, what against it', placeholder: 'Placebo, people who moved, a hidden cause', rows: 4 }, { label: 'The recommendation, and how we could know it for sure |', placeholder: '', rows: 4 }],
    checklist: ['The simple comparison is explained without technical terms', 'The estimate has a range', 'The assumption is named openly', 'There is a suggestion for a real test'],
    model: `<p><b>The card probably brings about $3 a month per customer, not $13.</b></p>
<p><b>Why less than it looks:</b> those who took the card already spent much more than the others at a time when there was no card. They are simply keener customers. The card can't be credited with this.</p>
<p><b>Estimate:</b> we compared how the spending of card holders <b>changed</b> with the change of those without a card. At first this gave too much, too: people who have just moved buy more every month anyway, and they took the card more often. Comparing only like with like, about $3 a month remains.</p>
<p><b>This is only true if</b> the card holders would have developed like similar customers without a card. In favour: in the months before the card, both groups run in parallel once we take the move into account. Against: there may be another reason that we don't know. It would have to make card holders grow by about 50 cents more every month, for no visible reason. That is about half as strong as moving house.</p>
<p><b>Recommendation:</b> keep the card, but don't spend money on pushing it on people. It costs $1.10 a month and brings $1.20 to $1.30 of margin: about $2 a year is left, perhaps nothing. To know for sure, we invite a random half of the customers without a card and compare everybody invited with everybody not invited.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
