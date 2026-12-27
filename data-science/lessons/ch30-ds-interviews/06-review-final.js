window.LESSONS.push({
  id: 'review-final',
  title: 'Review and final exam',
  summary: 'The whole course on one page, a look for gaps, and 100 questions.',
  sections: [
    {
      heading: 'The whole course in fifteen sentences',
      html: `
<ol><li>First the decision, then the data. A simple count is often enough (Chapters 1, 28).</li><li>A notebook only counts if it runs from top to bottom (2, 28).</li><li>Calculate with whole columns, and check the number of rows after each join (3 to 6).</li><li>Ask why values are missing before you fill them (7).</li><li>Draw the data before you calculate, and show the doubt (8).</li><li>If you can't work out a chance, simulate it (9, 10).</li><li>Every estimate from a sample gets an interval (11).</li><li>A p-value says how surprising the data are, not how large or important the effect is (12).</li><li>Beliefs before the data plus data give beliefs after the data (13).</li><li>Whoever draws lots may speak of causes. Before that: metric, size, duration (14, 15).</li><li>A coefficient is a comparison. Without lots, you need reasons for calling it an effect (16 to 18).</li><li>A model is judged on data that it has never seen, against a simple rule (19 to 21).</li><li>The threshold comes from the costs, and the mean error hides groups (22, 23).</li><li>Clusters and topics are suggestions, forecasts need a range (24 to 26).</li><li>Say what you know, what you don't, and what you suggest (28, 29).</li></ol>
`
    },
    {
      heading: 'The final exam',
      html: `
<p>There are <b>100 questions</b> from the whole course. Afterwards you see for <b>each chapter</b> how many you had right, with links to those that are worth another look.</p>
<p>A suggestion: take it once without preparing. Then work through the chapters that it shows you, and take it again after a week.</p>
`
    },
    {
      heading: 'And then?',
      html: `
<ul><li><b>Machine learning:</b> boosting in depth, neural nets, operating models. This gets a shelf of its own.</li><li><b>SQL and data engineering:</b> if you want to build the data that you analyse here.</li><li><b>R:</b> if you go into research, medicine or official statistics.</li><li><b>Your own question.</b> You learn the most from the first project that nobody has set for you.</li></ul>
`,
      tip: 'Come back in half a year and read your first notebook again. You will be surprised.'
    }
  ],
  exercises: [
    {
      id: 'review-final-1',
      title: 'One last round',
      instructions: `<p>Five small tasks from five parts of the course. No hints about the method: you choose it.</p>
<ol><li><code>t</code> (<code>tomatoes.csv</code>): <code>more</code>: by how many kg does the yield rise per additional gram of feed, for plants with at least 6 hours of sun, holding <code>sun_hours</code> and <code>variety</code> constant?</li><li><code>j</code> (<code>ab_checkout.csv</code>, groups <code>new</code> and <code>old</code>): <code>lift</code>: the difference in the share that <code>bought</code> (new − old), <code>lift_ci</code>: its 95% interval (tuple).</li><li><code>s</code> (<code>subscribers.csv</code>): <code>auc</code>: the cross-validated AUC (5 folds, shuffled, seed 0) of a logistic regression on <code>late_deliveries</code>, <code>support_calls</code>, <code>skipped_boxes</code>.</li><li><code>o</code> (<code>daily_orders.csv</code>): <code>naive</code>: the MAE of "same as last week" in 2026.</li><li><code>lost</code>: a test finds 95% of the ill and wrongly names 4% of the healthy. 2% are ill. What share of the positive results is <b>wrong</b>?</li></ol>`,
      kind: 'nb',
      data: ['tomatoes', 'ab_checkout', 'subscribers', 'daily_orders'],
      cells: [`import numpy as np, pandas as pd
t, j = pd.read_csv("data/tomatoes.csv"), pd.read_csv("data/ab_checkout.csv")
s, o = pd.read_csv("data/subscribers.csv"), pd.read_csv("data/daily_orders.csv")`, ``],
      goals: [
      { t: 'The feed', py: `import statsmodels.formula.api as smf_
assert near(more, smf_.ols("yield_kg ~ feed_g + sun_hours + C(variety)", t[t.sun_hours >= 6]).fit().params["feed_g"], 1e-3), "First filter, then a regression with three predictors"` },
      { t: 'The test', py: `a_, b_ = j[j.group == "new"].bought, j[j.group == "old"].bought; s_ = np.sqrt(a_.var() / len(a_) + b_.var() / len(b_)); assert near(lift, a_.mean() - b_.mean()) and near(list(lift_ci), [lift - 1.96 * s_, lift + 1.96 * s_], 1e-3), "Difference ± 1.96 standard errors"` },
      { t: 'The model', py: `assert .6 < auc < .75, "<code>cross_val_score(..., scoring=\\"roc_auc\\").mean()</code>"` },
      { t: 'The forecast', py: `y_ = pd.Series(o.orders.to_numpy(), pd.to_datetime(o.date)); assert near(naive, (y_ - y_.shift(7))["2026"].abs().mean(), .01), "<code>shift(7)</code>"` },
      { t: 'The false alarms', py: `assert near(lost, .98 * .04 / (.98 * .04 + .02 * .95), 1e-3), "Of 10,000 people: 190 real, 392 false alarms"` }
    ],
      solution: `# %%
import numpy as np, pandas as pd
import statsmodels.formula.api as smf
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
t, j = pd.read_csv("data/tomatoes.csv"), pd.read_csv("data/ab_checkout.csv")
s, o = pd.read_csv("data/subscribers.csv"), pd.read_csv("data/daily_orders.csv")
# %%
more = smf.ols("yield_kg ~ feed_g + sun_hours + C(variety)", t[t["sun_hours"] >= 6]).fit().params["feed_g"]

a, b = j.loc[j["group"] == "new", "bought"], j.loc[j["group"] == "old", "bought"]
lift = a.mean() - b.mean()
se = np.sqrt(a.var() / len(a) + b.var() / len(b))
lift_ci = (lift - 1.96 * se, lift + 1.96 * se)

folds = StratifiedKFold(5, shuffle=True, random_state=0)
auc = cross_val_score(LogisticRegression(), s[["late_deliveries", "support_calls", "skipped_boxes"]], s["left"], cv=folds, scoring="roc_auc").mean()

y = o.set_index(pd.to_datetime(o["date"]))["orders"]
naive = (y - y.shift(7))["2026"].abs().mean()

lost = 0.98 * 0.04 / (0.98 * 0.04 + 0.02 * 0.95)
print(round(more, 4), round(lift, 4), np.round(lift_ci, 4), round(auc, 3), round(naive, 1), round(lost, 2))`
    },
    {
      id: 'review-final-2',
      title: 'The path of every project',
      instructions: `<p>Put the steps in the right order.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Which decision depends on it?', 'What do we expect, and what does the simple rule achieve?', 'Check the data: rows, gaps, who is missing', 'Choose the method that fits the question, and test it honestly', 'Attack your own result', 'Say in one sentence what should be done, with range and limit']
    }
  ],
  quiz: [
    { q: 'What comes first in every project?', options: ['The data', 'The decision that depends on the result', 'The model', 'The chart'], answer: 1, explain: 'Everything else follows from it.' },
    { q: 'Your result is much better than expected. What do you do first?', options: ['Publish it', 'Look for the mistake: a leak, duplicates, a wrong comparison', 'Increase the expectation', 'Train a larger model'], answer: 1, explain: 'Good news deserves the hardest check.' },
    { q: 'What belongs in the last sentence of every analysis?', options: ['The name of the method', 'Thanks to the team', 'What should be done, and how we\'ll notice whether it was right', 'The p-value'], answer: 2, explain: 'An analysis without a consequence is a hobby.' }
  ],
  project:
  {
    id: 'review-final-p',
    title: 'A letter to yourself',
    instructions: `<p>Write to the person you were before this course.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which mistake will you never make again? |', placeholder: '', rows: 4 }, { label: 'Which method do you want to use at work next week? |', placeholder: '', rows: 4 }, { label: 'What haven\'t you understood yet, and in which lesson will you look it up? |', placeholder: '', rows: 4 }],
    checklist: ['It names a concrete mistake', 'There is something you will do within a week', 'There is an honest gap with a lesson'],
    model: `<p><b>Never again:</b> a test that I stop as soon as p falls below 0.05. In Lesson 15.4, I saw for myself how often this gives an "effect" that doesn't exist.</p>
<p><b>Next week:</b> Our report compares this month with the last one. I'll add an interval from the errors of the past year. Then we'll finally stop discussing changes of 2%.</p>
<p><b>Not yet understood:</b> why the odds ratio isn't the same as "times as likely". Lesson 17.2, and this time with a pencil.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
