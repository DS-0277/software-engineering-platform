window.LESSONS.push({
  id: 'preparing-fix-it',
  title: 'Fix-it set: preparation that changes the answer',
  summary: 'Five datasets prepared in a way that changes the answer.',
  sections: [
    {
      heading: 'The answer was decided in cell 2',
      html: `
<p>Between loading and result there are always decisions: what is thrown out, what is filled, what is capped. The five notebooks here do it in a way that <b>decides the result</b>. Each looks tidy, and none has an error message.</p>
`,
      tip: 'For every line that removes or changes rows, ask: whom does this hit, and would they have pulled the result into a certain direction?'
    }
  ],
  exercises: [
    {
      id: 'preparing-fix-it-1',
      title: 'Ticket 1: the harmless dropna',
      instructions: `<p>"The average rating of our customers is 8.1." In reality there are many unhappy ones. The notebook only wants to tidy up a little.</p>
<p>Repair <code>rating</code>, the mean over <b>all</b> customers with a rating.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(41); _k = 800; _v = _r.integers(0, 12, _k); d = _p.DataFrame({"customer": range(1, _k+1), "visits": _v, "rating": _n.clip((4.2 + .45*_v + _r.normal(0, 1, _k)).round(0), 1, 10), "birthday": "1980-01-01", "club_since": "2024-05-01"})
d.loc[_v < 6, "club_since"] = None; d.loc[_r.random(_k) < .5, "birthday"] = None; d.loc[_r.random(_k) < .04, "rating"] = _n.nan`,
      cells: [`import pandas as pd
clean = d.dropna()
rating = clean["rating"].mean()
len(d), len(clean), rating`],
      goals: [
      { t: 'All customers with a rating', py: `assert near(rating, d["rating"].mean()), "<code>dropna()</code> without <code>subset</code> throws out everybody without a birthday or without the club, and these are the rare visitors."` }
    ],
      hint: '<code>d.dropna(subset=["rating"])</code>',
      solution: `# %%
import pandas as pd
clean = d.dropna(subset=["rating"])
rating = clean["rating"].mean()
len(d), len(clean), rating`
    },
    {
      id: 'preparing-fix-it-2',
      title: 'Ticket 2: zero is not nothing',
      instructions: `<p>"On Sundays we sell almost nothing." The shops are closed on some Sundays, and the notebook filled those gaps.</p>
<p>Repair <code>sunday</code>: the average sales on Sundays on which the shop was <b>open</b>.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(52); _t = _p.date_range("2026-01-01", "2026-06-30"); _s = _p.Series(_r.normal(640, 80, len(_t)).round(0)); _s[_t.dayofweek == 6] = _s[_t.dayofweek == 6]*.9; _s[(_t.dayofweek == 6) & (_r.random(len(_t)) < .6)] = _n.nan
days = _p.DataFrame({"date": _t, "sales": _s})`,
      cells: [`import pandas as pd
days["sales"] = days["sales"].fillna(0)
sunday = days.loc[days["date"].dt.day_name() == "Sunday", "sales"].mean()
sunday`],
      goals: [
      { t: 'Only open Sundays', py: `assert sunday > 450 and near(sunday, days.loc[(days["date"].dt.day_name() == "Sunday") & (days["sales"].fillna(0) > 0), "sales"].mean()), "A closed day is a gap, not a day with $0. Don't fill it."` }
    ],
      hint: 'Delete the line with <code>fillna</code> and run the notebook again from the start, because the old cell has changed <code>days</code>.',
      solution: `# %%
import pandas as pd
sunday = days.loc[days["date"].dt.day_name() == "Sunday", "sales"].mean()
sunday`
    },
    {
      id: 'preparing-fix-it-3',
      title: 'Ticket 3: the fence that ate the customers',
      instructions: `<p>"Our best customers spend $60 a month." Outliers were removed before. Unfortunately those were the best customers.</p>
<p>Repair <code>top10</code>: the average spending of the top 10% of all customers.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(63); c = _p.DataFrame({"customer": range(1, 2001), "spend": _r.lognormal(3.2, .8, 2000).round(2)})`,
      cells: [`import pandas as pd
q1, q3 = c["spend"].quantile([0.25, 0.75])
c2 = c[c["spend"] < q3 + 1.5 * (q3 - q1)]
top10 = c2["spend"].nlargest(len(c2) // 10).mean()
len(c) - len(c2), top10`],
      goals: [
      { t: 'The real top 10%', py: `assert near(top10, c["spend"].nlargest(200).mean()), "These large values are no mistakes. Spending is lopsided, so the usual fence cuts off real people."` }
    ],
      hint: 'Without a fence: <code>c["spend"].nlargest(len(c) // 10).mean()</code>',
      solution: `# %%
import pandas as pd
top10 = c["spend"].nlargest(len(c) // 10).mean()
top10`
    },
    {
      id: 'preparing-fix-it-4',
      title: 'Ticket 4: the disappeared effect',
      instructions: `<p>"The feed has no effect." But the gaps were filled with the mean of <b>all</b> plants, and mostly plants of one group had gaps.</p>
<p><code>plants</code> has the columns <code>feed</code> (0 or 1) and <code>kg</code> (with gaps). The gaps came about by chance: some labels fell off. Repair <code>effect</code>: the mean with feed minus the mean without.</p>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(74); _f = _r.integers(0, 2, 600); plants = _p.DataFrame({"feed": _f, "kg": (4 + 1.0*_f + _r.normal(0, .8, 600)).round(2)}); plants.loc[_r.random(600) < _n.where(_f == 1, .6, .1), "kg"] = _n.nan`,
      cells: [`import pandas as pd
k = plants["kg"].fillna(plants["kg"].mean())
effect = k[plants["feed"] == 1].mean() - k[plants["feed"] == 0].mean()
effect`],
      goals: [
      { t: 'The effect of the feed', py: `m = plants.groupby("feed").kg.mean(); assert near(effect, m[1] - m[0], .02), "The fill pulls both groups towards the middle. For comparing means you don't need to fill at all."` }
    ],
      hint: '<code>plants.groupby("feed")["kg"].mean()</code> skips the gaps.',
      solution: `# %%
import pandas as pd
m = plants.groupby("feed")["kg"].mean()
effect = m[1] - m[0]
effect`
    }
  ],
  quiz: [
    { q: 'When is <code>fillna(0)</code> right?', options: ['Always, it is the simplest', 'Never', 'When the gap really means zero, such as no harvest from a dead plant', 'When there are few gaps'], answer: 2, explain: 'The meaning of the gap decides, not the convenience.' },
    { q: 'What is the danger of <code>dropna()</code> without <code>subset</code>?', options: ['It is slow', 'One gap in an unimportant column throws out the whole row, and often certain people', 'It changes the types', 'It sorts the rows'], answer: 1, explain: 'Always say which columns you need.' },
    { q: 'Two analyses of the same data give opposite answers. Where do you look first?', options: ['In the charts', 'In the lines that throw out, fill or change rows', 'In the version of pandas', 'In the title'], answer: 1, explain: 'The answer is often decided before the calculation starts.' }
  ],
  project:
  {
    id: 'preparing-fix-it-p',
    title: 'Ticket 5: which answer do you want?',
    instructions: `<p>Two colleagues have analysed the same table. One says: "The new pots are better by 0.6 kg." The other says: "They are worse."</p>
<p><code>t</code> has <code>pot</code> (<code>"old"</code>, <code>"new"</code>) and <code>kg</code>. In the notebook you see what each of them did.</p>
<ol><li>Find out what is wrong with each preparation. Some weights are typing mistakes: a missing decimal point. The gaps are plants that <b>died</b>, and dead plants bring 0 kg.</li><li><code>honest</code>: the difference new minus old in the mean harvest <b>per planted plant</b>, with repaired typing mistakes and with 0 for dead plants.</li><li><code>survivors</code>: the same difference only among the plants that lived.</li><li><code>died</code>: the share of dead plants per pot, as a Series.</li><li><code>text_for_rosa</code>: two or three sentences that mention both numbers and the deaths.</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1086); _k = 200; _p1 = _n.repeat(["old", "new"], _k//2); _w = (4.6 + .55*(_p1 == "new") + _r.normal(0, .7, _k)).round(1); _d = _r.random(_k) < _n.where(_p1 == "new", .24, .05); _w[_d] = _n.nan
_i = _n.where(~_d & (_p1 == "old"))[0][[3, 11, 30]]; _w[_i] = _w[_i]*10
t = _p.DataFrame({"pot": _p1, "kg": _w}).sample(frac=1, random_state=2, ignore_index=True)`,
    cells: [`import pandas as pd
# colleague 1
a = t.dropna()
a = a[a["kg"] < 20]
print("colleague 1:", a[a["pot"] == "new"]["kg"].mean() - a[a["pot"] == "old"]["kg"].mean())

# colleague 2
b = t.fillna(0)
print("colleague 2:", b[b["pot"] == "new"]["kg"].mean() - b[b["pot"] == "old"]["kg"].mean())`, ``, `text_for_rosa = ""`],
    goals: [
    { t: 'Per planted plant', py: `w = t.kg.where(~(t.kg > 20), t.kg / 10); z = w.fillna(0).groupby(t.pot).mean(); assert near(honest, z["new"] - z["old"], .005), "Divide the typing mistakes by 10, then fill the gaps with 0. Here zero is the truth: a dead plant brings nothing."` },
    { t: 'Among the survivors', py: `w = t.kg.where(~(t.kg > 20), t.kg / 10); z = w.groupby(t.pot).mean(); assert near(survivors, z["new"] - z["old"], .005), "With the repaired weights, but without the gaps."` },
    { t: 'The dead plants', py: `assert near(died.sort_index().values, t.kg.isna().groupby(t.pot).mean().sort_index().values), "<code>t[\\"kg\\"].isna().groupby(t[\\"pot\\"]).mean()</code>"` },
    { t: 'Sentences for Rosa', py: `assert len(text_for_rosa) > 120, "Both numbers, and the plants that died."` }
  ],
    hint: 'The same <code>fillna(0)</code> was wrong in ticket 2, and here it is right. What a gap <b>means</b> decides.',
    solution: `# %%
import pandas as pd
# %%
kg = t["kg"].where(~(t["kg"] > 20), t["kg"] / 10)
per_plant = kg.fillna(0).groupby(t["pot"]).mean()
honest = per_plant["new"] - per_plant["old"]
alive = kg.groupby(t["pot"]).mean()
survivors = alive["new"] - alive["old"]
died = kg.isna().groupby(t["pot"]).mean()
honest, survivors, died
# %%
text_for_rosa = (f"Plants that live in the new pots bring {survivors:.1f} kg more. But {died['new']:.0%} of them died, against {died['old']:.0%} in the old pots. "
                 f"Per planted plant that is {honest:+.1f} kg, so we shouldn't switch before we know why they die.")
print(text_for_rosa)`
  }
});
