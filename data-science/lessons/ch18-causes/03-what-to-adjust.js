window.LESSONS.push({
  id: 'what-to-adjust',
  title: 'What to adjust for',
  summary: 'And when adjusting makes it worse.',
  sections: [
    {
      heading: 'More columns, better result?',
      html: `
<p>"To be on the safe side I put everything into the model." This is wrong. Some columns repair the comparison, others break it.</p>
<div class="tbl"><table><tr><th>Put it in</th><th>Leave it out</th></tr><tr><td>Common causes of treatment and outcome</td><td>Everything that comes <b>after</b> the treatment</td></tr><tr><td>Strong causes of the outcome alone (they make the interval narrower)</td><td>Common consequences (colliders)</td></tr><tr><td></td><td>Causes of the treatment alone (they make it wider, and can amplify a remaining bias)</td></tr></table></div>
`
    },
    {
      heading: 'Open and closed paths',
      html: `
<p>Imagine the diagram as pipes, and the relation as water. Every path from the treatment to the outcome that <b>starts with an arrow into the treatment</b> is a <b>back door</b>. Water that comes in through it isn't the effect.</p>
<ul><li>A fork or chain in the path is <b>open</b>. If you adjust for the middle, you close it.</li><li>A collider in the path is <b>closed</b>. If you adjust for it, you open it.</li></ul>
<p><b>The rule:</b> close all back doors, don't open any, and don't block the way from the treatment to the outcome.</p>
<div class="ds-slot" data-i="0"></div>
<p>The middle one is right. The last one has a higher R² and is still wrong: it no longer counts that the card brings people to the shop more often.</p>
`,
      examples: [
        { caption: 'Three models, one truth', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(183)
n = 5000
keen = rng.normal(size=n)                                                    # a common cause
card = (keen + rng.normal(size=n) > 0).astype(int)
visits = 3 + 1.0 * card + 0.8 * keen + rng.normal(0, 1, n)                   # partly a consequence of the card
spend = 20 + 2 * card + 2 * visits + 3 * keen + rng.normal(0, 3, n)          # in all, the card adds 2 + 2 * 1 = 4
d = pd.DataFrame({"card": card, "keen": keen, "visits": visits, "spend": spend})
for f in ["spend ~ card", "spend ~ card + keen", "spend ~ card + keen + visits"]:
    print(f"{f:<30} {smf.ols(f, d).fit().params['card']:.1f}")`, out: [{"k":"text","v":"spend ~ card                   9.2\nspend ~ card + keen            4.0\nspend ~ card + keen + visits   2.0\n"}] }
      ]
    },
    {
      heading: 'The coefficients of the others',
      html: `
<p>In the right model for the <b>card</b>, the coefficient of <code>keen</code> isn't the effect of being keen: part of it now runs through the card. One model answers <b>one</b> causal question. A table in which every coefficient is explained as a cause is almost always wrong.</p>
`,
      tip: 'Ask about each column: "Was it fixed <b>before</b> the treatment?" If not, it doesn\'t belong in.'
    }
  ],
  exercises: [
    {
      id: 'what-to-adjust-1',
      title: 'The right columns',
      instructions: `<p>A shop put up new shelves in some of its 600 corners. <code>k</code> holds: <code>shelf</code> (1 = new), <code>light</code> (daylight; the new shelves were put into bright corners), <code>heat</code> (radiator nearby; matters only for sales), <code>stock</code> (plants on the shelf; a new shelf holds more), <code>photo</code> (1 = customers took photos there; this happens with new shelves and with good sales) and <code>sales</code>.</p>
<ol><li><code>R</code>: a Series with the coefficient of <code>shelf</code> for the five models with these additional columns: <code>"nothing"</code>, <code>"light"</code>, <code>"light, heat"</code>, <code>"light, heat, stock"</code>, <code>"light, heat, photo"</code> (these are the index).</li><li><code>S</code>: the same with the standard errors.</li><li><code>good</code>: the name of the model that you report.</li><li><code>lost</code>: how much of the effect disappears if you also adjust for <code>stock</code>?</li><li><code>why</code>: one sentence each about <code>stock</code> and <code>photo</code>.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1831); _l = _r.normal(0, 1, 600); _h = _r.normal(0, 1, 600); _s = (_l + _r.normal(0, 1, 600) > 0).astype(int); _t = 10 + 4 * _s + _r.normal(0, 2, 600); _y = 30 + 2 * _s + 1.5 * _t + 5 * _l - 6 * _h + _r.normal(0, 5, 600); k = _p.DataFrame({"shelf": _s, "light": _l.round(2), "heat": _h.round(2), "stock": _t.round(1), "photo": (_r.random(600) < 1 / (1 + _n.exp(-(-3.4 + 1.6 * _s + .16 * (_y - 47))))).astype(int), "sales": _y.round(1)})`,
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
k.head(3)`, ``, `why = ""`],
      goals: [
      { t: 'Five models', py: `q = [smf.ols("sales ~ shelf" + x, k).fit() for x in ["", " + light", " + light + heat", " + light + heat + stock", " + light + heat + photo"]]; assert near(R.tolist(), [m.params["shelf"] for m in q]) and near(S.tolist(), [m.bse["shelf"] for m in q]) and list(R.index)[0] == "nothing", "<code>fit.params[\\"shelf\\"]</code> and <code>fit.bse[\\"shelf\\"]</code>, in this order"` },
      { t: 'Your choice', py: `assert good == "light, heat", "Close the back door (light), and add a strong cause of the sales (heat): it makes the interval narrower."` },
      { t: 'What gets lost', py: `assert near(lost, R["light, heat"] - R["light, heat, stock"]), "The way through the larger stock"` },
      { t: 'The reasons', py: `assert len(why) > 80 and "stock" in why and "photo" in why, "One is a step in between, the other a common consequence."` }
    ],
      hint: '<code>"sales ~ shelf + light + heat"</code>: build the formulas from the names with <code>" + ".join(...)</code>',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
names = ["nothing", "light", "light, heat", "light, heat, stock", "light, heat, photo"]
fits = {}
for name in names:
    extra = [] if name == "nothing" else name.split(", ")
    fits[name] = smf.ols("sales ~ " + " + ".join(["shelf"] + extra), k).fit()
R = pd.Series({i: m.params["shelf"] for i, m in fits.items()})
S = pd.Series({i: m.bse["shelf"] for i, m in fits.items()})
good = "light, heat"
lost = R[good] - R["light, heat, stock"]
print(pd.DataFrame({"effect": R, "se": S}).round(2))
# %%
why = "A larger stock is part of what the new shelf does, so adjusting for stock hides that part of the effect. A photo is a consequence of both the shelf and good sales, so adjusting for photo creates a false connection."`
    },
    {
      id: 'what-to-adjust-2',
      title: 'The birth weight puzzle',
      instructions: `<p>Seedlings from a dark cellar are lighter, and they die more often. But among the <b>light</b> seedlings, those from the cellar survive more often than those from elsewhere. Is the cellar good for light seedlings?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Yes, they are used to little light.', why: 'This is a nice story, but there is a simpler explanation.' },
      { text: 'No. Light seedlings from elsewhere are light for a worse reason, for example a disease.', why: 'Yes. Weight is a collider here: cellar and disease both make seedlings light.' },
      { text: 'The sample is too small.', why: 'This also happens with millions of cases. It is well known from studies on newborn children of smokers.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which column definitely doesn\'t belong in the model for the effect of the card?', options: ['Spend in the year before', 'Age', 'Number of visits in the year after', 'Distance to the shop'], answer: 2, explain: 'It comes after the card and is part of what it does.' },
    { q: 'What happens if you adjust for a collider?', options: ['Nothing', 'You open a path that was closed', 'You close a back door', 'The interval gets narrower'], answer: 1, explain: 'And with it, a false relation appears.' },
    { q: 'Why put in a strong cause of the outcome that has nothing to do with the treatment?', options: ['To remove bias', 'To get a narrower interval', 'To raise the effect', 'You mustn\'t'], answer: 1, explain: 'Less scatter remains, the effect itself stays the same.' }
  ],
  project:
  {
    id: 'what-to-adjust-p',
    title: 'A model that gets better and more wrong',
    instructions: `<p>Use <code>data/card_customers.csv</code> and add a column that comes after the card: <code>d["points"] = 3 * d["spend_after"] * d["card"] + noise</code> (<code>rng.normal(0, 5, n)</code>).</p>
<ol><li><code>T</code>: a table with the rows <code>alone</code>, <code>before</code>, <code>all before</code>, <code>plus points</code>. Columns: <code>effect</code> (coefficient of <code>card</code> on <code>spend_after</code>), <code>r2</code>. Additional columns: none; <code>spend_before</code>; <code>spend_before, distance_km, age</code>; those three and <code>points</code>.</li><li><code>best_r2</code>: the row name with the highest R².</li><li><code>truth</code>: 6. Which row is closest? <code>closest</code>.</li><li><code>rule</code>: a sentence: why is R² no help when choosing the columns for a causal question?</li></ol>`,
    kind: 'nb',
    data: ['card_customers'],
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(6)
d = pd.read_csv("data/card_customers.csv")
d["points"] = 3 * d["spend_after"] * d["card"] + rng.normal(0, 5, len(d))
truth = 6`, ``, `rule = ""`],
    goals: [
    { t: 'Four rows', py: `q = [smf.ols("spend_after ~ card" + x, d).fit() for x in ["", " + spend_before", " + spend_before + distance_km + age", " + spend_before + distance_km + age + points"]]; assert near(T["effect"].tolist(), [m.params["card"] for m in q], 1e-5) and near(T["r2"].tolist(), [m.rsquared for m in q], 1e-5), "In the order alone, before, all before, plus points"` },
    { t: 'The highest R² and the truth', py: `assert best_r2 == "plus points" and closest == "all before", "<code>T[\\"r2\\"].idxmax()</code> and <code>(T[\\"effect\\"] - truth).abs().idxmin()</code>"` },
    { t: 'The rule', py: `assert len(rule) > 50, "What does R² measure, and what doesn't it know?"` }
  ],
    hint: 'The last row even has the wrong sign.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(6)
d = pd.read_csv("data/card_customers.csv")
d["points"] = 3 * d["spend_after"] * d["card"] + rng.normal(0, 5, len(d))
truth = 6
# %%
F = {"alone": "", "before": " + spend_before", "all before": " + spend_before + distance_km + age",
     "plus points": " + spend_before + distance_km + age + points"}
fits = {k: smf.ols("spend_after ~ card" + v, d).fit() for k, v in F.items()}
T = pd.DataFrame({k: {"effect": m.params["card"], "r2": m.rsquared} for k, m in fits.items()}).T
best_r2 = T["r2"].idxmax()
closest = (T["effect"] - truth).abs().idxmin()
print(best_r2, "|", closest)
T.round(2)
# %%
rule = "R² only measures how well the columns predict the outcome. A consequence of the outcome predicts it splendidly and still ruins the comparison."`
  }
});
