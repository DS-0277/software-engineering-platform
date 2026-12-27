window.LESSONS.push({
  id: 'hard-choices',
  title: 'Personal data and harm',
  summary: 'Re-identification, consent, uses you should refuse.',
  sections: [
    {
      heading: '"We have removed the names"',
      html: `
<p>That is rarely enough. Postcode, date of birth and sex together are unique for most people. In 1997, a researcher in the US found the health record of a governor in a "nameless" file, with the help of a voter list. <b>k-anonymity</b> asks: with how many people in the table does each person share all visible characteristics? If it is 1, the person is recognisable.</p>
<div class="ds-slot" data-i="0"></div>
<p>Coarser groups protect. So does leaving out: a column that you don't need shouldn't be there at all.</p>
`,
      examples: [
        { caption: 'How many are alone?', kind: 'cell', lang: 'python', code: `import numpy as np, pandas as pd
rng = np.random.default_rng(287)
n = 3000
p = pd.DataFrame({"town": rng.choice(["Elmhurst", "Oakford", "Saltmarsh", "Northcote", "Westbury"], n, p=[.35, .25, .2, .15, .05]),
                  "born": rng.integers(1945, 2006, n), "day": rng.integers(1, 366, n), "sex": rng.choice(["f", "m", "x"], n, p=[.49, .49, .02])})
def alone(cols): return (p.groupby(cols)["town"].transform("size") == 1).mean()
print(f"town, date of birth, sex: {alone(['town', 'born', 'day', 'sex']):.0%} are the only one")
print(f"town, year of birth, sex: {alone(['town', 'born', 'sex']):.0%}")
p["age_group"] = pd.cut(2026 - p["born"], [0, 35, 50, 65, 120]).astype(str)
print(f"town, age group:          {alone(['town', 'age_group']):.0%}")`, out: [{"k":"text","v":"town, date of birth, sex: 98% are the only one\ntown, year of birth, sex: 4%\ntown, age group:          0%\n"}] }
      ]
    },
    {
      heading: 'Four principles',
      html: `
<ol><li><b>Purpose:</b> data collected for deliveries aren't simply available for advertising.</li><li><b>As little as possible:</b> only what the question needs, only as long as it needs it.</li><li><b>Know and agree:</b> people should know what happens to their data, and be able to say no.</li><li><b>Rights:</b> to see, correct and delete their data.</li></ol>
<p>Many countries have laws about this, in the EU for example the GDPR. For decisions made <b>only by a machine</b> with serious consequences (credit, job), people there usually have the right to a person who checks. The EU's AI law sets additional rules for uses with a high risk. You don't have to be a lawyer. But you have to know <b>when to ask one</b>: health, children, religion, origin, location, faces, automatic decisions about people.</p>
`
    },
    {
      heading: 'Harm without bad intentions',
      html: `
<ul><li><b>Unequal errors:</b> the model misses twice as many cases in one group (Lesson 23.5).</li><li><b>Proxies:</b> without the column "origin", but with the postcode, the model learns the same.</li><li><b>Feedback:</b> where there are more checks, more is found, so there are even more checks.</li><li><b>Side effects:</b> a measure for drivers ("minutes per parcel") changes how they drive.</li></ul>
`
    },
    {
      heading: 'Before you build',
      html: `
<p>Ask three questions, and write down the answers: Who could be harmed by a mistake, and would they notice? Would I explain this to the person concerned openly? Is there a simpler way without these data? If the second answer is no, stop.</p>
<p>You may say no. Best early, calmly and with a suggestion: "I won't build this in this form. What we can do instead is ..."</p>
`,
      tip: 'The simplest protection: don\'t collect it. Nobody can steal data that don\'t exist.'
    }
  ],
  exercises: [
    {
      id: 'hard-choices-1',
      title: 'Safe enough to share?',
      instructions: `<p>Ida wants to give a partner a table with 600 subscribers <code>s</code> (<code>name</code>, <code>email</code>, <code>town</code>, <code>born</code>, <code>plan</code>, <code>months</code>, <code>ill</code> = "wrote about an illness").</p>
<ol><li><code>k_raw</code>: the smallest group size over <code>town</code>, <code>born</code>, <code>plan</code> (k-anonymity). <code>single</code>: how many people are alone in their group?</li><li><code>share</code>: a safe version: without <code>name</code>, <code>email</code> and <code>ill</code>. Instead of <code>born</code> a column <code>age_group</code> (<code>"under 40"</code>, <code>"40 to 59"</code>, <code>"60 and over"</code>; age = 2026 − born), <code>months</code> in steps <code>"0-11"</code>, <code>"12-23"</code>, <code>"24+"</code>.</li><li><code>k_share</code>: k over <code>town</code>, <code>age_group</code>, <code>plan</code> in <code>share</code>. Remove (from <code>share</code>) all rows whose group has fewer than 5 people, then calculate k again.</li><li><code>lost</code>: how many percent of the rows have been lost through this?</li><li><code>reasons</code>: a dictionary with a reason each for <code>email</code> and <code>ill</code>: why aren't they in it?</li></ol>`,
      kind: 'nb',
      setup: `import numpy as _n, pandas as _p
_r = _n.random.default_rng(2871); _k = 600
s = _p.DataFrame({"name": ["Person %d" % i for i in range(_k)], "email": ["p%d@mail.example" % i for i in range(_k)], "town": _r.choice(["Elmhurst", "Oakford", "Saltmarsh", "Westbury"], _k, p=[.45, .3, .2, .05]), "born": _r.integers(1946, 2005, _k), "plan": _r.choice(["small", "medium", "large"], _k, p=[.5, .35, .15]), "months": _r.integers(0, 40, _k), "ill": (_r.random(_k) < .03).astype(int)})`,
      cells: [`import numpy as np, pandas as pd
s.head(3)`, ``],
      goals: [
      { t: 'How recognisable?', py: `g_ = s.groupby(["town", "born", "plan"]).size(); assert k_raw == g_.min() and single == (g_ == 1).sum(), "<code>groupby([...]).size()</code>"` },
      { t: 'Coarser and leaner', py: `assert not {"name", "email", "ill", "born"} & set(share.columns) and set(share["age_group"]) == {"under 40", "40 to 59", "60 and over"} and set(share["months"]) <= {"0-11", "12-23", "24+"}, "<code>pd.cut(..., right=False, labels=[...])</code>"` },
      { t: 'At least five', py: `g_ = share.groupby(["town", "age_group", "plan"], observed=True).size(); assert g_.min() >= 5 and k_share == g_.min() and near(lost, 100 * (1 - len(share) / 600)) and lost < 15, "<code>transform(\\"size\\") &gt;= 5</code>"` },
      { t: 'Reasons', py: `assert len(reasons.get("email", "")) > 25 and len(reasons.get("ill", "")) > 25, "Is it needed? What could happen?"` }
    ],
      hint: '<code>size = share.groupby(cols, observed=True)["plan"].transform("size")</code>',
      solution: `# %%
import numpy as np, pandas as pd
s.head(3)
# %%
g = s.groupby(["town", "born", "plan"]).size()
k_raw, single = g.min(), (g == 1).sum()
share = pd.DataFrame({"town": s["town"], "plan": s["plan"],
    "age_group": pd.cut(2026 - s["born"], [0, 40, 60, 150], right=False, labels=["under 40", "40 to 59", "60 and over"]).astype(str),
    "months": pd.cut(s["months"], [0, 12, 24, 999], right=False, labels=["0-11", "12-23", "24+"]).astype(str)})
cols = ["town", "age_group", "plan"]
before = share.groupby(cols).size().min()
share = share[share.groupby(cols)["plan"].transform("size") >= 5]
k_share = share.groupby(cols).size().min()
lost = 100 * (1 - len(share) / len(s))
reasons = {"email": "It names the person directly, and the partner doesn't need it for the evaluation.",
           "ill": "Health data are specially protected, and nobody agreed to them being passed on."}
int(k_raw), int(single), int(before), int(k_share), round(lost, 1)`
    },
    {
      id: 'hard-choices-2',
      title: 'The purpose has changed',
      instructions: `<p>For the delivery, customers gave their mobile numbers. Ida wants to use them for advertising messages. What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Not without asking first: they were given for the delivery. We can offer a voluntary sign-up', why: 'Yes. New purpose, new consent.' },
      { text: 'Only to loyal customers', why: 'They weren\'t asked either.' },
      { text: 'Fine, we have the numbers', why: 'They were given for something else.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A table without names contains postcode, date of birth and sex. Is it anonymous?', options: ['Yes, there are no names', 'Usually not: the combination is unique for most people', 'Only if it is encrypted', 'Yes, if it is large'], answer: 1, explain: 'Other tables can link it to a name.' },
    { q: 'You leave out the column "origin". Can the model still disadvantage people?', options: ['No', 'Yes, through other columns such as the postcode', 'Only with neural nets', 'Only on purpose'], answer: 1, explain: 'So test the errors per group.' },
    { q: 'What is the simplest protection for personal data?', options: ['A long password', 'Not to collect or keep them if they aren\'t needed', 'To store them twice', 'To rename the columns'], answer: 1, explain: 'Data that don\'t exist can\'t be lost.' }
  ],
  project:
  {
    id: 'hard-choices-p',
    title: 'The request you decline',
    instructions: `<p>A partner company would like to buy a model from you that guesses from purchases who is <b>pregnant</b>, "so that we can be there first". Write the answer.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your decision in one sentence |', placeholder: '', rows: 4 }, { label: 'Who could be harmed, and how?', placeholder: 'Think of family, employer, a mistake, a loss', rows: 4 }, { label: 'What do you offer instead? |', placeholder: '', rows: 4 }],
    checklist: ['The answer is clear and polite', 'A concrete harm is described', 'There is another suggestion that needs no secret guessing'],
    model: `<p><b>We won't build this model.</b></p>
<p>Whether somebody is pregnant is among the most private things there are. Our customers haven't agreed to us guessing it, and certainly not to us passing it on. An advert for baby clothes can tell a family something that the person wanted to keep to themselves. After a loss it hurts every time. And if the model is wrong, it is embarrassing for everybody.</p>
<p><b>What we can do:</b> a voluntary sign-up. "Are you expecting a baby? Tell us, and get tips on plants that are safe for small children." Whoever wants this ticks a box, and can unsubscribe with one click. You get fewer addresses this way, but only from people who are pleased about it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
