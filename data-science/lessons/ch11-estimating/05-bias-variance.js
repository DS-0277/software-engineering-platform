window.LESSONS.push({
  id: 'bias-variance',
  title: 'Bias and variance of an estimate',
  summary: 'Wrong on average, or only unsteady?',
  sections: [
    {
      heading: 'Two ways to miss',
      html: `
<p>Four gardeners shoot at a target. One hits all around the middle, but far apart. Another has all arrows close together, but in the wrong place.</p>
<ul><li><b>Bias</b>: how far is the <b>average</b> of the estimates from the truth? More data doesn't help.</li><li><b>Variance</b>: how far do the estimates scatter? More data helps.</li></ul>
<p>Together they make the mean squared error: <b>MSE = bias² + variance</b>.</p>
<div class="ds-slot" data-i="0"></div>
<p>A surprise: the <b>biased</b> estimate with <code>ddof=0</code> has the smaller squared error. "Unbiased" isn't automatically "better". Sometimes it pays to accept a small bias in return for much less scatter. This thought will come back again and again, for example in Chapter 13 (pull towards the middle) and Chapter 21 (ridge and lasso).</p>
`,
      examples: [
        { caption: 'An estimator with a bias: the variance with n instead of n − 1', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(14)
x = rng.normal(0, 3, (100_000, 5))                 # truth: variance 9
for ddof in [0, 1]:
    v = x.var(axis=1, ddof=ddof)
    print(f"ddof={ddof}: on average {v.mean():.2f}, bias {v.mean() - 9:+.2f}, mean squared error {((v - 9) ** 2).mean():.1f}")`, out: [{"k":"text","v":"ddof=0: on average 7.20, bias -1.80, mean squared error 29.1\nddof=1: on average 9.00, bias -0.00, mean squared error 40.3\n"}] }
      ]
    },
    {
      heading: 'Where bias comes from in practice',
      html: `
<div class="tbl"><table><tr><th>Source</th><th>Example</th></tr><tr><td>Selection</td><td>only satisfied customers answer</td></tr><tr><td>Survivors</td><td>you only measure plants that are still alive</td></tr><tr><td>Measuring</td><td>the scales always show 20 g too much</td></tr><tr><td>Stopping</td><td>you stop as soon as the result looks good</td></tr><tr><td>Choosing the winner</td><td>the best of 20 shops gets the bonus</td></tr></table></div>
<div class="ds-slot" data-i="0"></div>
<p>All of the shops are equally good. But the best one of each round looks as if it were a third better. Next month it falls back to 10%, and everybody wonders. This is the <b>winner's curse</b>, and it hits every ranking and every "best of our 20 ads".</p>
`,
      examples: [
        { caption: 'The winner looks better than they are', kind: 'cell', lang: 'python', code: `true_rate = np.full(20, 0.10)                              # 20 shops, all exactly alike
seen = rng.binomial(300, true_rate, (20_000, 20)) / 300
print("the best shop on average:", seen.max(axis=1).mean().round(3), " truth: 0.1")`, out: [{"k":"text","v":"the best shop on average: 0.134  truth: 0.1\n"}] }
      ],
      tip: 'Bias can\'t be seen in the data. No standard error shows it. You find it by thinking about how the data came about.'
    }
  ],
  exercises: [
    {
      id: 'bias-variance-1',
      title: 'Three estimators of the middle',
      instructions: `<p>A field's heights are bell-shaped with a true middle of 50 and an sd of 6, but 5% of the measurements are wild mistakes (+60).</p>
<ol><li>A function <code>sample()</code> that returns 40 measurements like this. (<code>rng.normal(50, 6, 40) + 60 * (rng.random(40) &lt; 0.05)</code>)</li><li><code>E</code>: a table with 4,000 rows and the columns <code>mean</code>, <code>median</code> and <code>trimmed</code> (<code>stats.trim_mean(x, 0.1)</code>).</li><li><code>bias</code>: a Series with the mean of each column minus 50.</li><li><code>sd</code>: a Series with the standard deviation of each column.</li><li><code>rmse</code>: a Series: √(bias² + sd²).</li><li><code>winner</code>: the name of the column with the smallest <code>rmse</code>.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np, pandas as pd
from scipy import stats
rng = np.random.default_rng(50)`, ``],
      goals: [
      { t: 'Samples and estimates', py: `x = sample(); assert len(x) == 40 and E.shape == (4000, 3) and set(E.columns) == {"mean", "median", "trimmed"}, "One row per sample, with all three estimates."` },
      { t: 'The bias', py: `assert near(bias.loc[["mean", "median", "trimmed"]], E[["mean", "median", "trimmed"]].mean() - 50) and 2.6 < bias["mean"] < 3.4, "<code>E.mean() - 50</code>"` },
      { t: 'The scatter', py: `assert near(sd.loc[["mean", "median", "trimmed"]], E[["mean", "median", "trimmed"]].std(), .01), "<code>E.std()</code>"` },
      { t: 'Both together', py: `assert near(rmse.loc[["mean", "median", "trimmed"]], (bias ** 2 + sd ** 2).loc[["mean", "median", "trimmed"]] ** .5, .01) and winner == rmse.idxmin(), "<code>np.sqrt(bias ** 2 + sd ** 2)</code>, then <code>idxmin()</code>"` }
    ],
      hint: 'Collect a dictionary for each round in a list and make a DataFrame out of it.',
      solution: `# %%
import numpy as np, pandas as pd
from scipy import stats
rng = np.random.default_rng(50)
# %%
def sample():
    return rng.normal(50, 6, 40) + 60 * (rng.random(40) < 0.05)

rows = []
for _ in range(4000):
    x = sample()
    rows.append({"mean": x.mean(), "median": np.median(x), "trimmed": stats.trim_mean(x, 0.1)})
E = pd.DataFrame(rows)
bias = E.mean() - 50
sd = E.std()
rmse = np.sqrt(bias ** 2 + sd ** 2)
winner = rmse.idxmin()
pd.DataFrame({"bias": bias, "sd": sd, "rmse": rmse}).round(2)`
    },
    {
      id: 'bias-variance-2',
      title: 'Bias or variance?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Bias', 'Variance'],
      items: [
      { text: 'The scales always show 20 g too much', bucket: 'Bias', why: 'More weighing doesn\'t help.' },
      { text: 'Only customers who came back were asked', bucket: 'Bias', why: 'The unhappy ones are missing, always.' },
      { text: 'Only 8 plants were measured', bucket: 'Variance', why: 'The average is right on average, but jumps about.' },
      { text: 'Every day the forecast says something completely different', bucket: 'Variance', why: 'It hangs on chance details.' },
      { text: 'The best of 20 ads is reported with its own result', bucket: 'Bias', why: 'Chosen because it was lucky.' }
    ]
    }
  ],
  quiz: [
    { q: 'More data makes an estimate …', options: ['less biased', 'scatter less', 'both', 'neither'], answer: 1, explain: 'A bias stays, however much data you collect in the same way.' },
    { q: 'Is an unbiased estimate always better?', options: ['Yes', 'No, one with a small bias and much less scatter can be closer to the truth', 'Only with small samples', 'Only with shares'], answer: 1, explain: 'What counts is the total error: bias² + variance.' },
    { q: 'You take the best of 30 ads and expect the same result next month. What happens?', options: ['It gets even better', 'It stays the same', 'It will probably fall, because it was partly luck', 'It can\'t be said'], answer: 2, explain: 'The winner\'s curse: chosen because it was lucky.' }
  ],
  project:
  {
    id: 'bias-variance-p',
    title: 'The best shop of the month',
    instructions: `<p>Each month, Omar gives a bonus to the "best of 12 shops". Every shop has a true rate of returning customers between 28% and 32%. Each month, 150 customers per shop are counted.</p>
<ol><li><code>truth</code>: 12 rates with <code>rng.uniform(0.28, 0.32, 12)</code>.</li><li><code>seen</code>: a table (24 months × 12 shops) with the measured shares.</li><li><code>gap</code>: the average over the months: the measured value of the monthly winner minus its <b>true</b> rate.</li><li><code>right</code>: the share of the months in which the really best shop wins.</li><li><code>after</code>: the average measured value of the winner in the <b>following</b> month (for months 1 to 23), and <code>during</code>: in the month of the win.</li><li><code>letter</code>: two sentences to Omar about his bonus.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
rng = np.random.default_rng(12)`, ``, `letter = ""`],
    goals: [
    { t: 'Truth and measurements', py: `assert len(truth) == 12 and np.asarray(seen).shape == (24, 12) and .28 <= min(truth) and max(truth) <= .32, "<code>rng.binomial(150, truth, (24, 12)) / 150</code>"` },
    { t: 'The winner\'s curse', py: `S = np.asarray(seen); w = S.argmax(axis=1); assert near(gap, (S.max(axis=1) - np.asarray(truth)[w]).mean()), "<code>seen.argmax(axis=1)</code> gives the winner of each month."` },
    { t: 'Really the best', py: `S = np.asarray(seen); assert near(right, (S.argmax(axis=1) == np.argmax(truth)).mean()), "Compare the winners with <code>truth.argmax()</code>."` },
    { t: 'The month after', py: `S = np.asarray(seen); w = S.argmax(axis=1); assert near([during, after], [S.max(axis=1)[:-1].mean(), S[np.arange(1, 24), w[:-1]].mean()], .003) or near([during, after], [S.max(axis=1).mean(), S[np.arange(1, 24), w[:-1]].mean()], .003), "<code>seen[np.arange(1, 24), winner[:-1]].mean()</code>"` },
    { t: 'The letter', py: `assert len(letter) > 60, "Is the bonus for good work or for luck?"` }
  ],
    hint: '<code>seen.max(axis=1) - truth[winner]</code>',
    solution: `# %%
import numpy as np
rng = np.random.default_rng(12)
# %%
truth = rng.uniform(0.28, 0.32, 12)
seen = rng.binomial(150, truth, (24, 12)) / 150
winner = seen.argmax(axis=1)
gap = (seen.max(axis=1) - truth[winner]).mean()
right = (winner == truth.argmax()).mean()
during = seen.max(axis=1)[:-1].mean()
after = seen[np.arange(1, 24), winner[:-1]].mean()
gap, right, during, after
# %%
letter = f"The bonus mostly rewards luck: the winner looks {gap * 100:.0f} points better than the shop really is, and falls back a month later. The really best shop wins only {right:.0%} of the time, so please compare a whole year instead."
letter`
  }
});
