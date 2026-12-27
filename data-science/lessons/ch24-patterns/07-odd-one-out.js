window.LESSONS.push({
  id: 'odd-one-out',
  title: 'Finding the odd one out',
  summary: 'Anomaly detection without labels.',
  sections: [
    {
      heading: '"Strange" compared with what?',
      html: `
<p>Nobody has marked which readings are wrong. So you first describe what is <b>normal</b>, and look for whatever doesn't fit. Three levels:</p>
<ol><li><b>A single value</b> is impossible or extreme: −999 °C.</li><li><b>A combination</b> is strange: 30 °C is normal, and so is midnight, but not both together.</li><li><b>A pattern in time</b> is strange: every single value is fine, but the thermometer has been showing exactly 21.4 for four days.</li></ol>
`
    },
    {
      heading: 'Simple rules first',
      html: `
<ul><li>Limits from expert knowledge ("a greenhouse is never below −20 °C").</li><li><b>Robust z-value:</b> (value − median) / (1.4826 · MAD). MAD is the median distance from the median. Unlike mean and standard deviation, both are hardly pulled along by the outliers. Above about 3.5: have a look.</li><li>Compare with <b>neighbours:</b> bed A against B and C at the same time.</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>With normal z-values, the two broken readings hide behind the spread that they have caused themselves.</p>
`,
      examples: [
        { caption: 'Robust against normal', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
x = pd.Series([20.1, 20.4, 19.8, 20.0, 20.3, 19.9, 95.0, 97.0])
z = (x - x.mean()) / x.std()
mad = (x - x.median()).abs().median()
print(pd.DataFrame({"value": x, "z": z.round(1), "robust": ((x - x.median()) / (1.4826 * mad)).round(1)}).tail(3).to_string())`, out: [{"k":"text","v":"   value    z  robust\n5   19.9 -0.5    -0.8\n6   95.0  1.6   201.8\n7   97.0  1.6   207.2\n"}] }
      ]
    },
    {
      heading: 'Many columns: the isolation forest',
      html: `
<p>The idea is charming: divide the data again and again at random (random column, random threshold). A strange point is <b>alone quickly</b>, a normal one in the crowd only after many cuts. The mean number of cuts over many random trees is the score.</p>
<div class="ds-slot" data-i="0"></div>
<p>The <b>local outlier factor</b> compares the density round a point with that round its neighbours.</p>
`,
      examples: [
        { caption: 'Alone quickly', kind: 'cell', lang: 'python', code: `from sklearn.ensemble import IsolationForest
rng = np.random.default_rng(247)
hour = rng.uniform(0, 24, 1000)
temp = 18 + 8 * np.sin((hour - 9) / 24 * 2 * np.pi) + rng.normal(0, 1, 1000)
X = np.r_[np.c_[hour, temp], [[2, 25]]]                                   # 25 degrees at 2 am
s = -IsolationForest(n_estimators=300, random_state=0).fit(X).score_samples(X)
print("rank of the warm night among 1,001:", int((s > s[-1]).sum()) + 1)
from sklearn.neighbors import LocalOutlierFactor
lof = LocalOutlierFactor(20).fit((X - X.mean(axis=0)) / X.std(axis=0))
print("rank with the local outlier factor:", int((lof.negative_outlier_factor_ < lof.negative_outlier_factor_[-1]).sum()) + 1)`, out: [{"k":"text","v":"rank of the warm night among 1,001: 1\nrank with the local outlier factor: 1\n"}] }
      ]
    },
    {
      heading: 'From the score to work',
      html: `
<ul><li>Without labels there is <b>no</b> accuracy. Let somebody check the 20 strangest cases: how many were really a problem? This is your precision.</li><li>The threshold comes from the capacity: "Juno can look at 5 alarms a day."</li><li>Strange isn't the same as wrong. The strangest customer may be the best one.</li></ul>
`,
      tip: 'For time series: first subtract the usual daily and weekly pattern, then look for strange values in what is left.'
    }
  ],
  exercises: [
    {
      id: 'odd-one-out-1',
      title: 'Two levels of strange',
      instructions: `<p><code>d</code> holds 2,000 readings: <code>hour</code>, <code>temp</code>, <code>humidity</code>. Six rows are broken, but nobody says which.</p>
<ol><li><code>robust(x)</code>: robust z-values of a Series.</li><li><code>single</code>: the index of all rows with |robust z| above 4 in <code>temp</code> or <code>humidity</code> (list).</li><li><code>usual</code>: per full hour (<code>d["hour"].astype(int)</code>) the median of <code>temp</code>. <code>rest</code>: <code>temp</code> minus the usual value of the hour.</li><li><code>combo</code>: the index of all rows with |robust(rest)| above 5 (list).</li><li><code>forest</code>: the index of the 6 strangest rows according to an <code>IsolationForest(n_estimators=300, max_samples=1000, random_state=0)</code> on <code>rest</code> and <code>humidity</code> (with the usual 256 rows per tree, it is too coarse here).</li><li><code>both</code>: the rows that are in <code>combo</code> <b>or</b> <code>single</code>, sorted.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2471); _h = _r.uniform(0, 24, 2000); _t = 17 + 9 * _n.sin((_h - 9) / 24 * 2 * _n.pi) + _r.normal(0, 1, 2000); _u = _n.clip(70 - 1.4 * (_t - 17) + _r.normal(0, 4, 2000), 5, 100); d = _p.DataFrame({"hour": _h.round(2), "temp": _t.round(1), "humidity": _u.round(0)})
d.loc[101, "temp"] = 85.0; d.loc[640, "humidity"] = 0; d.loc[1203, "temp"] = -40.0
d.loc[377, ["hour", "temp"]] = [2.5, 25.0]; d.loc[1500, ["hour", "temp"]] = [14.0, 8.0]; d.loc[1811, ["hour", "temp"]] = [4.1, 27.5]`,
      cells: [`import numpy as np, pandas as pd
from sklearn.ensemble import IsolationForest
d.describe().round(1)`, ``],
      goals: [
      { t: 'Robust z-values', py: `x_ = pd.Series([1, 2, 3, 4, 100.]); assert near(robust(x_).tolist(), ((x_ - 3) / (1.4826 * 1)).tolist(), 1e-3), "Median, then the median of the distances from it, times 1.4826"` },
      { t: 'Impossible values', py: `assert {101, 640, 1203} <= set(single) and len(single) <= 12, "<code>d.index[(robust(d[\\"temp\\"]).abs() &gt; 4) | ...]</code>"` },
      { t: 'Strange for this hour', py: `assert {377, 1500, 1811, 101, 1203} <= set(combo) and len(combo) <= 12, "<code>d.groupby(d[\\"hour\\"].astype(int))[\\"temp\\"].transform(\\"median\\")</code>"` },
      { t: 'The forest', py: `assert len(forest) == 6 and len(set(forest) & {101, 640, 1203, 377, 1500, 1811}) >= 4 and sorted(set(single) | set(combo)) == list(both), "<code>-m.score_samples(...)</code>, the six largest"` }
    ],
      hint: '<code>usual = d.groupby(d["hour"].astype(int))["temp"].transform("median")</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.ensemble import IsolationForest
# %%
def robust(x):
    away = x - x.median()
    return away / (1.4826 * away.abs().median())

single = d.index[(robust(d["temp"]).abs() > 4) | (robust(d["humidity"]).abs() > 4)].tolist()
usual = d.groupby(d["hour"].astype(int))["temp"].transform("median")
rest = d["temp"] - usual
combo = d.index[robust(rest).abs() > 5].tolist()
F = pd.DataFrame({"rest": rest, "humidity": d["humidity"]})
strange = pd.Series(-IsolationForest(n_estimators=300, max_samples=1000, random_state=0).fit(F).score_samples(F), d.index)
forest = strange.nlargest(6).index.tolist()
both = sorted(set(single) | set(combo))
print(single, combo, forest)
d.loc[both]`
    },
    {
      id: 'odd-one-out-2',
      title: '40 alarms a day',
      instructions: `<p>Your anomaly detector reports 40 readings a day. Juno has looked at 100 of them: 3 were real problems. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Raise the threshold to what Juno can check, and use the 100 checked ones to improve the rules', why: 'Yes. Now you have the first labels.' },
      { text: 'Switch it off', why: 'Three real problems were in there.' },
      { text: 'Lower the threshold so that nothing is missed', why: 'Then there will be 200 alarms, and nobody will look any more.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Why median and MAD instead of mean and standard deviation?', options: ['They are faster', 'Outliers hardly pull them along', 'They are always smaller', 'They need no data'], answer: 1, explain: 'Otherwise the outliers hide themselves.' },
    { q: 'What is the idea of the isolation forest?', options: ['Strange points have many neighbours', 'Strange points are separated from the rest after a few random cuts', 'It learns from labelled errors', 'It calculates the mean'], answer: 1, explain: 'Alone quickly = suspicious.' },
    { q: 'You have no labels. How do you judge your detector?', options: ['By its accuracy', 'Not at all', 'Have a sample of the reported cases checked and count the real problems', 'By the number of alarms'], answer: 2, explain: 'This gives you a precision, and the first labels.' }
  ],
  project:
  {
    id: 'odd-one-out-p',
    title: 'The sensor that lies',
    instructions: `<p>One of the four thermometers in <code>sensors.csv</code> got stuck. Another bed is always a bit too warm, and −999 means "no reading". Find it all.</p>
<ol><li><code>d</code>: <code>time</code> as a date, −999 in <code>temp_c</code> as a gap. <code>n_missing</code>: the number of these gaps.</li><li><code>W</code>: a table: rows = <code>time</code>, columns = beds A to D, values = <code>temp_c</code>.</li><li><code>offset</code>: per bed: the median of (bed − median of the four beds at the same time). <code>warm</code>: the bed with the largest.</li><li><code>flat</code>: a table like <code>W</code>: the number of <b>different</b> values in the last 24 readings (<code>W[b].rolling(24).apply(lambda v: len(set(v)), raw=True)</code>). <code>stuck</code>: the bed with the smallest value.</li><li><code>start</code>, <code>end</code>: the first and last day (<code>"YYYY-MM-DD"</code>) on which the readings of this bed didn't change at all for the whole day.</li><li><code>alarm</code>: a rule for Juno in one sentence that would have reported it on the first day.</li></ol>`,
    kind: 'nb',
    data: ['sensors'],
    cells: [`import numpy as np, pandas as pd
d = pd.read_csv("data/sensors.csv", parse_dates=["time"])
d.head(3)`, ``, `alarm = ""`],
    goals: [
    { t: 'Gaps', py: `q = pd.read_csv("data/sensors.csv"); assert n_missing == (q.temp_c == -999).sum() and d.temp_c.min() > -100, "<code>.replace(-999, np.nan)</code>"` },
    { t: 'Side by side', py: `assert W.shape[1] == 4 and list(W.columns) == list("ABCD") and near(W["B"].iloc[1], d[(d.bed == "B")].sort_values("time").temp_c.iloc[1]), "<code>d.pivot(index=\\"time\\", columns=\\"bed\\", values=\\"temp_c\\")</code>"` },
    { t: 'Always too warm', py: `o_ = W.sub(W.median(axis=1), axis=0).median(); assert near(offset.tolist(), o_.tolist(), .01) and warm == o_.idxmax() == "C", "<code>W.sub(W.median(axis=1), axis=0).median()</code>"` },
    { t: 'Stuck', py: `g_ = W[stuck].groupby(W.index.date).nunique(); z_ = [str(x) for x in g_.index[g_ == 1]]; assert stuck == "D" and str(start) == z_[0] and str(end) == z_[-1], "<code>W[stuck].groupby(W.index.date).nunique()</code>: days with only one value"` },
    { t: 'The rule', py: `assert len(alarm) > 40, "For example: \\"If a bed shows ... for ... hours\\""` }
  ],
    hint: '<code>flat.min().idxmin()</code>',
    solution: `# %%
import numpy as np, pandas as pd
d = pd.read_csv("data/sensors.csv", parse_dates=["time"])
# %%
n_missing = int((d["temp_c"] == -999).sum())
d["temp_c"] = d["temp_c"].replace(-999, np.nan)
W = d.pivot(index="time", columns="bed", values="temp_c")
offset = W.sub(W.median(axis=1), axis=0).median()
warm = offset.idxmax()
flat = W.apply(lambda c: c.rolling(24).apply(lambda v: len(set(v)), raw=True))
stuck = flat.min().idxmin()
per_day = W[stuck].groupby(W.index.date).nunique()
days = per_day.index[per_day == 1]
start, end = str(days[0]), str(days[-1])
print(n_missing, offset.round(2).to_dict(), warm, stuck, start, end)
flat.min()
# %%
alarm = f"If a bed shows exactly the same temperature for 6 hours in a row, while the others change, somebody checks the thermometer. For bed {stuck}, this would have rung on the first day."`
  }
});
