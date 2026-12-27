window.LESSONS.push({
  id: 'causes-fix-it',
  title: 'Fix-it set: five causal claims',
  summary: 'Five causal claims to test.',
  sections: [
    {
      heading: 'Six questions for every "because"',
      html: `
<ol><li>What is the treatment, and compared with <b>what</b>?</li><li>Who decided who gets it?</li><li>What did the groups look like <b>before</b>?</li><li>Is there a column in the model that only came <b>after</b> it?</li><li>Is anybody missing: those who left, didn't answer, went bankrupt?</li><li>How strong would a hidden cause have to be?</li></ol>
`,
      tip: 'In each ticket there is a table and a finished, wrong evaluation. Repair the code. The number usually changes a lot.'
    }
  ],
  exercises: [
    {
      id: 'causes-fix-it-1',
      title: 'Ticket 1: the diligent newsletter',
      instructions: `<p>"Newsletter readers buy $9 more a month. Let's send it to everyone!" The model compares readers with everybody else. The table <code>n1</code> also has <code>spend_before</code>.</p>
<p>Repair <code>effect</code>: compare people with the same spend before.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(18101); _k = _r.normal(0, 1, 2500); _b = 35 + 11 * _k + _r.normal(0, 3, 2500); _c = (_r.random(2500) < 1 / (1 + _n.exp(-.9 * _k))).astype(int); n1 = _p.DataFrame({"reads": _c, "spend_before": _b.round(2), "spend": (4 + .9 * _b + 1.5 * _c + _r.normal(0, 6, 2500)).round(2)})`,
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
n1.groupby("reads").mean().round(1)`, `effect = smf.ols("spend ~ reads", n1).fit().params["reads"]
effect`],
      goals: [
      { t: 'The same spend before', py: `assert near(effect, smf.ols("spend ~ reads + spend_before", n1).fit().params["reads"], 1e-5), "Put <code>spend_before</code> into the model."` }
    ],
      hint: 'The readers already spent more before. Look at the first cell.',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
# %%
effect = smf.ols("spend ~ reads + spend_before", n1).fit().params["reads"]
effect`
    },
    {
      id: 'causes-fix-it-2',
      title: 'Ticket 2: the delivery that doesn\'t help',
      instructions: `<p>"Fast delivery has no effect on satisfaction, once you adjust for everything." The table <code>n2</code>: <code>fast</code> (assigned by lot!), <code>waiting_days</code>, <code>rain</code> and <code>score</code>.</p>
<p><code>waiting_days</code> is <b>how</b> fast delivery works. Repair <code>effect</code>.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(18102); _f = _r.integers(0, 2, 1800); _ra = _r.integers(0, 2, 1800); _w = 5 - 2.6 * _f + .8 * _ra + _r.normal(0, .8, 1800); n2 = _p.DataFrame({"fast": _f, "waiting_days": _w.round(1), "rain": _ra, "score": (9 - .55 * _w - .3 * _ra + _r.normal(0, 1.1, 1800)).round(1)})`,
      cells: [`import pandas as pd
import statsmodels.formula.api as smf
n2.head(3)`, `effect = smf.ols("score ~ fast + waiting_days + rain", n2).fit().params["fast"]
effect`],
      goals: [
      { t: 'Without the step in between', py: `assert near(effect, smf.ols("score ~ fast + rain", n2).fit().params["fast"], 1e-5) or near(effect, smf.ols("score ~ fast", n2).fit().params["fast"], 1e-5), "Take <code>waiting_days</code> out. <code>rain</code> may stay, it makes the interval narrower."` }
    ],
      hint: 'If you hold the waiting time still, what is left of fast delivery?',
      solution: `# %%
import pandas as pd
import statsmodels.formula.api as smf
# %%
effect = smf.ols("score ~ fast + rain", n2).fit().params["fast"]
effect`
    },
    {
      id: 'causes-fix-it-3',
      title: 'Ticket 3: the shops that survived',
      instructions: `<p>"Shops with a café grow by 8% a year, shops without only by 3%." The table <code>n3</code>: 400 shops, <code>cafe</code>, <code>closed</code> (1 = gave up), <code>growth</code> in % (for closed shops the last year before they gave up). The evaluation only looks at the shops that still exist.</p>
<p>Repair <code>gap</code> (difference in the mean growth of all shops), and add <code>closed_share</code>: the share of closed shops with and without a café (a Series, index <code>cafe</code>).</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(18103); _c = (_r.random(400) < .4).astype(int); _g = 2 + _r.normal(0, 1, 400) * _n.where(_c, 14, 5); n3 = _p.DataFrame({"cafe": _c, "growth": _g.round(1), "closed": (_g < -5).astype(int)})`,
      cells: [`import pandas as pd
n3.head(3)`, `alive = n3[n3["closed"] == 0]
m = alive.groupby("cafe")["growth"].mean()
gap = m[1] - m[0]
gap`],
      goals: [
      { t: 'All shops', py: `m_ = n3.groupby("cafe").growth.mean(); assert near(gap, m_[1] - m_[0]), "Don't filter by a consequence of bad growth."` },
      { t: 'Who gave up?', py: `assert near([closed_share[0], closed_share[1]], n3.groupby("cafe").closed.mean().tolist()), "<code>n3.groupby(\\"cafe\\")[\\"closed\\"].mean()</code>"` }
    ],
      hint: 'A café is a risk: some grow a lot, many give up. If you only look at the living, you only see the winners.',
      solution: `# %%
import pandas as pd
# %%
m = n3.groupby("cafe")["growth"].mean()
gap = m[1] - m[0]
closed_share = n3.groupby("cafe")["closed"].mean()
print(closed_share.round(2).to_dict())
gap`
    },
    {
      id: 'causes-fix-it-4',
      title: 'Ticket 4: the worst weeks',
      instructions: `<p>"After our coaching, the ten weakest shops improved by 15 points!" The ten weakest of 60 shops in May got a coach. The table <code>n4</code>: <code>shop</code>, <code>may</code>, <code>june</code>, <code>coached</code>.</p>
<p>Whoever is at the very bottom had bad luck, too, and improves without any help (<b>regression to the mean</b>). Repair <code>effect</code>: compare with the shops that were ranked 11 to 20 from below in May (<code>next10</code>), and take the difference of the changes.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(18104); _q = _r.normal(70, 5, 60); _m = _q + _r.normal(0, 9, 60); n4 = _p.DataFrame({"shop": range(1, 61), "may": _m.round(1)}); n4["coached"] = (n4.may.rank() <= 10).astype(int); n4["june"] = (_q + _r.normal(0, 9, 60) + 1 * n4.coached).round(1)`,
      cells: [`import pandas as pd
n4.sort_values("may").head(3)`, `c = n4[n4["coached"] == 1]
effect = (c["june"] - c["may"]).mean()
effect`],
      goals: [
      { t: 'The next ten', py: `s_ = n4.sort_values("may").iloc[10:20]; assert sorted(next10["shop"]) == sorted(s_["shop"]), "<code>n4.sort_values(\\"may\\").iloc[10:20]</code>"` },
      { t: 'The difference of the changes', py: `s_ = n4.sort_values("may"); a_, b_ = s_.iloc[:10], s_.iloc[10:20]; assert near(effect, (a_.june - a_.may).mean() - (b_.june - b_.may).mean()), "Change of the coached ones minus change of the next ten"` }
    ],
      hint: 'Even this isn\'t perfect: rank 1 to 10 had more bad luck than rank 11 to 20. A draw among the weakest 20 would be fair.',
      solution: `# %%
import pandas as pd
# %%
s = n4.sort_values("may")
c, next10 = s.iloc[:10], s.iloc[10:20]
effect = (c["june"] - c["may"]).mean() - (next10["june"] - next10["may"]).mean()
effect`
    }
  ],
  quiz: [
    { q: '"The weakest ten improved after the coaching." What would they have done without it?', options: ['Become even weaker', 'Improved as well, because bad luck rarely repeats itself', 'Stayed the same', 'Closed'], answer: 1, explain: 'Regression to the mean.' },
    { q: 'Which of these must never be adjusted for?', options: ['The spend in the year before', 'The distance to the shop', 'The step through which the treatment works', 'The season'], answer: 2, explain: 'Otherwise you subtract the effect itself.' },
    { q: 'You find no effect after adjusting, and the interval is wide. What do you write?', options: ['"It has no effect"', '"The data doesn\'t show an effect, but doesn\'t rule out a small one either"', '"The study failed"', '"The effect is exactly zero"'], answer: 1, explain: 'And a suggestion for how to find out.' }
  ],
  project:
  {
    id: 'causes-fix-it-p',
    title: 'Ticket 5: the opinion for the board',
    instructions: `<p>"Shops with the new till system have 17% fewer complaints. We recommend it for all 80 shops." Nobody drew lots: the regional manager chose. The table <code>n5</code>: <code>shop</code>, <code>new_till</code>, <code>size</code> (m²), <code>staff_years</code> (mean experience of the staff), <code>complaints_before</code>, <code>complaints</code> (both per 1,000 customers).</p>
<ol><li><code>simple</code>: the difference in the mean <code>complaints</code> in percent of the shops without the new till.</li><li><code>B</code>: the balance: the standardised difference of <code>size</code>, <code>staff_years</code> and <code>complaints_before</code> (Series; difference of the means / root of the mean of both variances).</li><li><code>effect</code>: the coefficient of <code>new_till</code> with all three columns. <code>ci</code>: its 95% interval.</li><li><code>placebo</code>: the coefficient of <code>new_till</code> in <code>complaints_before ~ new_till + size + staff_years</code>.</li><li><code>opinion</code>: at most five sentences for the board: what the data shows, what it doesn't, and what you suggest.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(18105); _e = _r.normal(6, 2, 80).clip(1); _s = _r.normal(240, 60, 80); _nt = (_r.random(80) < 1 / (1 + _n.exp(-.8 * (_e - 6)))).astype(int); _cb = 34 - 1.9 * _e + .01 * _s + _r.normal(0, 2, 80); n5 = _p.DataFrame({"shop": range(1, 81), "new_till": _nt, "size": _s.round(0), "staff_years": _e.round(1), "complaints_before": _cb.round(1), "complaints": (2 + .92 * _cb - .1 * _nt + _r.normal(0, 1.8, 80)).round(1)})`,
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
n5.head(3)`, ``, `opinion = ""`],
    goals: [
    { t: 'The claim', py: `m_ = n5.groupby("new_till").complaints.mean(); assert near(simple, 100 * (m_[1] / m_[0] - 1), .01), "100 · (with / without − 1)"` },
    { t: 'The balance', py: `a_, b_ = n5[n5.new_till == 1], n5[n5.new_till == 0]; assert near([B[c] for c in ("size", "staff_years", "complaints_before")], [(a_[c].mean() - b_[c].mean()) / ((a_[c].var() + b_[c].var()) / 2) ** .5 for c in ("size", "staff_years", "complaints_before")], .001), "(mean with − mean without) / √((variance with + variance without) / 2)"` },
    { t: 'A fairer comparison', py: `k = smf.ols("complaints ~ new_till + size + staff_years + complaints_before", n5).fit(); assert near(effect, k.params["new_till"], 1e-4) and near(list(ci), k.conf_int().loc["new_till"].tolist(), 1e-3), "<code>fit.conf_int().loc[\\"new_till\\"]</code>"` },
    { t: 'The placebo', py: `assert near(placebo, smf.ols("complaints_before ~ new_till + size + staff_years", n5).fit().params["new_till"], 1e-4), "The complaints from before the new till"` },
    { t: 'The opinion', py: `assert len(opinion) > 200 and any(c.isdigit() for c in opinion), "Claim, reason for doubt, what remains, suggestion."` }
  ],
    hint: 'Which shops did the manager choose? Look at <code>staff_years</code> in the balance.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
a, b = n5[n5["new_till"] == 1], n5[n5["new_till"] == 0]
simple = 100 * (a["complaints"].mean() / b["complaints"].mean() - 1)
B = pd.Series({c: (a[c].mean() - b[c].mean()) / np.sqrt((a[c].var() + b[c].var()) / 2)
               for c in ["size", "staff_years", "complaints_before"]})
fit = smf.ols("complaints ~ new_till + size + staff_years + complaints_before", n5).fit()
effect, ci = fit.params["new_till"], fit.conf_int().loc["new_till"].tolist()
placebo = smf.ols("complaints_before ~ new_till + size + staff_years", n5).fit().params["new_till"]
print(round(simple, 1), round(effect, 2), np.round(ci, 2), round(placebo, 2))
B.round(2)
# %%
opinion = f"Shops with the new till do have {abs(simple):.0f}% fewer complaints. But they had fewer complaints before as well, because the manager chose shops with more experienced staff. If we compare similar shops, the difference is {effect:.1f} complaints per 1,000 customers, with a range from {ci[0]:.1f} to {ci[1]:.1f}: the data does not show an effect, and does not rule out a small one. We suggest giving the next 20 tills to shops chosen by lot, and deciding after three months."`
  }
});
