window.LESSONS.push({
  id: 'report-with-proof',
  title: 'A report with proof',
  summary: 'Every claim linked.',
  sections: [
    {
      heading: 'Rosa has three minutes',
      html: `
<p>A 12-page report is of no use here. What helps:</p>
<ol><li><b>The answer first</b>, in two sentences</li><li><b>The three to five facts</b> that carry it, each with a source</li><li><b>What's uncertain</b>, and what wasn't found</li><li><b>What next</b>: one suggestion</li></ol>
<p>The links aren't decoration. They allow Rosa to check a single sentence in ten seconds. Without them, it's a matter of believing everything or nothing.</p>
`
    },
    {
      heading: 'Writing and proving',
      html: `
<p>The safest way is to turn it round: <b>first the facts with sources, then the text.</b> The agent collects notes such as <code>{fact, source, quote}</code>. From these alone, it writes the report. Whatever isn't in the notes can't get in. Afterwards, code checks every sentence with a number: does it have a source, and is the number really in there?</p>
`,
      examples: [
        { caption: 'Check every sentence', code: `import re

NOTES = {1: "Chain wear test 2026: EverChain 5,100 km, CH-11 3,200 km on dry roads.", 3: "CH-11: about 3,000 km with our customers."}
REPORT = "The EverChain lasted 5,100 km, the CH-11 3,200 km [1]. With us, the CH-11 lasts about 3,500 km [3]. Most customers will be happy to pay 41 dollars. That's a good chain."

def check(report, notes):
    for sentence in re.split(r"(?<=[.!?]) ", report):
        numbers = re.findall(r"(?<![\\w-])\\d[\\d,]*(?! *\\])", re.sub(r"\\[\\d+\\]", "", sentence))
        cited = [int(n) for n in re.findall(r"\\[(\\d+)\\]", sentence)]
        if numbers and not cited:
            yield "no source", sentence
        for n in numbers:
            if cited and not any(n in notes.get(c, "") for c in cited):
                yield f"{n} isn't in the source", sentence

for problem, sentence in check(REPORT, NOTES):
    print(f"{problem:26} | {sentence}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'report-with-proof-1',
      title: 'Numbers and footnotes',
      instructions: `<p>Write <code>finish(sentences, notes)</code>. <code>sentences</code> is a list of pairs <code>(text, [ids])</code>, <code>notes</code> a dictionary from id to a source. Number the sources in the order in which they're <b>first used</b>, starting with 1. Give back a text: all the sentences joined with spaces, each with its numbers behind it (<code>"Text. [1][2]"</code>; without ids only the text), then an empty line, then one line for each source used: <code>"[1] source"</code>. An unknown id raises a <code>KeyError</code>.</p>`,
      starter: `def finish(sentences, notes):
    return " ".join(text for text, ids in sentences)

print(finish([("It lasts longer.", ["lab"]), ("It fits.", ["shop", "lab"])], {"shop": "own notes", "lab": "test 2026"}))
`,
      hint: '<code>number = {}</code> and <code>number.setdefault(id, len(number) + 1)</code>.',
      solution: `def finish(sentences, notes):
    number, out = {}, []
    for text, ids in sentences:
        marks = "".join(f"[{number.setdefault(i, len(number) + 1)}]" for i in ids)
        out.append(f"{text} {marks}" if marks else text)
    return " ".join(out) + "\\n\\n" + "\\n".join(f"[{n}] {notes[i]}" for i, n in number.items())

print(finish([("It lasts longer.", ["lab"]), ("It fits.", ["shop", "lab"])], {"shop": "own notes", "lab": "test 2026"}))
`,
      tests: `N = {"shop": "own notes", "lab": "test 2026", "unused": "x"}
test("Numbered in order of use", lambda: assert_equal(finish([("A.", ["lab"]), ("B.", ["shop", "lab"]), ("C.", [])], N), "A. [1] B. [2][1] C.\\n\\n[1] test 2026\\n[2] own notes"))
test("An invented source", lambda: assert_raises(KeyError, lambda: finish([("A.", ["dream"])], N)))
test("Only the used ones", lambda: assert_true("[2]" not in finish([("A.", ["lab"])], N)))
`
    }
  ],
  quiz: [
    { q: 'What\'s at the top of a report?', options: ['How you searched', 'The answer', 'The list of sources'], answer: 1, explain: 'Whoever only reads two sentences should have the most important thing.' },
    { q: 'How do you prevent invented facts in the text?', options: ['First collect notes with sources, then write only from these, then check each number', 'With the rule "Do not make anything up" at the beginning and at the end', 'With a shorter text'], answer: 0, explain: 'The rule helps. The order helps more.' },
    { q: 'You haven\'t found anything about cargo bikes. What do you write?', options: ['Nothing', 'That it certainly works there as well', '"Nothing found about cargo bikes"'], answer: 2, explain: 'A gap you know about is valuable. One you hide is dangerous.' }
  ],
  project:
  {
    id: 'report-with-proof-p',
    title: 'Your short report',
    instructions: `<p>Write the report on your question, at most 120 words.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The answer', placeholder: '...', rows: 4 }, { label: '2. The facts, each with a source', placeholder: '...', rows: 4 }, { label: '3. What\'s uncertain, what did you not find?', placeholder: '...', rows: 4 }, { label: '4. What next?', placeholder: '...', rows: 4 }],
    checklist: ['Somebody else has checked one of my sentences by its link'],
    model: `<p><b>1:</b> Yes, a small barrel of 200 litres. A bigger one would never be full.</p>
<p><b>2:</b> About 18 litres per m² in an average week in July (weather service). 10 m² of roof (measured). 200 litres cost $45 (garden centre, 3 January).</p>
<p><b>3:</b> I found nothing on how much evaporates.</p>
<p><b>4:</b> ask Karin whether barrels are allowed.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
