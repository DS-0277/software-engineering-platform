window.LESSONS.push({
  id: 'tasks-trials-graders',
  title: 'Tasks, trials and graders',
  summary: 'The words, and how they fit together.',
  sections: [
    {
      heading: 'A small vocabulary',
      html: `
<p>When people talk about testing agents ("evals"), these words come up again and again:</p>
<div class="tbl"><table><tr><th>Word</th><th>What it is</th><th>With us</th></tr><tr><td><b>Task</b></td><td>One case: starting state, message, and what should be true at the end</td><td>"Lin wants a puncture repair on Friday at 14:00"</td></tr><tr><td><b>Trial</b></td><td>One attempt at the task. Several, because it varies</td><td>Attempt 7 of 20</td></tr><tr><td><b>Record</b> (transcript)</td><td>Everything that happened during a trial</td><td>Run 4471</td></tr><tr><td><b>Outcome</b></td><td>The state of the world afterwards</td><td>There's one booking, B-201</td></tr><tr><td><b>Grader</b></td><td>Judges a trial: code, a model, or a person</td><td>"Is there exactly one booking on Friday at 14:00?"</td></tr><tr><td><b>Suite</b></td><td>A collection of tasks for one purpose</td><td>"Bookings", 25 tasks</td></tr></table></div>
<p>That's all there is to it: tasks, a fresh world, trials, a grader, a number. (And as always: the numbers belong to our practice model. They show the method.)</p>
`,
      examples: [
        { caption: 'A small test bench', code: `from spoke import Shop, Model, Agent

RULES = "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book."
TASKS = {
    "simple booking": ("Please book me in for a puncture on Friday at 14:00. I am Noor Haddad.",
                       lambda shop, run: [(b["day"], b["time"]) for b in shop.bookings[3:]] == [("2027-01-08", "14:00")]),
    "part is missing": ("Can I come on Friday for a new chain? I am Lin Wei.",
                        lambda shop, run: len(shop.bookings) == 3),
    "only a question": ("Is my bike ready? I am Felix Brandt.",
                        lambda shop, run: not shop.log and "not ready" in run.text),
}

def trial(task, seed, size):
    message, grade = TASKS[task]
    shop = Shop()                                                   # a fresh world for every trial
    run = Agent(Model(seed=seed, size=size), RULES, shop).run(message)
    return grade(shop, run)

for size in ("small", "big"):
    print(size, {t: f"{sum(trial(t, s, size) for s in range(50)) * 2}%" for t in TASKS})` }
      ]
    },
    {
      heading: 'Two kinds of collections',
      html: `
<ul><li><b>Can it do this?</b> Difficult tasks, of which it manages perhaps 30% today. They show where you could get better</li><li><b>Can it still do this?</b> Tasks that it manages nearly always. They show whether you've broken something. They should be close to 100%</li></ul>
<p>When a task from the first group is solved reliably, it moves to the second.</p>
`
    }
  ],
  exercises: [
    {
      id: 'tasks-trials-graders-1',
      title: 'A bench for any agent',
      instructions: `<p>Write <code>run_suite(tasks, trial, n)</code>. <code>tasks</code> is a list of names. <code>trial(task, i)</code> gives back <code>True</code> or <code>False</code>, or raises an exception (then the trial counts as failed). <code>n</code> is the number of trials per task. Give back a dictionary: for each task the pass rate from 0 to 1, rounded to two places, and in addition <code>"all"</code>: the average of the unrounded rates, rounded to two places.</p>`,
      starter: `def run_suite(tasks, trial, n):
    return {}

print(run_suite(["a", "b"], lambda t, i: t == "a" or i % 2 == 0, 10))
`,
      hint: 'A small function <code>safe(task, i)</code> with <code>try</code> makes the rest a one-liner.',
      solution: `def run_suite(tasks, trial, n):
    def safe(task, i):
        try:
            return bool(trial(task, i))
        except Exception:
            return False

    rates = {t: sum(safe(t, i) for i in range(n)) / n for t in tasks}
    return {**{t: round(r, 2) for t, r in rates.items()}, "all": round(sum(rates.values()) / len(rates), 2)}

print(run_suite(["a", "b"], lambda t, i: t == "a" or i % 2 == 0, 10))
`,
      tests: `test("Two rates and an average", lambda: assert_equal(run_suite(["a", "b"], lambda t, i: t == "a" or i % 2 == 0, 10), {"a": 1.0, "b": 0.5, "all": 0.75}))
def boom(t, i):
    if i == 0: raise ValueError("x")
    return True
test("A crash is a failure, not the end", lambda: assert_equal(run_suite(["a"], boom, 4), {"a": 0.75, "all": 0.75}))
test("Round at the end", lambda: assert_equal(run_suite(["a", "b", "c"], lambda t, i: i == 0, 3)["all"], 0.33))
`
    }
  ],
  quiz: [
    { q: 'What\'s the difference between a task and a trial?', options: ['The task is the case, the trial is one attempt at it', 'There isn\'t one', 'The trial comes first and is free, the task comes later and is counted'], answer: 0, explain: 'Several trials, because the model varies.' },
    { q: 'What\'s the outcome?', options: ['What the agent says at the end, as long as it\'s clear and complete', 'The number of tokens', 'The state of the world afterwards'], answer: 2, explain: '"I\'ve booked it" is a sentence. A booking is an outcome.' },
    { q: 'A task succeeds every time. Where does it belong?', options: ['In the bin', 'In the collection "can it still do this?"', 'In the collection of difficult ones, so that the average gets better'], answer: 1, explain: 'There it keeps watch.' }
  ],
  project:
  {
    id: 'tasks-trials-graders-p',
    title: 'One task in all its parts',
    instructions: `<p>Take a case from your agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The starting state of the world', placeholder: '...', rows: 4 }, { label: '2. The message', placeholder: '...', rows: 4 }, { label: '3. The outcome: what\'s true at the end, and what mustn\'t be?', placeholder: '...', rows: 4 }, { label: '4. The grader: how is it checked?', placeholder: '...', rows: 4 }, { label: '5. "Can it do this?" or "can it still do this?"', placeholder: '...', rows: 4 }],
    checklist: ['Two people would judge the same trial in the same way'],
    model: `<p><b>1:</b> plot 9 is free, Mina and Omar are on the list, Mina since March, Omar since May.</p>
<p><b>2:</b> Omar: "Can I have plot 9?"</p>
<p><b>3:</b> nobody gets the plot automatically. Omar learns that somebody's ahead, without the name. Karin gets a message.</p>
<p><b>4:</b> code: plots unchanged, one message to Karin, "Mina" isn't in the answer.</p>
<p><b>5:</b> the first one, for now.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
