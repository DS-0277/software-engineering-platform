window.LESSONS.push({
  id: 'why-randomise',
  title: 'Why randomising works',
  summary: 'Balancing what you can\'t see.',
  sections: [
    {
      heading: 'The gardener who means well',
      html: `
<p>Juno wants to test a new feed. They give it to the 20 plants that "look as if they need it". After four weeks, the plants with the feed are smaller. Is the feed bad? No: the weak plants got it.</p>
<p>Whenever a person decides who gets what, the groups already differ <b>before</b> the start. The reasons are often invisible: the light, the soil, the hand that waters.</p>
`
    },
    {
      heading: 'What the dice can do that you can\'t',
      html: `
<p>If chance decides, no property of the plants can have an influence on the group. Neither the ones you know nor the ones you have never thought of. On average, both groups are alike in <b>everything</b>, except in what you give them.</p>
<div class="ds-slot" data-i="0"></div>
<p>Chance isn't perfect in a single trial: the groups can still differ a little. But this difference is exactly what the standard error and the p-value calculate with. The other two gaps don't show up in any calculation.</p>
`,
      examples: [
        { caption: 'Three ways to choose 20 of 40', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(14)
health = rng.normal(50, 10, 40)                     # hidden: nobody measures it

def gap(chosen):                                     # how much healthier is the chosen group?
    return health[chosen].mean() - np.delete(health, chosen).mean()

weak = np.argsort(health + rng.normal(0, 6, 40))[:20]             # "they look weak"
front = np.argsort(-health + rng.normal(0, 25, 40))[:20]          # the front row, sunnier
lots = [gap(rng.choice(40, 20, replace=False)) for _ in range(5000)]
print(f"weak ones chosen by eye:   {gap(weak):+.1f}")
print(f"the front row:             {gap(front):+.1f}")
print(f"by lot, average of 5,000:  {np.mean(lots):+.2f}, usually within ±{np.quantile(np.abs(lots), 0.95):.1f}")`, out: [{"k":"text","v":"weak ones chosen by eye:   -16.4\nthe front row:             +7.5\nby lot, average of 5,000:  -0.05, usually within ±7.2\n"}] }
      ]
    },
    {
      heading: 'How to do it properly',
      html: `
<ul><li>Make a list of all plants first. Then draw. Not the other way round.</li><li>Use code with a fixed seed, and save the list. Then everyone can check it.</li><li>"Every second one", "the left bed" or "by day of the week" isn't random. Someone can guess what comes next, and choose accordingly.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p><code>permutation</code> of a prepared list gives exactly equal groups. Drawing <code>rng.choice(["old", "new"], 12)</code> for each plant can also end 9 to 3.</p>
`,
      examples: [
        { caption: 'A fair list in three lines', kind: 'cell', lang: 'python', code: `import pandas as pd
rng = np.random.default_rng(2026)
plan = pd.DataFrame({"plant": np.arange(1, 13), "feed": rng.permutation(["old", "new"] * 6)})
print(plan.T.to_string(header=False))`, out: [{"k":"text","v":"plant    1    2    3    4    5    6    7    8    9   10   11   12\nfeed   old  new  new  old  new  old  old  new  new  new  old  old\n"}] }
      ],
      tip: 'Randomising replaces neither careful measuring nor enough plants. It takes care of one thing: that the comparison is fair.'
    }
  ],
  exercises: [
    {
      id: 'why-randomise-1',
      title: 'Draw the groups',
      instructions: `<p><code>plants</code> holds 60 plants with <code>id</code>, <code>start_cm</code> and <code>leaves</code>.</p>
<ol><li>A column <code>group</code> with exactly 30 × <code>"new"</code> and 30 × <code>"old"</code>, drawn at random with <code>rng</code>.</li><li><code>balance</code>: a table with the group means of <code>start_cm</code> and <code>leaves</code>.</li><li>A function <code>smd(col)</code>: the standardised difference: (mean new − mean old) / standard deviation of all plants (<code>ddof=1</code>).</li><li><code>gaps</code>: 2,000 times, draw new groups and calculate <code>smd</code> for <code>start_cm</code>. (An array.)</li><li><code>usual</code>: the share of these whose size is under 0.5.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(140); plants = _p.DataFrame({"id": range(1, 61), "start_cm": _r.normal(12, 2.5, 60).round(1), "leaves": _r.poisson(7, 60)})`,
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(5)
plants.head(3)`, ``],
      goals: [
      { t: 'Exactly 30 and 30', py: `assert plants["group"].value_counts().to_dict() == {"new": 30, "old": 30} and plants["group"].iloc[:30].nunique() == 2 and "rng" in src, "<code>rng.permutation([\\"new\\", \\"old\\"] * 30)</code>"` },
      { t: 'A balance table', py: `k = plants.groupby("group")[["start_cm", "leaves"]].mean(); assert near(balance.loc["new", "start_cm"], k.loc["new", "start_cm"]) and near(balance.loc["old", "leaves"], k.loc["old", "leaves"]), "<code>plants.groupby(\\"group\\")[[\\"start_cm\\", \\"leaves\\"]].mean()</code>"` },
      { t: 'The standardised difference', py: `k = plants.groupby("group")["leaves"].mean(); assert near(smd("leaves"), (k["new"] - k["old"]) / plants["leaves"].std()), "Difference of the means ÷ <code>plants[col].std()</code>"` },
      { t: 'What is usual?', py: `assert len(gaps) == 2000 and abs(np.mean(gaps)) < .03 and abs(np.std(gaps) - .26) < .03 and near(usual, (np.abs(gaps) < .5).mean()), "In every round: a new permutation, then the difference."` }
    ],
      done: 'With 60 plants, a standardised difference of up to about 0.5 is still normal chance. It isn\'t a sign that something went wrong.',
      hint: 'In the loop: <code>g = rng.permutation(...)</code>, then <code>x[g == "new"].mean() - x[g == "old"].mean()</code>.',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(5)
# %%
labels = ["new", "old"] * 30
plants["group"] = rng.permutation(labels)
balance = plants.groupby("group")[["start_cm", "leaves"]].mean()
def smd(col):
    m = plants.groupby("group")[col].mean()
    return (m["new"] - m["old"]) / plants[col].std()

x, gaps = plants["start_cm"].to_numpy(), []
for _ in range(2000):
    g = rng.permutation(labels)
    gaps.append((x[g == "new"].mean() - x[g == "old"].mean()) / x.std(ddof=1))
gaps = np.array(gaps)
usual = (np.abs(gaps) < 0.5).mean()
print(smd("start_cm"), usual)
balance`
    },
    {
      id: 'why-randomise-2',
      title: 'Random or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Random', 'Not random'],
      items: [
      { text: 'The list of the 80 beds is shuffled by code, the first 40 get the new feed', bucket: 'Random', why: 'Every bed had the same chance.' },
      { text: 'For each visitor, the computer tosses a coin', bucket: 'Random', why: 'Independent of everything.' },
      { text: 'Every second customer who comes in', bucket: 'Not random', why: 'Whoever is at the till can wait for a friendly one.' },
      { text: 'Plants with even numbers. The numbers were given along the wall', bucket: 'Not random', why: 'Perhaps the even ones stand in the shade.' },
      { text: 'Customers who sign up for the new version themselves', bucket: 'Not random', why: 'They are the most curious ones.' },
      { text: 'Mondays old, Tuesdays new', bucket: 'Not random', why: 'Mondays are different from Tuesdays.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does randomising achieve?', options: ['The groups are exactly equal', 'On average, the groups are alike in everything, also in what nobody measures', 'The sample becomes representative of the population', 'You need fewer plants'], answer: 1, explain: 'What is left is chance, and you can calculate with that.' },
    { q: 'After drawing lots, the new group is 0.3 standard deviations older (60 people). What does it mean?', options: ['The lots were wrong, draw again', 'This is normal chance in small groups', 'The test can\'t be evaluated', 'Age is the cause of the effect'], answer: 1, explain: 'Drawing again until it looks nice breaks the rules of the test. If age matters, adjust for it (Lesson 16.2) or use blocks (Lesson 14.5).' },
    { q: 'Why is "every second customer" not a good method?', options: ['The groups are unequal in size', 'People can foresee the next assignment and influence who comes when', 'It is too slow', 'It only works with 100 customers'], answer: 1, explain: 'The assignment must be unpredictable.' }
  ],
  project:
  {
    id: 'why-randomise-p',
    title: 'Shuffled, or only stirred?',
    instructions: `<p>Three helpers have each made a list: which of 200 customers (<code>age</code>, <code>spend_before</code>) get the voucher? Only one of them really drew lots. <code>lists</code> holds the columns <code>ann</code>, <code>ben</code> and <code>cleo</code> (1 = voucher).</p>
<ol><li><code>table</code>: for each helper (rows <code>ann</code>, <code>ben</code>, <code>cleo</code>) and each of the two columns <code>age</code> and <code>spend_before</code>, the standardised difference between voucher and no voucher.</li><li><code>size</code>: a dictionary {helper: number of vouchers}.</li><li><code>runs</code>: a dictionary {helper: how often the value changes from one row to the next}. (With real lots, about half of the time.)</li><li><code>honest</code>: the name of the helper with the real lots.</li><li><code>reason</code>: one sentence each about the other two.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(141); lists = _p.DataFrame({"age": _r.integers(20, 80, 200), "spend_before": _r.gamma(3, 15, 200).round(2)})
lists["ann"] = _n.tile([1, 0], 100); _z = lists.spend_before + _r.normal(0, 25, 200); lists["ben"] = (_z.rank() > 100).astype(int); lists["cleo"] = _r.permutation([1, 0] * 100)`,
    cells: [`import numpy as np, pandas as pd
lists.head(4)`, ``, `reason = ""`],
    goals: [
    { t: 'Six differences', py: `for h in ["ann", "ben", "cleo"]:
    for c in ["age", "spend_before"]:
        q = lists.groupby(h)[c].mean(); assert near(table.loc[h, c], (q[1] - q[0]) / lists[c].std()), "(mean with voucher − mean without) / standard deviation of all"` },
    { t: 'Sizes and changes', py: `assert size == {h: 100 for h in ["ann", "ben", "cleo"]} and runs == {h: int((lists[h].diff().abs() == 1).sum()) for h in ["ann", "ben", "cleo"]}, "<code>(lists[h].diff().abs() == 1).sum()</code>"` },
    { t: 'Who drew lots?', py: `assert honest == "cleo", "One list is balanced, but far too regular."` },
    { t: 'Reasons', py: `assert len(reason) > 60, "What did each of the two do?"` }
  ],
    hint: 'One list changes in every row: 199 times.',
    solution: `# %%
import numpy as np, pandas as pd
helpers, cols = ["ann", "ben", "cleo"], ["age", "spend_before"]
def smd(h, c):
    m = lists.groupby(h)[c].mean()
    return (m[1] - m[0]) / lists[c].std()

table = pd.DataFrame({c: {h: smd(h, c) for h in helpers} for c in cols})
size = {h: int(lists[h].sum()) for h in helpers}
runs = {h: int((lists[h].diff().abs() == 1).sum()) for h in helpers}
honest = "cleo"
print(size, runs)
table
# %%
reason = "Ann simply took every second customer: balanced here, but anyone can guess who comes next. Ben gave the voucher mostly to people who already spend a lot, so the groups differ from the start."`
  }
});
