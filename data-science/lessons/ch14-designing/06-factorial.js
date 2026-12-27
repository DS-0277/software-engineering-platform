window.LESSONS.push({
  id: 'factorial',
  title: 'Several factors at once',
  summary: 'Factorial designs and interactions.',
  sections: [
    {
      heading: 'One after the other is a waste',
      html: `
<p>Juno wants to know two things: does more water help? Does more light help? The usual way: first a trial with water, then one with light. The better way: <b>both at once</b>, in all four combinations.</p>
<div class="tbl"><table><tr><th></th><th>little light</th><th>much light</th></tr><tr><td><b>little water</b></td><td>10 plants</td><td>10 plants</td></tr><tr><td><b>much water</b></td><td>10 plants</td><td>10 plants</td></tr></table></div>
<p>To judge the water, all 40 plants count. To judge the light, all 40 count again. Two trials for the price of one. This is called a <b>2 × 2 factorial design</b>.</p>
`
    },
    {
      heading: 'And you see what goes together',
      html: `
<p>What if water only helps when there is enough light? Two separate trials would never find that. It is called an <b>interaction</b>: the effect of one factor depends on the other.</p>
`
    },
    {
      heading: 'Reading the regression',
      html: `
<p><code>cm ~ water * light</code> stands for three things: <code>water</code>, <code>light</code> and <code>water:light</code>.</p>
<div class="ds-slot" data-i="0"></div>
<ul><li><code>Intercept</code> 20: neither water nor light</li><li><code>water</code> 2: the effect of the water <b>with little light</b> (22 − 20)</li><li><code>light</code> 3: the effect of the light <b>with little water</b></li><li><code>water:light</code> 4: the extra. With much light, water brings 2 + 4 = 6.</li></ul>
<p>The most common mistake: reading the 2 as "the effect of water". With an interaction, there is no such single number.</p>
`,
      examples: [
        { caption: 'What do the numbers mean?', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.DataFrame({"water": [0, 0, 1, 1], "light": [0, 1, 0, 1], "cm": [20, 23, 22, 29]})
d = pd.concat([d] * 2)
print(smf.ols("cm ~ water * light", d).fit().params.round(1).to_string())`, out: [{"k":"text","v":"Intercept      20.0\nwater           2.0\nlight           3.0\nwater:light     4.0\n"}] }
      ]
    },
    {
      heading: 'The price',
      html: `
<p>An interaction is hard to find: to find one of the same size as a main effect, you need about <b>four times</b> as many plants. And with five factors in two levels each, there are 32 combinations.</p>
`,
      tip: 'On websites, several tests usually run at the same time on the same visitors. That is a large factorial design. It works well as long as the changes don\'t get in each other\'s way (blue text and a blue background).'
    }
  ],
  exercises: [
    {
      id: 'factorial-1',
      title: 'Feed and pot',
      instructions: `<p><code>t</code> holds a 2 × 2 trial: <code>feed</code> (0/1), <code>big_pot</code> (0/1), <code>kg</code>.</p>
<ol><li><code>cells</code>: the four means as a table (rows <code>feed</code>, columns <code>big_pot</code>).</li><li><code>in_small</code>, <code>in_big</code>: the effect of the feed in the small and in the big pot.</li><li><code>inter</code>: the difference of the two.</li><li><code>fit</code>: the regression with an interaction. <code>ci</code>: the 95% interval of the interaction (a pair).</li><li><code>advice</code>: <code>"always"</code>, <code>"only in big pots"</code> or <code>"never"</code>, if the feed pays off from 0.3 kg on.</li><li>A chart with two lines.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(149); t = _p.DataFrame([(f, b) for f in (0, 1) for b in (0, 1) for _ in range(25)], columns=["feed", "big_pot"]); t["kg"] = (2.4 + .05 * t.feed + .5 * t.big_pot + .75 * t.feed * t.big_pot + _r.normal(0, .5, 100)).round(2)`,
      cells: [`import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
t.head(3)`, ``],
      goals: [
      { t: 'Four means', py: `k = t.groupby(["feed", "big_pot"]).kg.mean().unstack(); assert near(cells.loc[1, 1], k.loc[1, 1]) and near(cells.loc[0, 1], k.loc[0, 1]), "<code>t.pivot_table(index=\\"feed\\", columns=\\"big_pot\\", values=\\"kg\\")</code>"` },
      { t: 'Two effects and their difference', py: `k = t.groupby(["feed", "big_pot"]).kg.mean().unstack(); assert near(in_small, k.loc[1, 0] - k.loc[0, 0]) and near(in_big, k.loc[1, 1] - k.loc[0, 1]) and near(inter, in_big - in_small), "Down each column: with feed − without."` },
      { t: 'The regression says the same', py: `assert near(fit.params["feed:big_pot"], inter, 1e-6) and near(list(ci), fit.conf_int().loc["feed:big_pot"].tolist()), "<code>smf.ols(\\"kg ~ feed * big_pot\\", t).fit()</code>"` },
      { t: 'The advice and the chart', py: `assert advice == "only in big pots" and any(len(a.lines) >= 2 for a in axes), "Compare both effects with 0.3 kg."` }
    ],
      hint: '<code>ci = fit.conf_int().loc["feed:big_pot"]</code>',
      solution: `# %%
import numpy as np, pandas as pd
import matplotlib.pyplot as plt
import statsmodels.formula.api as smf
cells = t.pivot_table(index="feed", columns="big_pot", values="kg")
in_small, in_big = cells.loc[1] - cells.loc[0]
inter = in_big - in_small
fit = smf.ols("kg ~ feed * big_pot", t).fit()
ci = tuple(fit.conf_int().loc["feed:big_pot"])
advice = "only in big pots"
fig, ax = plt.subplots(figsize=(5.4, 3))
for b, name in [(0, "small pot"), (1, "big pot")]:
    ax.plot(["no feed", "feed"], cells[b], marker="o", label=name)
ax.legend(); ax.set_ylabel("kg")
in_small, in_big, inter, ci`
    },
    {
      id: 'factorial-2',
      title: 'Both or each on its own?',
      instructions: `<p>A new photo raises orders by 5%, a new text by 4%, each tested on its own against the old page. What do you know about photo and text <b>together</b>?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'They bring 20%.', why: 'Then you would have multiplied the wrong numbers.' },
      { text: 'They bring 9%.', why: 'Only if there is no interaction, and nobody has checked that.' },
      { text: 'Not much. Only a trial with all four combinations shows it.', why: 'Yes. Together it might be 9%, 5% or even −2%.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a 2 × 2 design with 40 plants offer compared with two trials of 20?', options: ['Nothing', 'All 40 plants count for each factor, and you can see whether the factors influence each other', 'Half the work', 'No chance error'], answer: 1, explain: 'Two answers from the same plants.' },
    { q: 'In the regression <code>y ~ a * b</code>, the coefficient of <code>a</code> is 2 and that of <code>a:b</code> is 4. What does <code>a</code> bring when b = 1?', options: ['2', '4', '6', '8'], answer: 2, explain: '2 + 4. The coefficient of a alone holds only for b = 0.' },
    { q: 'The lines in the chart are parallel. What does it mean?', options: ['No interaction', 'No effect', 'A strong interaction', 'Too few data'], answer: 0, explain: 'Each factor brings the same, whatever the other one does.' }
  ],
  project:
  {
    id: 'factorial-p',
    title: 'Three factors in eight combinations',
    instructions: `<p>Rosa has three ideas for the plant box: <code>card</code> (a handwritten card), <code>gift</code> (a small gift) and <code>green</code> (green packaging). <code>box</code> holds 800 subscribers with all eight combinations and <code>again</code> (1 = ordered again).</p>
<ol><li><code>main</code>: a Series with the main effect of each factor: mean with minus mean without (over everything else).</li><li><code>se</code>: the approximate standard error of one main effect: √(p(1−p)·4/800), with p = the overall mean.</li><li><code>cost</code>: per box: card 0.40, gift 1.50, green 0.70. A repeat order is worth 12. <code>net</code>: a Series: main effect × 12 − cost.</li><li><code>keep</code>: a list of the factors with <code>net &gt; 0</code>.</li><li><code>best</code>: the combination (tuple of three 0/1) with the largest mean of <code>again</code>. How many customers stand behind it? (<code>best_n</code>)</li><li><code>warning</code>: a sentence: why do you trust <code>main</code> more than <code>best</code>?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p, itertools as _i
_r = _n.random.default_rng(1492); box = _p.DataFrame([c for c in _i.product((0, 1), repeat=3) for _ in range(100)], columns=["card", "gift", "green"]); box["again"] = (_r.random(800) < .38 + .13 * box.card + .06 * box.gift + .0 * box.green).astype(int)`,
    cells: [`import numpy as np, pandas as pd
box.head(3)`, ``, `warning = ""`],
    goals: [
    { t: 'Three main effects', py: `F_ = ["card", "gift", "green"]; K_ = {c: box[box[c] == 1].again.mean() - box[box[c] == 0].again.mean() for c in F_}; assert all(near(main[c], K_[c]) for c in F_), "For each factor, all 800 count: 400 with, 400 without."` },
    { t: 'The standard error', py: `p_ = box.again.mean(); assert near(se, (p_ * (1 - p_) * 4 / 800) ** .5), "√(p(1−p)·4/800)"` },
    { t: 'What pays off?', py: `C_ = {"card": .4, "gift": 1.5, "green": .7}; assert all(near(net[c], main[c] * 12 - C_[c]) for c in C_) and list(keep) == [c for c in C_ if main[c] * 12 > C_[c]], "Main effect × 12 − cost"` },
    { t: 'The best combination', py: `k = box.groupby(["card", "gift", "green"]).again.mean(); assert tuple(best) == k.idxmax() and best_n == 100, "<code>groupby([...])[\\"again\\"].mean().idxmax()</code>"` },
    { t: 'A warning', py: `assert len(warning) > 40, "400 against 100 customers. And the best of eight."` }
  ],
    hint: '<code>main = pd.Series({f: box.groupby(f)["again"].mean().diff().iloc[-1] for f in factors})</code>',
    solution: `# %%
import numpy as np, pandas as pd
factors = ["card", "gift", "green"]
main = pd.Series({f: box.groupby(f)["again"].mean().diff().iloc[-1] for f in factors})
p = box["again"].mean()
se = np.sqrt(p * (1 - p) * 4 / 800)
cost = pd.Series({"card": 0.40, "gift": 1.50, "green": 0.70})
net = main * 12 - cost
keep = [f for f in factors if net[f] > 0]
g = box.groupby(factors)["again"]
best = g.mean().idxmax()
best_n = int(g.size()[best])
print(main.round(3), se, net.round(2), keep, best, best_n)
# %%
warning = "Each main effect rests on 400 against 400 customers. The best combination is the luckiest of eight groups with only 100 each, so its number is too beautiful."`
  }
});
