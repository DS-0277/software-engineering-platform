window.LESSONS.push({
  id: 'how-it-runs',
  title: 'How a test runs on a website',
  summary: 'Assignment, exposure and logging.',
  sections: [
    {
      heading: 'The journey of a visitor',
      html: `
<p>A visitor arrives. Within milliseconds, three things happen:</p>
<ol><li><b>Assignment</b>: chance decides, A or B. Always the same one for the same visitor.</li><li><b>Exposure</b>: the visitor really sees the place at which A and B differ.</li><li><b>Logging</b>: both are written down, with the time. Later, purchases are added.</li></ol>
`
    },
    {
      heading: 'A coin that remembers',
      html: `
<p>Nobody stores a list of all visitors. Instead, you turn the visitor's number <b>and the name of the test</b> into a seemingly random number, with a <b>hash function</b>. The same input always gives the same output.</p>
<div class="ds-slot" data-i="0"></div>
<p>Why the name of the test? Without it, the same people would be in the new group in every test. What the last test did to them would then be mixed up with the new one.</p>
`,
      examples: [
        { caption: 'Assignment without a memory', kind: 'cell', lang: 'python', code: `import hashlib
def bucket(visitor, test, parts=1000):
    h = hashlib.md5(f"{test}:{visitor}".encode()).hexdigest()
    return int(h[:8], 16) % parts

def group(visitor, test, share_new=0.5):
    return "new" if bucket(visitor, test) < 1000 * share_new else "old"

for visitor in [17, 18, 19]:
    print(visitor, [group(visitor, "checkout") for _ in range(3)], group(visitor, "banner"))
print("share new:", sum(group(i, "checkout") == "new" for i in range(100_000)) / 100_000)`, out: [{"k":"text","v":"17 ['new', 'new', 'new'] new\n18 ['new', 'new', 'new'] new\n19 ['new', 'new', 'new'] old\nshare new: 0.50107\n"}] }
      ]
    },
    {
      heading: 'Who counts?',
      html: `
<p>A test on the checkout page only concerns people who <b>reach</b> the checkout. If you count all visitors of the website, 90% of them saw no difference. They only dilute the effect.</p>
<div class="ds-slot" data-i="0"></div>
<p>But be careful: the condition must be met <b>before</b> the difference begins. "Reached the checkout" is fine if A and B are the same up to there. "Clicked the new button" isn't.</p>
`,
      examples: [
        { caption: 'Diluted', kind: 'cell', lang: 'python', code: `import numpy as np
n, reach = 100_000, 0.10                # per group; one in ten reaches the checkout
p_old, p_new = 0.50, 0.52              # of these, this many buy
def z(p, q, n): return (q - p) / np.sqrt((p * (1 - p) + q * (1 - q)) / n)
print("only those who reached it:", round(z(p_old, p_new, n * reach), 2))
print("all visitors:            ", round(z(p_old * reach, p_new * reach, n), 2))`, out: [{"k":"text","v":"only those who reached it: 2.83\nall visitors:             2.03\n"}] }
      ],
      tip: 'Log the exposure at the moment when the versions differ, in <b>both</b> groups, also for the old version. If only the new one is logged, you have no comparison.'
    }
  ],
  exercises: [
    {
      id: 'how-it-runs-1',
      title: 'Build the assignment',
      instructions: `<ol><li>A function <code>group(visitor, test, share=0.5)</code> with <code>hashlib.md5</code>, as above. Returns <code>"new"</code> or <code>"old"</code>.</li><li><code>share</code>: the share of <code>"new"</code> among the visitors 0 to 49,999 in the test <code>"photo"</code>.</li><li><code>both</code>: the share of the visitors 0 to 49,999 who are <code>"new"</code> in <code>"photo"</code> <b>and</b> in <code>"price"</code>. (If the tests are independent: about a quarter.)</li><li><code>stay</code>: the test grows from 10% to 30% new. What share of those who were new at 10% is still new at 30%?</li><li><code>bad</code>: the same check with a bad design: <code>random.Random(visitor)</code> without the test name. What is <code>both</code> now?</li></ol>`,
      kind: 'nb',
      cells: [`import hashlib, random`, ``],
      goals: [
      { t: 'The function', py: `k = lambda v, t, s: "new" if int(hashlib.md5(f"{t}:{v}".encode()).hexdigest()[:8], 16) % 1000 < 1000 * s else "old"
assert all(group(v, "x") in ("new", "old") and group(v, "x") == group(v, "x") for v in range(50)) and 0.05 < sum(group(v, "abc", 0.1) == "new" for v in range(5000)) / 5000 < .15, "It must depend on the visitor, the test and the share."` },
      { t: 'About half', py: `assert near(share, sum(group(v, "photo") == "new" for v in range(50000)) / 50000) and abs(share - .5) < .015, "Count over <code>range(50_000)</code>"` },
      { t: 'Independent tests', py: `assert abs(both - .25) < .015, "The name of the test must go into the hash."` },
      { t: 'Growing without swapping', py: `assert stay == 1, "Whoever lies under 100 of 1,000 also lies under 300."` },
      { t: 'The bad design', py: `assert abs(bad - .5) < .015, "<code>random.Random(v).random() < 0.5</code> gives the same people in both tests."` }
    ],
      done: 'The last point is the reason why you can safely turn a test up: nobody changes sides.',
      hint: '<code>random.Random(v).random() &lt; 0.5</code> for both tests: it is the same condition twice.',
      solution: `# %%
import hashlib, random
def group(visitor, test, share=0.5):
    h = hashlib.md5(f"{test}:{visitor}".encode()).hexdigest()
    return "new" if int(h[:8], 16) % 1000 < 1000 * share else "old"

V = range(50_000)
photo = [group(v, "photo") == "new" for v in V]
price = [group(v, "price") == "new" for v in V]
share = sum(photo) / len(V)
both = sum(a and b for a, b in zip(photo, price)) / len(V)
first = [v for v in V if group(v, "photo", 0.1) == "new"]
stay = sum(group(v, "photo", 0.3) == "new" for v in first) / len(first)
coin = [random.Random(v).random() < 0.5 for v in V]
bad = sum(a and b for a, b in zip(coin, coin)) / len(V)
share, both, stay, bad`
    },
    {
      id: 'how-it-runs-2',
      title: 'Who belongs in the analysis?',
      instructions: `<p>Test: a new form for the delivery address. It only opens if someone clicks "Order". Whom do you count?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Everyone who filled in the form completely.', why: 'The form itself decides who completes it. The groups would no longer be comparable.' },
      { text: 'All visitors of the website.', why: 'Correct, but nearly all of them saw no difference. The effect drowns.' },
      { text: 'Everyone who clicked "Order", in both groups.', why: 'Yes. Up to the click, both versions are the same.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why does the name of the test go into the hash?', options: ['So that it is easier to read', 'So that different tests divide the visitors independently of each other', 'So that nobody can guess the visitor\'s number', 'To save memory'], answer: 1, explain: 'Otherwise the same people would always be in the new group.' },
    { q: 'When is exposure logged?', options: ['When the visitor buys', 'When the website is opened', 'At the moment when the versions would differ, in both groups', 'At the end of the day'], answer: 2, explain: 'Only then are both groups comparable.' },
    { q: 'A test grows from 10% to 50% new. What must not happen?', options: ['New visitors join', 'Someone who has already seen the new version gets the old one again', 'The number of visitors rises', 'The old group gets smaller'], answer: 1, explain: 'With hash buckets, everyone who was new stays new.' }
  ],
  project:
  {
    id: 'how-it-runs-p',
    title: 'From the log to the table',
    instructions: `<p><code>log</code> holds the raw events of a test: <code>visitor</code>, <code>time</code> (minutes), <code>event</code> (<code>"seen new"</code>, <code>"seen old"</code>, <code>"buy"</code>) and <code>amount</code> (only for <code>"buy"</code>).</p>
<p>Build the table for the analysis:</p>
<ol><li><code>first</code>: for each visitor the <b>first</b> exposure: <code>visitor</code>, <code>group</code>, <code>t0</code>.</li><li><code>mixed</code>: the visitors who saw <b>both</b> versions (a set). Something has gone wrong with them.</li><li><code>clean</code>: <code>first</code> without the mixed ones.</li><li>Purchases only count within 60 minutes <b>after</b> the first exposure. <code>d</code>: <code>clean</code> with the columns <code>orders</code> (number) and <code>spend</code> (sum), 0 if there are none.</li><li><code>result</code>: for each group: <code>n</code>, <code>rate</code> (share with at least one order), <code>spend</code> (mean).</li></ol>`,
    kind: 'nb',
    setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(151); _L = []
for _v in range(1, 601):
    _g = "new" if _r.random() < .5 else "old"; _t = float(_r.integers(0, 600))
    for _k in range(_r.integers(1, 4)):
        _L.append((_v, _t + _k * float(_r.integers(1, 30)), "seen " + ("old" if _v % 47 == 0 and _k else _g), _n.nan))
    if _r.random() < .3: _L.append((_v, _t + float(_r.integers(-40, 110)), "buy", round(float(_r.lognormal(3, .5)), 2)))
    if _r.random() < .05: _L.append((_v, _t + float(_r.integers(1, 58)), "buy", round(float(_r.lognormal(3, .5)), 2)))
log = _p.DataFrame(_L, columns=["visitor", "time", "event", "amount"]).sample(frac=1, random_state=1).sort_values("time", kind="stable").reset_index(drop=True)`,
    cells: [`import numpy as np, pandas as pd
log.head(5)`, ``],
    goals: [
    { t: 'The first exposure', py: `s_ = log[log.event != "buy"].sort_values("time", kind="stable").drop_duplicates("visitor"); assert len(first) == len(s_) and near(first.set_index("visitor")["t0"].sort_index().tolist(), s_.set_index("visitor").time.sort_index().tolist()) and set(first["group"]) == {"new", "old"}, "Sort by time, then <code>drop_duplicates(\\"visitor\\")</code>."` },
    { t: 'Who saw both?', py: `q = log[log.event != "buy"].groupby("visitor").event.nunique(); assert set(mixed) == set(q[q > 1].index) and len(clean) == len(first) - len(mixed), "<code>groupby(\\"visitor\\")[\\"event\\"].nunique() > 1</code>"` },
    { t: 'Only purchases within 60 minutes', py: `x = clean.set_index("visitor")["t0"]; b = log[(log.event == "buy") & log.visitor.isin(x.index)]; b = b[(b.time - b.visitor.map(x)).between(0, 60)]; assert len(d) == len(clean) and near(d["spend"].sum(), b.amount.sum()) and d["orders"].sum() == len(b), "<code>(time - t0).between(0, 60)</code>, and keep the visitors without a purchase."` },
    { t: 'The result', py: `g_ = d.groupby("group"); assert near(result.loc["new", "rate"], (d[d.group == "new"]["orders"] > 0).mean()) and near(result.loc["old", "spend"], d[d.group == "old"]["spend"].mean()) and result["n"].sum() == len(d), "Rows new and old, columns n, rate, spend."` }
  ],
    hint: '<code>buys = log[log["event"] == "buy"].merge(clean, on="visitor")</code>, filter, group, and then merge onto <code>clean</code> with <code>how="left"</code>.',
    solution: `# %%
import numpy as np, pandas as pd
seen = log[log["event"] != "buy"].copy()
seen["group"] = seen["event"].str.replace("seen ", "")
first = seen.sort_values("time", kind="stable").drop_duplicates("visitor").rename(columns={"time": "t0"})[["visitor", "group", "t0"]]
versions = seen.groupby("visitor")["group"].nunique()
mixed = set(versions[versions > 1].index)
clean = first[~first["visitor"].isin(mixed)]
buys = log[log["event"] == "buy"].merge(clean, on="visitor")
buys = buys[(buys["time"] - buys["t0"]).between(0, 60)]
per = buys.groupby("visitor").agg(orders=("amount", "size"), spend=("amount", "sum")).reset_index()
d = clean.merge(per, on="visitor", how="left").fillna({"orders": 0, "spend": 0})
result = d.assign(any=d["orders"] > 0).groupby("group").agg(n=("visitor", "size"), rate=("any", "mean"), spend=("spend", "mean"))
print(len(mixed))
result`
  }
});
