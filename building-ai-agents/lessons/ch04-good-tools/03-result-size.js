window.LESSONS.push({
  id: 'result-size',
  title: 'Results of the right size',
  summary: 'Short, clear, with a way to ask for more.',
  sections: [
    {
      heading: 'A result stays for ever',
      html: `
<p>What a tool gives back doesn't only cost once. It lies in the messages and is sent again with <b>every further step</b>. A result with 5,000 tokens in step 2 of a ten-step run costs you nine times 5,000.</p>
<p>And long results hide the one line that matters.</p>
`
    },
    {
      heading: 'Four habits',
      html: `
<ul><li><b>Names instead of numbers.</b> <code>"customer": "Lin Wei"</code> says more than <code>"cid": 88213</code>. But if a further call needs an id, it has to be there</li><li><b>Say when something's missing.</b> "3 of 61 shown" is one of the most valuable lines there is</li><li><b>A way to more</b>: <code>before=...</code>, <code>page=2</code>, or <code>detail="full"</code></li><li><b>A ceiling in the code.</b> Even a good tool gives back a novel some day. Cut it, and say that you did</li></ul>
`,
      examples: [
        { caption: 'The same data, two sizes', code: `from spoke import tokens
import json

history = [{"uuid": f"7f3e-{i:04d}-aa91", "created_at": f"20{14 + i // 5}-0{1 + i % 9}-02T09:14:33.120Z", "customer_id": "C-4", "work_code": 17, "work": "puncture", "price_cents": 1500, "etag": "W/\\"6d-1\\""} for i in range(61)]

def raw():
    return json.dumps(history)

def short(limit=3):
    rows = [{"date": h["created_at"][:10], "work": h["work"], "price": h["price_cents"] / 100} for h in history[::-1][:limit]]
    return json.dumps({"repairs": rows, "shown": f"{limit} of {len(history)}, newest first", "more": f"use before={rows[-1]['date']}"})

for f in (raw, short):
    t = tokens(f())
    print(f"{f.__name__:6} {t:5} tokens. In step 2 of 10, it is read 8 times: {t * 8:6} tokens")
print(short())` }
      ]
    }
  ],
  exercises: [
    {
      id: 'result-size-1',
      title: 'A ceiling for every result',
      instructions: `<p>Write <code>clip(rows, budget)</code>. <code>rows</code> is a list of texts. Give back as many as fit into the budget (in tokens, use <code>tokens(row)</code>), each on its own line, and then a last line:</p>
<ul><li><code>"(all 4 shown)"</code> if everything fits</li><li><code>"(2 of 4 shown, ask for a narrower search)"</code> if not</li></ul>
<p>The last line doesn't count towards the budget. If the first row alone is too long, show it anyway.</p>`,
      starter: `from spoke import tokens

def clip(rows, budget):
    return "\\n".join(rows)

print(clip(["one puncture in May", "one chain in July", "brake pads in November"], 10))
`,
      hint: 'Go through the rows and add up. Stop as soon as the next one would no longer fit and at least one is there.',
      solution: `from spoke import tokens

def clip(rows, budget):
    out, used = [], 0
    for row in rows:
        if out and used + tokens(row) > budget:
            break
        out.append(row)
        used += tokens(row)
    end = f"(all {len(rows)} shown)" if len(out) == len(rows) else f"({len(out)} of {len(rows)} shown, ask for a narrower search)"
    return "\\n".join(out + [end])

print(clip(["one puncture in May", "one chain in July", "brake pads in November"], 10))
`,
      tests: `R = ["aaaa" * 5] * 4      # 5 tokens each
test("Everything fits", lambda: assert_equal(clip(R, 20).split("\\n")[-1], "(all 4 shown)"))
test("Half of it fits", lambda: assert_equal(clip(R, 14).split("\\n")[-1], "(2 of 4 shown, ask for a narrower search)"))
test("The first one is always there", lambda: assert_equal(clip(R, 1).split("\\n")[0], R[0]))
test("Nothing found", lambda: assert_equal(clip([], 10), "(all 0 shown)"))
`
    }
  ],
  quiz: [
    { q: 'Why is a big result in an early step so expensive?', options: ['It goes along in every step after it', 'The tool takes longer', 'It\'s stored twice'], answer: 0, explain: 'In step 2 of 10, it\'s read eight more times.' },
    { q: 'A search has 61 hits and shows 3. What belongs in the result besides the hits?', options: ['The database query that was used, so that the model can improve it itself', 'That there are 61, and how to get more', 'An apology'], answer: 1, explain: 'Otherwise the agent believes that three is all there is.' },
    { q: 'Should internal ids be in a result?', options: ['Always', 'Never', 'Only if a later call needs them'], answer: 2, explain: 'Everything else is ballast that has to be read every time.' }
  ],
  project:
  {
    id: 'result-size-p',
    title: 'One result, rewritten',
    instructions: `<p>Take a real answer of a program: a JSON from a website, an export, a log. Turn it into a result for an agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What question should it answer?', placeholder: '...', rows: 4 }, { label: '2. Which fields stay?', placeholder: '...', rows: 4 }, { label: '3. Your result, written out', placeholder: '...', rows: 4 }, { label: '4. How does the agent get more?', placeholder: '...', rows: 4 }],
    checklist: ['A person could read it out on the phone', 'It says how much there is in all'],
    model: `<p><b>1:</b> "Will it rain tomorrow afternoon?"</p>
<p><b>2:</b> hour, chance of rain, amount. Out of 40 fields, three stay.</p>
<p><b>3:</b> <code>{"place": "Allotment", "day": "2027-05-02", "hours": [["12-15", "20%", "0 mm"], ["15-18", "70%", "4 mm"]], "shown": "afternoon only"}</code></p>
<p><b>4:</b> with <code>part="morning"</code> or another day.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
