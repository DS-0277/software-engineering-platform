window.LESSONS.push({
  id: 'unseen',
  title: 'Data the model hasn\'t seen',
  summary: 'Training and test sets.',
  sections: [
    {
      heading: 'Learning by heart isn\'t knowing',
      html: `
<p>A pupil who gets the exam questions beforehand gets full marks. Have they understood anything? You only find out with <b>new</b> questions. It is the same with models: many can learn their training data by heart.</p>
<p>So you put a part of the data aside <b>before you begin</b>: the <b>test set</b>. The model never sees it. In the end you test on it, once.</p>
<div class="ds-slot" data-i="0"></div>
<p>With one neighbour, the model makes almost no mistakes in training: each delivery is its own nearest neighbour. In the test it is the <b>worst</b>. Only the second column counts.</p>
`,
      examples: [
        { caption: 'Training and test', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsRegressor
from sklearn.metrics import mean_absolute_error
d = pd.read_csv("data/deliveries.csv")
cols = ["distance_km", "rain", "weight_kg"]
train, test = train_test_split(d, test_size=0.25, random_state=1)
for k in [1, 5, 40]:
    m = KNeighborsRegressor(n_neighbors=k).fit(train[cols], train["hours"])
    a = mean_absolute_error(train["hours"], m.predict(train[cols]))
    b = mean_absolute_error(test["hours"], m.predict(test[cols]))
    print(f"{k:>2} neighbours: error in training {a:.2f} h, in the test {b:.2f} h")`, out: [{"k":"text","v":" 1 neighbours: error in training 0.01 h, in the test 1.72 h\n 5 neighbours: error in training 1.17 h, in the test 1.34 h\n40 neighbours: error in training 1.36 h, in the test 1.37 h\n"}] }
      ]
    },
    {
      heading: 'Three parts are better than two',
      html: `
<p>You will try many models. Each time you look at the test, a little of it leaks into your decisions. After fifty tries, the best is partly the <b>luckiest</b>. So:</p>
<ul><li><b>Training:</b> the model learns here.</li><li><b>Validation:</b> you compare models and settings here (or cross-validation, Lesson 19.5).</li><li><b>Test:</b> once, at the very end.</li></ul>
`
    },
    {
      heading: 'How to split',
      html: `
<ul><li><b>By lot</b>, if the rows are independent.</li><li><b>By time</b>, if you predict the future: train on the past, test on what came after.</li><li><b>By group</b>, if several rows belong to the same customer, garden or shop.</li></ul>
`,
      tip: '<code>random_state=1</code> makes the split repeatable. Don\'t try out several values until the result looks nice.'
    }
  ],
  exercises: [
    {
      id: 'unseen-1',
      title: 'Fifty tries',
      instructions: `<p>How lucky can you get? The columns here are <b>pure chance</b>: no model can predict anything.</p>
<ol><li><code>train</code>, <code>val</code>, <code>test</code>: split <code>z</code> (900 rows) into 300 rows each, in this order (<code>iloc</code>).</li><li>For each of the 60 columns <code>c0</code> to <code>c59</code>: a "model" that predicts 1 if the column is above 0. <code>acc</code>: a Series with the accuracy of each on <code>val</code> (index = column name).</li><li><code>best</code>: the name of the best column, <code>val_acc</code>: its accuracy on <code>val</code>.</li><li><code>test_acc</code>: its accuracy on <code>test</code>.</li><li><code>lesson</code>: explain the difference in one sentence.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(1921); z = _p.DataFrame(_r.normal(size=(900, 60)), columns=[f"c{i}" for i in range(60)]); z["y"] = _r.integers(0, 2, 900)`,
      cells: [`import numpy as np, pandas as pd
z.iloc[:3, -4:]`, ``, `lesson = ""`],
      goals: [
      { t: 'Three parts', py: `assert len(train) == len(val) == len(test) == 300 and test.index[0] == 600, "<code>z.iloc[:300]</code>, <code>z.iloc[300:600]</code>, <code>z.iloc[600:]</code>"` },
      { t: 'Sixty models', py: `assert len(acc) == 60 and near(acc["c7"], ((z.iloc[300:600].c7 > 0) == (z.iloc[300:600].y == 1)).mean()), "<code>((val[c] > 0) == (val[\\"y\\"] == 1)).mean()</code>"` },
      { t: 'The winner', py: `assert best == acc.idxmax() and near(val_acc, acc.max()) and val_acc > .55, "<code>acc.idxmax()</code>"` },
      { t: 'The truth', py: `assert near(test_acc, ((test[best] > 0) == (test["y"] == 1)).mean()) and len(lesson) > 40, "The same column, this time on <code>test</code>"` }
    ],
      hint: '<code>acc = pd.Series({c: ... for c in z.columns[:-1]})</code>',
      solution: `# %%
import numpy as np, pandas as pd
# %%
train, val, test = z.iloc[:300], z.iloc[300:600], z.iloc[600:]
def accuracy(d, c):
    return ((d[c] > 0) == (d["y"] == 1)).mean()

acc = pd.Series({c: accuracy(val, c) for c in z.columns[:-1]})
best, val_acc = acc.idxmax(), acc.max()
test_acc = accuracy(test, best)
best, val_acc, test_acc
# %%
lesson = "Among sixty random columns one is lucky in the validation data. In new data, the luck is gone and only half are right."`
    },
    {
      id: 'unseen-2',
      title: 'The peek',
      instructions: `<p>In the end your model has an error of 1.21 hours in the test. You change one setting, test again, and get 1.19. What do you report?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '1.21, or you get fresh test data for the new version.', why: 'Yes. The test is only honest once.' },
      { text: 'The mean, 1.20.', why: 'The mean of an honest and a dishonest number isn\'t honest.' },
      { text: '1.19, it is the better model.', why: 'Perhaps. But now you have used the test to choose.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A model has an error of 0.1 in training and 2.4 in the test. What happened?', options: ['The test is broken', 'It has learned the training data by heart', 'It is too simple', 'It needs more columns'], answer: 1, explain: 'Overfitting. The next lessons are about this.' },
    { q: 'How often do you use the test set?', options: ['After every change', 'Before you begin', 'Once, at the end', 'Never'], answer: 2, explain: 'Otherwise it turns into a second training set.' },
    { q: 'You predict next month\'s sales. How do you split?', options: ['By lot', 'By time: train on earlier months, test on later ones', 'By shop', 'Not at all'], answer: 1, explain: 'The test should resemble the real use.' }
  ],
  project:
  {
    id: 'unseen-p',
    title: 'Train on the past',
    instructions: `<p><code>data/daily_orders.csv</code>: predict the orders of a day.</p>
<ol><li><code>train</code>: all days before 1 January 2026, <code>test</code>: from then on.</li><li>A <code>LinearRegression</code> on <code>sunshine_h</code>, <code>offer</code>, <code>holiday</code>, the weekday (dummies) and <code>t</code> (the number of the day since the start). <code>mae_time</code>: the mean absolute error on <code>test</code>.</li><li><code>mae_mix</code>: the same if you split <b>by lot</b> instead (<code>train_test_split</code>, 181 test days, <code>random_state=0</code>).</li><li><code>mae_train</code>: the error in training for the split by time.</li><li><code>ratio</code>: <code>mae_time / mae_mix</code>. <code>why</code>: why is the split by lot too optimistic here? One sentence.</li></ol>`,
    kind: 'nb',
    data: ['daily_orders'],
    cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
o["t"] = range(len(o))
X = o[["sunshine_h", "offer", "holiday", "t"]].join(pd.get_dummies(o["date"].dt.dayofweek, prefix="wd", dtype=float))
y = o["orders"]`, ``, `why = ""`],
    goals: [
    { t: 'Split by time', py: `assert len(train) == (o.date < "2026-01-01").sum() and len(test) == 181 and test["date"].min() == pd.Timestamp("2026-01-01"), "<code>o[o[\\"date\\"] < \\"2026-01-01\\"]</code>"` },
    { t: 'Two errors by time', py: `m = LinearRegression().fit(X.loc[train.index], y[train.index]); assert near(mae_time, mean_absolute_error(y[test.index], m.predict(X.loc[test.index])), .001) and near(mae_train, mean_absolute_error(y[train.index], m.predict(X.loc[train.index])), .001), "Fit on the training days, then predict both"` },
    { t: 'Split by lot', py: `A_, B_ = train_test_split(o.index, test_size=181, random_state=0); m = LinearRegression().fit(X.loc[A_], y[A_]); assert near(mae_mix, mean_absolute_error(y[B_], m.predict(X.loc[B_])), .001), "<code>train_test_split(o.index, test_size=181, random_state=0)</code>"` },
    { t: 'The reason', py: `assert near(ratio, mae_time / mae_mix, .001) and len(why) > 50, "Which days does the model know if you split by lot?"` }
  ],
    hint: 'Work with the row numbers: <code>X.loc[train.index]</code>, <code>y[train.index]</code>.',
    solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
o = pd.read_csv("data/daily_orders.csv", parse_dates=["date"])
o["t"] = range(len(o))
X = o[["sunshine_h", "offer", "holiday", "t"]].join(pd.get_dummies(o["date"].dt.dayofweek, prefix="wd", dtype=float))
y = o["orders"]
# %%
train, test = o[o["date"] < "2026-01-01"], o[o["date"] >= "2026-01-01"]
def errors(a, b):
    m = LinearRegression().fit(X.loc[a], y[a])
    return [mean_absolute_error(y[i], m.predict(X.loc[i])) for i in (a, b)]

mae_train, mae_time = errors(train.index, test.index)
mae_mix = errors(*train_test_split(o.index, test_size=181, random_state=0))[1]
ratio = mae_time / mae_mix
print(round(mae_train, 1), round(mae_time, 1), round(mae_mix, 1), round(ratio, 2))
# %%
why = "With a split by lot the model knows the days before and after each test day, also of this spring. In real use, it has to predict a time that it has never seen."`
  }
});
