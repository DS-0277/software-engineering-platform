window.LESSONS.push({
  id: 'comparing-survival',
  title: 'Comparing survival',
  summary: 'Cox regression and hazard ratios.',
  sections: [
    {
      heading: 'The risk at this moment',
      html: `
<p>The <b>hazard</b> is the risk of leaving <b>right now</b>, for someone who is still here. <b>Cox regression</b> compares hazards: how many times as high is the risk of one group compared with the other? It doesn't have to know how the risk itself moves over the months.</p>
<p><code>e^b</code> is the <b>hazard ratio</b>. 1 = no difference, 0.7 = at every moment 30% less risk, 2 = twice the risk.</p>
<div class="ds-slot" data-i="0"></div>
<p>Read it: "On the yearly plan, the risk of leaving is at every moment about 45% lower. With a welcome call it is about 30% lower, on the same plan."</p>
`,
      examples: [
        { caption: 'Plan and welcome call together', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
t = pd.read_csv("data/subscriptions_time.csv")
fit = smf.phreg("months ~ C(plan) + welcome_call", t, status=t["ended"]).fit()
T = pd.DataFrame(np.exp(np.c_[fit.params, fit.conf_int()]), index=fit.model.exog_names, columns=["HR", "low", "high"])
print(T.round(2))`, out: [{"k":"text","v":"                     HR   low  high\nC(plan)[T.yearly]  0.55  0.44  0.69\nwelcome_call       0.70  0.56  0.87\n"}] }
      ]
    },
    {
      heading: 'What it doesn\'t mean',
      html: `
<ul><li><b>Not</b> "30% fewer leave". In the long run perhaps nearly everybody leaves, only later. Always show the curves with it, or the share after 12 months.</li><li><b>Not</b> "they stay 30% longer".</li><li>And not yet a cause: who got the call? If it wasn't decided by lot, Chapter 18 applies.</li></ul>
`
    },
    {
      heading: 'The assumption: the same ratio all the time',
      html: `
<p>Cox assumes that the ratio stays about the same over the months (<b>proportional hazards</b>). A simple check: calculate it once for the early and once for the late months.</p>
<div class="ds-slot" data-i="0"></div>
<p>Similar values, given how uncertain each half is. If the curves crossed, one single number would hide the most important thing.</p>
`,
      examples: [
        { caption: 'Early and late', kind: 'cell', lang: 'python', code: `early = t.assign(ended=np.where(t["months"] > 6, 0, t["ended"]), months=t["months"].clip(upper=6))
late = t[t["months"] > 6]
for name, d in [("up to month 6", early), ("after month 6", late)]:
    m = smf.phreg("months ~ C(plan) + welcome_call", d, status=d["ended"]).fit()
    print(f"{name}:  yearly {np.exp(m.params[0]):.2f},  welcome call {np.exp(m.params[1]):.2f}")`, out: [{"k":"text","v":"up to month 6:  yearly 0.52,  welcome call 0.74\nafter month 6:  yearly 0.58,  welcome call 0.67\n"}] }
      ]
    },
    {
      heading: 'A trap: time that nobody could die in',
      html: `
<p>"Customers who used a voucher in their first year stay 9 months longer." Of course: to be able to use a voucher, you have to <b>still be here</b>. Those who left in the second month never had the chance. This is <b>immortal time bias</b>. Only use what is known at the <b>start</b>, or let the clock start for everyone at the same later moment.</p>
`,
      tip: 'Compare from a fixed moment: "Of all those who are still here after 3 months: who has used a voucher by then, and how do both groups continue?"'
    }
  ],
  exercises: [
    {
      id: 'comparing-survival-1',
      title: 'What keeps them?',
      instructions: `<ol><li><code>fit</code>: a Cox model with <code>welcome_call</code> only for the <b>monthly</b> plan. <code>hr</code>: the hazard ratio.</li><li><code>ci</code>: its 95% interval.</li><li><code>alive</code>: for the monthly plan, the share still here after 12 months without and with a call (Kaplan-Meier, a list with two values).</li><li><code>per_100</code>: how many more of 100 monthly customers are still here after a year with a call?</li><li><code>yearly_hr</code>: the same hazard ratio for the yearly plan.</li><li><code>wrong</code>: the difference in the mean <code>months</code> with and without a call, only among those who <b>left</b> (all plans). It hides the effect almost completely.</li></ol>`,
      kind: 'nb',
      data: ['subscriptions_time'],
      cells: [`import numpy as np, pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
t = pd.read_csv("data/subscriptions_time.csv")
mo = t[t["plan"] == "monthly"]`, ``],
      goals: [
      { t: 'The hazard ratio', py: `m = smf.phreg("months ~ welcome_call", t[t.plan == "monthly"], status=t[t.plan == "monthly"].ended).fit(); assert near(hr, np.exp(m.params[0]), 1e-3) and near(list(ci), np.exp(m.conf_int()[0]).tolist(), 1e-3), "<code>smf.phreg(\\"months ~ welcome_call\\", mo, status=mo[\\"ended\\"])</code>, then <code>np.exp</code>"` },
      { t: 'After a year', py: `v_ = []
for q in (0, 1):
    e_ = t[(t.plan == "monthly") & (t.welcome_call == q)]; k = sm.SurvfuncRight(e_.months, e_.ended); v_.append(float(k.surv_prob[k.surv_times <= 12][-1]))
assert near(list(alive), v_) and near(per_100, 100 * (v_[1] - v_[0]), .01), "Two curves, each read off at 12 months"` },
      { t: 'The yearly plan', py: `y_ = t[t.plan == "yearly"]; assert near(yearly_hr, np.exp(smf.phreg("months ~ welcome_call", y_, status=y_.ended).fit().params[0]), 1e-3), "The same with the other part of the table"` },
      { t: 'The wrong way', py: `q = t[t.ended == 1].groupby("welcome_call").months.mean(); assert near(wrong, q[1] - q[0]), "Only rows with <code>ended == 1</code>"` }
    ],
      hint: '<code>fit.params[0]</code> and <code>fit.conf_int()[0]</code> are logarithms.',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
t = pd.read_csv("data/subscriptions_time.csv")
mo = t[t["plan"] == "monthly"]
# %%
def cox(d):
    return smf.phreg("months ~ welcome_call", d, status=d["ended"]).fit()
def after(d, m):
    k = sm.SurvfuncRight(d["months"], d["ended"])
    return float(k.surv_prob[k.surv_times <= m][-1])

fit = cox(mo)
hr, ci = np.exp(fit.params[0]), np.exp(fit.conf_int()[0])
alive = [after(mo[mo["welcome_call"] == c], 12) for c in [0, 1]]
per_100 = 100 * (alive[1] - alive[0])
yearly_hr = np.exp(cox(t[t["plan"] == "yearly"]).params[0])
left = t[t["ended"] == 1].groupby("welcome_call")["months"].mean()
wrong = left[1] - left[0]
hr, ci, alive, per_100, yearly_hr, wrong`
    },
    {
      id: 'comparing-survival-2',
      title: 'Prize winners live longer',
      instructions: `<p>"Gardeners who won a prize lived 4 years longer than those who didn't." What is suspicious about this?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Prizes surely make people healthy.', why: 'Perhaps a little. But first look at the calculation.' },
      { text: 'Those who died early couldn\'t win a prize any more.', why: 'Yes, immortal time: until the prize, every winner was alive for certain.' },
      { text: 'Four years isn\'t statistically significant.', why: 'The text doesn\'t say anything about that. And the problem would remain with a million people.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'The hazard ratio is 0.7. What does this mean?', options: ['70% stay', 'Customers stay 30% longer', 'At each moment the risk of leaving is 30% lower', '30% fewer customers leave in total'], answer: 2, explain: 'The hazard is the risk right now, for those who are still here.' },
    { q: 'The two survival curves cross. What about a single hazard ratio?', options: ['It is simply 1', 'It hides what matters: first one group is better, then the other', 'It is still right', 'You need more data'], answer: 1, explain: 'The assumption of a constant ratio is broken.' },
    { q: 'Why isn\'t "used a voucher at some point" a fair group?', options: ['Vouchers are expensive', 'To be in it, you must have stayed long enough', 'There are too few vouchers', 'It is a yes or no column'], answer: 1, explain: 'Immortal time bias.' }
  ],
  project:
  {
    id: 'comparing-survival-p',
    title: 'Immortal vouchers',
    instructions: `<p><code>v</code> holds 1,500 customers who all started on the same day: <code>months</code> (until they left, at most 24), <code>ended</code>, <code>voucher_month</code> (when they used a voucher, otherwise empty). <b>The voucher has no effect whatsoever.</b> It was simulated that way.</p>
<ol><li><code>used</code>: 1 if <code>voucher_month</code> isn't empty, otherwise 0 (a new column in <code>v</code>).</li><li><code>wrong</code>: the hazard ratio of <code>used</code> in a Cox model from the first day.</li><li><code>L</code>: the customers with <code>months &gt; 6</code>, the clock restarted at month 6 (<code>months - 6</code>), and <code>used6</code>: 1 if they used a voucher <b>up to and including month 6</b>.</li><li><code>right</code>: the hazard ratio of <code>used6</code> in <code>L</code>, with <code>ci</code> as its 95% interval.</li><li><code>lesson</code>: explain to Ida in one sentence why the first number is wrong.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1762); _l = _r.exponential(13, 1500); _vm = _r.uniform(0, 26, 1500); _mo = _n.minimum(_l, 24).round(1).clip(.1); v = _p.DataFrame({"customer": range(1, 1501), "months": _mo, "ended": (_l <= 24).astype(int), "voucher_month": _n.where(_vm < _mo, _vm.round(1), _n.nan)})`,
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
v.head(3)`, ``, `lesson = ""`],
    goals: [
    { t: 'Used or not', py: `assert v["used"].tolist() == v.voucher_month.notna().astype(int).tolist(), "<code>v[\\"voucher_month\\"].notna().astype(int)</code>"` },
    { t: 'The wrong number', py: `assert near(wrong, np.exp(smf.phreg("months ~ used", v, status=v.ended).fit().params[0]), 1e-3) and wrong < .7, "It looks as if vouchers kept people."` },
    { t: 'A new start at month 6', py: `assert len(L) == (v.months > 6).sum() and near(L["months"].sum(), (v[v.months > 6].months - 6).sum()) and L["used6"].sum() == ((v.months > 6) & (v.voucher_month <= 6)).sum(), "Filter first, then subtract 6. <code>(L[\\"voucher_month\\"] <= 6).astype(int)</code>"` },
    { t: 'The fair number', py: `q = v[v.months > 6].assign(months=lambda x: x.months - 6, u=lambda x: (x.voucher_month <= 6).astype(int)); m = smf.phreg("months ~ u", q, status=q.ended).fit(); assert near(right, np.exp(m.params[0]), 1e-3) and ci[0] < 1 < ci[1], "Now 1 lies in the interval, as it should."` },
    { t: 'The lesson', py: `assert len(lesson) > 60, "What did somebody have to do before they could use a voucher in month 15?"` }
  ],
    hint: '<code>L = v[v["months"] &gt; 6].copy()</code>',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
v["used"] = v["voucher_month"].notna().astype(int)
wrong = np.exp(smf.phreg("months ~ used", v, status=v["ended"]).fit().params[0])
L = v[v["months"] > 6].copy()
L["months"] = L["months"] - 6
L["used6"] = (L["voucher_month"] <= 6).astype(int)
m = smf.phreg("months ~ used6", L, status=L["ended"]).fit()
right, ci = np.exp(m.params[0]), np.exp(m.conf_int()[0])
wrong, right, ci
# %%
lesson = "Whoever leaves early has no time to use a voucher, so the voucher group only contains people who had already stayed for a while."`
  }
});
