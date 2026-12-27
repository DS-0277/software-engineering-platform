window.LESSONS.push({
  id: 'statistics-questions',
  title: 'Statistics and probability questions',
  summary: 'Short, clear answers, and classic puzzles.',
  sections: [
    {
      heading: 'What they want to hear',
      html: `
<p>"What is a p-value?" isn't asked because the interviewer has forgotten. They want to know whether you can explain it <b>correctly and simply</b>. A good answer takes less than a minute and has three parts:</p>
<ol><li><b>The core</b> in one sentence.</li><li><b>An example</b> with numbers.</li><li><b>The usual mistake</b>, and how you avoid it.</li></ol>
<div class="ds-slot" data-i="0"></div>
`,
      examples: [
        { caption: 'The same question, two answers', kind: 'cell', lang: 'text', code: `Weak:    "The p-value is the probability that the null hypothesis is true."   (wrong!)

Strong:  "It says how often chance alone would give a difference at least as large as
          ours, if there were no effect. With p = 0.03, that is 3 of 100 cases. It does
          not say how likely the effect is, nor how large it is. So I always give the
          difference with an interval as well."` }
      ]
    },
    {
      heading: 'Puzzles: calculate, or simulate',
      html: `
<p>Probability puzzles are popular because intuition fails. If a computer is allowed, <b>simulate</b> first, then look for the formula. If not, use whole numbers instead of percentages ("of 1,000 people ...").</p>
<div class="ds-slot" data-i="0"></div>
<p>The last one is the most important in practice: with rare events, most alarms are false, even if the test is good (Lesson 9.4).</p>
`,
      examples: [
        { caption: 'Three classics in ten lines', kind: 'cell', lang: 'python', code: `import numpy as np
rng = np.random.default_rng(301)
N = 200_000
days = np.sort(rng.integers(0, 365, (N // 10, 23)), axis=1)
print("two of 23 people share a birthday:", (np.diff(days, axis=1) == 0).any(axis=1).mean().round(3))
car, pick = rng.integers(0, 3, N), rng.integers(0, 3, N)
print("Monty Hall, switching wins:       ", (car != pick).mean().round(3))
ill = rng.random(N) < 0.01
positive = np.where(ill, rng.random(N) < 0.95, rng.random(N) < 0.05)
print("ill, if the test is positive:     ", ill[positive].mean().round(3))`, out: [{"k":"text","v":"two of 23 people share a birthday: 0.509\nMonty Hall, switching wins:        0.667\nill, if the test is positive:      0.158\n"}] }
      ]
    },
    {
      heading: 'When you don\'t know',
      html: `
<ul><li>"I'd have to look up the exact formula. The idea is: ..."</li><li>"I would simulate this. Shall I show you how?"</li><li>Never: talking on in the hope that the right word will turn up.</li></ul>
`,
      tip: 'Practise aloud, best with a person who may interrupt you. In your head, every explanation sounds good.'
    }
  ],
  exercises: [
    {
      id: 'statistics-questions-1',
      title: 'Puzzles by simulation',
      instructions: `<p>Solve five typical interview puzzles. For each: a number close to the exact one (100,000 or more repetitions, tolerance 0.01).</p>
<ol><li><code>both_boys</code>: a family has two children, at least one is a boy. How likely are two boys?</li><li><code>streak</code>: how likely is a run of at least 5 heads in a row in 20 throws of a coin?</li><li><code>mean_wait</code>: how many throws of a die does it take on average until you have seen all six numbers? (tolerance 0.1)</li><li><code>stick</code>: a stick is broken at two random places. How likely can the three pieces form a triangle? (Each piece shorter than one half.)</li><li><code>better</code>: A had 40 successes in 100, B 48 in 100. With uniform prior beliefs: how likely is B really better than A? (Beta distributions, Lesson 13.2)</li></ol>`,
      kind: 'nb',
      cells: [`import numpy as np
rng = np.random.default_rng(3011)
N = 100_000`, ``],
      goals: [
      { t: 'Two boys', py: `assert near(both_boys, 1 / 3, .01), "Only keep the families with at least one boy"` },
      { t: 'A run of five', py: `assert near(streak, .2499, .012), "For each start: are five in a row all heads? Then <code>any</code>."` },
      { t: 'All six numbers', py: `assert near(mean_wait, 14.7, .15), "6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1"` },
      { t: 'The stick', py: `assert near(stick, .25, .01), "Sort the two places, then the pieces are a, b − a, 1 − b"` },
      { t: 'A or B', py: `assert near(better, .87, .015), "<code>rng.beta(41, 61, N)</code> against <code>rng.beta(49, 53, N)</code>"` }
    ],
      hint: '<code>t = rng.integers(0, 2, (N, 20)); runs = sum(t[:, k:16 + k] for k in range(5)) == 5</code>',
      solution: `# %%
import numpy as np
rng = np.random.default_rng(3011)
N = 100_000
# %%
k = rng.integers(0, 2, (N, 2)).sum(axis=1)
both_boys = (k == 2).sum() / (k >= 1).sum()

t = rng.integers(0, 2, (N, 20))
runs = sum(t[:, i:16 + i] for i in range(5)) == 5
streak = runs.any(axis=1).mean()

mean_wait = sum(rng.geometric(p / 6, N) for p in range(1, 7)).mean()

a, b = np.sort(rng.random((N, 2)), axis=1).T
stick = (np.maximum(np.maximum(a, b - a), 1 - b) < 0.5).mean()

better = (rng.beta(49, 53, N) > rng.beta(41, 61, N)).mean()
np.round([both_boys, streak, mean_wait, stick, better], 3)`
    },
    {
      id: 'statistics-questions-2',
      title: '"What is a 95% confidence interval?"',
      instructions: `<p>Which answer is best?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"If I repeated the study many times, about 95 of 100 such intervals would contain the true value. It shows how precise my estimate is"', why: 'Correct, short, and it says what it is good for.' },
      { text: '"95% of the data lie in it"', why: 'That is a range of the data, not of the estimate.' },
      { text: '"The true value lies in it with a probability of 95%"', why: 'Often said, but that is a credible interval (Lesson 13.3).' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What are the three parts of a good answer?', options: ['Definition, formula, proof', 'Core, example, usual mistake', 'History, author, source', 'Yes, no, perhaps'], answer: 1, explain: 'Under a minute.' },
    { q: '"The p-value is the probability that the null hypothesis is true." This is ...', options: ['right', 'wrong: it assumes that there is no effect, and says how rare such data would be', 'right if n is large', 'right for one-sided tests'], answer: 1, explain: 'The most frequent mistake in interviews.' },
    { q: 'You don\'t know a probability formula, but may use a computer. What do you do?', options: ['Guess', 'Simulate, and explain what you are doing', 'Change the subject', 'Ask for another question'], answer: 1, explain: 'This shows understanding and is usually quick.' }
  ],
  project:
  {
    id: 'statistics-questions-p',
    title: 'Your five answers',
    instructions: `<p>Write your own answers to five questions, each in at most four sentences: the core, an example, the usual mistake.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What is a p-value? |', placeholder: '', rows: 4 }, { label: 'What is the central limit theorem good for? |', placeholder: '', rows: 4 }, { label: 'Correlation and cause: what is the difference? |', placeholder: '', rows: 4 }, { label: 'What is overfitting? |', placeholder: '', rows: 4 }, { label: 'When do you take the median instead of the mean? |', placeholder: '', rows: 4 }],
    checklist: ['No answer has more than four sentences', 'Each one has an example with a number', 'Each one names a usual mistake'],
    model: `<p><b>p-value:</b> How often would chance alone give a difference at least as large as ours, if there were no effect? With 0.03: in 3 of 100 cases. It isn't the probability that there is no effect.</p>
<p><b>Central limit theorem:</b> Means of many values are nearly normally distributed, even if the single values are skewed. This is why I can calculate an interval for the mean basket, although a few baskets are huge. With very skewed data and few cases it doesn't hold yet.</p>
<p><b>Correlation and cause:</b> Two things can rise together because a third one moves both: ice cream and sunburn. For a cause I need a comparison in which only this one thing differs, best by lot. A high r proves nothing about this.</p>
<p><b>Overfitting:</b> The model learns the chance in the training data by heart: 99% there, 70% on new data. I notice it with cross-validation. The mistake: choosing on the test data and then reporting this number.</p>
<p><b>Median:</b> When a few extreme values pull the mean. For delivery times I say "half are there within 7 hours". The mistake: for a total (cost times number) you need the mean.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
