window.LESSONS.push({
  id: 'two-uses',
  title: 'Explaining or predicting',
  summary: 'Two uses of the same model.',
  sections: [
    {
      heading: 'Same code, different question',
      html: `
<ul><li><b>Predicting</b>: "How many orders will come tomorrow?" What matters is that the number is right. It doesn't matter why.</li><li><b>Explaining</b>: "What happens if we lower the price?" What matters is that <b>one</b> coefficient is right.</li></ul>
<p>The same regression can be excellent for one and useless for the other.</p>
`
    },
    {
      heading: 'What is different',
      html: `
<div class="tbl"><table><tr><th></th><th>Predicting</th><th>Explaining</th></tr><tr><td><b>Which columns?</b></td><td>everything that helps and is known <b>at that moment</b></td><td>only what the causal picture asks for (Lesson 18.3)</td></tr><tr><td><b>Which number counts?</b></td><td>the error on <b>new</b> data</td><td>the coefficient with its interval</td></tr><tr><td><b>R² low?</b></td><td>bad</td><td>no problem</td></tr><tr><td><b>Collinearity?</b></td><td>no problem</td><td>disturbing, if it concerns the column of interest</td></tr><tr><td><b>Umbrellas predict rain?</b></td><td>excellent column</td><td>opening an umbrella doesn't make it rain</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>Whoever has received the goodbye email leaves. A wonderful prediction! Only: the email is sent <b>because</b> someone has cancelled. Whoever stops sending the emails keeps nobody.</p>
`,
      examples: [
        { caption: 'A good predictor that explains nothing', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
s = pd.read_csv("data/subscribers.csv")
m = smf.ols("left ~ support_calls + goodbye_email", s).fit()
print(m.params.round(2).to_dict(), f"R² = {m.rsquared:.2f}")`, out: [{"k":"text","v":"{'Intercept': 0.01, 'support_calls': 0.01, 'goodbye_email': 0.99} R² = 0.90\n"}] }
      ]
    },
    {
      heading: 'A band for the mean, a band for the next one',
      html: `
<p>A prediction has two kinds of uncertainty: where the line runs (<b>confidence</b>), and how far a single new plant lies from it (<b>prediction</b>). The second band is much wider, and doesn't disappear even with a million data points.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'Mean of all, or the next plant?', kind: 'cell', lang: 'python', code: `t = pd.read_csv("data/tomatoes.csv")
m = smf.ols("yield_kg ~ sun_hours", t).fit()
f = m.get_prediction(pd.DataFrame({"sun_hours": [8]})).summary_frame()
print(f"expected {f['mean'][0]:.2f} kg")
print(f"the mean of all plants with 8 h: {f['mean_ci_lower'][0]:.2f} to {f['mean_ci_upper'][0]:.2f}")
print(f"the next single plant:           {f['obs_ci_lower'][0]:.2f} to {f['obs_ci_upper'][0]:.2f}")`, out: [{"k":"text","v":"expected 4.84 kg\nthe mean of all plants with 8 h: 4.72 to 4.97\nthe next single plant:           3.51 to 6.17\n"}] }
      ],
      tip: 'In the meeting, ask: "Do you want to know <b>what will come</b>, or <b>what we should change</b>?" Half of all misunderstandings are over at this point.'
    }
  ],
  exercises: [
    {
      id: 'two-uses-1',
      title: 'One model, two intervals',
      instructions: `<p>Milo asks two questions about <code>data/deliveries.csv</code>. Model: <code>hours ~ distance_km + rain</code>.</p>
<ol><li><code>m</code>: the model. <code>q</code>: a table with one row: 25 km, no rain.</li><li><code>team</code>: the interval in which the <b>mean</b> of all such deliveries lies (95%, a pair).</li><li><code>single</code>: the interval for the <b>next</b> delivery (95%, a pair).</li><li><code>inside</code>: the share of the deliveries in the data whose real <code>hours</code> lie within their own prediction interval. (<code>get_prediction(d)</code>)</li><li><code>promise</code>: Milo wants to promise customers a time that is kept in 90% of cases at 25 km without rain. Calculate it from the data: the 90% quantile of <code>resid</code> + the prediction. Compare it with the normal formula: <code>normal</code> = prediction + 1.2816 · √<code>mse_resid</code>.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")`, ``],
      goals: [
      { t: 'The mean', py: `f = m.get_prediction(pd.DataFrame({"distance_km": [25], "rain": [0]})).summary_frame(); assert near(list(team), [f.mean_ci_lower[0], f.mean_ci_upper[0]]), "<code>summary_frame()</code>, columns <code>mean_ci_lower</code> and <code>mean_ci_upper</code>"` },
      { t: 'The next one', py: `f = m.get_prediction(pd.DataFrame({"distance_km": [25], "rain": [0]})).summary_frame(); assert near(list(single), [f.obs_ci_lower[0], f.obs_ci_upper[0]]), "Columns <code>obs_ci_lower</code> and <code>obs_ci_upper</code>"` },
      { t: 'How many are inside?', py: `f = m.get_prediction(d).summary_frame(); assert near(inside, ((d.hours >= f.obs_ci_lower.values) & (d.hours <= f.obs_ci_upper.values)).mean()), "Compare every delivery with its own limits."` },
      { t: 'The promise', py: `v = float(m.predict(pd.DataFrame({"distance_km": [25], "rain": [0]})).iloc[0]); assert near(promise, v + m.resid.quantile(.9)) and near(normal, v + 1.2816 * m.mse_resid ** .5), "prediction + <code>m.resid.quantile(0.9)</code>"` }
    ],
      hint: '<code>f = m.get_prediction(q).summary_frame()</code> contains everything for 2 and 3.',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
d = pd.read_csv("data/deliveries.csv")
# %%
m = smf.ols("hours ~ distance_km + rain", d).fit()
q = pd.DataFrame({"distance_km": [25], "rain": [0]})
f = m.get_prediction(q).summary_frame().iloc[0]
team = (f["mean_ci_lower"], f["mean_ci_upper"])
single = (f["obs_ci_lower"], f["obs_ci_upper"])
a = m.get_prediction(d).summary_frame()
inside = d["hours"].between(a["obs_ci_lower"].values, a["obs_ci_upper"].values).mean()
promise = f["mean"] + m.resid.quantile(0.9)
normal = f["mean"] + 1.2816 * np.sqrt(m.mse_resid)
team, single, inside, promise, normal`
    },
    {
      id: 'two-uses-2',
      title: 'Explain or predict?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Predict', 'Explain'],
      items: [
      { text: 'How many vans do we need on Saturday?', bucket: 'Predict', why: 'The number has to be right.' },
      { text: 'Which subscribers will probably leave next month?', bucket: 'Predict', why: 'Whom do we call?' },
      { text: 'How much will this house sell for?', bucket: 'Predict', why: 'The price is what counts.' },
      { text: 'Does a phone call keep subscribers from leaving?', bucket: 'Explain', why: 'Here one effect counts.' },
      { text: 'What does another hour of opening time bring?', bucket: 'Explain', why: 'We want to change something.' },
      { text: 'Do late deliveries make customers leave?', bucket: 'Explain', why: 'The cause is the question.' }
    ]
    }
  ],
  quiz: [
    { q: 'What do you judge a prediction model by?', options: ['By the p-values', 'By the number of columns', 'By its error on data it hasn\'t seen', 'By the sign of the coefficients'], answer: 2, explain: 'For that there is Chapter 19.' },
    { q: 'Which band is wider?', options: ['The confidence band of the mean', 'The prediction band for a single new case', 'Both are equal', 'It depends on R² alone'], answer: 1, explain: 'The scatter of the individual is added.' },
    { q: '"Customers with the app spend twice as much. So let\'s give everyone the app!" What is the mistake?', options: ['A prediction is being used as if it were an explanation', 'The sample is too small', 'The app is too expensive', 'There is no mistake'], answer: 0, explain: 'Perhaps it is simply the keen customers who install the app.' }
  ],
  project:
  {
    id: 'two-uses-p',
    title: 'Good at one, bad at the other',
    instructions: `<p>Simulate a world in which you know the truth: 2,000 weeks in a shop.</p>
<p><code>sun</code> ~ N(0, 1). <code>ice</code> (ice cream sales) = 2·sun + N(0, 0.5). <code>ad</code> (yes/no) with the probability <code>sig(sun)</code>. <code>orders</code> = 50 + 6·sun + 3·ad + N(0, 4). (<code>sig(z)</code> = 1 / (1 + e^−z))</p>
<ol><li><code>w</code>: the DataFrame.</li><li>Three models for <code>orders</code>: <code>A</code>: <code>ad</code>. <code>B</code>: <code>ice + ad</code>. <code>C</code>: <code>sun + ad</code>.</li><li><code>T</code>: a table (rows A, B, C) with <code>ad</code> (coefficient), <code>rmse_new</code> (error on a <b>second</b>, new world) and <code>r2</code>.</li><li><code>D</code>: a model only with <code>ice</code>. Its <code>rmse_new</code> as <code>rmse_ice</code>, its coefficient of <code>ice</code> as <code>b_ice</code>.</li><li><code>stop_ice</code>: what happens to the orders if the ice cream van stays away for a week (ice = 0, everything else as it was)? The true change in the world: a number.</li><li><code>moral</code>: a sentence.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(168)`, ``, `moral = ""`],
    goals: [
    { t: 'The world', py: `assert len(w) == 2000 and abs(np.corrcoef(w["sun"], w["ice"])[0, 1] - .97) < .02 and abs(smf.ols("orders ~ sun + ad", w).fit().params["ad"] - 3) < .7, "Follow the four lines exactly."` },
    { t: 'Three models', py: `assert T.loc["A", "ad"] > 6 and abs(T.loc["C", "ad"] - 3) < .7 and T.loc["C", "rmse_new"] < T.loc["B", "rmse_new"] < T.loc["A", "rmse_new"], "rmse_new = root of the mean squared error on a second world"` },
    { t: 'Only ice cream', py: `assert rmse_ice < T.loc["A", "rmse_new"] and 2 < b_ice < 4, "<code>orders ~ ice</code>"` },
    { t: 'Without the ice cream van', py: `assert stop_ice == 0, "Does <code>ice</code> appear in the formula for the orders?"` },
    { t: 'The moral', py: `assert len(moral) > 40, "What is ice good for, and what not?"` }
  ],
    hint: 'A function <code>world(n)</code> that you call twice.',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(168)
# %%
def world(n=2000):
    sun = rng.normal(0, 1, n)
    ice = 2 * sun + rng.normal(0, 0.5, n)
    ad = (rng.random(n) < 1 / (1 + np.exp(-sun))).astype(int)
    return pd.DataFrame({"sun": sun, "ice": ice, "ad": ad, "orders": 50 + 6 * sun + 3 * ad + rng.normal(0, 4, n)})

w, new = world(), world()
def rmse(m):
    return np.sqrt(((new["orders"] - m.predict(new)) ** 2).mean())

fits = {"A": "ad", "B": "ice + ad", "C": "sun + ad"}
fits = {k: smf.ols("orders ~ " + f, w).fit() for k, f in fits.items()}
T = pd.DataFrame({k: {"ad": m.params["ad"], "rmse_new": rmse(m), "r2": m.rsquared} for k, m in fits.items()}).T
D = smf.ols("orders ~ ice", w).fit()
rmse_ice, b_ice = rmse(D), D.params["ice"]
stop_ice = 0
print(rmse_ice, b_ice)
T.round(2)
# %%
moral = "Ice cream sales predict our orders very well, because both depend on the sun. But nothing would change if the ice cream van stayed away."`
  }
});
