window.LESSONS.push({
  id: 'bandits',
  title: 'Bandits',
  summary: 'Shifting traffic while you learn, and what it costs.',
  sections: [
    {
      heading: 'Learn and earn at the same time',
      html: `
<p>In an A/B test, half of the visitors get the worse version until the last day. A <b>bandit</b> shifts: whatever does well gets more visitors. The name comes from slot machines ("one-armed bandits"): which one do you play if you don't know which pays best?</p>
<p>Each decision is a trade-off between <b>exploring</b> (trying out what I don't know well) and <b>exploiting</b> (taking the best one so far).</p>
`
    },
    {
      heading: 'Three strategies',
      html: `
<div class="tbl"><table><tr><th>Strategy</th><th>Rule</th></tr><tr><td><b>Equal split</b></td><td>like an A/B test: every version gets the same share</td></tr><tr><td><b>ε-greedy</b></td><td>90% get the best so far, 10% a random one</td></tr><tr><td><b>Thompson sampling</b></td><td>draw a value from each posterior, and take the version with the highest</td></tr></table></div>
<p>Thompson sampling is the beta prior from Lesson 13.2 in action: whatever is uncertain sometimes draws a high value, and so gets another chance. Whatever is certainly bad is never drawn again.</p>
<div class="ds-slot" data-i="0"></div>
<p>What you lose compared with the best is called <b>regret</b>. A good bandit keeps it small.</p>
`,
      examples: [
        { caption: 'Thompson sampling in five lines', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(160)
true = np.array([0.04, 0.05, 0.08, 0.05, 0.03])
a, b = np.ones(5), np.ones(5)
for visitor in range(5000):
    i = rng.beta(a, b).argmax()                       # one draw for each version
    if rng.random() < true[i]: a[i] += 1
    else:                      b[i] += 1
n = (a + b - 2).astype(int)
print("visitors per version:", n, " buyers:", int(a.sum() - 5))
print("equal split would have brought about", round(5000 * true.mean()), "and the best one from the start", round(5000 * true.max()))`, out: [{"k":"text","v":"visitors per version: [ 192  210 4074  431   93]  buyers: 364\nequal split would have brought about 250 and the best one from the start 400\n"}] }
      ]
    },
    {
      heading: 'Why not always?',
      html: `
<div class="tbl"><table><tr><th></th><th>A/B test</th><th>Bandit</th></tr><tr><td><b>Goal</b></td><td>to know for sure</td><td>to earn as much as possible</td></tr><tr><td><b>Short life</b> (headline, Mother's Day ad)</td><td>too slow</td><td>ideal</td></tr><tr><td><b>How large is the difference?</b></td><td>exact, with an interval</td><td>the losers have too few visitors for that</td></tr><tr><td><b>The effect comes later</b> (returns, staying)</td><td>no problem</td><td>learns from the wrong signal</td></tr><tr><td><b>The world changes</b> (weekday, weather)</td><td>hits both groups equally</td><td>confuses the good hours with the good version</td></tr></table></div>
<p>The last point is treacherous: if the bandit sends most visitors to B at the weekend and people buy more at the weekend anyway, B looks better than it is. A simple mean over all visitors is then wrong.</p>
`,
      tip: 'Rule of thumb: if you want to <b>learn</b> something that you will use for years, run a test. If you want to <b>choose</b> among many short-lived things, take a bandit.'
    }
  ],
  exercises: [
    {
      id: 'bandits-1',
      title: 'Three strategies in a race',
      instructions: `<p><code>true</code> holds the rates of four newsletters.</p>
<ol><li>A function <code>play(choose, n=3000)</code>: starts with <code>k = np.zeros(4)</code> (successes) and <code>m = np.zeros(4)</code> (tries). For each visitor <code>i = choose(k, m)</code>, then success with <code>true[i]</code>. Returns <code>(successes in total, m)</code>.</li><li>Three strategies as functions of <code>(k, m)</code>:</li></ol>
<p>   - <code>equal</code>: always the version with the fewest tries (<code>m.argmin()</code>)    - <code>greedy</code>: with 10% a random one; otherwise the best success rate so far (untried ones first)    - <code>thompson</code>: <code>rng.beta(1 + k, 1 + m − k).argmax()</code></p>
<ol><li><code>mean</code>: a dictionary {name: mean success over 60 races} for <code>"equal"</code>, <code>"greedy"</code> and <code>"thompson"</code>.</li><li><code>regret</code>: a dictionary: 3,000 · max(true) − mean.</li><li><code>best_share</code>: the share of the visitors that <code>thompson</code> sends to the best version (mean over 60 races).</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n
true = _n.array([.05, .06, .11, .07])`,
      cells: [`import numpy as np
rng = np.random.default_rng(41)
true`, ``],
      goals: [
      { t: 'The race', py: `s_, m_ = play(lambda k, m: 2, 1000); assert m_[2] == 1000 and 70 < s_ < 150, "Increase <code>m[i]</code> by 1 every time, <code>k[i]</code> only on success."` },
      { t: 'The strategies', py: `z4 = np.zeros(4); assert equal(z4, np.array([3, 1, 2, 5])) == 1 and all(0 <= thompson(z4, z4) < 4 for _ in range(5)) and np.mean([greedy(np.array([1, 9, 1, 1.]), np.full(4, 50.)) == 1 for _ in range(300)]) > .85, "Look at the three definitions again."` },
      { t: 'Who wins?', py: `assert set(mean) == {"equal", "greedy", "thompson"} and mean["thompson"] > mean["equal"] + 40, "60 races each"` },
      { t: 'Regret and share', py: `assert near(regret["equal"], 3000 * .11 - mean["equal"]) and .6 < best_share < .97, "<code>m[2] / 3000</code>, averaged over the races"` }
    ],
      hint: 'In <code>greedy</code>: <code>np.where(m &gt; 0, k / np.maximum(m, 1), np.inf).argmax()</code>',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(41)
# %%
def play(choose, n=3000):
    k, m, luck = np.zeros(4), np.zeros(4), rng.random(n)
    for u in luck:
        i = choose(k, m)
        m[i] += 1
        k[i] += u < true[i]
    return k.sum(), m

def equal(k, m):
    return m.argmin()

def greedy(k, m):
    if rng.random() < 0.1:
        return rng.integers(4)
    return np.where(m > 0, k / np.maximum(m, 1), np.inf).argmax()

def thompson(k, m):
    return rng.beta(1 + k, 1 + m - k).argmax()

R = {f.__name__: [play(f) for _ in range(60)] for f in (equal, greedy, thompson)}
mean = {name: np.mean([s for s, _ in r]) for name, r in R.items()}
regret = {name: 3000 * true.max() - v for name, v in mean.items()}
best_share = np.mean([m[true.argmax()] / 3000 for _, m in R["thompson"]])
mean, regret, best_share`
    },
    {
      id: 'bandits-2',
      title: 'Test or bandit?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A/B test', 'Bandit'],
      items: [
      { text: 'The new checkout that will stay for years', bucket: 'A/B test', why: 'You want to know the effect exactly.' },
      { text: 'Does free delivery lead to more returns?', bucket: 'A/B test', why: 'The result comes weeks later.' },
      { text: 'A price change that has to be explained to Tess', bucket: 'A/B test', why: 'Needs an interval.' },
      { text: 'Eight headlines for the Mother\'s Day campaign, which runs for four days', bucket: 'Bandit', why: 'Afterwards nobody needs them any more.' },
      { text: 'Which of 30 pictures goes with today\'s newsletter?', bucket: 'Bandit', why: 'Many, short-lived, immediate clicks.' },
      { text: 'Every day a new selection of five offers', bucket: 'Bandit', why: 'There is no time to learn for long.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does Thompson sampling do?', options: ['It always takes the best version so far', 'It draws a value from each posterior and takes the version with the highest value', 'It divides the visitors equally', 'It throws a coin'], answer: 1, explain: 'Uncertain versions keep a chance, bad ones gradually disappear.' },
    { q: 'What is regret?', options: ['What you have lost compared with always taking the best version', 'The number of false alarms', 'The time until the decision', 'The cost of the programmers'], answer: 0, explain: 'It is what bandits try to keep small.' },
    { q: 'When is a bandit the wrong choice?', options: ['With many short-lived headlines', 'When you need to know exactly how large the effect is, or when it only shows up months later', 'With five versions', 'With immediate clicks'], answer: 1, explain: 'The losers get too few visitors for a precise comparison.' }
  ],
  project:
  {
    id: 'bandits-p',
    title: 'The weekend trap',
    instructions: `<p>Two ads that are <b>equally good</b>: 5% on weekdays and 10% at weekends. A bandit runs for 14 days with 1,000 visitors a day, and adjusts the shares every evening.</p>
<ol><li>A function <code>run(learn)</code> that returns a DataFrame with 14 rows (<code>day</code>, <code>share_b</code>, <code>n_a</code>, <code>k_a</code>, <code>n_b</code>, <code>k_b</code>). Day 1 to 14, weekend = days 6, 7, 13, 14. <code>share_b</code> starts at 0.5. If <code>learn=True</code>: every evening <code>share_b</code> = the share of 2,000 draws in which B's posterior (from all days so far, prior Beta(1,1)) is higher than A's, limited to 0.05 to 0.95. Otherwise it stays 0.5.</li><li>A function <code>gap(d)</code>: the simple difference: Σk_b/Σn_b − Σk_a/Σn_a.</li><li>A function <code>fair(d)</code>: the difference <b>per day</b>, averaged with weights n_a·n_b/(n_a+n_b).</li><li>For 300 runs with <code>learn=True</code>: <code>sd_gap</code>, <code>sd_fair</code>: the standard deviation of both differences. <code>sd_ab</code>: that of <code>gap</code> with <code>learn=False</code>.</li><li><code>worst</code>: the largest |gap| in the 300 runs with learning.</li><li><code>rule</code>: a sentence: how do you evaluate a bandit fairly?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(66)`, ``, `rule = ""`],
    goals: [
    { t: 'The bandit runs', py: `x = run(True); y = run(False); assert len(x) == 14 and (y["share_b"] == .5).all() and x["share_b"].between(.05, .95).all() and (x["n_a"] + x["n_b"] == 1000).all() and x["share_b"].nunique() > 2, "1,000 visitors a day, n_b = <code>rng.binomial(1000, share_b)</code>"` },
    { t: 'Two differences', py: `t_ = pd.DataFrame({"n_a": [900, 100], "k_a": [45, 10], "n_b": [100, 900], "k_b": [5, 90]}); assert near(gap(t_), 95 / 1000 - 55 / 1000) and near(fair(t_), 0), "In the example, both ads are equal on both days. Only the simple difference is fooled."` },
    { t: '300 runs', py: `assert sd_gap > sd_fair and sd_gap > 1.15 * sd_ab and worst > .015, "Collect both numbers for each run."` },
    { t: 'The rule', py: `assert len(rule) > 40, "Compare within the same ..."` }
  ],
    hint: 'Weights in <code>fair</code>: <code>w = d.n_a * d.n_b / (d.n_a + d.n_b)</code>, then <code>np.average(d.k_b / d.n_b - d.k_a / d.n_a, weights=w)</code>',
    solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(66)
# %%
def run(learn):
    share, rows = 0.5, []
    K, N = np.zeros(2), np.zeros(2)
    for day in range(1, 15):
        p = 0.10 if day in (6, 7, 13, 14) else 0.05
        n_b = rng.binomial(1000, share)
        n = np.array([1000 - n_b, n_b])
        k = rng.binomial(n, p)
        rows.append((day, share, n[0], k[0], n[1], k[1]))
        K, N = K + k, N + n
        if learn:
            a, b = (rng.beta(1 + K[j], 1 + N[j] - K[j], 2000) for j in (0, 1))
            share = float(np.clip((b > a).mean(), 0.05, 0.95))
    return pd.DataFrame(rows, columns=["day", "share_b", "n_a", "k_a", "n_b", "k_b"])

def gap(d):
    return d["k_b"].sum() / d["n_b"].sum() - d["k_a"].sum() / d["n_a"].sum()

def fair(d):
    w = d["n_a"] * d["n_b"] / (d["n_a"] + d["n_b"])
    return np.average(d["k_b"] / d["n_b"] - d["k_a"] / d["n_a"], weights=w)

runs = [run(True) for _ in range(300)]
g, f = np.array([gap(d) for d in runs]), np.array([fair(d) for d in runs])
sd_gap, sd_fair, worst = g.std(), f.std(), np.abs(g).max()
sd_ab = np.std([gap(run(False)) for _ in range(300)])
sd_gap, sd_fair, sd_ab, worst
# %%
rule = "Always compare the versions within the same day and then average the days, because the bandit changes the shares while the buying rate changes as well."`
  }
});
