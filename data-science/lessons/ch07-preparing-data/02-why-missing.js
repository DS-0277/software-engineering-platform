window.LESSONS.push({
  id: 'why-missing',
  title: 'Why values are missing',
  summary: 'Three kinds of missing, and how each bends a result.',
  sections: [
    {
      heading: 'The empty pot tells you something',
      html: `
<p>You ask 1,000 customers about their income, and 300 leave the field empty. What you may do now depends on <b>why</b> it is empty. There are three kinds, and they have somewhat clumsy names.</p>
<div class="tbl"><table><tr><th>Kind</th><th>Meaning</th><th>Example</th><th>What happens to the average</th></tr><tr><td><b>MCAR</b>, missing completely at random</td><td>the gaps have nothing to do with anything</td><td>a tray fell off the table</td><td>only less exact</td></tr><tr><td><b>MAR</b>, missing at random</td><td>the gaps depend on something <b>you know</b></td><td>older customers answer less often, and you know the age</td><td>crooked, but it can be repaired</td></tr><tr><td><b>MNAR</b>, missing not at random</td><td>the gaps depend on <b>the value itself</b></td><td>those who earn a lot say nothing</td><td>crooked, and the data can't tell you how much</td></tr></table></div>
`
    },
    {
      heading: 'The three kinds in a simulation',
      html: `
<p>Here we know the truth, because we invent it: an average harvest of 5 kg.</p>
<div class="ds-slot" data-i="0"></div>
<p>In the second case we can repair it, because we know the sun hours of all plants. Compare only plants with equal sun, and put the groups together with their true sizes:</p>
<div class="ds-slot" data-i="1"></div>
<p>In the third case this doesn't help. Within a group of equal sun, the small ones are still missing.</p>
`,
      examples: [
        { caption: 'The same 10,000 plants, three kinds of gaps', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(12)
sun = rng.uniform(3, 10, 10_000)
kg = 1.75 + 0.5 * sun + rng.normal(0, 1, 10_000)

gone = {
    "at random":            rng.random(10_000) < 0.3,
    "depends on the sun":   rng.random(10_000) < np.where(sun < 6, 0.6, 0.08),      # shady plants are weighed less often
    "depends on the yield": rng.random(10_000) < np.where(kg < 4.5, 0.7, 0.05),     # small harvests aren't weighed
}
print("truth:", kg.mean().round(2))
for name, g in gone.items():
    print(f"{name:22} {g.mean():.0%} missing, mean of the rest {kg[~g].mean():.2f}")`, out: [{"k":"text","v":"truth: 5.02\nat random              30% missing, mean of the rest 5.02\ndepends on the sun     30% missing, mean of the rest 5.34\ndepends on the yield   29% missing, mean of the rest 5.50\n"}] },
        { caption: 'Repair with what you know', kind: 'cell', lang: 'python', code: `band = pd.cut(sun, np.arange(3, 11))
seen = pd.Series(kg)[~gone["depends on the sun"]].groupby(band[~gone["depends on the sun"]], observed=True).mean()
size = pd.Series(band).value_counts(normalize=True).sort_index()
print("repaired:", (seen * size).sum().round(2))`, out: [{"k":"text","v":"repaired: 5.03\n"}] }
      ]
    },
    {
      heading: 'How do you find out which kind it is?',
      html: `
<p>You can compare: do the rows with gaps differ from the others in the columns you know? If so, it isn't MCAR. Whether it is MAR or MNAR <b>can't be seen in the data</b>. You have to ask: who fills in this field, when, and when not?</p>
<div class="ds-slot" data-i="0"></div>
<p>The plants without a weight stood much more in the shade. So these are probably the small harvests. Juno, asked: "Those with three tomatoes, nobody carried to the scales."</p>
`,
      examples: [
        { caption: 'Are those with a gap different?', kind: 'cell', lang: 'python', code: `h = pd.read_csv("data/harvest_raw.csv")
h.assign(missing=h["weight_kg"].isna()).groupby("missing").agg(plants=("plant", "size"), sun=("sun_hours", "mean")).round(1)`, out: [{"k":"html","v":"<table class=\"dataframe nb-df\"><thead><tr><th></th><th>plants</th><th>sun</th></tr><tr><th>missing</th><th></th><th></th></tr></thead><tbody><tr><th>False</th><td>105</td><td>6.9</td></tr><tr><th>True</th><td>15</td><td>4.3</td></tr></tbody></table><small>2 rows × 2 columns</small>"}] }
      ],
      tip: 'Ask the person who writes the data down: "When do you leave this empty?" This question brings more than any test.'
    }
  ],
  exercises: [
    {
      id: 'why-missing-1',
      title: 'Which kind of gap?',
      instructions: `<p><code>c</code> holds 6,000 customers with <code>age</code>, <code>town</code> and <code>rating</code> (1 to 10, with gaps). There are three columns with ratings, <code>r1</code>, <code>r2</code>, <code>r3</code>. In each the gaps have come about in another way.</p>
<ol><li><code>by_age</code>: a table with the share of gaps in <code>r1</code>, <code>r2</code>, <code>r3</code> (columns) for each <code>age_group</code> (rows).</li><li><code>depends</code>: the name of the column whose gaps clearly depend on the age.</li><li><code>plain</code>: the ordinary mean of that column.</li><li><code>repaired</code>: the mean of that column, repaired: the mean of each age group, weighted by the <b>true</b> size of the groups.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(31); _k = 6000; _a = _r.choice(["18-34", "35-54", "55+"], _k, p=[.35, .35, .3]); _t = _n.clip(_r.normal(_n.select([_a == "18-34", _a == "35-54"], [5.2, 6.5], 8.0), 1.4, _k), 1, 10)
c = _p.DataFrame({"customer": range(1, _k+1), "age_group": _a, "r1": _t.round(1), "r2": _t.round(1), "r3": _t.round(1)})
c.loc[_r.random(_k) < .25, "r1"] = _n.nan
c.loc[_r.random(_k) < _n.select([_a == "18-34", _a == "35-54"], [.62, .3], .06), "r2"] = _n.nan
c.loc[_r.random(_k) < _n.where(_n.abs(_t - _p.Series(_t).groupby(_a).transform("mean")) < .7, .38, .13), "r3"] = _n.nan`,
      cells: [`import pandas as pd
c.isna().mean().round(3)`, ``],
      goals: [
      { t: 'The share of gaps per age', py: `k = c[["r1", "r2", "r3"]].isna().groupby(c["age_group"]).mean(); assert by_age.shape == (3, 3) and near(by_age.values, k.values), "<code>c[[\\"r1\\", \\"r2\\", \\"r3\\"]].isna().groupby(c[\\"age_group\\"]).mean()</code>"` },
      { t: 'The column that depends on the age', py: `assert depends == "r2", "In which column do the shares differ a lot between the ages?"` },
      { t: 'The ordinary mean', py: `assert near(plain, c["r2"].mean()), "The mean skips the gaps."` },
      { t: 'The repaired mean', py: `w = c["age_group"].value_counts(normalize=True); assert near(repaired, (c.groupby("age_group")["r2"].mean() * w).sum(), 1e-6), "Mean per group times share of the group among <b>all</b> customers, then add up."` }
    ],
      done: 'Young people are less satisfied and answer less often. So the ordinary mean was too friendly.',
      hint: 'pandas multiplies by label: <code>c.groupby("age_group")["r2"].mean() * c["age_group"].value_counts(normalize=True)</code>',
      solution: `# %%
import pandas as pd
by_age = c[["r1", "r2", "r3"]].isna().groupby(c["age_group"]).mean()
depends = "r2"
plain = c["r2"].mean()
share = c["age_group"].value_counts(normalize=True)
repaired = (c.groupby("age_group")["r2"].mean() * share).sum()
display(by_age.round(2))
plain, repaired`
    },
    {
      id: 'why-missing-2',
      title: 'Which kind of missing?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Completely at random', 'Depends on something you know', 'Depends on the value itself'],
      items: [
      { text: 'The scales had no battery on one day', bucket: 'Completely at random', why: 'It has nothing to do with the plants.' },
      { text: 'A computer lost every fiftieth row', bucket: 'Completely at random', why: 'Chance.' },
      { text: 'New staff forget to fill in the field, and you know who filled it in', bucket: 'Depends on something you know', why: 'Compare within the same person.' },
      { text: 'Phone orders have no email address, and you know the channel', bucket: 'Depends on something you know', why: 'The channel explains the gap.' },
      { text: 'Very dissatisfied customers don\'t answer any more', bucket: 'Depends on the value itself', why: 'The gap <b>is</b> the answer.' },
      { text: 'The scales stop at 50 kg', bucket: 'Depends on the value itself', why: 'Exactly the heavy ones are missing.' }
    ]
    }
  ],
  quiz: [
    { q: 'People with a high income leave the question about income empty. Which kind is this?', options: ['Completely at random', 'Depends on something known', 'Depends on the value itself', 'No kind of missing'], answer: 2, explain: 'The data alone can\'t tell you how far the average is off.' },
    { q: 'Can you see in the data whether the gaps depend on the missing value itself?', options: ['Yes, with a t-test', 'Yes, if there are enough rows', 'No. For this you have to know how the data comes about', 'Yes, in the histogram'], answer: 2, explain: 'What is missing can\'t be compared.' },
    { q: 'Gaps are completely at random. What happens to the average of the rest?', options: ['It stays right on average, only a little less exact', 'It gets too large', 'It gets too small', 'It becomes zero'], answer: 0, explain: 'That is why everybody hopes for this kind. It is rarer than people think.' }
  ],
  project:
  {
    id: 'why-missing-p',
    title: 'The survey on the counter',
    instructions: `<p>The survey sheets lay on the counter. 500 people filled one in. <code>41%</code> of <b>all</b> customers would like repair workshops, Rosa heard from a careful telephone survey. The sheets say something else.</p>
<ol><li><code>raw</code>: the share of wishes (<code>wants_workshops</code>) among the sheets.</li><li>The real customers: 34% are 18 to 34, 38% are 35 to 54, 28% are 55 and older. <code>weighted</code>: the share, repaired with these numbers.</li><li><code>sheets</code>: the share of each age group among the sheets, as a Series.</li><li>In <code>explain</code>: two or three sentences. Why is the raw number wrong, which kind of missing is this, and what can the weighting <b>not</b> repair?</li></ol>`,
    kind: 'nb',
    data: ['survey'],
    cells: [`import pandas as pd
survey = pd.read_csv("data/survey.csv")
survey.head(3)`, ``, `explain = ""`],
    goals: [
    { t: 'The raw share', py: `assert near(raw, pd.read_csv("data/survey.csv").wants_workshops.mean()), "The mean of a column of 0 and 1."` },
    { t: 'The weighted share', py: `g = pd.read_csv("data/survey.csv").groupby("age_group").wants_workshops.mean(); assert near(weighted, (g * pd.Series({"18-34": .34, "35-54": .38, "55+": .28})).sum(), 1e-6), "Share per age group times the group's true share of the customers."` },
    { t: 'Who filled in the sheets', py: `assert near(sheets.sort_index().values, [.14, .30, .56], .001), "<code>value_counts(normalize=True)</code>"` },
    { t: 'An explanation', py: `assert len(explain) > 120, "Write about the ages, the kind of missing, and the limits of the repair."` }
  ],
    hint: 'Perhaps those who fill in sheets at a counter are different in other ways, too, also within their age group.',
    solution: `# %%
import pandas as pd
survey = pd.read_csv("data/survey.csv")
raw = survey["wants_workshops"].mean()
sheets = survey["age_group"].value_counts(normalize=True)
true_share = pd.Series({"18-34": 0.34, "35-54": 0.38, "55+": 0.28})
weighted = (survey.groupby("age_group")["wants_workshops"].mean() * true_share).sum()
raw, weighted, sheets
# %%
explain = ("Older customers filled in most of the sheets, and they want workshops less often, so the raw share is too low. "
           "The gaps depend on the age, which we know, so weighting helps. It can't repair differences within an age group, "
           "for example if people who like repairing are more willing to fill in a sheet.")`
  }
});
