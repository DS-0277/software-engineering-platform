window.LESSONS.push({
  id: 'portfolio',
  title: 'A portfolio',
  summary: 'Three projects that show judgement, not only code.',
  sections: [
    {
      heading: 'Three good ones are better than twenty',
      html: `
<p>Whoever reads applications has about a minute for yours. The hundredth "Titanic" notebook tells nobody anything about you. Three small, finished projects with a question of your own do.</p>
`
    },
    {
      heading: 'Three projects that complement each other',
      html: `
<div class="tbl"><table><tr><th>project</th><th>shows</th><th>from this course</th></tr><tr><td><b>An analysis with a decision</b></td><td>you ask the right question and write clearly</td><td>Chapters 7, 8, 28</td></tr><tr><td><b>An experiment or a causal question</b></td><td>you know what data can't say</td><td>Chapters 14, 15, 18</td></tr><tr><td><b>A model with costs and limits</b></td><td>clean testing, thresholds, model card</td><td>Chapters 19 to 23</td></tr></table></div>
<p>At least one of them with data that you have <b>collected or found yourself</b>: bus delays at your stop, prices in your supermarket, birds at the feeder. This raises questions that no finished file asks.</p>
`
    },
    {
      heading: 'The README is the project',
      html: `
<p>Most people only read the README. It needs: the question, the answer with a number, a picture, how to run it, what doesn't work. No list of all the packages you know.</p>
`
    },
    {
      heading: 'What doesn\'t belong in it',
      html: `
<p>Data of customers or colleagues. Scraped data, if the site forbids it. Results that you can't explain. And code from an assistant that you haven't understood: exactly that will be asked about.</p>
`,
      tip: 'Put your favourite mistake in: "First I had 97%. Then I noticed that ..." Nothing shows experience better.'
    }
  ],
  exercises: [
    {
      id: 'portfolio-1',
      title: 'A check for your README',
      instructions: `<p>Write a small tester for project descriptions. <code>good</code> and <code>poor</code> are two README texts.</p>
<ol><li><code>sections(text)</code>: a list of the headings (lines that begin with <code>#</code>), without <code>#</code> and spaces at the edges.</li><li><code>numbers(text)</code>: how many numbers are in the text? (<code>re.findall(r"\\d[\\d,.]*", ...)</code>)</li><li><code>check(text)</code>: a dictionary with True/False:</li></ol>
<p>   - <code>question</code>: there is a question mark in the first 300 characters    - <code>answer</code>: at least one number in the first 500 characters    - <code>picture</code>: contains <code>![</code>    - <code>run</code>: contains <code>python</code>, <code>run</code> or <code>jupyter</code> (upper or lower case)    - <code>limits</code>: a heading contains <code>limit</code>, <code>not</code>, <code>doesn't</code> or <code>can't</code> (compare in lower case)    - <code>short</code>: at most 400 words</p>
<ol><li><code>points</code>: a dictionary with the number of True for <code>good</code> and <code>poor</code>.</li><li><code>mine</code>: a README for one of your own projects (real or invented) that gets 6 points.</li></ol>`,
      kind: 'nb',
      setup: `good = """# When is my bus late?
Is it worth leaving home four minutes later? Yes: on 212 mornings, line 4 was on average 3.1 minutes late, on rainy Mondays 6.

![Delay by weekday](delay.png)

## How to run it
\`python run.py\` reads data/bus.csv (collected by me, March to November) and draws the chart.

## What this can't say
Only one stop, only between 7 and 9. After the change of the timetable in December, it has to be measured again."""
poor = """# Data Science Project
This project uses Python, pandas, numpy, scikit-learn, XGBoost, TensorFlow, Docker and Git.
## Introduction
Data science is an exciting field that is growing fast.
## Models
Random forest, XGBoost and a neural net were trained. The results were very good."""`,
      cells: [`import re
print(poor)`, ``, `mine = """

"""`],
      goals: [
      { t: 'Headings and numbers', py: `assert sections(good) == ["When is my bus late?", "How to run it", "What this can't say"] and numbers("212 mornings, 3.1 minutes") == 2, "<code>line.lstrip(\\"#\\").strip()</code>"` },
      { t: 'The six points', py: `c_ = check(good); assert set(c_) == {"question", "answer", "picture", "run", "limits", "short"} and c_["question"] and c_["answer"] and c_["picture"] and c_["run"] and c_["short"] and c_["limits"], "Six entries, each True or False"` },
      { t: 'Good against poor', py: `assert points == {"good": sum(check(good).values()), "poor": sum(check(poor).values())} and points["good"] == 6 and points["poor"] <= 3, "<code>sum(check(text).values())</code>"` },
      { t: 'Yours', py: `assert sum(check(mine).values()) == 6 and len(mine.split()) > 40, "Question, number, picture, how to run it, limits, short"` }
    ],
      hint: '<code>any(w in s.lower() for s in sections(text) for w in [...])</code>',
      solution: `# %%
import re
# %%
def sections(text):
    return [s.lstrip("#").strip() for s in text.splitlines() if s.startswith("#")]
def numbers(text):
    return len(re.findall(r"\\d[\\d,.]*", text))
def check(text):
    low = text.lower()
    return {"question": "?" in text[:300], "answer": numbers(text[:500]) > 0, "picture": "![" in text,
            "run": any(w in low for w in ["python", "run", "jupyter"]),
            "limits": any(w in s.lower() for s in sections(text) for w in ["limit", "not", "doesn't", "can't"]),
            "short": len(text.split()) <= 400}

points = {"good": sum(check(good).values()), "poor": sum(check(poor).values())}
points
# %%
mine = """# Which seedlings make it?
Can you see after 10 days which tomato seedlings will become strong plants? Partly: of the 60 I sowed, the tallest third gave 1.4 times as many fruits as the rest.

![Height after 10 days and number of fruits](height.png)

## How to run it
\`python run.py\` reads data/seeds.csv (measured by me with a ruler) and draws the chart.

## What doesn't work
All 60 stood on one balcony. Between the middle and the smallest third I found no difference."""
check(mine)`
    },
    {
      id: 'portfolio-2',
      title: 'Which project goes to the top?',
      instructions: `<p>Your page has room for one large picture at the top. Which project gets it?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A folder with 30 exercise notebooks from courses', why: 'Nobody opens them all.' },
      { text: 'A neural net for the Titanic data with 84% accuracy', why: 'Everybody has seen it.' },
      { text: '"When is my bus late?", with data you collected yourself, a clear answer and a limit', why: 'Yes. Small, but completely yours.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'How many projects belong in a portfolio?', options: ['As many as possible', 'A few finished ones, about three, that show different things', 'Exactly one', 'At least twenty'], answer: 1, explain: 'A reader has a minute.' },
    { q: 'What does almost everybody read in a project?', options: ['The code', 'The tests', 'The README', 'The commit history'], answer: 2, explain: 'So the answer has to be there.' },
    { q: 'What does your own collected data set show?', options: ['That you can type', 'That you can find a question and deal with real problems in data', 'That you have a lot of time', 'Nothing'], answer: 1, explain: 'No finished file has forgotten days and unclear cases.' }
  ],
  project:
  {
    id: 'portfolio-p',
    title: 'Plan your first project',
    instructions: `<p>Plan a project that you could finish in three weekends.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Your question, and who would do something differently with the answer |', placeholder: '', rows: 4 }, { label: 'The data: where from, are you allowed to use them, how many rows? |', placeholder: '', rows: 4 }, { label: 'The simplest version, finished after the first weekend |', placeholder: '', rows: 4 }, { label: 'What could go wrong? |', placeholder: '', rows: 4 }, { label: 'The sentence at the top of the README, with a blank for the number |', placeholder: '', rows: 4 }],
    checklist: ['The question can be answered with yes, no or a number', 'The first version is really small', 'The data may be used'],
    model: `<p><b>Question:</b> From which day on is it worth buying the "short date" bread in my supermarket? I'd use it myself, and my neighbours too.</p>
<p><b>Data:</b> Every evening at 6 pm I note for 4 kinds of bread: is there a reduced one, how much off? From the shelf, no personal data. After three weeks: about 80 rows.</p>
<p><b>First version:</b> A table with weekday and share of days on which something was reduced, and one bar chart. This is finished even if everything else fails.</p>
<p><b>What could go wrong:</b> I forget days. Then I write down why, since rainy days would be missing more often. Holidays. And 80 rows are few: I give intervals.</p>
<p><b>The sentence:</b> "On ___ evenings, at least one bread was reduced in ___ of 10 cases, on the other days in ___."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
