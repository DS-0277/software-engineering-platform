window.LESSONS.push({
  id: 'peeking',
  title: 'Peeking',
  summary: 'Why stopping early fools you, and sequential tests that allow it.',
  sections: [
    {
      heading: '"It\'s already significant!"',
      html: `
<p>A test should run for three weeks. Ida looks every morning. On day 6: p = 0.03. "Let's stop, we have won!"</p>
<p>The problem: p wanders up and down from day to day. If you look every day and stop at the first p < 0.05, you catch every lucky wave.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'How many false alarms from looking?', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(16)
sims, days = 20_000, 20
z = np.cumsum(rng.normal(0, 1, (sims, days)), axis=1) / np.sqrt(np.arange(1, days + 1))     # the z value after each day
for looks in [1, 2, 5, 10, 20]:
    at = np.linspace(days / looks, days, looks).astype(int) - 1
    print(f"{looks:>2} looks: {(np.abs(z[:, at]) > 1.96).any(axis=1).mean():.0%} false alarms")`, out: [{"k":"text","v":" 1 looks: 5% false alarms\n 2 looks: 8% false alarms\n 5 looks: 14% false alarms\n10 looks: 19% false alarms\n20 looks: 25% false alarms\n"}] }
      ]
    },
    {
      heading: 'What is allowed',
      html: `
<p>You may look <b>at any time to check for harm and for errors</b>. What isn't allowed is to stop for joy on the same p < 0.05.</p>
<p>If you would like to stop early, plan it. A <b>sequential test</b> raises the bar for each look:</p>
<div class="tbl"><table><tr><th>Way</th><th>Idea</th><th>Limit for \\</th><th>z\\</th><th>with 5 looks</th></tr><tr><td><b>Pocock</b></td><td>the same higher bar each time</td><td>2.41 each time</td></tr><tr><td><b>O'Brien-Fleming</b></td><td>very strict at the start, almost normal at the end</td><td>4.56, 3.23, 2.63, 2.28, 2.04</td></tr><tr><td><b>Always valid</b></td><td>a bar that holds however often you look</td><td>higher still</td></tr></table></div>
<p>With O'Brien-Fleming you pay almost nothing: at the end the bar is 2.04 instead of 1.96. And you stop early only if the effect is huge.</p>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The bars keep their promise', kind: 'cell', lang: 'python', code: `five = z[:, [3, 7, 11, 15, 19]]
bars = {"always 1.96": np.full(5, 1.96), "Pocock": np.full(5, 2.413), "O'Brien-Fleming": 2.04 * np.sqrt(5 / np.arange(1, 6))}
for name, bar in bars.items():
    strong = np.abs(five + 3.0 * np.sqrt(np.arange(1, 6) / 5)) > bar                  # now with a real effect
    stop = np.where(strong.any(axis=1), strong.argmax(axis=1) + 1, 5)
    print(f"{name:<16} false alarms {(np.abs(five) > bar).any(axis=1).mean():.1%}, power {strong.any(axis=1).mean():.0%}, stops on average after {stop.mean():.1f} of 5 looks")`, out: [{"k":"text","v":"always 1.96      false alarms 14.2%, power 89%, stops on average after 2.7 of 5 looks\nPocock           false alarms 4.8%, power 77%, stops on average after 3.3 of 5 looks\nO'Brien-Fleming  false alarms 4.8%, power 85%, stops on average after 3.8 of 5 looks\n"}] }
      ]
    },
    {
      heading: 'Stopping early has another price',
      html: `
<p>Whoever stops at a high wave reports an effect that is too large. The faster you stop, the more extreme is the winner's curse. So give the interval with a note that you stopped early.</p>
`,
      tip: 'Bayesians aren\'t immune either: "stop as soon as P(B > A) > 95%" also raises the number of wrong decisions with many looks, above all with a flat prior.'
    }
  ],
  exercises: [
    {
      id: 'peeking-1',
      title: 'Keep your promise',
      instructions: `<p><code>path</code> holds the z values of a test at 5 planned looks.</p>
<ol><li>A function <code>false_alarms(bar, sims=20000)</code> for an array of 5 limits: simulate tests without an effect (cumulative sums of 5 normal values, divided by √1 to √5) and return the share that crosses a limit at least once.</li><li><code>naive</code>: with 1.96 each time.</li><li><code>c</code>: find a constant bar that has at most 5% false alarms: the smallest value from <code>np.arange(2.0, 3.0, 0.01)</code>. Use the <b>same</b> simulated values for all candidates.</li><li><code>obf</code>: an array with the five limits by O'Brien-Fleming, 2.04 · √(5/k).</li><li><code>stop_naive</code>, <code>stop_obf</code>: at which look (1 to 5) would the test in <code>path</code> have been stopped? <code>None</code> if never.</li></ol>`,
      kind: 'nb',
      setup: `path = [2.02, 1.71, 1.45, 1.9, 1.62]`,
      cells: [`import numpy as np
rng = np.random.default_rng(23)`, ``],
      goals: [
      { t: 'A machine for false alarms', py: `assert abs(false_alarms(np.array([9, 9, 9, 9, 1.96])) - .05) < .008 and abs(false_alarms(np.full(5, 1.96)) - .142) < .012, "<code>np.cumsum(..., axis=1) / np.sqrt(np.arange(1, 6))</code>, then <code>(abs(z) > bar).any(axis=1).mean()</code>"` },
      { t: 'Naive', py: `assert .12 < naive < .16, "<code>false_alarms(np.full(5, 1.96))</code>"` },
      { t: 'The constant bar', py: `assert 2.37 <= c <= 2.46, "The right answer is about 2.41."` },
      { t: 'O\'Brien-Fleming', py: `assert near(obf, 2.04 * np.sqrt(5 / np.arange(1, 6))), "<code>2.04 * np.sqrt(5 / np.arange(1, 6))</code>"` },
      { t: 'Where would it have stopped?', py: `assert stop_naive == 1 and stop_obf is None, "Compare each z in <code>path</code> with its limit."` }
    ],
      hint: '<code>next((k + 1 for k in range(5) if abs(path[k]) &gt; bar[k]), None)</code>',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(23)
def paths(sims):
    return np.cumsum(rng.normal(0, 1, (sims, 5)), axis=1) / np.sqrt(np.arange(1, 6))

def false_alarms(bar, sims=20000):
    return (np.abs(paths(sims)) > bar).any(axis=1).mean()

naive = false_alarms(np.full(5, 1.96))
z = np.abs(paths(100_000)).max(axis=1)
c = next(x for x in np.arange(2.0, 3.0, 0.01) if (z > x).mean() <= 0.05)
obf = 2.04 * np.sqrt(5 / np.arange(1, 6))
def stop(bar):
    return next((k + 1 for k in range(5) if abs(path[k]) > bar[k]), None)

stop_naive, stop_obf = stop(np.full(5, 1.96)), stop(obf)
naive, c, obf.round(2), stop_naive, stop_obf`
    },
    {
      id: 'peeking-2',
      title: 'Allowed or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Allowed', 'Not allowed'],
      items: [
      { text: 'Looking every day to see whether payments still work', bucket: 'Allowed', why: 'Checking for harm and errors is a duty.' },
      { text: 'Stopping after look 2 because z is over the planned bar of 3.2', bucket: 'Allowed', why: 'That is what the plan was made for.' },
      { text: 'Letting the test run to the planned end although it already looks good', bucket: 'Allowed', why: 'The safest way.' },
      { text: 'Stopping on day 6 because p = 0.03', bucket: 'Not allowed', why: 'A lucky wave.' },
      { text: 'Extending by a week because p = 0.06', bucket: 'Not allowed', why: 'That is peeking as well, only at the other end.' },
      { text: 'Switching to O\'Brien-Fleming on day 10, since the first look was so nice', bucket: 'Not allowed', why: 'The rule must be fixed before the first look.' }
    ]
    }
  ],
  quiz: [
    { q: 'Why do more looks mean more false alarms?', options: ['The data gets worse', 'Each look is another chance for p to dip below 0.05 for a moment', 'The groups become unequal', 'The effect fades'], answer: 1, explain: 'With 20 looks, about one in four tests without an effect raises an alarm.' },
    { q: 'What does O\'Brien-Fleming do?', options: ['It sets the bar very high at the start and almost normally at the end', 'It forbids looking', 'It halves the sample', 'It lowers the bar with every look below 1.96'], answer: 0, explain: 'That is why it costs hardly any power.' },
    { q: 'After three weeks p = 0.07. "Let\'s add another week!" What is the problem?', options: ['None, more data is always good', 'You would only do it because of the result, and that raises the false alarms', 'A week is too short', 'The visitors are different'], answer: 1, explain: 'If you want to be able to extend, plan it beforehand as a sequential test.' }
  ],
  project:
  {
    id: 'peeking-p',
    title: 'What does stopping early cost?',
    instructions: `<p>A real effect: the final z value would be 2.8 on average (this gives about 80% power). 10 looks.</p>
<ol><li><code>z</code>: an array (20,000 × 10) with the z values at the looks k = 1 to 10: cumulative sums of normal values with the mean 2.8/√10 and sd 1, divided by √k.</li><li><code>est</code>: the estimated effect at each look, as a multiple of the truth: z / (2.8 · √(k/10)).</li><li><code>first</code>: for each test the first look with z > 1.96 (index 0 to 9), or 9 if never.</li><li><code>exag</code>: the mean of <code>est</code> at the moment of stopping, only for tests that crossed the bar.</li><li><code>exag_end</code>: the same for tests that wait until the end and have z > 1.96 there.</li><li><code>early</code>: the mean of <code>est</code> for those that stopped at look 1 or 2.</li><li>A histogram of <code>est</code> at the moment of stopping. <code>message</code>: a sentence for Ida.</li></ol>`,
    kind: 'nb',
    cells: [`import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(28)`, ``, `message = ""`],
    goals: [
    { t: 'The z values', py: `assert z.shape == (20000, 10) and abs(z[:, 9].mean() - 2.8) < .03 and abs(z[:, 0].mean() - 2.8 / 10 ** .5) < .03, "<code>np.cumsum(rng.normal(2.8 / np.sqrt(10), 1, (20_000, 10)), axis=1) / np.sqrt(k)</code>"` },
    { t: 'The estimate', py: `assert near(est, z / (2.8 * np.sqrt(np.arange(1, 11) / 10))) and abs(est[:, 9].mean() - 1) < .02, "On average it is 1 at each look."` },
    { t: 'The first crossing', py: `h = z > 1.96; f = np.where(h.any(axis=1), h.argmax(axis=1), 9); assert near(first, f), "<code>np.where(hit.any(axis=1), hit.argmax(axis=1), 9)</code>"` },
    { t: 'Too large', py: `h = z > 1.96; f = np.where(h.any(axis=1), h.argmax(axis=1), 9); w = h.any(axis=1); e = est[np.arange(20000), f]; assert near(exag, e[w].mean()) and near(exag_end, est[h[:, 9], 9].mean()) and near(early, e[w & (f <= 1)].mean()), "<code>est[np.arange(20_000), first]</code>"` },
    { t: 'A picture and a message', py: `assert any(len(a.patches) >= 10 for a in axes) and len(message) > 40, "How many times too large?"` }
  ],
    hint: 'At the moment of stopping: <code>at = est[np.arange(20_000), first]</code>',
    solution: `# %%
import numpy as np
import matplotlib.pyplot as plt
rng = np.random.default_rng(28)
# %%
k = np.arange(1, 11)
z = np.cumsum(rng.normal(2.8 / np.sqrt(10), 1, (20_000, 10)), axis=1) / np.sqrt(k)
est = z / (2.8 * np.sqrt(k / 10))
hit = z > 1.96
won = hit.any(axis=1)
first = np.where(won, hit.argmax(axis=1), 9)
at = est[np.arange(20_000), first]
exag = at[won].mean()
exag_end = est[hit[:, 9], 9].mean()
early = at[won & (first <= 1)].mean()
fig, ax = plt.subplots(figsize=(6, 3))
ax.hist(at[won], bins=40)
ax.axvline(1, color="C1")
ax.set_xlabel("reported effect ÷ true effect")
exag, exag_end, early
# %%
message = f"If we stop at the first good day, we report effects that are {exag:.1f} times too large on average, and after one or two looks even {early:.1f} times. If we wait until the end, it is {exag_end:.1f} times."`
  }
});
