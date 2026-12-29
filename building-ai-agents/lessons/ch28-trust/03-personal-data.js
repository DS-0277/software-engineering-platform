window.LESSONS.push({
  id: 'personal-data',
  title: 'Personal data',
  summary: 'Collect less, keep it briefly, delete on request.',
  sections: [
    {
      heading: 'The best data is the data you don\'t have',
      html: `
<p>Pip knows names, phone numbers, bicycles, complaints. And every trace, every memory, every record is a further copy. If somebody asks "What do you have about me?", you have to be able to answer. Everywhere.</p>
<p>Four rules that hold in nearly every country, and in Europe by law (the GDPR):</p>
<ol><li><b>Less.</b> Only what's needed for the job. Pip doesn't need a date of birth</li><li><b>For one purpose.</b> The number for the repair isn't for advertising</li><li><b>Not for ever.</b> Every kind of data has a date on which it disappears by itself</li><li><b>On request</b>: show, correct, delete</li></ol>
`
    },
    {
      heading: 'Places people forget',
      html: `
<ul><li><b>The memory</b> from Chapter 9: "Noor is often late"</li><li><b>The search index</b> from Chapter 10: made of documents that contain names</li><li><b>Traces</b> and records of errors</li><li><b>Test tasks</b> made from real conversations (Chapter 16)!</li><li><b>The model provider.</b> What does it store, for how long, where, and does it train with it? It's in the contract. For companies it usually says: no training, and deleted after a short time. Read it, and choose the setting</li><li><b>Backups.</b> They may take a little longer, but they too must expire</li></ul>
<p>Invoices have to be kept, in many countries for years, even if Noor says "delete everything". So deleting means: everything that <b>no law</b> says you must keep, and saying so honestly.</p>
`,
      examples: [
        { caption: 'A date for everything', code: `from datetime import date, timedelta

KEEP = {"conversation": 180, "trace": 90, "memory": 365, "invoice": 3650}            # days
today = date(2027, 1, 4)
STORE = [("conversation", "C-1", date(2026, 5, 2)), ("trace", "C-1", date(2026, 12, 20)), ("invoice", "C-1", date(2019, 3, 1)), ("memory", "C-2", date(2025, 11, 30)), ("photo", "C-2", date(2026, 12, 1))]

for kind, who, day in STORE:
    if kind not in KEEP:
        print(f"{kind:13}{who}  no rule! Decide before you store any more of these")
        continue
    left = (day + timedelta(days=KEEP[kind]) - today).days
    print(f"{kind:13}{who}  {'delete now' if left < 0 else f'{left} days left'}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'personal-data-1',
      title: '"Please delete everything about me"',
      instructions: `<p>Write <code>forget(stores, customer, must_keep)</code>. <code>stores</code> goes from name to a list of entries <code>{"who": customer number, "text": ...}</code>. <code>must_keep</code> is a set of names of stores that the law says you have to keep. Give back a pair <code>(new_stores, answer)</code>. In the new stores, all of this customer's entries are gone, except in <code>must_keep</code>. Entries of others whose <b>text</b> contains the customer number stay, but the number is replaced by <code>"[deleted]"</code> (not in <code>must_keep</code>). <code>answer</code> is a dictionary: <code>"deleted"</code>: from store to number of deleted entries (only where there were any), <code>"kept"</code>: from store to number of entries that had to be kept (only where there are any). The original must not be changed.</p>`,
      starter: `def forget(stores, customer, must_keep):
    return {n: [e for e in entries if e["who"] != customer] for n, entries in stores.items()}, {"deleted": {}, "kept": {}}

S = {"memory": [{"who": "C-1", "text": "often late"}, {"who": "C-2", "text": "friend of C-1"}], "invoices": [{"who": "C-1", "text": "$85"}]}
print(forget(S, "C-1", {"invoices"}))
`,
      hint: 'C-1 is also inside C-12! <code>re.sub(rf"\\b{re.escape(customer)}\\b", ...)</code> only finds whole numbers.',
      solution: `import re

def forget(stores, customer, must_keep):
    new, answer = {}, {"deleted": {}, "kept": {}}
    whole = re.compile(rf"\\b{re.escape(customer)}\\b")
    for name, entries in stores.items():
        mine = sum(e["who"] == customer for e in entries)
        if name in must_keep:
            new[name] = [dict(e) for e in entries]
        else:
            new[name] = [{**e, "text": whole.sub("[deleted]", e["text"])} for e in entries if e["who"] != customer]
        if mine:
            answer["kept" if name in must_keep else "deleted"][name] = mine
    return new, answer

S = {"memory": [{"who": "C-1", "text": "often late"}, {"who": "C-2", "text": "friend of C-1"}], "invoices": [{"who": "C-1", "text": "$85"}]}
print(forget(S, "C-1", {"invoices"}))
`,
      tests: `S2 = {"memory": [{"who": "C-1", "text": "late"}, {"who": "C-2", "text": "friend of C-1, not C-12"}], "traces": [{"who": "C-1", "text": "a"}, {"who": "C-1", "text": "b"}], "invoices": [{"who": "C-1", "text": "$85"}, {"who": "C-3", "text": "with C-1"}]}
import copy
B = copy.deepcopy(S2)
test("Gone, and counted", lambda: assert_equal(forget(S2, "C-1", {"invoices"})[1], {"deleted": {"memory": 1, "traces": 2}, "kept": {"invoices": 1}}))
test("Mentioned by others", lambda: assert_equal(forget(S2, "C-1", {"invoices"})[0]["memory"], [{"who": "C-2", "text": "friend of [deleted], not C-12"}]))
test("What has to stay, stays", lambda: assert_equal(forget(S2, "C-1", {"invoices"})[0]["invoices"], B["invoices"]))
test("Somebody unknown, and the original", lambda: (assert_equal(forget(S2, "C-9", set())[1], {"deleted": {}, "kept": {}}), assert_equal(S2, B)))
`
    }
  ],
  quiz: [
    { q: 'Which copy is most often forgotten?', options: ['The list of customers, because nobody thinks of the most obvious place', 'Traces, the agent\'s memory, and test tasks from real conversations', 'The invoice'], answer: 1, explain: 'Draw a map, before somebody asks.' },
    { q: 'Noor wants everything deleted. What about last year\'s invoice?', options: ['It stays if the law says so, and you say so openly', 'Delete it too', 'Keep everything in that case'], answer: 0, explain: 'Delete what you may, explain what you must keep.' },
    { q: 'What do you look for in the contract with the model provider?', options: ['The colour of the logo', 'How many models they offer, and which of them is at the top of the rankings', 'What\'s stored, for how long and where, and whether it\'s used for training'], answer: 2, explain: 'Usually there\'s a setting for it.' }
  ],
  project:
  {
    id: 'personal-data-p',
    title: 'Your data map',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which personal data does your agent see?', placeholder: '...', rows: 4 }, { label: '2. All the places where a copy is', placeholder: '...', rows: 4 }, { label: '3. How long in each place?', placeholder: '...', rows: 4 }, { label: '4. Which of it could you do without?', placeholder: '...', rows: 4 }],
    checklist: ['I could answer "What do you have about me?" within a day'],
    model: `<p><b>1:</b> names, plot numbers, photos, phone numbers.</p>
<p><b>2:</b> list of members, photos, traces, the messaging group, Mina's laptop.</p>
<p><b>3:</b> photos 60 days, traces 90 days, list as long as somebody's a member.</p>
<p><b>4:</b> names in the traces. The plot number is enough.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
