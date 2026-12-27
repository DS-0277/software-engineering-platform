window.LESSONS.push({
  id: 'modelling-takehome',
  title: 'Modelling questions and take-home tasks',
  summary: 'Explaining choices, and a review of three example answers.',
  sections: [
    {
      heading: 'Questions about models',
      html: `
<p>"Why a random forest?" The honest answer is often: "Because it was a good first attempt." Better is a chain of reasons:</p>
<ol><li><b>The goal:</b> what is decided with it, which mistake is expensive?</li><li><b>The baseline:</b> what does a simple rule achieve?</li><li><b>The choice:</b> what you have compared, on which folds, with which spread.</li><li><b>The price:</b> what you give up (explainability, speed, upkeep).</li><li><b>What would make you change your mind.</b></li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: '"Why a random forest?"', kind: 'cell', lang: 'text', code: `"I had 4,000 customers and 12 columns, some with curves and interactions. A logistic
 regression reached an AUC of 0.74, the forest 0.69, with the same folds. So I took the
 regression, although the forest sounds better. It is also easier to explain to the team
 that makes the calls. With ten times as much data I would compare again."` }
      ]
    },
    {
      heading: 'The take-home task',
      html: `
<p>You get a file, a question and "about four hours". What the reader sees first decides:</p>
<ul><li><b>One page at the top:</b> the answer, two numbers, one picture, one limit.</li><li><b>It runs</b> from top to bottom, on another computer.</li><li><b>Baseline, clean split, one sensible model.</b> Not twelve.</li><li><b>A section "What I left out, and what I'd do next".</b> This shows more judgement than another model.</li><li><b>Stick to the time</b>, and say so: "I stopped after four hours."</li></ul>
`
    },
    {
      heading: 'What makes readers stop reading',
      html: `
<ul><li>An accuracy of 99% without astonishment.</li><li>40 charts without a sentence.</li><li>The test data were used for choosing.</li><li>A conclusion about causes from a feature importance.</li><li>"As shown by the AI, ..."</li></ul>
`,
      tip: 'Let the notebook run once completely before you send it, and read only the headings. Do they tell the story?'
    }
  ],
  exercises: [
    {
      id: 'modelling-takehome-1',
      title: 'A take-home task in 40 minutes',
      instructions: `<p>The task: "<code>home</code> contains 1,500 parcels (<code>km</code>, <code>rain</code>, <code>weekday</code>, <code>weight</code>, <code>damaged</code>). Can you predict which parcels get damaged, and is it worth packing them better?" Better packing costs $1.50 per parcel and prevents 70% of the damage. A damaged parcel costs $25.</p>
<ol><li><code>base</code>: the share damaged.</li><li><code>X</code>: <code>km</code>, <code>rain</code>, <code>weight</code> and dummies for <code>weekday</code>. <code>auc</code>: the mean AUC of a logistic regression (with <code>StandardScaler</code>, <code>max_iter=1000</code>) with 5 folds (<code>StratifiedKFold(5, shuffle=True, random_state=0)</code>).</li><li><code>p</code>: the probabilities from <code>cross_val_predict</code> with the same folds.</li><li><code>cut</code>: from which probability on is better packing worth it? (1.50 / (0.70 · 25))</li><li><code>money</code>: a dictionary with the profit against "nobody": <code>everybody</code>, <code>model</code> (p > cut): prevented damage · 25 − 1.50 per packed parcel (0.70 · 25 per damaged parcel that was packed).</li><li><code>letter</code>: at most 120 words: the answer first, one number, one limit.</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(3041); _k = _r.gamma(2.2, 7, 1500).round(1); _a = (_r.random(1500) < .3).astype(int); _w = _r.gamma(3, 1.6, 1500).round(1); _d = _r.choice(["Mon", "Tue", "Wed", "Thu", "Fri"], 1500)
home = _p.DataFrame({"km": _k, "rain": _a, "weekday": _d, "weight": _w, "damaged": (_r.random(1500) < 1 / (1 + _n.exp(4.6 - .06 * _k - .9 * _a - .16 * _w))).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
home.head(3)`, ``, `letter = ""`],
      goals: [
      { t: 'A clean estimate', py: `assert near(base, home.damaged.mean()) and .6 < auc < .85 and len(p) == 1500 and abs(np.mean(p) - base) < .01, "<code>cross_val_score(..., scoring=\\"roc_auc\\")</code>"` },
      { t: 'The threshold', py: `assert near(cut, 1.5 / 17.5), "Cost / prevented damage"` },
      { t: 'Is it worth it?', py: `f_ = lambda c: 17.5 * home.damaged[c].sum() - 1.5 * c.sum(); assert near(money["model"], f_(p > cut)) and near(money["everybody"], f_(np.ones(1500, bool))) and money["model"] > max(0, money["everybody"]), "17.50 per damaged one that was packed better, −1.50 for each packed one"` },
      { t: 'The letter', py: `assert 30 <= len(letter.split()) <= 130, "At most 120 words, but more than one sentence"` }
    ],
      hint: '<code>pd.get_dummies(home[["km", "rain", "weight", "weekday"]], dtype=float)</code>',
      solution: `# %%
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
# %%
y = home["damaged"]
base = y.mean()
X = pd.get_dummies(home[["km", "rain", "weight", "weekday"]], dtype=float)
m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
folds = StratifiedKFold(5, shuffle=True, random_state=0)
auc = cross_val_score(m, X, y, cv=folds, scoring="roc_auc").mean()
p = cross_val_predict(m, X, y, cv=folds, method="predict_proba")[:, 1]
cut = 1.50 / (0.70 * 25)
def profit(packed):
    return 0.70 * 25 * y[packed].sum() - 1.50 * packed.sum()

money = {"everybody": profit(np.ones(len(y), bool)), "model": profit(p > cut)}
print(round(base, 3), round(auc, 3), round(cut, 3), {k: round(float(v)) for k, v in money.items()}, round((p > cut).mean(), 2))
# %%
letter = f"""Yes, better packing pays off, but not for every parcel. We suggest it for the {(p > cut).mean():.0%} with the highest risk: long distances, heavy parcels, rainy days. For 1,500 parcels, this brings about \${money['model']:.0f} compared with today. Packing all of them better brings \${money['everybody']:.0f}. The model was only judged on parcels that it had not seen in training. The largest uncertainty is the assumption that better packing prevents 70% of the damage. I would check this first, with a random half of the risky parcels, before we buy the material."""
len(letter.split())`
    },
    {
      id: 'modelling-takehome-2',
      title: '"Your model has 99%. Great!"',
      instructions: `<p>In the interview, somebody praises the AUC of 0.99 in your take-home task. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Thank you, I worked hard on it"', why: 'Now they know that you don\'t get suspicious.' },
      { text: '"That made me suspicious, so I looked for a leak. I\'d like to show you what I found"', why: 'Yes. This is what they wanted to hear.' },
      { text: '"With a neural net it would be 100%"', why: 'Oh dear.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: '"Why did you choose this model?" What belongs in the answer?', options: ['That it is popular', 'Goal, baseline, a fair comparison, and what you give up for it', 'The full formula', 'The number of trees'], answer: 1, explain: 'Show the way to the decision.' },
    { q: 'A take-home task is planned for four hours. You need eight. What do you do?', options: ['Spend eight, and say nothing', 'Stop at four, and write what you would do next', 'Hand it in a week later', 'Add more charts'], answer: 1, explain: 'Judging what is left out is part of the task.' },
    { q: 'What belongs at the very top of a take-home notebook?', options: ['The imports', 'The data types', 'The answer with one or two numbers and a limit', 'Your biography'], answer: 2, explain: 'The reader has little time.' }
  ],
  project:
  {
    id: 'modelling-takehome-p',
    title: 'Review somebody else\'s work',
    instructions: `<p>Take one of your notebooks from Chapter 29, wait a day, and then review it as if a stranger had written it.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What does the reader learn in the first 20 seconds? |', placeholder: '', rows: 4 }, { label: 'What is the largest weakness of the method? |', placeholder: '', rows: 4 }, { label: 'What would you leave out? |', placeholder: '', rows: 4 }, { label: 'Three questions you would ask in the interview |', placeholder: '', rows: 4 }],
    checklist: ['The review names a real weakness, not a typing error', 'At least one thing is to be left out', 'The questions can\'t be answered with yes or no'],
    model: `<p><b>In 20 seconds:</b> I see imports and a table. The answer only comes at the very bottom. It has to go to the top: "Call the 220 subscribers with the highest risk, this brings about $560."</p>
<p><b>Largest weakness:</b> "25% stay after a call" is an assumption, and everything depends on it. With 10%, the calls would make a loss. This should be in the second sentence and not in a comment.</p>
<p><b>Leave out:</b> the comparison of 14 thresholds. One curve is enough. And the table with all coefficients.</p>
<p><b>Questions:</b> (1) What would have to happen for you to switch the list off? (2) Why did you take the regression, although the other model sounds more modern? (3) How do you find out whether the calls work, and not only whether the forecast is right?</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
