window.LESSONS.push({
  id: 'unit',
  title: 'What gets assigned?',
  summary: 'Person, visit, shop or week, and counting the right unit.',
  sections: [
    {
      heading: 'The unit',
      html: `
<p>The <b>unit of assignment</b> is what the coin is tossed for: a plant, a tray, a visitor, a visit, a shop, a week. Three questions help you to choose:</p>
<ol><li><b>Would a change be noticed?</b> If a visitor sees the old price today and the new one tomorrow, they will be cross. Then assign the person, not the visit.</li><li><b>Does one unit influence another?</b> Two plants in the same tray share the water. Then assign the tray.</li><li><b>What can you control?</b> A shop can only have one window display. Then assign the shop, or the week.</li></ol>
`
    },
    {
      heading: 'Count what you assigned',
      html: `
<p>This is the most expensive rule in the chapter: <b>the sample size is the number of assigned units</b>, not the number of measurements. If you give two trays a different feed and measure 50 plants in each, you have n = 1 per group. Not 50.</p>
<div class="ds-slot" data-i="0"></div>
<p>This mistake is called <b>pseudoreplication</b>. The remedy: one number per unit (the mean of the tray), and test these. Or a mixed model (Lesson 17.4).</p>
`,
      examples: [
        { caption: 'Two trays, 50 plants each, no effect at all', kind: 'cell', lang: 'python', code: `import numpy as np
from scipy import stats
rng = np.random.default_rng(3)

def false_alarm(trays, plants):
    a = rng.normal(0, 2, (trays, 1)) + rng.normal(0, 4, (trays, plants))      # every tray has its own luck
    b = rng.normal(0, 2, (trays, 1)) + rng.normal(0, 4, (trays, plants))
    each = stats.ttest_ind(a.ravel(), b.ravel()).pvalue < 0.05
    mean = stats.ttest_ind(a.mean(axis=1), b.mean(axis=1)).pvalue < 0.05 if trays > 1 else False
    return each, mean

for trays in [1, 5, 10]:
    r = np.mean([false_alarm(trays, 50) for _ in range(1500)], axis=0)
    print(f"{trays:>2} trays per group: false alarms by plant {r[0]:.0%}, by tray {r[1]:.0%}" + ("  (1 tray: no test is possible)" if trays == 1 else ""))`, out: [{"k":"text","v":" 1 trays per group: false alarms by plant 58%, by tray 0%  (1 tray: no test is possible)\n 5 trays per group: false alarms by plant 55%, by tray 5%\n10 trays per group: false alarms by plant 55%, by tray 5%\n"}] }
      ]
    },
    {
      heading: 'How much does a crowd cost?',
      html: `
<p>If you have to assign groups, each further plant in the same tray brings less and less. The <b>design effect</b> says by how much: 1 + (m − 1) · ρ, with m plants per tray and ρ (the <b>intraclass correlation</b>), the share of the scatter that comes from the trays.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: '50 plants in a tray, 20% of the scatter comes from the tray', kind: 'cell', lang: 'python', code: `m, rho = 50, 0.2
deff = 1 + (m - 1) * rho
print(f"design effect {deff:.1f}: 50 plants are worth as much as {m / deff:.1f} independent ones")`, out: [{"k":"text","v":"design effect 10.8: 50 plants are worth as much as 4.6 independent ones\n"}] }
      ],
      tip: 'Rather more trays with few plants each than a few trays with many. The tenth plant in a tray hardly tells you anything new, but the tenth tray does.'
    }
  ],
  exercises: [
    {
      id: 'unit-1',
      title: 'What is a class worth?',
      instructions: `<p>In <code>pupils</code>, 16 school classes each grew beans: <code>klass</code>, <code>method</code> (assigned per class), <code>height</code>.</p>
<ol><li><code>p_wrong</code>: the p-value of a t-test (Welch) with all pupils.</li><li><code>means</code>: a table with one row per class: <code>klass</code>, <code>method</code>, <code>height</code> (mean).</li><li><code>p_right</code>: the p-value of a Welch test with the class means.</li><li><code>rho</code>: the share of the scatter between classes. Within each method, <code>between</code> = variance of the class means (mean of both methods), <code>within</code> = mean of the variances within the classes. With m = 24: <code>rho = (between − within/m) / (between − within/m + within)</code>.</li><li><code>worth</code>: how many independent pupils one class of 24 is worth.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(143); _m = _r.permutation(["light", "dark"] * 8); _b = _r.normal(0, 2.4, 16)
pupils = _p.DataFrame([(k + 1, _m[k], round(float(24 + _b[k] + (1.1 if _m[k] == "light" else 0) + _r.normal(0, 3.5)), 1)) for k in range(16) for _ in range(24)], columns=["klass", "method", "height"])`,
      cells: [`import numpy as np, pandas as pd
from scipy import stats
pupils.groupby("method")["height"].agg(["mean", "size"])`, ``],
      goals: [
      { t: 'The wrong test', py: `a_ = [g.height for _, g in pupils.groupby("method")]; assert near(p_wrong, stats.ttest_ind(*a_, equal_var=False).pvalue), "<code>stats.ttest_ind(a, b, equal_var=False)</code> with all rows."` },
      { t: 'One row per class', py: `k = pupils.groupby(["klass", "method"], as_index=False).height.mean(); assert len(means) == 16 and near(sorted(means["height"]), sorted(k.height)), "<code>groupby([\\"klass\\", \\"method\\"], as_index=False)[\\"height\\"].mean()</code>"` },
      { t: 'The right test', py: `k = pupils.groupby(["klass", "method"], as_index=False).height.mean(); a_ = [g.height for _, g in k.groupby("method")]; assert near(p_right, stats.ttest_ind(*a_, equal_var=False).pvalue), "The same test with 8 class means per method."` },
      { t: 'Rho and the worth', py: `k = pupils.groupby(["klass", "method"], as_index=False).height.mean(); B = k.groupby("method").height.var().mean(); W = pupils.groupby("klass").height.var().mean(); r_ = (B - W / 24) / (B - W / 24 + W); assert near(rho, r_, .002) and near(worth, 24 / (1 + 23 * r_), .02), "worth = 24 / (1 + 23 · rho)"` }
    ],
      hint: '<code>between = means.groupby("method")["height"].var().mean()</code>',
      solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
# %%
def welch(d):
    a, b = [g["height"] for _, g in d.groupby("method")]
    return stats.ttest_ind(a, b, equal_var=False).pvalue

p_wrong = welch(pupils)
means = pupils.groupby(["klass", "method"], as_index=False)["height"].mean()
p_right = welch(means)
between = means.groupby("method")["height"].var().mean()
within = pupils.groupby("klass")["height"].var().mean()
real = between - within / 24
rho = real / (real + within)
worth = 24 / (1 + 23 * rho)
p_wrong, p_right, rho, worth`
    },
    {
      id: 'unit-2',
      title: 'New music in the shop',
      instructions: `<p>Three shops, one quarter of a year. Does calm music increase sales? What do you assign?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Each customer: with headphones or without.', why: 'Then you are testing headphones.' },
      { text: 'One shop with music, two without.', why: 'n = 1. The shop also differs in its location, staff and size.' },
      { text: 'Each week in each shop, drawn by lot: music or not.', why: 'Yes. This gives 39 units, and each shop is compared with itself.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Two greenhouses, 500 plants each, one with a new lamp. How large is n per group?', options: ['500', '1,000', '1', '2'], answer: 2, explain: 'The lamp was assigned to greenhouses.' },
    { q: 'When should you assign persons rather than visits?', options: ['Always', 'When people would notice that the version changes, or when the effect lasts longer than one visit', 'When there are few visitors', 'Never'], answer: 1, explain: 'Whoever sees two prices in a day won\'t trust either.' },
    { q: 'ρ = 0. What does it mean for trays?', options: ['The trays are all different', 'The trays make no difference, the plants count in full', 'There are no plants', 'The test is impossible'], answer: 1, explain: 'Then the design effect is 1.' }
  ],
  project:
  {
    id: 'unit-p',
    title: 'Few large or many small?',
    instructions: `<p>You can look after 240 plants at most. The trays may hold 4, 8, 12, 24 or 60 plants. The tray scatter is sd 2, the plant scatter sd 4, and the true effect 2 cm.</p>
<ol><li>A function <code>power(m, sims=400)</code>: 240 / m trays, half of them with the effect; simulate; one mean per tray; Welch test; the share with p < 0.05.</li><li><code>P</code>: a dictionary {m: power} for the five sizes.</li><li><code>eff</code>: a dictionary {m: how many independent plants the 240 are worth}: 240 / (1 + (m − 1)·ρ) with ρ = 2² / (2² + 4²).</li><li>A chart of the power against m.</li><li><code>advice</code>: a sentence to Juno, who would like four trays with 60 plants because there is less watering to do.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(9)`, ``, `advice = ""`],
    goals: [
    { t: 'The function', py: `assert 0.6 < power(4) < 0.87 and power(60) < .25, "<code>t = 240 // m // 2</code> trays per group. Tray luck: <code>rng.normal(0, 2, (t, 1))</code>."` },
    { t: 'Five sizes', py: `assert set(P) == {4, 8, 12, 24, 60} and P[4] > P[24] > P[60], "Many small trays should win."` },
    { t: 'The true worth', py: `assert all(near(eff[m], 240 / (1 + (m - 1) * .2)) for m in (4, 8, 12, 24, 60)), "ρ = 4 / 20 = 0.2"` },
    { t: 'Chart and advice', py: `assert any(any(len(l.get_ydata()) >= 5 for l in a.lines) or len(a.patches) >= 5 for a in axes) and len(advice) > 50, "What do four trays cost Juno in power?"` }
  ],
    hint: 'With arrays of the shape (sims, t, m) you save the loop: <code>x.mean(axis=2)</code>, then <code>ttest_ind(..., axis=1)</code>.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
from scipy import stats
rng = np.random.default_rng(9)
# %%
def power(m, sims=400):
    t = 240 // m // 2
    def group(effect):
        x = rng.normal(0, 2, (sims, t, 1)) + rng.normal(0, 4, (sims, t, m)) + effect
        return x.mean(axis=2)
    p = stats.ttest_ind(group(0), group(2), axis=1, equal_var=False).pvalue
    return (p < 0.05).mean()

sizes = [4, 8, 12, 24, 60]
P = {m: power(m) for m in sizes}
eff = {m: 240 / (1 + (m - 1) * 0.2) for m in sizes}
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(sizes, list(P.values()), marker="o")
ax.set_xlabel("plants per tray"); ax.set_ylabel("power"); ax.set_ylim(0, 1)
P, eff
# %%
advice = f"With four trays of 60 we would find the effect in only {P[60]:.0%} of all cases, with 60 trays of four in {P[4]:.0%}. The extra watering is worth it."`
  }
});
