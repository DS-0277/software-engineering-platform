window.LESSONS.push({
  id: 'reading-posterior',
  title: 'Reading a posterior',
  summary: 'Credible intervals, and the chance that B beats A.',
  sections: [
    {
      heading: 'Ask it directly',
      html: `
<p>The posterior is an answer to <b>every</b> question about the unknown value. The easiest way is to draw many random values from it, and count.</p>
<div class="ds-slot" data-i="0"></div>
<p>A <b>credible interval</b> means what everyone always thought a confidence interval meant: with a probability of 95%, the value lies in it (given the model and the prior). With a lot of data and a weak prior, both have nearly the same numbers.</p>
`,
      examples: [
        { caption: 'Old and new checkout', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(13)
v = pd.read_csv("data/ab_checkout.csv")
k = v.groupby("group")["bought"].agg(["sum", "size"])
draw = {g: rng.beta(1 + k.loc[g, "sum"], 1 + k.loc[g, "size"] - k.loc[g, "sum"], 100_000) for g in ["old", "new"]}
lift = draw["new"] - draw["old"]
print(f"P(new is better)          {(lift > 0).mean():.4f}")
print(f"P(at least 1 point more)  {(lift > 0.01).mean():.2f}")
print(f"95% credible interval     {100 * np.quantile(lift, 0.025):.1f} to {100 * np.quantile(lift, 0.975):.1f} points")`, out: [{"k":"text","v":"P(new is better)          1.0000\nP(at least 1 point more)  0.94\n95% credible interval     0.8 to 2.4 points\n"}] }
      ]
    },
    {
      heading: 'Costs decide',
      html: `
<p>"Is B better with 95%?" is a strange question for a business. Better: <b>what do I lose if I am wrong?</b> The <b>expected loss</b> is the average loss over all the cases in which A was better after all.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'What do I risk if I take the new one?', kind: 'cell', lang: 'python', code: `visitors = 50_000                                    # per month
loss = np.maximum(-lift, 0).mean() * visitors
gain = lift.mean() * visitors
print(f"expected gain: {gain:.0f} buyers a month, expected loss if I am wrong: {loss:.2f} buyers a month")`, out: [{"k":"text","v":"expected gain: 814 buyers a month, expected loss if I am wrong: 0.00 buyers a month\n"}] }
      ]
    },
    {
      heading: 'What you should report',
      html: `
<p>The posterior <b>mean</b> as an estimate, the 90% or 95% credible interval, and the probability that matters for the decision. Plus one line about the prior.</p>
`,
      tip: 'P(B > A) = 90% doesn\'t mean "B is much better". B may be ahead by a hair. Always report the size as well.'
    }
  ],
  exercises: [
    {
      id: 'reading-posterior-1',
      title: 'Three ads',
      instructions: `<p>Three ads are running. <code>ads</code> holds <code>clicks</code> and <code>views</code>. All priors: Beta(2, 48), about 4%.</p>
<ol><li><code>draws</code>: an array with 50,000 rows and 3 columns: random values from the three posteriors.</li><li><code>p_best</code>: an array with the probability that each ad is the <b>best</b> of the three. (<code>draws.argmax(axis=1)</code>)</li><li><code>ci_c</code>: the 90% credible interval of ad C (a pair).</li><li><code>loss_c</code>: the expected loss (in rate) if you choose C: the mean of the row maximum minus C.</li><li><code>choose</code>: the ad with the smallest expected loss.</li></ol>`,
      kind: 'nb',
      setup: `import pandas as _p
ads = _p.DataFrame({"clicks": [58, 44, 21], "views": [1200, 1150, 380]}, index=list("ABC"))`,
      cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(3)
ads.assign(rate=ads["clicks"] / ads["views"]).round(3)`, ``],
      goals: [
      { t: '50,000 draws', py: `D = np.asarray(draws); assert D.shape == (50000, 3) and near(D.mean(axis=0), (ads.clicks + 2) / (ads.views + 50), .0006), "<code>rng.beta(2 + clicks, 48 + views - clicks, (50_000, 3))</code>"` },
      { t: 'The best one', py: `D = np.asarray(draws); assert near(p_best, [(D.argmax(axis=1) == j).mean() for j in range(3)]), "<code>np.bincount(draws.argmax(axis=1)) / 50_000</code>"` },
      { t: 'The interval for C', py: `assert near(list(ci_c), np.quantile(np.asarray(draws)[:, 2], [.05, .95])), "The quantiles 5% and 95% of the third column."` },
      { t: 'The expected loss', py: `D = np.asarray(draws); L = [(D.max(axis=1) - D[:, j]).mean() for j in range(3)]; assert near(loss_c, L[2]) and choose == "ABC"[int(np.argmin(L))], "<code>(draws.max(axis=1) - draws[:, 2]).mean()</code>"` }
    ],
      hint: 'pandas columns can be handed straight to <code>rng.beta</code>, with <code>.values</code>.',
      solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(3)
# %%
k, n = ads["clicks"].values, ads["views"].values
draws = rng.beta(2 + k, 48 + n - k, (50_000, 3))
p_best = np.bincount(draws.argmax(axis=1), minlength=3) / 50_000
ci_c = np.quantile(draws[:, 2], [0.05, 0.95])
loss = (draws.max(axis=1, keepdims=True) - draws).mean(axis=0)
loss_c = loss[2]
choose = ads.index[loss.argmin()]
p_best, ci_c, loss, choose`
    },
    {
      id: 'reading-posterior-2',
      title: '80% sure',
      instructions: `<p>P(B > A) = 80%. Changing over costs nothing and can be undone at any time. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Wait until it is 95%.', why: 'And use the probably worse version until then?' },
      { text: 'Take B, and keep watching.', why: 'Yes. If changing is free, everything over 50% speaks for B. If it is expensive or final, ask for more.' },
      { text: 'Take A, because it isn\'t proved.', why: '"Proved" isn\'t the question here.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does a 95% credible interval say?', options: ['95% of the data lie in it', 'The unknown value lies in it with a probability of 95%, given the model, the prior and the data', '95 of 100 repetitions give the same result', 'p is 0.05'], answer: 1, explain: 'This is the sentence that people wrongly read into a confidence interval.' },
    { q: 'P(B > A) = 97%. What is still missing for a decision?', options: ['The p-value', 'How much better B is, and what it costs', 'A chart', 'Nothing'], answer: 1, explain: 'You can be very sure of a difference that is worth nothing.' },
    { q: 'How do you get the posterior of a difference from two posteriors?', options: ['Subtract the means and be done', 'Draw values from both and subtract them pair by pair', 'Multiply the curves', 'It isn\'t possible'], answer: 1, explain: 'This works for any combination, ratios and profits, too.' }
  ],
  project:
  {
    id: 'reading-posterior-p',
    title: 'The decision for the free delivery',
    instructions: `<p>Rosa considers free delivery. From a trial: <code>free</code> 86 of 1,000 bought, <code>fee</code> 70 of 1,000. An order brings $11 profit, but free delivery costs $3 per order.</p>
<ol><li><code>d_free</code>, <code>d_fee</code>: 100,000 draws from both posteriors (prior Beta(1, 1)).</li><li><code>profit</code>: the draws of the <b>difference in profit per visitor</b>: <code>d_free × 8 − d_fee × 11</code>.</li><li><code>p_more_orders</code>: the probability that free delivery brings more orders.</li><li><code>p_more_profit</code>: the probability that it brings more <b>profit</b>.</li><li><code>per_month</code>: the expected difference in profit for 40,000 visitors a month.</li><li>A histogram of <code>profit</code> with a line at 0. <code>advice</code>: two sentences.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(8)`, ``, `advice = ""`],
    goals: [
    { t: 'Two posteriors', py: `assert len(d_free) == 100000 and near([np.mean(d_free), np.mean(d_fee)], [87 / 1002, 71 / 1002], .0005), "<code>rng.beta(1 + 86, 1 + 914, 100_000)</code>"` },
    { t: 'Profit per visitor', py: `assert near(profit, np.asarray(d_free) * 8 - np.asarray(d_fee) * 11), "An order with free delivery only brings 11 − 3 = 8."` },
    { t: 'Two probabilities', py: `assert near(p_more_orders, (np.asarray(d_free) > d_fee).mean()) and near(p_more_profit, (np.asarray(profit) > 0).mean()), "The share of the draws."` },
    { t: 'Per month', py: `assert near(per_month, np.mean(profit) * 40000, 1), "Mean × 40,000"` },
    { t: 'A chart and advice', py: `assert any(len(a.patches) >= 20 and a.lines for a in axes) and len(advice) > 60, "More orders isn't the same as more profit."` }
  ],
    hint: 'The two probabilities point in opposite directions.',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(8)
# %%
d_free = rng.beta(87, 915, 100_000)
d_fee = rng.beta(71, 931, 100_000)
profit = d_free * 8 - d_fee * 11
p_more_orders = (d_free > d_fee).mean()
p_more_profit = (profit > 0).mean()
per_month = profit.mean() * 40_000
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(profit, bins=60)
ax.axvline(0, color="C1")
ax.set_xlabel("extra profit per visitor in $")
p_more_orders, p_more_profit, per_month
# %%
advice = f"Free delivery brings more orders with {p_more_orders:.0%}, but more profit only with {p_more_profit:.0%}. I would not offer it to everyone, perhaps only from an order value at which the 3 dollars pay off."`
  }
});
