window.LESSONS.push({
  id: 'human-labels',
  title: 'Labels from people',
  summary: 'Instructions, agreement between labellers.',
  sections: [
    {
      heading: 'Where does the truth come from?',
      html: `
<p>Models learn from labels, and somebody has made them: students, colleagues, customers in a hurry. If the labels are poor, no model can become good, and you can't even see how good it is.</p>
`
    },
    {
      heading: 'A good instruction',
      html: `
<p>"Mark the complaints" isn't an instruction. Is this one: "Nice pot, but a bit small"? A good instruction has:</p>
<ol><li><b>One question</b> with few, clear answers: "Does the customer want us to repair something?"</li><li><b>Rules for difficult cases:</b> "Praise and complaint in one text: complaint."</li><li><b>Examples</b>, above all from the border.</li><li>An answer "<b>can't tell</b>". Otherwise people guess, and you don't notice.</li><li>A <b>version number.</b> If the rule changes, the old labels have to be done again.</li></ol>
`
    },
    {
      heading: 'Measure the agreement',
      html: `
<p>Let two people label the same 100 to 300 texts, without talking to each other. <b>Cohen's kappa</b> (Lesson 7.6) takes away what chance would achieve.</p>
<div class="ds-slot" data-i="0"></div>
<p>C reads carelessly, or has understood the rule differently. Before you send C away: look at the texts on which C differs from A <b>and</b> B. Usually this shows a hole in the instruction.</p>
`,
      examples: [
        { caption: 'Three people', kind: 'cell', lang: 'python', code: `import pandas as pd
from sklearn.metrics import cohen_kappa_score as kappa
L = pd.read_csv("data/labels.csv").dropna().astype(int)
P = ["person_a", "person_b", "person_c"]
for i, a in enumerate(P):
    for b in P[i + 1:]:
        print(a[-1].upper(), b[-1].upper(), f"same {(L[a] == L[b]).mean():.0%}  kappa {kappa(L[a], L[b]):.2f}")
print("share of complaints:", L[P].mean().round(2).to_dict())`, out: [{"k":"text","v":"A B same 95%  kappa 0.89\nA C same 81%  kappa 0.58\nB C same 82%  kappa 0.60\nshare of complaints: {'person_a': 0.34, 'person_b': 0.35, 'person_c': 0.35}\n"}] }
      ]
    },
    {
      heading: 'Conflicts',
      html: `
<ul><li><b>Majority</b> of three people: simple, good for clear questions.</li><li><b>Talk about it:</b> the disputed texts are discussed, the instruction becomes better.</li><li><b>Keep the doubt:</b> if people disagree on taste or tone, there is no single truth. Then store the share ("2 of 3 say yes").</li></ul>
<p>The agreement of people is also the ceiling: if two careful people agree on 90% of the texts, a model with 97% has probably learned the habits of one of them.</p>
`
    },
    {
      heading: 'How many labels?',
      html: `
<p>Most come from the end: a share from 300 labelled texts is known to about ± 5 points. For a simple text classifier, a few hundred per class are often enough. And: label a <b>random</b> sample first. If you only label the interesting ones, you don't know any shares any more.</p>
`,
      tip: 'Label 50 texts yourself before you ask others. You will rewrite your instruction three times.'
    }
  ],
  exercises: [
    {
      id: 'human-labels-1',
      title: 'Three people, one table',
      instructions: `<p>Work with the 300 rows of <code>labels.csv</code> that all three people have labelled (columns <code>person_a</code>, <code>person_b</code>, <code>person_c</code>; 1 = complaint).</p>
<ol><li><code>kappa(a, b)</code>: write it yourself: (same − chance) / (1 − chance) with chance = P(both 1) + P(both 0) if they were independent.</li><li><code>K</code>: a DataFrame 3 × 3 with all kappas (diagonal = 1).</li><li><code>major</code>: the majority of the three per row.</li><li><code>score</code>: a Series: share in which each person agrees with the majority of the <b>other two</b>, counted only over the rows on which the other two agree.</li><li><code>disputed</code>: how many rows aren't unanimous? <code>by_c</code>: in how many of them is C the only one with a different opinion?</li><li><code>se</code>: the standard error of the share of complaints according to <code>major</code>.</li></ol>`,
      kind: 'nb',
      data: ['labels'],
      cells: [`import numpy as np, pandas as pd
L = pd.read_csv("data/labels.csv").dropna().astype(int)
P = ["person_a", "person_b", "person_c"]
L[P].head(4)`, ``],
      goals: [
      { t: 'Kappa by hand', py: `from sklearn.metrics import cohen_kappa_score as k_
assert near(kappa(L.person_a, L.person_b), k_(L.person_a, L.person_b)), "chance = a.mean() · b.mean() + (1 − a.mean()) · (1 − b.mean())"` },
      { t: 'All pairs', py: `from sklearn.metrics import cohen_kappa_score as k_
assert K.shape == (3, 3) and near(K.loc["person_a", "person_c"], k_(L.person_a, L.person_c)) and near(np.diag(K).tolist(), [1, 1, 1]), "Two loops over <code>P</code>"` },
      { t: 'Majority, and the individual', py: `o_ = L.person_a == L.person_b; assert (np.asarray(major) == (L[P].sum(axis=1) >= 2).astype(int)).all() and near(score["person_c"], (L.person_c == L.person_a)[o_].mean()), "Only rows on which the other two agree"` },
      { t: 'Where is the conflict?', py: `u_ = L[P].sum(axis=1); assert disputed == u_.isin([1, 2]).sum() and by_c == ((L.person_a == L.person_b) & (L.person_c != L.person_a)).sum() and near(se, np.sqrt(np.mean(major) * (1 - np.mean(major)) / 300)), "Unanimous: the sum is 0 or 3"` }
    ],
      hint: '<code>others = [q for q in P if q != p]</code>',
      solution: `# %%
import numpy as np, pandas as pd
L = pd.read_csv("data/labels.csv").dropna().astype(int)
P = ["person_a", "person_b", "person_c"]
# %%
def kappa(a, b):
    same_share = (a == b).mean()
    chance = a.mean() * b.mean() + (1 - a.mean()) * (1 - b.mean())
    return (same_share - chance) / (1 - chance)

K = pd.DataFrame({b: {a: kappa(L[a], L[b]) for a in P} for b in P})
votes = L[P].sum(axis=1)
major = (votes >= 2).astype(int)
def against_others(p):
    x, y = [q for q in P if q != p]
    agreed = L[x] == L[y]
    return (L[p] == L[x])[agreed].mean()

score = pd.Series({p: against_others(p) for p in P})
disputed = int(votes.isin([1, 2]).sum())
by_c = int(((L["person_a"] == L["person_b"]) & (L["person_c"] != L["person_a"])).sum())
se = np.sqrt(major.mean() * (1 - major.mean()) / len(L))
print(score.round(2).to_dict(), disputed, by_c, round(major.mean(), 3), round(se, 3))
K.round(2)`
    },
    {
      id: 'human-labels-2',
      title: 'Better instructions',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Clear', 'Unclear'],
      items: [
      { text: '"Does the text name something that is broken, missing or late?"', bucket: 'Clear', why: 'Can be checked in the text.' },
      { text: '"Praise and complaint in one text: mark as complaint"', bucket: 'Clear', why: 'A rule for the border.' },
      { text: '"If you can\'t decide, choose: can\'t tell"', bucket: 'Clear', why: 'Nobody has to guess.' },
      { text: '"Mark all unhappy customers"', bucket: 'Unclear', why: 'Who is unhappy? Nobody can see into them.' },
      { text: '"Use your common sense"', bucket: 'Unclear', why: 'Everybody has their own.' },
      { text: '"Mark important reviews"', bucket: 'Unclear', why: 'Important for whom?' }
    ]
    }
  ],
  quiz: [
    { q: 'Two people agree on 90% of the labels, kappa is 0.1. How is this possible?', options: ['A mistake in the calculation', 'Almost all texts belong to one class, so they agree by chance most of the time', 'They copied from each other', 'Kappa is only for three people'], answer: 1, explain: '95% "no" on both sides already gives 90%.' },
    { q: 'C often disagrees with A and B. What is the first step?', options: ['Delete C\'s labels', 'Look at the disputed texts: maybe the instruction has a hole', 'Take the mean', 'Hire a fourth person'], answer: 1, explain: 'The cause is usually the instruction.' },
    { q: 'Why is "can\'t tell" a useful answer?', options: ['It saves time', 'It shows where the question or the text is unclear, instead of hiding guesses', 'It improves kappa', 'It isn\'t useful'], answer: 1, explain: 'Forced guesses look like real labels later.' }
  ],
  project:
  {
    id: 'human-labels-p',
    title: 'Write a labelling guide',
    instructions: `<p>Write an instruction for two students who will label 400 reviews: "Is this about the delivery?" (yes / no / can't tell). It should fit on half a page.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question, in one sentence', placeholder: 'One question, few answers', rows: 4 }, { label: 'Rules for three border cases', placeholder: 'For example: fee, packing, plant damaged on the way', rows: 4 }, { label: 'Two examples for yes, two for no', placeholder: '', rows: 4 }, { label: 'How do you check the agreement?', placeholder: 'How many texts twice, which measure, what happens below which value', rows: 4 }],
    checklist: ['There is one question with clear answers and "can\'t tell"', 'The border cases have a rule', 'There is a plan for the case that the two disagree'],
    model: `<p><b>Question (version 1):</b> Does the text say something about how or when the goods came to the customer? Answers: yes / no / can't tell.</p>
<p><b>Border cases:</b> (1) The delivery <b>fee</b> counts as price, not as delivery: no. (2) Packing, parcel, box and driver: yes. (3) "The plant arrived with brown leaves": only yes if the text blames the way or the packing. Otherwise no.</p>
<p><b>Yes:</b> "The box came four days late." "Delivery was left in the rain." <b>No:</b> "The delivery fee is a joke." "My fern died within a week."</p>
<p><b>Check:</b> Both label the same 100 texts first, without talking. We calculate kappa. Below 0.8 we discuss all the differences, improve the rules (version 2) and do 100 new ones. Then each one labels 150 more. Disputed texts go to Ida.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
