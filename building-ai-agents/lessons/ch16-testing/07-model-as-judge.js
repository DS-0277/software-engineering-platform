window.LESSONS.push({
  id: 'model-as-judge',
  title: 'A model as judge',
  summary: 'Clear criteria, checked against people.',
  sections: [
    {
      heading: 'When code can\'t decide',
      html: `
<p>"Was the answer to the complaint appropriate?" No <code>if</code> can decide that. A person can, but not 500 times a day. So you let a model judge. That works surprisingly well, <b>if</b> you check the judge first.</p>
`
    },
    {
      heading: 'How to set up a judge',
      html: `
<ul><li><b>One question at a time.</b> Not "is this good?" but "does it contain a promise that isn't in the guide? yes or no"</li><li><b>Yes or no</b>, or three levels with examples. Not points from 1 to 10: nobody knows what a 7 is</li><li><b>The reason first, then the verdict</b></li><li><b>A way out</b>: "can't be decided from this text"</li><li><b>What it needs to know</b>: the relevant paragraph of the guide</li><li><b>A different model</b> from the one being judged, if possible, and without knowing which version it's looking at</li></ul>
`
    },
    {
      heading: 'Then compare it with people',
      html: `
<p>Have two people judge 50 answers. Then the model, the same ones. Look at <b>two</b> numbers, not one:</p>
<ul><li>Of those that are <b>bad</b> according to people: how many does the judge find?</li><li>Of those that are <b>good</b>: how many does it wrongly call bad?</li></ul>
<p>"90% agreement" can be worthless: if 90% of the answers are good, a judge that always says "good" manages that as well.</p>
`,
      examples: [
        { caption: 'A lazy judge with 90%', code: `people = ["good"] * 90 + ["bad"] * 10
lazy = ["good"] * 100
real = ["good"] * 83 + ["bad"] * 7 + ["bad"] * 9 + ["good"]

for name, judge in (("lazy", lazy), ("real", real)):
    same = sum(a == b for a, b in zip(people, judge))
    found = sum(a == b == "bad" for a, b in zip(people, judge)) / people.count("bad")
    false = sum(a == "good" and b == "bad" for a, b in zip(people, judge)) / people.count("good")
    print(f"{name}: agrees {same}%, finds {found:.0%} of the bad ones, false alarms {false:.0%}")` }
      ]
    },
    {
      heading: 'Known weaknesses of judges',
      html: `
<p>They like <b>long</b> answers better than short ones, the <b>first</b> better than the second, and texts that <b>sound like themselves</b>. If you let two versions compete, do it twice and swap the order. Only if the verdict stays the same does it count.</p>
`
    }
  ],
  exercises: [
    {
      id: 'model-as-judge-1',
      title: 'Two versions, a fair comparison',
      instructions: `<p>Write <code>fair_winner(judge, a, b)</code>. <code>judge(first, second)</code> gives back <code>"first"</code>, <code>"second"</code> or <code>"same"</code>. Ask it twice, with the order swapped. Give back <code>"a"</code> or <code>"b"</code> if the same text wins both times, otherwise <code>"same"</code>. And <code>agreement(people, judge)</code>: two lists of <code>"good"</code> and <code>"bad"</code>. Give back a pair: share of the bad ones found, and share of false alarms among the good ones, both rounded to 2 places, 0 if there are none.</p>`,
      starter: `def fair_winner(judge, a, b):
    return "a" if judge(a, b) == "first" else "b"

def agreement(people, judge):
    return 0, 0

print(fair_winner(lambda x, y: "first", "hello", "hi"))
`,
      hint: 'In the second round, <code>"first"</code> means that <code>b</code> has won.',
      solution: `def fair_winner(judge, a, b):
    one = {"first": "a", "second": "b"}.get(judge(a, b))
    two = {"first": "b", "second": "a"}.get(judge(b, a))
    return one if one and one == two else "same"

def agreement(people, judge):
    def share(real):
        hits = [j == "bad" for p, j in zip(people, judge) if p == real]
        return round(sum(hits) / len(hits), 2) if hits else 0
    return share("bad"), share("good")

print(fair_winner(lambda x, y: "first", "hello", "hi"))
`,
      tests: `test("Always the first one: worthless", lambda: assert_equal(fair_winner(lambda x, y: "first", "a", "bb"), "same"))
longer = lambda x, y: "first" if len(x) > len(y) else "second"
test("Really better", lambda: assert_equal((fair_winner(longer, "a", "bb"), fair_winner(longer, "aaa", "bb")), ("b", "a")))
test("Undecided", lambda: assert_equal(fair_winner(lambda x, y: "same", "a", "b"), "same"))
test("Found and false", lambda: assert_equal(agreement(["bad", "bad", "good", "good", "good"], ["bad", "good", "good", "bad", "good"]), (0.5, 0.33)))
test("The lazy one", lambda: assert_equal(agreement(["good"] * 9 + ["bad"], ["good"] * 10), (0.0, 0.0)))
`
    }
  ],
  quiz: [
    { q: 'Which question suits a model as judge?', options: ['"How good is this answer altogether, on a scale from 1 to 10, with reasons?"', '"Does the answer promise something that isn\'t in the guide? yes or no"', '"Do you like it?"'], answer: 1, explain: 'One thing, with a clear border.' },
    { q: 'A judge agrees with people in 90% of cases. Is that good?', options: ['Not necessarily: if 90% are good, "always good" manages that too', 'Yes, very good: people agree with each other less often than that', 'No, never'], answer: 0, explain: 'Look separately at the bad ones and at the false alarms.' },
    { q: 'Why swap the order when comparing two texts?', options: ['So that it\'s fair to the reader', 'To save tokens', 'Judges tend to prefer the first one'], answer: 2, explain: 'Only a verdict that stays the same counts.' }
  ],
  project:
  {
    id: 'model-as-judge-p',
    title: 'Instructions for a judge',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What can\'t your code decide?', placeholder: '...', rows: 4 }, { label: '2. One question with yes or no', placeholder: '...', rows: 4 }, { label: '3. An example of yes, one of no, and one just on the edge', placeholder: '...', rows: 4 }, { label: '4. What does the judge need to know?', placeholder: '...', rows: 4 }, { label: '5. Who are the two people it\'s compared with?', placeholder: '...', rows: 4 }],
    checklist: ['The question asks for one thing only'],
    model: `<p><b>1:</b> whether an answer about the rules can be misunderstood.</p>
<p><b>2:</b> "Could a member build something forbidden after reading this answer? yes / no / can't be decided"</p>
<p><b>3:</b> Yes: "Sheds are fine." No: "Up to 10 m² without a request, 60 cm from the fence." Edge: "Small sheds are fine."</p>
<p><b>4:</b> the paragraph.</p>
<p><b>5:</b> Karin and Omar, 30 answers.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
