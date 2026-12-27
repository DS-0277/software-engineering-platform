window.LESSONS.push({
  id: 'hard-questions',
  title: 'Simulating hard questions',
  summary: 'Answering with code when the formula is unclear.',
  sections: [
    {
      heading: 'When no formula is in sight',
      html: `
<p>A workshop has 20 places. On average, 12% of those who have signed up don't come. How many sign-ups should Juno accept? Too few means empty chairs. Too many means people who have to go home. This is a question of <b>money and chance together</b>, and a simulation can answer it directly.</p>
<div class="ds-slot" data-i="0"></div>
<p>(Whoever doesn't come still pays. Whoever is turned away gets their money back, a plant, and an apology: $90.)</p>
<p>22 or 23 sign-ups bring the most. But look at the second number too: with each additional sign-up the bad evenings tend to get worse.</p>
`,
      examples: [
        { caption: 'One round, then many', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(20)

def money(signups, rounds=20_000, seats=20, fee=35, no_show=0.12, turned_away=90):
    """Income for each simulated workshop."""
    come = rng.binomial(signups, 1 - no_show, rounds)
    sent_home = np.maximum(come - seats, 0)
    return signups * fee - sent_home * turned_away

for n in range(20, 27):
    m = money(n)
    print(n, f"  mean \${m.mean():.0f}   worst 5% under \${np.quantile(m, 0.05):.0f}")`, out: [{"k":"text","v":"20   mean $700   worst 5% under $700\n21   mean $729   worst 5% under $645\n22   mean $744   worst 5% under $590\n23   mean $739   worst 5% under $535\n24   mean $717   worst 5% under $570\n25   mean $686   worst 5% under $515\n26   mean $648   worst 5% under $460\n"}] }
      ]
    },
    {
      heading: 'The four parts of a good simulation',
      html: `
<ol><li><b>Write down the assumptions</b> as names at the top: <code>no_show = 0.12</code>. Everybody can see and change them.</li><li><b>One round as a function.</b> Test it with extreme values: if nobody ever stays away, does the right thing come out?</li><li><b>Many rounds</b>, with a fixed seed. Repeat it with another seed. If the answer changes, you need more rounds.</li><li><b>Shake the assumptions.</b> What if it is 8% or 20%? A decision that holds in all cases is a good one. If it flips, you know what to measure.</li></ol>
<div class="ds-slot" data-i="0"></div>
<p>Here the answer depends strongly on the assumption. So the next step isn't a finer simulation, but counting how many really stay away.</p>
`,
      examples: [
        { caption: 'Does the decision hold?', kind: 'cell', lang: 'python', code: `for q in [0.05, 0.12, 0.20]:
    N = range(20, 32)
    best = max(N, key=lambda n: money(n, no_show=q).mean())
    print(f"{q:.0%} stay away -> accept {best}")`, out: [{"k":"text","v":"5% stay away -> accept 21\n12% stay away -> accept 22\n20% stay away -> accept 25\n"}] }
      ],
      tip: 'A simulation answers the question for the world you wrote down. It can\'t tell you whether that world is the right one.'
    }
  ],
  exercises: [
    {
      id: 'hard-questions-1',
      title: 'How many trays for the weekend?',
      instructions: `<p>Every Friday Omar orders trays of strawberries for Saturday. A tray costs $4, sells at $9, and what is left goes on the compost. The demand on a Saturday is Poisson with mean 30.</p>
<ol><li>A function <code>profit(order, rounds=20000)</code> that returns the profit for each round: 9 × sold − 4 × ordered.</li><li><code>best</code>: the number between 20 and 45 with the highest <b>mean</b> profit.</li><li><code>at_mean</code>: the mean profit with 30 trays, and <code>at_best</code>: with <code>best</code> trays.</li><li><code>empty</code>: the share of Saturdays on which somebody goes home without strawberries, with <code>best</code> trays.</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
rng = np.random.default_rng(30)`, ``],
      goals: [
      { t: 'The function', py: `x = profit(30, 20000); assert len(x) == 20000 and x.max() <= 150 and abs(np.mean(x) - 130.5) < 2, "Sold is <code>np.minimum(demand, order)</code>. The demand is new in each round: <code>rng.poisson(30, rounds)</code>."` },
      { t: 'The best number', py: `assert best in (30, 31, 32), "<code>max(range(20, 46), key=lambda n: profit(n).mean())</code>. If it jumps, take more rounds."` },
      { t: 'Both means', py: `assert abs(at_mean - 130.5) < 2 and at_best >= at_mean - 1.5, "<code>profit(30).mean()</code> and <code>profit(best).mean()</code>"` },
      { t: 'Empty shelves', py: `from scipy import stats as _s
assert near(empty, 1 - _s.poisson.cdf(best, 30), .015), "The share of rounds in which the demand is greater than <code>best</code>."` }
    ],
      done: 'This is the "newsvendor problem". Missing a sale costs $5, a tray left over costs $4. As both are nearly the same, the best order lies close to the middle. If a tray cost only $1, you would order far more.',
      hint: '<code>(rng.poisson(30, 20_000) &gt; best).mean()</code>',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(30)
# %%
def profit(order, rounds=20_000):
    demand = rng.poisson(30, rounds)
    return 9 * np.minimum(demand, order) - 4 * order

best = max(range(20, 46), key=lambda n: profit(n, 100_000).mean())
at_mean, at_best = profit(30).mean(), profit(best).mean()
empty = (rng.poisson(30, 20_000) > best).mean()
best, at_mean, at_best, empty`
    },
    {
      id: 'hard-questions-2',
      title: 'From the question to the decision',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Write the question as a number: which quantity should be large or small?', 'Name every assumption and where it comes from', 'Write one round as a function', 'Test the round with extreme values', 'Run many rounds and look at the spread, not only at the mean', 'Change the assumptions and see whether the decision holds']
    }
  ],
  quiz: [
    { q: 'Which part of a simulation should you check most critically?', options: ['The random numbers', 'The assumptions', 'The colours of the chart', 'The number of rounds'], answer: 1, explain: 'It answers exactly the question for the world that you wrote down.' },
    { q: 'You start the simulation with another seed, and the best number changes. What do you do?', options: ['Take the seed with the better result', 'Use more rounds, or accept that both are about equally good', 'Leave out the seed', 'Take the mean of the seeds'], answer: 1, explain: 'The difference between the two is then as small as the noise.' },
    { q: 'The decision flips as soon as you change an assumption a little. What is that good for?', options: ['Nothing, the simulation is useless', 'It shows what you have to measure more exactly', 'You choose the assumption you like', 'You leave the assumption out of the report'], answer: 1, explain: 'This is often the most valuable result.' }
  ],
  project:
  {
    id: 'hard-questions-p',
    title: 'One till or two?',
    instructions: `<p>At the plant shop, on average every 2 minutes a customer comes to the till (exponential). Serving takes 1.7 minutes on average (exponential). Should Rosa open a second till for $90 a day?</p>
<ol><li>A function <code>day(tills, customers=300)</code> that returns the waiting time of each customer. A customer takes the till that is free first.</li><li><code>one</code>: the waiting times of 40 days with one till, all in one array. <code>two</code>: the same with two.</li><li><code>table</code>: for both the mean, the 90% quantile and the share that waits more than 5 minutes.</li><li><code>recommend</code>: two sentences, with the numbers.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np, pandas as pd
rng = np.random.default_rng(17)`, ``, `recommend = ""`],
    goals: [
    { t: 'One day', py: `w = day(1); assert len(w) == 300 and min(w) >= 0 and w[0] == 0 or near(w[0], 0, .01), "The first customer waits 0 minutes. Later ones wait until a till is free."` },
    { t: '40 days with one and two tills', py: `assert len(one) == 12000 and len(two) == 12000 and 5 < np.mean(one) < 14 and .1 < np.mean(two) < .8, "<code>np.concatenate([day(1) for _ in range(40)])</code>"` },
    { t: 'The table', py: `v = np.asarray(table, float); assert v.shape in ((2, 3), (3, 2)) and any(abs(v.ravel() - np.mean(one) < 1e-9).tolist()), "Two rows, three columns: mean, 90% quantile, more than 5 minutes."` },
    { t: 'A recommendation', py: `assert len(recommend) > 60 and any(c.isdigit() for c in recommend), "What does the second till change for the customers, and is it worth $90?"` }
  ],
    hint: '<code>arrive = np.cumsum(rng.exponential(2, customers))</code>. Keep a list <code>free = [0] * tills</code> with the time at which each till is free again. For each customer: take the smallest, <code>start = max(arrival, free[k])</code>.',
    solution: `# %%
import numpy as np, pandas as pd
rng = np.random.default_rng(17)
# %%
def day(tills, customers=300):
    arrive = np.cumsum(rng.exponential(2, customers))
    serve = rng.exponential(1.7, customers)
    free, waits = [0.0] * tills, []
    for a, s in zip(arrive, serve):
        k = free.index(min(free))
        start = max(a, free[k])
        waits.append(start - a)
        free[k] = start + s
    return np.array(waits)

one = np.concatenate([day(1) for _ in range(40)])
two = np.concatenate([day(2) for _ in range(40)])
table = pd.DataFrame({"mean": [one.mean(), two.mean()], "q90": [np.quantile(one, .9), np.quantile(two, .9)], "over 5 min": [(one > 5).mean(), (two > 5).mean()]}, index=["one till", "two tills"])
table.round(2)
# %%
recommend = f"With one till, {(one > 5).mean():.0%} wait longer than 5 minutes, although the till is busy only 85% of the time. A second one lowers this to {(two > 5).mean():.0%}, so it is worth 90 dollars on busy days."
recommend`
  }
});
