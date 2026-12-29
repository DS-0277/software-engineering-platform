window.LESSONS.push({
  id: 'several-ways',
  title: 'Trying more than one way',
  summary: 'Several attempts and a fair choice.',
  sections: [
    {
      heading: 'Three tries instead of one',
      html: `
<p>Models don't always do the same thing. Usually that's a nuisance. You can also use it: have the same job done <b>several times</b>, independently, and take the best. For important, hard jobs that's often cheaper than a bigger model.</p>
<p>It only works with a <b>fair choice</b>. There are three:</p>
<ul><li><b>A check decides</b>: take the first one that passes the test. The best way</li><li><b>The majority decides</b>: three out of five say $85. Good for facts and numbers</li><li><b>A judge decides</b>: a model compares. For texts, when there's nothing else</li></ul>
`
    },
    {
      heading: 'What the majority can and can\'t do',
      html: `
<p>It removes <b>accidental</b> mistakes. If all five get the same wrong tool description, all five will be wrong together, and unanimously. Agreement isn't proof.</p>
`,
      examples: [
        { caption: 'Majority and check compared', code: `from spoke import Shop, Model, Agent
from collections import Counter

RULES = "You are Pip. Today is 2027-01-04. Check the stock. If a part is missing, do not book."
TASK = "Can I come on Friday for a new chain? I am Lin Wei."

def attempt(seed):
    shop = Shop()
    run = Agent(Model(seed=seed, size="small"), RULES, shop).run(TASK)
    return ("booked" if any(e["tool"] == "book_repair" for e in shop.log) else "not booked"), run.cost

def rate(tries, pick, jobs=100):
    good = cost = 0
    for job in range(jobs):
        results = [attempt(1000 * job + i) for i in range(tries)]
        cost += sum(c for _, c in results)
        good += pick([r for r, _ in results]) == "not booked"          # the right thing here
    return f"{good:3} of {jobs} right, \${cost / jobs:.4f} per job"

majority = lambda results: Counter(results).most_common(1)[0][0]
print("one try:            ", rate(1, majority))
print("majority of three:  ", rate(3, majority))
print("majority of seven:  ", rate(7, majority))
print("three and a check:  ", rate(3, lambda r: "not booked" if "not booked" in r else "booked"))` }
      ]
    },
    {
      heading: 'Careful with everything that has an effect',
      html: `
<p>Five tries mustn't lead to five bookings. So each try works on a <b>copy</b> or only makes a <b>proposal</b>. Only the chosen one is really carried out.</p>
<p>And look at the bill: five tries cost five times as much. It's worth it where mistakes are expensive, not for opening hours.</p>
`
    }
  ],
  exercises: [
    {
      id: 'several-ways-1',
      title: 'Who decides?',
      instructions: `<p>Pip writes a text for the website: "What to do about a flat tyre on the road." You have five versions. How do you choose?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'First a check (all six steps there? no brand names?), then a judge with three precise questions, then you read the winner', why: 'Cheap and certain first, expensive and uncertain last.' },
      { text: 'By majority', why: 'Five texts are five different texts. There\'s no majority.' },
      { text: 'The longest one', why: 'Length is easy to measure, and says nothing.' }
    ],
      answer: 0
    },
    {
      id: 'several-ways-2',
      title: 'A fair choice',
      instructions: `<p>Write <code>choose(results, check=None)</code>. <code>results</code> is a list of answers.</p>
<ol><li>If there's a <code>check</code> (gives <code>True</code> or <code>False</code>), drop all that fail</li><li>From the rest, take the most frequent one. It needs <b>more than half</b> of the rest</li><li>Give back <code>(answer, "agreed")</code>, or <code>(None, "person")</code> if nothing is left or there's no majority</li></ol>`,
      starter: `def choose(results, check=None):
    return results[0], "agreed"

print(choose(["$85", "$85", "$58"]))
`,
      hint: '<code>Counter(rest).most_common(1)[0]</code> gives answer and number. Compare <code>number * 2 &gt; len(rest)</code>.',
      solution: `from collections import Counter

def choose(results, check=None):
    rest = [r for r in results if check is None or check(r)]
    if rest:
        answer, n = Counter(rest).most_common(1)[0]
        if n * 2 > len(rest):
            return answer, "agreed"
    return None, "person"

print(choose(["$85", "$85", "$58"]))
`,
      tests: `test("Two of three", lambda: assert_equal(choose(["$85", "$85", "$58"]), ("$85", "agreed")))
test("Half isn't a majority", lambda: assert_equal(choose(["a", "a", "b", "b"]), (None, "person")))
test("The check comes first", lambda: assert_equal(choose(["x", "x", "$85"], lambda r: r.startswith("$")), ("$85", "agreed")))
test("Nothing passes", lambda: assert_equal(choose(["x", "x"], lambda r: False), (None, "person")))
`
    }
  ],
  quiz: [
    { q: 'What does a majority remove?', options: ['All mistakes, as long as you take an odd number of tries and count correctly', 'Accidental ones. Not those that all of them make for the same reason', 'The costs'], answer: 1, explain: 'Unanimous can still be wrong.' },
    { q: 'What\'s the best way to choose from several tries?', options: ['A check that a program can carry out', 'The text that reads the best, because care shows in the way something\'s written', 'Always the first one'], answer: 0, explain: 'If there\'s none: majority for facts, a judge for texts.' },
    { q: 'Five tries, one booking. How?', options: ['Hope for the best', 'Cancel four afterwards', 'Each try only makes a proposal, and one is carried out'], answer: 2, explain: 'What has an effect happens exactly once.' }
  ],
  project:
  {
    id: 'several-ways-p',
    title: 'Is it worth trying twice?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A job in which a mistake is expensive', placeholder: '...', rows: 4 }, { label: '2. How many tries, and who decides?', placeholder: '...', rows: 4 }, { label: '3. How do you make sure that only one of them has an effect?', placeholder: '...', rows: 4 }, { label: '4. What does it cost compared with one try?', placeholder: '...', rows: 4 }, { label: '5. A job where you\'d never do this', placeholder: '...', rows: 4 }],
    checklist: ['The choice doesn\'t rest on the opinion of a model alone'],
    model: `<p><b>1:</b> reading the amounts from the club's paper receipts.</p>
<p><b>2:</b> three. If all agree, fine. If not, I look at the picture myself.</p>
<p><b>3:</b> they only write into a list with suggestions. I press "accept".</p>
<p><b>4:</b> three times 0.4 cents per receipt. One typing mistake costs me an hour.</p>
<p><b>5:</b> questions about the water times.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
