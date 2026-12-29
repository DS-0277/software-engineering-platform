window.LESSONS.push({
  id: 'summarising',
  title: 'Summarising a long run',
  summary: 'Keeping decisions, numbers and open points.',
  sections: [
    {
      heading: 'When tidying isn\'t enough',
      html: `
<p>After two hours, even the conversation itself is too long. Then the last resort is a <b>summary</b>: a model reads everything so far and writes one page. After that, the work goes on with this page and the last few messages.</p>
<p>That's convenient and dangerous. A summary is written by a model, and models like <b>nice sentences</b>. "The customer would like an appointment soon and is price-conscious" reads well. But what was said was: "not before 14:00, at most $60".</p>
`
    },
    {
      heading: 'Give it a form',
      html: `
<p>Don't ask for "a summary". Ask for these fields:</p>
<ol><li><b>The goal</b>, in the person's words</li><li><b>Decided</b>: what, by whom, why</li><li><b>Exact values</b>: numbers, times, ids, limits. Copied, not described</li><li><b>Tried and failed</b></li><li><b>Open</b>: what's next, what are we waiting for</li></ol>
<p>That's also how you <b>test</b> summaries: write ten questions about the conversation, and ask them of the summary alone.</p>
`,
      examples: [
        { caption: 'A form instead of a nice text', code: `FORM = """Summarise the conversation so far for a colleague who takes over now.
Goal: (one sentence, in the customer's words)
Decided: (what, by whom)
Values: (copy every number, time, id and limit exactly)
Failed: (what did not work, and why)
Open: (the next step, and whom we are waiting for)
If a field is empty, write "none"."""

free = "Lin Wei would like to have a chain changed soon and is price-conscious. A loan bike was discussed. An attempt to book failed."
form = """Goal: a new chain this week, and a loan bike in the meantime
Decided: chain CH-11 (Lin). Loan bike yes, only the blue one (Rosa)
Values: customer C-4, at most $60, not before 14:00, delivery 2027-01-07
Failed: 2027-01-07, company outing
Open: book 2027-01-08 at 14:00, then confirm the price"""

QUESTIONS = {"From what time?": "14:00", "How much at most?": "$60", "Which loan bike?": "blue", "Which day doesn't work?": "2027-01-07", "Which chain?": "CH-11"}
for name, text in (("a nice text", free), ("the form", form)):
    print(f"{name:12} answers {sum(v in text for v in QUESTIONS.values())} of {len(QUESTIONS)} questions")` }
      ],
      tip: 'Keep the whole conversation in your database. The summary is for the model, not for the record. If a detail is missing, a tool can look it up in the original.'
    }
  ],
  exercises: [
    {
      id: 'summarising-1',
      title: 'Nothing exact may get lost',
      instructions: `<p>A cheap check on every summary. Write <code>missing(conversation, summary)</code>. It gives back a sorted list of all exact values that are in the conversation but not in the summary: dollar amounts (<code>$60</code>), times (<code>14:00</code>), dates (<code>2027-01-07</code>) and ids (one to two capital letters, hyphen, digits: <code>C-4</code>, <code>CH-11</code>).</p>`,
      starter: `import re

def missing(conversation, summary):
    return []

print(missing("Lin (C-4): at most $60, not before 14:00.", "C-4 wants an appointment in the afternoon."))
`,
      hint: 'One pattern for all: <code>r"\\$\\d+(?:\\.\\d\\d)?|\\b\\d\\d:\\d\\d\\b|\\b\\d{4}-\\d\\d-\\d\\d\\b|\\b[A-Z]{1,2}-\\d+\\b"</code>. Compare two sets.',
      solution: `import re

EXACT = r"\\$\\d+(?:\\.\\d\\d)?|\\b\\d\\d:\\d\\d\\b|\\b\\d{4}-\\d\\d-\\d\\d\\b|\\b[A-Z]{1,2}-\\d+\\b"

def missing(conversation, summary):
    return sorted(set(re.findall(EXACT, conversation)) - set(re.findall(EXACT, summary)))

print(missing("Lin (C-4): at most $60, not before 14:00.", "C-4 wants an appointment in the afternoon."))
`,
      tests: `test("Finds what's missing", lambda: assert_equal(missing("C-4, $60, 14:00, 2027-01-07, CH-11", "C-4 and CH-11"), ["$60", "14:00", "2027-01-07"]))
test("$6 isn't $60", lambda: assert_equal(missing("$60", "$6"), ["$60"]))
test("Nothing missing", lambda: assert_equal(missing("$28.50 for CH-11", "CH-11: $28.50"), []))
test("Each only once", lambda: assert_equal(missing("$5 and $5", ""), ["$5"]))
`
    }
  ],
  quiz: [
    { q: 'What gets lost first in a free summary?', options: ['Exact values and limits', 'The general topic of the conversation, because nobody says it out loud', 'The names of the tools'], answer: 0, explain: '"Price-conscious" instead of "at most $60".' },
    { q: 'How do you test a summary?', options: ['You ask whether it\'s good', 'You ask questions about the conversation that it has to answer by itself', 'You count its words'], answer: 1, explain: 'A nice text can still be useless.' },
    { q: 'What happens to the original after summarising?', options: ['It\'s deleted', 'The provider keeps it', 'You keep it, and a tool can look things up in it'], answer: 2, explain: 'The summary is only for the model.' }
  ],
  project:
  {
    id: 'summarising-p',
    title: 'Hand over in five lines',
    instructions: `<p>Take a long exchange of your own: a chat, a chain of mails, a meeting. Summarise it in the form.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Goal', placeholder: '...', rows: 4 }, { label: 'Decided', placeholder: '...', rows: 4 }, { label: 'Values', placeholder: '...', rows: 4 }, { label: 'Failed', placeholder: '...', rows: 4 }, { label: 'Open', placeholder: '...', rows: 4 }, { label: 'A question that your summary can\'t answer', placeholder: '...', rows: 4 }],
    checklist: ['Numbers are copied, not described', 'Somebody else could go on with it'],
    model: `<p><b>Goal:</b> a new fence for plots 12 to 18 before Easter.</p>
<p><b>Decided:</b> wood, not wire (meeting on 3 March). Everybody helps for four hours.</p>
<p><b>Values:</b> 84 m, 1.20 m high, at most $900, Saturday 20 March, 9:00.</p>
<p><b>Failed:</b> the offer from the first company, delivery only in May.</p>
<p><b>Open:</b> Karin asks the timber yard by Friday.</p>
<p><b>Missing:</b> who voted against wood, and why.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
