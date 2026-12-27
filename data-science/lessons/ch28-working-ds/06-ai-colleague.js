window.LESSONS.push({
  id: 'ai-colleague',
  title: 'AI as a colleague',
  summary: 'Letting it write code, and checking the method and not only the code.',
  sections: [
    {
      heading: 'Fast, polite, and sometimes wrong',
      html: `
<p>Language models write good pandas code in seconds today, explain error messages, draft tests and documentation. Most data scientists use them every day. What they don't know: your data, your question, the history of the column <code>status</code>. And they rarely say "I don't know".</p>
<div class="tbl"><table><tr><th>good for</th><th>careful with</th></tr><tr><td>boilerplate, plots, regex, translating SQL to pandas</td><td>choosing the method</td></tr><tr><td>explaining foreign code</td><td>numbers and quotes from memory</td></tr><tr><td>drafting tests</td><td>"is this significant?"</td></tr><tr><td>criticising your plan</td><td>decisions about people</td></tr></table></div>
`
    },
    {
      heading: 'The code runs. And the method?',
      html: `
<p>A program with an error message is harmless. Dangerous is code that runs cleanly and answers the <b>wrong question</b>. Typical examples:</p>
<ul><li><code>train_test_split</code> with several rows per customer, or with a time series</li><li>a t-test on data with many rows per person</li><li><code>fillna(0)</code>, although a gap doesn't mean zero</li><li>scaling or selecting features before the split</li><li>"feature importance" sold as a cause</li></ul>
<div class="ds-slot" data-i="0"></div>
<p>Same data, same function. Only knowing that <b>gardens</b> were assigned, and not plants, leads to the right answer. The model can't see this if you don't tell it.</p>
`,
      examples: [
        { caption: 'It runs. It is wrong.', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
from scipy import stats
s = pd.read_csv("data/school_gardens.csv")
hand, hose = [s.loc[s["watering"] == w, "height_cm"] for w in ["by hand", "by hose"]]
print("suggested: t-test on all plants, p =", f"{stats.ttest_ind(hand, hose).pvalue:.1e}")
g = s.groupby(["garden", "watering"])["height_cm"].mean().reset_index()
a, b = [g.loc[g["watering"] == w, "height_cm"] for w in ["by hand", "by hose"]]
print("right: the 12 gardens were assigned,  p =", f"{stats.ttest_ind(a, b).pvalue:.2f}")`, out: [{"k":"text","v":"suggested: t-test on all plants, p = 1.5e-08\nright: the 12 gardens were assigned,  p = 0.20\n"}] }
      ]
    },
    {
      heading: 'Five rules',
      html: `
<ol><li><b>Describe the situation, not only the command:</b> what is one row, how was it collected, what is to be decided?</li><li><b>Ask for assumptions:</b> "Which assumptions does your code make, and how do I check them?"</li><li><b>Check with a small table</b> for which you know the result. (Lesson 28.3)</li><li><b>Check in a second way:</b> another method, another formula, a rough estimate.</li><li><b>You sign.</b> "The AI said so" isn't a reason, just as "Excel said so" isn't.</li></ol>
`
    },
    {
      heading: 'What may not go in',
      html: `
<p>Customer data, passwords, unpublished numbers: only into a tool that your company has approved for it. It is often enough to describe the <b>structure</b>: column names, types, and three invented rows.</p>
`,
      tip: 'Ask the assistant to attack your plan: "You are a strict reviewer. Name the three strongest objections." This is often more valuable than the code.'
    }
  ],
  exercises: [
    {
      id: 'ai-colleague-1',
      title: 'Review the assistant',
      instructions: `<p>The assistant should answer: "Do customers with a voucher spend more?" The first cell contains its code. It runs, and it says: yes, clearly. <code>z</code> has one row per <b>order</b> (<code>customer</code>, <code>voucher</code>, <code>spend</code>, <code>loyal</code>). The vouchers went mostly to loyal customers.</p>
<ol><li><code>flaws</code>: a list with at least two texts: what is wrong with the method?</li><li><code>per</code>: one row per customer: <code>customer</code>, <code>voucher</code>, <code>loyal</code>, <code>spend</code> (mean per order).</li><li><code>raw</code>: the difference of the means voucher − no voucher in <code>per</code>.</li><li><code>fair</code>: the difference compared within <code>loyal</code> = 0 and 1, then weighted with the shares of the two groups among <b>all</b> customers.</li><li><code>ci</code>: a bootstrap interval (1,000 repetitions, customers drawn with replacement, seed 0) for <code>fair</code>.</li><li><code>true_or_not</code>: may you tell Ida "the voucher works"? (True or False)</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2866); _N = 400; _l = (_r.random(_N) < .4).astype(int); _v = (_r.random(_N) < _n.where(_l == 1, .75, .2)).astype(int); _b = 30 + 14 * _l + 0.0 * _v + _r.normal(0, 7, _N); _k = (_r.poisson(_n.where(_l == 1, 9, 3)) + 1).astype("int32")
z = _p.DataFrame({"customer": _n.repeat(_n.arange(_N), _k), "voucher": _n.repeat(_v, _k), "loyal": _n.repeat(_l, _k), "spend": (_n.repeat(_b, _k) + _r.normal(0, 6, _k.sum())).round(2)})`,
      cells: [`import numpy as np, pandas as pd
from scipy import stats
a, b = z.loc[z["voucher"] == 1, "spend"], z.loc[z["voucher"] == 0, "spend"]
print(f"with voucher {a.mean():.2f}, without {b.mean():.2f}, p = {stats.ttest_ind(a, b).pvalue:.1e}")
print("Conclusion: the voucher clearly increases spending.")`, ``],
      goals: [
      { t: 'Two objections', py: `assert len(flaws) >= 2 and all(len(t) > 25 for t in flaws), "Think of: what is one row? Who got the vouchers?"` },
      { t: 'One row per customer', py: `assert len(per) == z.customer.nunique() and near(per.spend.sum(), z.groupby("customer").spend.mean().sum(), .01) and near(raw, per[per.voucher == 1].spend.mean() - per[per.voucher == 0].spend.mean()), "<code>groupby([\\"customer\\", \\"voucher\\", \\"loyal\\"], as_index=False)[\\"spend\\"].mean()</code>"` },
      { t: 'A fair comparison', py: `t_ = per.groupby(["loyal", "voucher"]).spend.mean().unstack(); assert near(fair, ((t_[1] - t_[0]) * per.loyal.value_counts(normalize=True).sort_index()).sum()) and abs(fair) < raw / 3, "The difference within each group, weighted"` },
      { t: 'The answer for Ida', py: `assert len(ci) == 2 and ci[0] < fair < ci[1] and ci[0] < 0 < ci[1] and true_or_not is False, "The interval contains 0"` }
    ],
      hint: 'Write a function <code>effect(per)</code> and call it in the bootstrap with <code>per.iloc[rng.integers(0, len(per), len(per))]</code>.',
      solution: `# %%
import numpy as np, pandas as pd
# %%
flaws = ["One customer has many orders, so the rows aren't independent and the p-value is far too small.",
         "Loyal customers got more vouchers and spend more anyway: a common cause."]
per = z.groupby(["customer", "voucher", "loyal"], as_index=False)["spend"].mean()
raw = per.loc[per["voucher"] == 1, "spend"].mean() - per.loc[per["voucher"] == 0, "spend"].mean()
def effect(d):
    t = d.groupby(["loyal", "voucher"])["spend"].mean().unstack()
    return ((t[1] - t[0]) * d["loyal"].value_counts(normalize=True)).sum()

fair = effect(per)
rng = np.random.default_rng(0)
boot = [effect(per.iloc[rng.integers(0, len(per), len(per))]) for _ in range(1000)]
ci = tuple(np.quantile(boot, [0.025, 0.975]))
true_or_not = False
round(raw, 2), round(fair, 2), np.round(ci, 2)`
    },
    {
      id: 'ai-colleague-2',
      title: 'The reference that doesn\'t exist',
      instructions: `<p>The assistant quotes a study: author, year, journal, "increases sales by 23%". What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Search for it yourself. If you can\'t find it, it doesn\'t exist for you', why: 'Yes. Language models sometimes invent sources.' },
      { text: 'Ask the assistant whether it is sure', why: 'It will usually say yes.' },
      { text: 'Use it, it sounds precise', why: 'Precise details can be invented.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'An assistant\'s code runs without an error. What do you know now?', options: ['The result is right', 'That Python understood it. Whether the method fits is still open', 'The data are clean', 'You can send it'], answer: 1, explain: 'Check the method and the assumptions.' },
    { q: 'What is the best thing to tell an assistant about your data?', options: ['"Analyse this"', 'What one row is, how the data came about, and what is to be decided', 'Only the file name', 'The customers\' names'], answer: 1, explain: 'These are the things it can\'t know.' },
    { q: 'What do you do with a source that an assistant quotes?', options: ['Take it over', 'Look it up yourself', 'Shorten it', 'Ask for a second one'], answer: 1, explain: 'Invented sources look real.' }
  ],
  project:
  {
    id: 'ai-colleague-p',
    title: 'A good request to an assistant',
    instructions: `<p>Write the request with which an assistant is to help you test whether the new light in the greenhouse helps. The facts: 4 beds, 2 with the new light, 12 plants each, start and final height measured.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The situation: what is one row, how was it assigned? |', placeholder: '', rows: 4 }, { label: 'The task, and what you don\'t want |', placeholder: '', rows: 4 }, { label: 'How should it show its assumptions? |', placeholder: '', rows: 4 }, { label: 'How will you check the answer?', placeholder: 'Not part of the request, but of your work', rows: 4 }],
    checklist: ['It says that beds were assigned, not plants', 'It asks for assumptions and weak points', 'It contains no real personal data', 'There is a check of your own'],
    model: `<p><b>Situation:</b> I have a table with 48 plants: <code>plant</code>, <code>bed</code> (A to D), <code>light</code> (new/old), <code>start_cm</code>, <code>height_cm</code>. The light was assigned to <b>beds</b>: two with new light, two with old. All plants in a bed have the same light.</p>
<p><b>Task:</b> Suggest an analysis for the question "Do plants grow more under the new light?" First name the assumptions and the largest weakness of this design. Then write short pandas code. Don't use a t-test on single plants, unless you explain why this would be allowed here.</p>
<p><b>Please also give:</b> what result would convince you of the opposite, and how the design could be improved next time.</p>
<p><b>My check:</b> I let the code run on an invented table in which I know the effect (+3 cm) and the bed differences. And I calculate the four bed means by hand.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
