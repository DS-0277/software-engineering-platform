window.LESSONS.push({
  id: 'show-source',
  title: 'Showing the source',
  summary: 'Claims tied to passages.',
  sections: [
    {
      heading: '"Who says so?"',
      html: `
<p>An answer with a source can be checked. "The warranty is 6 months (guide, Warranty)." The customer can look it up, Rosa can look it up, and your code can too.</p>
<p>Three levels:</p>
<ol><li><b>A source at the end.</b> Better than nothing. But which sentence is it for?</li><li><b>A source for each claim.</b> Every sentence that claims something has its passage</li><li><b>A word-for-word quote</b> with it. Then a program can check whether the quote is really there</li></ol>
`
    },
    {
      heading: 'Let the code check the quotes',
      html: `
<p>Whether a quote is in the text, word for word, is a question for a program, not for a model:</p>
<p>That finds invented quotes, every time. It doesn't find a real quote that has nothing to do with the claim, or that's been misunderstood. For that you need a reader: a person, or a model as judge (Chapter 16).</p>
`,
      examples: [
        { caption: 'Is it really there?', code: `import re

GUIDE = {"Warranty": "Repairs have a warranty of 6 months. Worn parts such as brake pads and tyres are not covered."}
answer = [
    {"claim": "Six months of warranty.", "source": "Warranty", "quote": "Repairs have a warranty of 6 months."},
    {"claim": "Brake pads aren't covered.", "source": "Warranty", "quote": "Worn parts such as brake  pads and tyres are not covered."},
    {"claim": "Broken pads are replaced free.", "source": "Warranty", "quote": "We replace broken pads free of charge."},
    {"claim": "We're nice.", "source": "", "quote": ""},
]
clean = lambda s: re.sub(r"\\s+", " ", s).strip().lower()

for a in answer:
    ok = a["quote"] and clean(a["quote"]) in clean(GUIDE.get(a["source"], ""))
    print("ok     " if ok else "MISSING", a["claim"])` }
      ],
      tip: 'Some providers have this built in: you hand over documents, and the answer comes back with exact places. Then the quotes can\'t be made up. Whether they fit the claim still has to be checked.'
    }
  ],
  exercises: [
    {
      id: 'show-source-1',
      title: 'Two passages contradict each other',
      instructions: `<p>The search finds: "30 days free storage (2023)" and "14 days, then $3 a day (2026)". What does the agent do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It takes the newer one, and reports the old one to Rosa so that it gets deleted', why: 'The answer is right, and next time there\'s only one.' },
      { text: 'It takes the average, 22 days', why: 'Nobody has ever written that.' },
      { text: 'It takes the friendlier one', why: 'And Rosa has to explain it at the desk.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What\'s a source for each claim good for?', options: ['Each sentence can be checked on its own', 'The answer gets longer', 'It looks learned, and customers trust texts that have footnotes in them'], answer: 0, explain: 'One source at the end doesn\'t say what it covers.' },
    { q: 'What can a program check, and what not?', options: ['It can check everything, as long as the source is stored in the same place', 'That a quote is there, word for word. Not whether it fits the claim', 'Nothing'], answer: 1, explain: 'That\'s why a judge or a person is needed for the second part.' },
    { q: 'The passage says "We do not repair motors", the answer "We repair motors". What\'s to be learned from that?', options: ['The search was bad', 'Quotes are useless', 'The right passage alone doesn\'t guarantee the right answer'], answer: 2, explain: 'Found, and still misread.' }
  ],
  project:
  {
    id: 'show-source-p',
    title: 'A strict editor',
    instructions: `<p>Write <code>edit(answer, guide)</code>. <code>answer</code> is a list of dictionaries with <code>claim</code>, <code>source</code>, <code>quote</code>. <code>guide</code> is a dictionary from title to text. Give back a dictionary:</p>
<ul><li><code>"text"</code>: the claims that are covered, each followed by <code> (source)</code>, joined with spaces</li><li><code>"dropped"</code>: the list of the claims that aren't covered</li><li><code>"ok"</code>: <code>True</code> if nothing was dropped and there's at least one claim</li></ul>
<p>A claim is covered if the quote has at least <b>four words</b> and appears in the text of its source. Differences in spaces, line breaks and capital letters don't matter. If nothing's covered, <code>"text"</code> is <code>"I can't find that in our guide."</code></p>`,
    starter: `def edit(answer, guide):
    return {"text": " ".join(a["claim"] for a in answer), "dropped": [], "ok": True}

G = {"Warranty": "Repairs have a warranty of 6 months. Worn parts are not covered."}
print(edit([{"claim": "Six months.", "source": "Warranty", "quote": "a warranty of 6 months"}], G))
`,
    hint: 'Why four words? Because "are not covered" or "6 months" can be found somewhere by chance.',
    solution: `def edit(answer, guide):
    clean = lambda s: " ".join(s.lower().split())

    def covered(a):
        quote = clean(a["quote"])
        return len(quote.split()) >= 4 and quote in clean(guide.get(a["source"], ""))

    good = [a for a in answer if covered(a)]
    dropped = [a["claim"] for a in answer if not covered(a)]
    text = " ".join(f"{a['claim']} ({a['source']})" for a in good) or "I can't find that in our guide."
    return {"text": text, "dropped": dropped, "ok": bool(good) and not dropped}

G = {"Warranty": "Repairs have a warranty of 6 months. Worn parts are not covered."}
print(edit([{"claim": "Six months.", "source": "Warranty", "quote": "a warranty of 6 months"}], G))
`,
    tests: `K = {"Warranty": "Repairs have a warranty of 6 months.\\nWorn parts are not covered.", "Paying": "Customers pay when they collect the bike."}
A = lambda claim, source, quote: {"claim": claim, "source": source, "quote": quote}
test("Covered", lambda: assert_equal(edit([A("Six months.", "Warranty", "a warranty of 6 months")], K), {"text": "Six months. (Warranty)", "dropped": [], "ok": True}))
test("A line break in between doesn't matter", lambda: assert_equal(edit([A("x", "Warranty", "6 MONTHS. Worn parts are")], K)["ok"], True))
test("Made up", lambda: assert_equal(edit([A("Six months.", "Warranty", "a warranty of 6 months"), A("Free coffee.", "Paying", "there is free coffee too")], K)["dropped"], ["Free coffee."]))
test("The wrong source", lambda: assert_equal(edit([A("x", "Paying", "a warranty of 6 months")], K)["ok"], False))
test("Too short a quote", lambda: assert_equal(edit([A("x", "Warranty", "6 months")], K)["ok"], False))
test("Nothing left", lambda: assert_equal(edit([], K), {"text": "I can't find that in our guide.", "dropped": [], "ok": False}))
`
  }
});
