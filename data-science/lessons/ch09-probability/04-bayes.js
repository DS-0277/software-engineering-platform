window.LESSONS.push({
  id: 'bayes',
  title: 'Bayes\' rule',
  summary: 'Updating after new evidence, base rates, false alarms.',
  sections: [
    {
      heading: 'The test is positive. Is the plant ill?',
      html: `
<p>2% of the ferns have a root disease. A quick test finds 90% of the ill ones. For healthy ones it gives a false alarm in 6% of cases. Your fern tests positive. How likely is it that it is ill?</p>
<p>Most people say 90%. Count it out with 1,000 ferns:</p>
<ul><li><b>20</b> are ill. 18 of them test positive.</li><li><b>980</b> are healthy. 6% of those also test positive: about 59.</li></ul>
<p>So 77 ferns test positive, and only 18 of them are ill. That is <b>23%</b>.</p>
`
    },
    {
      heading: 'The rule',
      html: `
<div class="ds-slot" data-i="0"></div>
<p>At the top are those who are ill and positive. Below are <b>all</b> positives. That is all there is to it. The part before the test, P(ill), is called the <b>base rate</b> or <b>prior</b>. The result is the <b>posterior</b>.</p>
<div class="ds-slot" data-i="1"></div>
<p>It is the same test. What changes the answer is how common the disease is. If something is rare, most alarms are false alarms, even with a good test. This is true for fraud warnings, medical screening and spam filters.</p>
`,
      examples: [
        { caption: 'Bayes\' rule', kind: 'cell', lang: 'text', code: `                  P(positive | ill) × P(ill)
P(ill | positive) = ----------------------------------------------------------
                  P(positive | ill) × P(ill) + P(positive | healthy) × P(healthy)` },
        { caption: 'As a function', kind: 'cell', lang: 'python', code: `def update(prior, hit, false_alarm):
    """P(ill | positive)"""
    ill = hit * prior
    healthy = false_alarm * (1 - prior)
    return ill / (ill + healthy)

print(f"disease in  2%: {update(0.02, 0.90, 0.06):.0%}")
print(f"disease in 30%: {update(0.30, 0.90, 0.06):.0%}")`, out: [{"k":"text","v":"disease in  2%: 23%\ndisease in 30%: 87%\n"}] }
      ]
    },
    {
      heading: 'A second test',
      html: `
<p>The posterior of the first becomes the prior of the second. It is learning, step by step.</p>
<div class="ds-slot" data-i="0"></div>
<p>This holds only if the tests make their mistakes <b>independently</b>. If the same fern gives a false alarm each time, because its soil is unusual, then the third test says nothing new.</p>
`,
      examples: [
        { caption: 'Three positive tests in a row', kind: 'cell', lang: 'python', code: `p = 0.02
for k in range(1, 4):
    p = update(p, 0.90, 0.06)
    print(f"after test {k}: {p:.1%}")`, out: [{"k":"text","v":"after test 1: 23.4%\nafter test 2: 82.1%\nafter test 3: 98.6%\n"}] }
      ],
      tip: 'When you explain it to others, use whole numbers instead of percentages: "Of 1,000 ferns, 77 test positive, and 18 of those are really ill." Nearly everybody understands it at once.'
    }
  ],
  exercises: [
    {
      id: 'bayes-1',
      title: 'The fraud warning',
      instructions: `<p>Of 10,000 orders, 0.5% are fraud. The warning system finds 95% of the frauds, and wrongly stops 2% of the honest orders.</p>
<ol><li><code>caught</code>: how many frauds are stopped (expected number)?</li><li><code>wrongly</code>: how many honest orders are stopped?</li><li><code>p_fraud</code>: the probability that a stopped order is really fraud.</li><li><code>missed</code>: P(fraud | <b>not</b> stopped).</li><li><code>better</code>: <code>p_fraud</code>, if the false alarms sink from 2% to 0.2%.</li></ol>`,
      kind: 'nb',
      cells: [`n, fraud, hit, false_alarm = 10_000, 0.005, 0.95, 0.02`, ``],
      goals: [
      { t: 'Stopped frauds and honest orders', py: `assert near(caught, 47.5) and near(wrongly, 199), "10,000 × 0.005 × 0.95, and 10,000 × 0.995 × 0.02"` },
      { t: 'How good is an alarm?', py: `assert near(p_fraud, 47.5 / 246.5), "Caught divided by all that are stopped."` },
      { t: 'Fraud among those not stopped', py: `assert near(missed, 2.5 / (10000 - 246.5), 1e-6), "50 − 47.5 frauds slip through. Divide by all that weren't stopped."` },
      { t: 'With fewer false alarms', py: `assert near(better, 47.5 / (47.5 + 19.9)), "Only the honest side changes: 0.002 instead of 0.02."` }
    ],
      done: 'Four out of five alarms hit honest customers. To improve that, lowering the false alarms helps far more than catching the last 5% of frauds.',
      hint: 'Fill in a small table: fraud or honest, stopped or not.',
      solution: `# %%
n, fraud, hit, false_alarm = 10_000, 0.005, 0.95, 0.02
# %%
caught = n * fraud * hit
wrongly = n * (1 - fraud) * false_alarm
p_fraud = caught / (caught + wrongly)
missed = (n * fraud - caught) / (n - caught - wrongly)
better = caught / (caught + n * (1 - fraud) * 0.002)
p_fraud, missed, better`
    },
    {
      id: 'bayes-2',
      title: 'The certain witness',
      instructions: `<p>A machine recognises whether a fern is <b>rare</b> with 99% accuracy (for both kinds). In the forest, one in 1,000 ferns is rare. It says "rare". What should you think?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '0.1%, as before.', why: 'The machine did tell you something: it has made it about 90 times as likely as before.' },
      { text: '99% sure.', why: 'That is P(says rare | rare).' },
      { text: 'About 9%. Look again, before you call the newspaper.', why: 'Yes. In 1,000 ferns there is 1 real hit and about 10 false ones.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'A disease is very rare, and the test is good. What are most positive results?', options: ['Real cases', 'False alarms', 'Mistakes in the laboratory', 'Repeated tests'], answer: 1, explain: 'Many healthy ones with a small error rate make more alarms than a few ill ones.' },
    { q: 'What is the prior?', options: ['The result of the test', 'What you think before the new evidence, often the base rate', 'The accuracy of the test', 'The first person who is tested'], answer: 1, explain: 'The posterior is what you think afterwards.' },
    { q: 'A second positive test should make you much surer. When doesn\'t it?', options: ['If it costs money', 'If both tests make the same mistake for the same reason', 'If the disease is common', 'Never'], answer: 1, explain: 'The evidence has to be independent.' }
  ],
  project:
  {
    id: 'bayes-p',
    title: 'Which packet is it?',
    instructions: `<p>In a drawer lie two unlabelled seed packets: one with 80% germination, one with 40%. You take one at random and sow its seeds one by one.</p>
<ol><li>A function <code>learn(prior, came_up)</code> which gives the new probability for the <b>good</b> packet after one seed.</li><li><code>path</code>: the list of beliefs, starting with 0.5, after each of the seeds in <code>seeds</code>. (11 values)</li><li>A line chart of the path, with a line at 0.95.</li><li><code>needed</code>: after how many seeds is the belief above 0.95 for the first time?</li><li><code>sceptic</code>: the last belief if you start with 0.05 instead of 0.5.</li></ol>`,
    kind: 'nb',
    setup: `seeds = [True, True, False, True, True, True, False, True, True, True]`,
    cells: [`import matplotlib.pyplot as plt
seeds`, ``],
    goals: [
    { t: 'The function', py: `assert near(learn(.5, True), .8 / 1.2) and near(learn(.5, False), .2 / .8), "Came up: 0.8 against 0.4. Didn't come up: 0.2 against 0.6."` },
    { t: 'The path', py: `p = [.5]
for x in seeds: h, l = (.8, .4) if x else (.2, .6); p.append(p[-1] * h / (p[-1] * h + (1 - p[-1]) * l))
assert near(path, p), "Each belief is the prior of the next step."` },
    { t: 'The chart', py: `assert any(len(l.get_ydata()) == 11 for a in axes for l in a.lines) and any(near(np.ravel(l.get_ydata())[:1], [.95]) for a in axes for l in a.lines), "<code>ax.plot(path)</code> and <code>ax.axhline(0.95)</code>"` },
    { t: 'Above 0.95 for the first time', py: `assert needed == next(i for i, x in enumerate(path) if x > .95), "The position in the list is the number of seeds."` },
    { t: 'The sceptic', py: `q = .05
for x in seeds: h, l = (.8, .4) if x else (.2, .6); q = q * h / (q * h + (1 - q) * l)
assert near(sceptic, q), "Same steps, other start."` }
  ],
    hint: '<code>good = 0.8 if came_up else 0.2</code> and <code>poor = 0.4 if came_up else 0.6</code>',
    solution: `# %%
import matplotlib.pyplot as plt
def learn(prior, came_up):
    good = 0.8 if came_up else 0.2
    poor = 0.4 if came_up else 0.6
    return good * prior / (good * prior + poor * (1 - prior))

def follow(start):
    beliefs = [start]
    for s in seeds:
        beliefs.append(learn(beliefs[-1], s))
    return beliefs

path = follow(0.5)
needed = next(i for i, p in enumerate(path) if p > 0.95) if max(path) > 0.95 else None
sceptic = follow(0.05)[-1]
fig, ax = plt.subplots(figsize=(6, 3))
ax.plot(path, marker="o")
ax.axhline(0.95, linestyle="--", linewidth=1)
ax.set_xlabel("seeds sown"); ax.set_ylabel("P(good packet)");`
  }
});
