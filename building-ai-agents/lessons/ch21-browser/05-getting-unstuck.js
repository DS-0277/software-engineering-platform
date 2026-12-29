window.LESSONS.push({
  id: 'getting-unstuck',
  title: 'Getting unstuck',
  summary: 'Going back, another way, asking for help.',
  sections: [
    {
      heading: 'Three signs of being stuck',
      html: `
<p>People notice when they're going round in circles. Agents often don't: each step on its own looks sensible to them. But code can notice:</p>
<ol><li><b>The same action</b> for the third time, with the same result</li><li><b>The same page</b> for the fourth time</li><li><b>No progress</b>: ten steps, and nothing from the list has been ticked off</li></ol>
`
    },
    {
      heading: 'The ladder out',
      html: `
<ol><li><b>Look again</b>, this time with a picture too. Is there a message?</li><li><b>Another way</b> to the same goal: the search instead of the menu, the Enter key instead of the button</li><li><b>Back</b> to the last place where everything was still fine. Remember such places</li><li><b>Start afresh</b>, with a note on what didn't work. Otherwise it happens again</li><li><b>Ask for help</b>: with a picture, what you wanted to do, and what you tried</li></ol>
<p>Each step up needs a limit: two attempts, then the next one.</p>
<p>This hint is put into the context by the <b>harness</b>, as an event. The model often can't notice it by itself, but it can follow it.</p>
`,
      examples: [
        { caption: 'A harness that notices', code: `from collections import Counter

class Watch:
    def __init__(self):
        self.actions, self.pages, self.since = Counter(), Counter(), 0

    def step(self, action, page, progress):
        self.actions[(action, page)] += 1
        self.pages[page] += 1
        self.since = 0 if progress else self.since + 1
        if self.actions[(action, page)] == 3:
            return f"You've done '{action}' three times here, without effect. Look at the page again. Is there a message? Then try another way."
        if self.pages[page] == 6:
            return f"You're on '{page}' for the sixth time. Go back to the last step that worked."
        if self.since >= 8:
            return "Eight steps without progress. Ask a person, and say what you've tried."

watch = Watch()
for i in range(3):
    hint = watch.step("click Continue", "address", False)
    print(i + 1, hint)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'getting-unstuck-1',
      title: 'The ladder in code',
      instructions: `<p>Write the class <code>Ladder(steps, tries=2)</code>. <code>steps</code> is the list of the measures, for instance <code>["look again", "another way", "go back", "ask a person"]</code>. <code>next(worked)</code> is called after each attempt: <code>worked=True</code> sets everything back to the start and gives back <code>None</code>. <code>worked=False</code> gives back the measure to try now: each one is tried <code>tries</code> times before the next one comes, the last one always stays (also for further failures).</p>`,
      starter: `class Ladder:
    def __init__(self, steps, tries=2):
        self.steps, self.tries = steps, tries

    def next(self, worked):
        return self.steps[0]

ladder = Ladder(["look again", "another way", "ask a person"])
print([ladder.next(False) for _ in range(6)])
`,
      hint: 'Count the failures. The place is <code>failures // tries</code>, at most the last index.',
      solution: `class Ladder:
    def __init__(self, steps, tries=2):
        self.steps, self.tries, self.failures = steps, tries, 0

    def next(self, worked):
        if worked:
            self.failures = 0
            return None
        step = self.steps[min(self.failures // self.tries, len(self.steps) - 1)]
        self.failures += 1
        return step

ladder = Ladder(["look again", "another way", "ask a person"])
print([ladder.next(False) for _ in range(6)])
`,
      tests: `def up():
    l = Ladder(["a", "b", "c"]); assert_equal([l.next(False) for _ in range(7)], list("aabbccc"))
test("Two attempts each, then up", up)
def reset():
    l = Ladder(["a", "b"], 1); assert_equal([l.next(False), l.next(False), l.next(True), l.next(False)], ["a", "b", None, "a"])
test("Worked: back to the start", reset)
`
    }
  ],
  quiz: [
    { q: 'Who notices more reliably that an agent\'s going round in circles?', options: ['The harness, by counting', 'The model, because it remembers best what it\'s already tried', 'The website'], answer: 0, explain: 'And then it tells the model.' },
    { q: 'The button does nothing, twice. What next?', options: ['Click a third time, but wait a little longer before doing it this time', 'Close the browser', 'Look at the page again: is there a message somewhere?'], answer: 2, explain: 'Mostly something\'s missing further up.' },
    { q: 'The page wants a code from the phone. What does the agent do?', options: ['Try 000000', 'Ask a person, at once', 'Go back to the first page and hope that it doesn\'t ask the next time'], answer: 1, explain: 'Here, not even the first attempt is sensible.' }
  ],
  project:
  {
    id: 'getting-unstuck-p',
    title: 'Your ladder',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. How do you (the harness) notice that it\'s stuck?', placeholder: '...', rows: 4 }, { label: '2. The rungs, with a limit each', placeholder: '...', rows: 4 }, { label: '3. What\'s in the request for help?', placeholder: '...', rows: 4 }],
    checklist: ['A person can go on straight away with this request'],
    model: `<p><b>1:</b> the same page four times, or 40 steps in all.</p>
<p><b>2:</b> look again (2), search instead of menu (2), back to the basket (1), Karin.</p>
<p><b>3:</b> a picture, "wanted: 3 packets of beans. Tried: ...", the address of the page.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
