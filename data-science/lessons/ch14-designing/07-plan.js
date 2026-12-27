window.LESSONS.push({
  id: 'plan',
  title: 'The plan on one page',
  summary: 'Writing down the analysis before the data arrives.',
  sections: [
    {
      heading: 'Why write anything down?',
      html: `
<p>After the test there is a number, and with it come the wishes: "Shall we leave out that strange Tuesday?", "What about returning customers only?", "Perhaps clicks are the better metric?" Each of these questions is reasonable on its own. Together they are the forking paths from Lesson 12.8: you walk until something glitters.</p>
<p>The remedy costs an hour: <b>write down beforehand what you will do</b>. In science this is called <b>preregistration</b>, in companies simply the test plan.</p>
`
    },
    {
      heading: 'What it contains',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Question</th></tr><tr><td><b>Why</b></td><td>What will we do if yes, what if no?</td></tr><tr><td><b>Claim</b></td><td>"If we ..., then ... will rise, because ..."</td></tr><tr><td><b>Who and what</b></td><td>Which visitors, which unit, which versions, what share</td></tr><tr><td><b>Main metric</b></td><td>One, defined exactly</td></tr><tr><td><b>Guardrails</b></td><td>With the limit of what we will tolerate</td></tr><tr><td><b>How many, how long</b></td><td>Smallest effect, power, n, full weeks</td></tr><tr><td><b>Analysis</b></td><td>Which test or model, which corrections, which rows are left out</td></tr><tr><td><b>Decision</b></td><td>The rule, written as a table</td></tr><tr><td><b>Stop early if</b></td><td>Only for harm: sales collapse, errors in the checkout</td></tr></table></div>
<p>If nobody can say what a "no" would change, you don't need the test.</p>
`
    },
    {
      heading: 'A decision table',
      html: `
<div class="tbl"><table><tr><th>Interval of the main metric</th><th>Guardrails fine</th><th>A guardrail broken</th></tr><tr><td>Entirely above 0</td><td>introduce it</td><td>find the cause, don't introduce it yet</td></tr><tr><td>Covers 0, but the smallest effect is ruled out</td><td>keep the old one, done</td><td>keep the old one</td></tr><tr><td>Covers 0 and the smallest effect</td><td>undecided: longer, or drop it</td><td>keep the old one</td></tr><tr><td>Entirely below 0</td><td>keep the old one</td><td>keep the old one</td></tr></table></div>
`
    },
    {
      heading: 'The rehearsal',
      html: `
<p>Write the analysis as code <b>before</b> the data comes, and let it run on made-up data: once without an effect, once with one. This finds forgotten columns, wrong units and bad assumptions while they can still be fixed.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'A rehearsal in a few lines', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from statsmodels.stats.proportion import proportions_ztest, confint_proportions_2indep

def analyse(d):
    k = d.groupby("group")["bought"].agg(["sum", "size"]).loc[["new", "old"]]
    low, high = confint_proportions_2indep(*k.loc["new"], *k.loc["old"])
    return f"difference {k['sum']['new'] / k['size']['new'] - k['sum']['old'] / k['size']['old']:+.3f} ({low:+.3f} to {high:+.3f}), p = {proportions_ztest(k['sum'], k['size'])[1]:.3f}"

rng = np.random.default_rng(1)
g = rng.permutation(["old", "new"] * 7000)
for lift in [0, 0.015]:
    fake = pd.DataFrame({"group": g, "bought": rng.random(14000) < 0.10 + lift * (g == "new")})
    print(f"built in {lift:+.3f}: {analyse(fake)}")`, out: [{"k":"text","v":"built in +0.000: difference +0.003 (-0.007 to +0.013), p = 0.557\nbuilt in +0.015: difference +0.015 (+0.004 to +0.025), p = 0.005\n"}] }
      ],
      tip: 'You may deviate from the plan. Only say so: "Not planned: ..." This turns a secret into useful information.'
    }
  ],
  exercises: [
    {
      id: 'plan-1',
      title: 'Rosa\'s request',
      instructions: `<p>Rosa writes: "Ida had an idea: show the delivery date already on the product page. Let's try it for a while and see if it gets better." Turn it into the first four parts of a plan. Known: 20,000 visitors a week, 6% buy, returns are 8% of the orders.</p>`,
      kind: 'decision',
      prompts: [{ label: 'Why: what do we do if yes, what if no?', placeholder: 'If it works, we ... If not, we ...', rows: 4 }, { label: 'The claim', placeholder: 'If we show the delivery date on the product page, then ..., because ...', rows: 4 }, { label: 'Main metric, defined exactly', placeholder: 'Share of assigned visitors who ... within ... days', rows: 4 }, { label: 'Two guardrails with limits', placeholder: 'Returns may rise by at most ...', rows: 4 }],
      checklist: ['The claim gives a reason', 'The metric counts per assigned visitor and names a period', 'The guardrails have a number as a limit', 'A "no" would really change something'],
      model: `<p><b>Why:</b> If it works, we show the date on all product pages. If not, we remove it again and spare ourselves the daily calculation of delivery dates.</p>
<p><b>Claim:</b> If we show the delivery date on the product page, then more visitors will buy, because they no longer have to go to the checkout to find out whether the plant arrives in time for a birthday.</p>
<p><b>Main metric:</b> The share of assigned visitors with at least one completed order within 7 days after they first saw a product page.</p>
<p><b>Guardrails:</b> Returns rise by at most 1 percentage point (from 8%). Questions about delivery to customer service don't rise by more than 5%.</p>`,
      hint: 'Go back to the lesson and use its words.'
    }
  ],
  quiz: [
    { q: 'What is the most important question before a test?', options: ['Which chart do we use?', 'What will we do differently depending on the result?', 'Which colour is the button?', 'Who pays?'], answer: 1, explain: 'If the answer is "nothing", save yourself the test.' },
    { q: 'During the test you notice that a whole day is missing from the data. What do you do?', options: ['Say nothing', 'Deviate from the plan, and write down what and why', 'Stick to the plan whatever happens', 'Delete the test'], answer: 1, explain: 'Deviations are allowed if they are visible.' },
    { q: 'What is the rehearsal with made-up data good for?', options: ['It replaces the test', 'It finds mistakes in the analysis while there is still time', 'It makes the p-value smaller', 'It is required by law'], answer: 1, explain: 'Once with an effect and once without. You know what must come out.' }
  ],
  project:
  {
    id: 'plan-p',
    title: 'The rehearsal',
    instructions: `<p>Write the analysis for Rosa's test before the data arrives. The plan says: the main metric is the share who buy, the smallest effect worth having is +0.5 points, the test is two-sided at 5%.</p>
<ol><li>A function <code>analyse(d)</code> for a table with <code>group</code> ("old"/"new") and <code>bought</code> (0/1). It returns a dictionary with <code>diff</code>, <code>low</code>, <code>high</code> (95%, with standard error √(p₁q₁/n₁ + p₂q₂/n₂)) and <code>decision</code>:</li></ol>
<p>   - <code>"ship"</code> if <code>low &gt; 0</code>    - <code>"harm"</code> if <code>high &lt; 0</code>    - <code>"no"</code> if the interval covers 0 and <code>high &lt; 0.005</code>    - <code>"unclear"</code> otherwise</p>
<ol><li>A function <code>fake(n, lift)</code>: a table with n visitors per group, 6% buy in <code>old</code>, 6% + lift in <code>new</code>.</li><li><code>table</code>: for lift 0 and 0.005, with n = 40,000 per group and 200 rehearsals each: the share of each decision (rows = lift, columns = decision, missing = 0).</li><li><code>power</code>: the share of <code>"ship"</code> with lift 0.005.</li><li><code>verdict</code>: a sentence for Rosa: is the test large enough?</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(31)`, ``, `verdict = ""`],
    goals: [
    { t: 'The analysis', py: `mk = lambda a, b, n: pd.DataFrame({"group": ["old"] * n + ["new"] * n, "bought": [1] * a + [0] * (n - a) + [1] * b + [0] * (n - b)})
x = analyse(mk(600, 700, 10000)); assert near(x["diff"], .01) and near(x["low"], .01 - 1.96 * (.06 * .94 / 10000 + .07 * .93 / 10000) ** .5, 2e-5) and x["decision"] == "ship", "new − old, ± 1.96 standard errors"` },
    { t: 'All four decisions', py: `mk = lambda a, b, n: pd.DataFrame({"group": ["old"] * n + ["new"] * n, "bought": [1] * a + [0] * (n - a) + [1] * b + [0] * (n - b)})
assert [analyse(mk(*q))["decision"] for q in [(700, 600, 10000), (6000, 6000, 100000), (60, 62, 1000)]] == ["harm", "no", "unclear"], "Check the order: first ship and harm, then no, otherwise unclear."` },
    { t: 'The made-up data', py: `q = fake(50000, .02).groupby("group").bought.mean(); assert abs(q["old"] - .06) < .005 and abs(q["new"] - .08) < .005, "<code>rng.random(n) < 0.06 + lift</code>"` },
    { t: 'The rehearsal', py: `assert table.shape[0] == 2 and near(table.sum(axis=1).tolist(), [1, 1]) and near(power, table.loc[.005, "ship"]) and .7 < power < .95, "200 rehearsals for each of the two lifts."` },
    { t: 'For Rosa', py: `assert len(verdict) > 40, "Name the power, and what happens if there is no effect."` }
  ],
    hint: '<code>pd.Series(decisions).value_counts(normalize=True)</code> for each lift, then <code>pd.DataFrame(...).T.fillna(0)</code>.',
    solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(31)
# %%
def analyse(d):
    g = d.groupby("group")["bought"].agg(["mean", "size"])
    p, n = g["mean"], g["size"]
    diff = p["new"] - p["old"]
    se = np.sqrt((p * (1 - p) / n).sum())
    low, high = diff - 1.96 * se, diff + 1.96 * se
    decision = "ship" if low > 0 else "harm" if high < 0 else "no" if high < 0.005 else "unclear"
    return {"diff": diff, "low": low, "high": high, "decision": decision}

def fake(n, lift):
    return pd.DataFrame({"group": np.repeat(["old", "new"], n), "bought": np.concatenate([rng.random(n) < 0.06, rng.random(n) < 0.06 + lift]).astype(int)})

table = pd.DataFrame({lift: pd.Series([analyse(fake(40_000, lift))["decision"] for _ in range(200)]).value_counts(normalize=True) for lift in [0, 0.005]}).T.fillna(0)
power = table.loc[0.005, "ship"]
table
# %%
verdict = f"With 40,000 visitors per group we find an improvement of half a point in {power:.0%} of all cases. If there is no effect, we almost never introduce it by mistake."`
  }
});
