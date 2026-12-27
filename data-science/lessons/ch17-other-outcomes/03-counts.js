window.LESSONS.push({
  id: 'counts',
  title: 'Counts and rates',
  summary: 'Poisson and negative binomial models.',
  sections: [
    {
      heading: 'Counts are special',
      html: `
<p>Snails per bed, calls per day, broken pots per trip. Counts can't be negative, they are whole numbers, and <b>where there are more, they also scatter more</b>. A normal regression ignores all three.</p>
<p><b>Poisson regression</b> models the logarithm of the expected count. So the effects <b>multiply</b>: <code>e^b</code> is a <b>rate ratio</b>. 0.5 means: half as many.</p>
`
    },
    {
      heading: 'More time, more events',
      html: `
<p>A bed of 8 m² has more snails than one of 2 m², simply because it is larger. What you want to compare is the <b>rate</b>: snails per square metre. For this, the model gets the size as <b>exposure</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>"Per minute, 1.72 times as many bees come to lavender." The intercept is the rate without lavender: 0.2 bees a minute.</p>
`,
      examples: [
        { caption: 'Bees on flower beds', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
import statsmodels.formula.api as smf
rng = np.random.default_rng(173)
minutes = rng.integers(5, 60, 120)                              # how long somebody watched
lavender = rng.integers(0, 2, 120)
bees = rng.poisson(minutes * 0.2 * np.where(lavender, 1.8, 1))  # 1.8 times as many on lavender
b = pd.DataFrame({"bees": bees, "minutes": minutes, "lavender": lavender})
fit = smf.poisson("bees ~ lavender", b, exposure=b["minutes"]).fit(disp=0)
print(np.exp(fit.params).round(2).to_dict())
print(np.exp(fit.conf_int()).round(2).to_string(header=False))`, out: [{"k":"text","v":"{'Intercept': 0.21, 'lavender': 1.72}\nIntercept  0.19  0.23\nlavender   1.51  1.95\n"}] }
      ]
    },
    {
      heading: 'When there is more scatter than allowed',
      html: `
<p>Poisson makes a strict promise: <b>the variance is as large as the mean</b>. Real counts rarely keep it. Snails come in groups, and some beds are damp for reasons that nobody wrote down. This is called <b>overdispersion</b>.</p>
<p>Then the estimates are still useful, but the <b>intervals are far too narrow</b>. You check it with one number: the sum of the squared, standardised residuals, divided by the degrees of freedom. About 1 is good. Above about 1.5, take the <b>negative binomial</b> model. It has one more parameter for the extra scatter.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'One number to check', kind: 'cell', lang: 'python', code: `import statsmodels.api as sm
def dispersion(formula, d, size):
    g = smf.glm(formula, d, offset=np.log(size), family=sm.families.Poisson()).fit()
    return g.pearson_chi2 / g.df_resid
print("bees:  ", round(dispersion("bees ~ lavender", b, b["minutes"]), 2))
p = pd.read_csv("data/pests.csv")
print("snails:", round(dispersion("snails ~ net + temp_c", p, p["area_m2"]), 2))`, out: [{"k":"text","v":"bees:   1.1\nsnails: 3.51\n"}] }
      ],
      tip: 'Not everything that is a whole number is a count in this sense. Stars from 1 to 5 have an upper end and need other models. And large counts (thousands of orders) work well with <code>log(y)</code> and a normal regression.'
    }
  ],
  exercises: [
    {
      id: 'counts-1',
      title: 'Pests per bed',
      instructions: `<p>160 beds: <code>area_m2</code>, <code>net</code> (1 = with an insect net), <code>temp_c</code>, <code>snails</code>.</p>
<ol><li><code>raw</code>: mean snails with and without a net (a Series).</li><li><code>po</code>: a Poisson model with <code>net</code> and <code>temp_c</code> and the area as the exposure. <code>rr</code>: the rate ratio of the net.</li><li><code>disp</code>: the dispersion (function from the lesson, or <code>po</code> by hand).</li><li><code>nb</code>: the same as a negative binomial model (<code>smf.negativebinomial</code>). <code>ci</code>: the 95% interval of the net's rate ratio (two numbers).</li><li><code>wider</code>: how many times as large is the standard error of <code>net</code> in <code>nb</code> compared with <code>po</code>?</li><li><code>hot</code>: the snails you expect in a bed of 6 m² without a net at 24 °C.</li></ol>`,
      kind: 'nb',
      data: ['pests'],
      cells: [`import numpy as np, pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
p = pd.read_csv("data/pests.csv")`, ``],
      goals: [
      { t: 'First look', py: `assert near([raw[0], raw[1]], p.groupby("net")["snails"].mean().tolist()), "<code>p.groupby(\\"net\\")[\\"snails\\"].mean()</code>"` },
      { t: 'Per square metre', py: `m = smf.poisson("snails ~ net + temp_c", p, exposure=p["area_m2"]).fit(disp=0); assert near(rr, np.exp(m.params["net"]), 1e-3), "<code>smf.poisson(..., exposure=p[\\"area_m2\\"])</code>, then <code>np.exp</code>"` },
      { t: 'Too much scatter', py: `mu = smf.poisson("snails ~ net + temp_c", p, exposure=p["area_m2"]).fit(disp=0).predict(); assert near(disp, ((p.snails - mu) ** 2 / mu).sum() / 157, .01), "Sum of (y − μ)² / μ, divided by 160 − 3"` },
      { t: 'An honest interval', py: `m = smf.negativebinomial("snails ~ net + temp_c", p, exposure=p["area_m2"]).fit(disp=0); assert near(sorted(ci), np.exp(m.conf_int().loc["net"]).tolist(), .01) and near(wider, m.bse["net"] / smf.poisson("snails ~ net + temp_c", p, exposure=p["area_m2"]).fit(disp=0).bse["net"], .01), "<code>np.exp(nb.conf_int().loc[\\"net\\"])</code> and <code>bse</code>"` },
      { t: 'A hot day', py: `m = smf.negativebinomial("snails ~ net + temp_c", p, exposure=p["area_m2"]).fit(disp=0); q = np.exp(m.params["Intercept"] + 24 * m.params["temp_c"]) * 6; assert near(hot, q, .02), "The rate at 24 °C, times 6 square metres"` }
    ],
      hint: 'For a prediction with another area: <code>nb.predict(new, exposure=6)</code>, or by hand with <code>np.exp(a + b · 24) * 6</code>.',
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf
p = pd.read_csv("data/pests.csv")
# %%
f = "snails ~ net + temp_c"
raw = p.groupby("net")["snails"].mean()
po = smf.poisson(f, p, exposure=p["area_m2"]).fit(disp=0)
rr = np.exp(po.params["net"])
mu = po.predict()
disp = ((p["snails"] - mu) ** 2 / mu).sum() / (len(p) - 3)
nb = smf.negativebinomial(f, p, exposure=p["area_m2"]).fit(disp=0)
ci = np.exp(nb.conf_int().loc["net"]).tolist()
wider = nb.bse["net"] / po.bse["net"]
hot = np.exp(nb.params["Intercept"] + 24 * nb.params["temp_c"]) * 6
rr, disp, ci, wider, hot`
    },
    {
      id: 'counts-2',
      title: 'Two streets',
      instructions: `<p>Street A: 12 accidents last year. Street B: 6. "A is twice as dangerous." What do you need first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'How many vehicles use each street', why: 'Yes, the exposure. With 40,000 and 5,000 vehicles, B is the more dangerous one.' },
      { text: 'A longer list of accidents', why: 'Even with ten years of data you would compare counts instead of rates.' },
      { text: 'The names of the drivers', why: 'That would help with other questions.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'The rate ratio is 0.4. What does this mean?', options: ['40% fewer', '60% fewer', '0.4 fewer per bed', '4 out of 10 beds are clean'], answer: 1, explain: '0.4 times as many, so 60% less.' },
    { q: 'What is the exposure for?', options: ['To remove outliers', 'So that rates are compared instead of counts', 'To make the numbers normally distributed', 'For the interval'], answer: 1, explain: 'Per square metre, per minute, per trip.' },
    { q: 'The dispersion is 3.5. What follows?', options: ['The effect is wrong', 'The Poisson intervals are much too narrow', 'There are too few data', 'The counts are too large'], answer: 1, explain: 'Take the negative binomial model.' }
  ],
  project:
  {
    id: 'counts-p',
    title: 'Broken pots',
    instructions: `<p><code>z</code> holds 90 weeks of deliveries by route: <code>trips</code>, <code>gravel</code> (1 = gravel road), <code>padding</code> (1 = new packing material), <code>broken</code>.</p>
<ol><li><code>naive</code>: the rate ratio of <code>padding</code> in a Poisson model <b>without</b> the number of trips.</li><li><code>good</code>: the same with <code>trips</code> as the exposure and <code>gravel</code> in the model.</li><li><code>why</code>: one sentence: why do the two differ so much? Look at the mean number of trips with and without padding.</li><li><code>disp</code>: the dispersion of the good model. <code>model</code>: <code>"Poisson"</code> or <code>"negative binomial"</code>, whichever you would report.</li><li><code>saved</code>: how many broken pots would the new material save per 100 trips on gravel?</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1731); _pd = _r.integers(0, 2, 90); _tr = _r.poisson(_n.where(_pd, 26, 11), 90) + 2; _g = _r.integers(0, 2, 90); z = _p.DataFrame({"trips": _tr, "gravel": _g, "padding": _pd, "broken": _r.poisson(_tr * .16 * _n.where(_g, 2.2, 1) * _n.where(_pd, .6, 1))})`,
    cells: [`import numpy as np, pandas as pd
import statsmodels.formula.api as smf
z.head(3)`, ``, `why = ""`],
    goals: [
    { t: 'Without the trips', py: `assert near(naive, np.exp(smf.poisson("broken ~ padding", z).fit(disp=0).params["padding"]), 1e-3), "<code>smf.poisson(\\"broken ~ padding\\", z)</code>"` },
    { t: 'With the trips', py: `assert near(good, np.exp(smf.poisson("broken ~ padding + gravel", z, exposure=z.trips).fit(disp=0).params["padding"]), 1e-3), "<code>exposure=z[\\"trips\\"]</code>"` },
    { t: 'The reason', py: `assert len(why) > 40 and "trip" in why.lower(), "<code>z.groupby(\\"padding\\")[\\"trips\\"].mean()</code>"` },
    { t: 'Which model?', py: `mu = smf.poisson("broken ~ padding + gravel", z, exposure=z.trips).fit(disp=0).predict(); d_ = ((z.broken - mu) ** 2 / mu).sum() / 87; assert near(disp, d_, .01) and model == ("Poisson" if d_ < 1.5 else "negative binomial"), "Near 1 Poisson is enough."` },
    { t: 'Saved pots', py: `m = smf.poisson("broken ~ padding + gravel", z, exposure=z.trips).fit(disp=0).params; assert near(saved, 100 * np.exp(m["Intercept"] + m["gravel"]) * (1 - np.exp(m["padding"])), .01), "Rate on gravel without minus with padding, times 100"` }
  ],
    hint: 'The rate on gravel without padding: <code>np.exp(a + b_gravel)</code>',
    solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
# %%
naive = np.exp(smf.poisson("broken ~ padding", z).fit(disp=0).params["padding"])
fit = smf.poisson("broken ~ padding + gravel", z, exposure=z["trips"]).fit(disp=0)
good = np.exp(fit.params["padding"])
mu = fit.predict()
disp = ((z["broken"] - mu) ** 2 / mu).sum() / (len(z) - 3)
model = "Poisson" if disp < 1.5 else "negative binomial"
b = fit.params
saved = 100 * np.exp(b["Intercept"] + b["gravel"]) * (1 - np.exp(b["padding"]))
print(z.groupby("padding")["trips"].mean().round(1).to_dict())
naive, good, disp, model, saved
# %%
why = "The new material was used on the busy routes with more than twice as many trips, so more pots broke there although each trip was safer."`
  }
});
