window.LESSONS.push({
  id: 'extreme-values',
  title: 'Extreme values',
  summary: 'Trimming, capping, logs and robust statistics.',
  sections: [
    {
      heading: 'A tomato plant with 40 kg',
      html: `
<p>In the harvest list there is a plant with 40 kg and one with 52. The others have between 2 and 7. What do you do? Not the first thing that comes to mind. Ask three questions in this order:</p>
<ol><li><b>Can it be?</b> A plant with 52 kg: no. A customer with an order of $2,000: yes, perhaps a hotel.</li><li><b>How did it come about?</b> 40 and 52 without a decimal point, when all others have one: it should be 4.0 and 5.2.</li><li><b>Does it belong to the question?</b> The hotel is real, but it says nothing about what a typical customer spends.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>Two values of 105 change the mean by almost a kilogram. The median hardly notices. A measure that isn't impressed by a few wild values is called <b>robust</b>.</p>
`,
      examples: [
        { caption: 'One value moves the mean, not the median', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
h = pd.read_csv("data/harvest_raw.csv")["weight_kg"].dropna()
clean = h.where(h < 20, h / 10)
print(f"with the mistakes: mean {h.mean():.2f}, median {h.median():.2f}, spread {h.std():.2f}")
print(f"repaired:          mean {clean.mean():.2f}, median {clean.median():.2f}, spread {clean.std():.2f}")`, out: [{"k":"text","v":"with the mistakes: mean 5.23, median 4.40, spread 5.85\nrepaired:          mean 4.44, median 4.40, spread 0.96\n"}] }
      ]
    },
    {
      heading: 'Finding them',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>The second one is the better fence for strange values, because neither the median nor the MAD (the median distance from the median) are moved by the values you are looking for. The usual "more than 3 standard deviations" has a weakness: the wild values make the standard deviation so large that they hide behind it.</p>
<p>A fence is <b>not a verdict</b>. It only says: look here.</p>
`,
      examples: [
        { caption: 'Two usual fences', kind: 'cell', lang: 'python', code: `q1, q3 = h.quantile([0.25, 0.75])
fence = q3 + 1.5 * (q3 - q1)
print(f"above {fence:.1f}: {h[h > fence].tolist()}")

m = h.median(); mad = (h - m).abs().median() * 1.4826
print("more than 5 robust spreads away:", h[((h - m) / mad).abs() > 5].tolist())`, out: [{"k":"text","v":"above 7.5: [40.0, 52.0]\nmore than 5 robust spreads away: [40.0, 52.0]\n"}] }
      ]
    },
    {
      heading: 'Four ways to live with real extremes',
      html: `
<div class="ds-slot" data-i="0"></div>
<ul><li><b>Capping</b> (also called winsorizing): everything above a border is set to the border. Nobody gets lost. Common in A/B tests.</li><li><b>Trimming</b>: the outermost values are left out on both sides.</li><li><b>Logarithm</b>: for quantities that grow by multiplication, such as incomes. Gives nearly a bell curve. It asks another question, though: about typical <b>ratios</b>.</li><li><b>Median</b>: when you want to know about the typical case and not about the total.</li></ul>
<p>Each answers another question. If Tess wants to know how much money comes in, there is no way around the ordinary mean, hotel included.</p>
`,
      examples: [
        { caption: 'The same orders, seen in four ways', kind: 'cell', lang: 'python', code: `rng = np.random.default_rng(3)
orders = pd.Series(rng.lognormal(3.2, 1.0, 2000))          # many small ones, a few huge ones
top = orders.quantile(0.99)
print(f"mean               {orders.mean():.2f}")
print(f"median             {orders.median():.2f}")
print(f"capped at the 99%  {orders.clip(upper=top).mean():.2f}")
print(f"trimmed by 5%      {orders[orders.between(orders.quantile(.05), orders.quantile(.95))].mean():.2f}")
print(f"mean of the logs   {np.exp(np.log(orders).mean()):.2f}")`, out: [{"k":"text","v":"mean               41.17\nmedian             25.32\ncapped at the 99%  39.83\ntrimmed by 5%      34.10\nmean of the logs   25.22\n"}] }
      ],
      tip: 'Decide on the rule <b>before</b> you see its effect on the result. And in the report, write both numbers: with and without the extreme values.'
    }
  ],
  exercises: [
    {
      id: 'extreme-values-1',
      title: 'Three questions, three answers',
      instructions: `<p><code>g</code> holds the harvest list again, <code>o</code> 3,000 orders with their value.</p>
<ol><li><code>h_fixed</code>: the weights of <code>g</code>, with the two values above 20 divided by 10.</li><li><code>strange</code>: from <code>o</code>, the orders more than 8 robust spreads above the median. Robust spread: 1.4826 times the median distance from the median.</li><li><code>capped_mean</code>: the mean of the order values, capped at the 99% quantile.</li><li><code>answers</code>: a dictionary with the keys <code>"typical order"</code> and <code>"money per order"</code>: the right number for each. (One is a median, the other a mean.)</li></ol>`,
      kind: 'nb',
      data: ['harvest_raw'],
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(71); o = _p.DataFrame({"order": range(1, 3001), "value": _n.append(_r.lognormal(3.1, .55, 2994), [980, 1240, 2100, 760, 890, 1500])[_r.permutation(3000)].round(2)})`,
      cells: [`import pandas as pd
g = pd.read_csv("data/harvest_raw.csv")
o["value"].describe().round(1)`, ``],
      goals: [
      { t: 'The repaired weights', py: `T = pd.read_csv("data/harvest_raw.csv").weight_kg; assert near(h_fixed, T.where(~(T > 20), T / 10)), "<code>w.where(~(w > 20), w / 10)</code>. Gaps stay gaps."` },
      { t: 'The strange orders', py: `v = o["value"]; m = v.median(); s = 1.4826 * (v - m).abs().median(); assert len(strange) == (v > m + 8 * s).sum() and len(strange) >= 6, "Median plus 8 times the robust spread is the border."` },
      { t: 'The capped mean', py: `v = o["value"]; assert near(capped_mean, v.clip(upper=v.quantile(.99)).mean()), "<code>clip(upper=...)</code>"` },
      { t: 'The right number for each question', py: `v = o["value"]; assert near(answers["typical order"], v.median()) and near(answers["money per order"], v.mean()), "The typical one is the median. For money that is added up, only the mean will do."` }
    ],
      hint: 'The gaps in <code>weight_kg</code>: <code>w &lt; 20</code> is false for a gap, so turn the condition round.',
      solution: `# %%
import pandas as pd
g = pd.read_csv("data/harvest_raw.csv")
w = g["weight_kg"]
h_fixed = w.where(~(w > 20), w / 10)
v = o["value"]
spread = 1.4826 * (v - v.median()).abs().median()
strange = o[v > v.median() + 8 * spread]
capped_mean = v.clip(upper=v.quantile(0.99)).mean()
answers = {"typical order": v.median(), "money per order": v.mean()}
display(strange)
capped_mean, answers`
    },
    {
      id: 'extreme-values-2',
      title: 'The convenient deletion',
      instructions: `<p>Without the three largest orders, the new shop window "wins" the comparison. With them it doesn't. What do you write?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The result without them. Extreme values disturb.', why: 'You would have chosen the rule by its result.' },
      { text: 'Both results, and that everything hangs on three orders.', why: 'Yes. The honest message is: we don\'t know yet.' },
      { text: 'The result with them, without a comment.', why: 'Better, but the reader should know how shaky it is.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does "robust" mean for a measure?', options: ['It is easy to calculate', 'A few extreme values hardly change it', 'It works without computers', 'It is always larger than the mean'], answer: 1, explain: 'The median is robust, the mean isn\'t.' },
    { q: 'Why is "more than 3 standard deviations" a weak fence?', options: ['It is too strict', 'The extreme values enlarge the standard deviation and so hide themselves', 'It works only for text', '3 is an odd number'], answer: 1, explain: 'The median and the MAD don\'t have this problem.' },
    { q: 'Tess wants to know the average income per order, to plan the year. An order of $2,100 from a hotel is real. What do you do?', options: ['Leave it out', 'Use the median', 'Keep it, and mention that single large orders matter', 'Halve it'], answer: 2, explain: 'For totals, every real dollar counts.' }
  ],
  project:
  {
    id: 'extreme-values-p',
    title: 'A rule for everybody',
    instructions: `<p>Write a function that treats extreme values the same way in every analysis.</p>
<p><code>treat(s, way="cap", k=5)</code>:</p>
<ol><li>It works out the border on both sides: median ± k robust spreads.</li><li><code>way="cap"</code> sets values outside to the border. <code>way="drop"</code> makes them gaps. <code>way="flag"</code> gives back a Series of <code>True</code> and <code>False</code>.</li><li>Gaps stay gaps (with <code>"flag"</code> they are <code>False</code>).</li><li>An unknown <code>way</code> raises a <code>ValueError</code>.</li><li>If the robust spread is 0 (more than half of the values are equal), nothing may be changed.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd

def treat(s, way="cap", k=5):
    ...

test = pd.Series([4.1, 4.4, 5.0, 4.8, np.nan, 4.6, 52.0, 4.2])
treat(test)`],
    goals: [
    { t: 'Capping', py: `q = pd.Series([4.1, 4.4, 5.0, 4.8, np.nan, 4.6, 52.0, 4.2]); m = q.median(); b = 1.4826 * (q - m).abs().median() * 5
assert near(treat(q), q.clip(m - b, m + b)), "<code>s.clip(m - k * spread, m + k * spread)</code>"` },
    { t: 'Dropping and flagging', py: `q = pd.Series([4.1, 4.4, 5.0, 4.8, np.nan, 4.6, 52.0, 4.2])
assert near(treat(q, "drop"), q.where(~(q > 20))) and list(treat(q, "flag").astype(bool)) == list((q > 20)), "Outside: below the lower or above the upper border. A gap is not outside."` },
    { t: 'An unknown way', py: `q = pd.Series([4.1, 4.4, 5.0, 4.8, np.nan, 4.6, 52.0, 4.2])
try: treat(q, "delete"); bad = True
except ValueError: bad = False
assert not bad, "<code>raise ValueError(f\\"unknown way: {way}\\")</code>"` },
    { t: 'A spread of zero', py: `z = pd.Series([0, 0, 0, 0, 7.0, 3.0]); assert near(treat(z), z) and not treat(z, "flag").any(), "If the spread is 0, the border would lie on the median itself, and everything else would be cut off."` }
  ],
    hint: 'Work out <code>outside = (s &lt; low) | (s &gt; high)</code> once, and use it for all three ways.',
    solution: `# %%
import numpy as np, pandas as pd

def treat(s, way="cap", k=5):
    """Extreme values: more than k robust spreads away from the median. way: cap, drop or flag."""
    if way not in ("cap", "drop", "flag"):
        raise ValueError(f"unknown way: {way}")
    m = s.median()
    spread = 1.4826 * (s - m).abs().median()
    low, high = (m - k * spread, m + k * spread) if spread > 0 else (-np.inf, np.inf)
    outside = (s < low) | (s > high)
    if way == "flag":
        return outside
    return s.clip(low, high) if way == "cap" else s.mask(outside)

test = pd.Series([4.1, 4.4, 5.0, 4.8, np.nan, 4.6, 52.0, 4.2])
treat(test)`
  }
});
