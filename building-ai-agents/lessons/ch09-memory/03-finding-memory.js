window.LESSONS.push({
  id: 'finding-memory',
  title: 'Finding the right one',
  summary: 'By key, by words, by meaning, by date.',
  sections: [
    {
      heading: 'Two hundred cards, which three?',
      html: `
<p>Noor writes: "It's making that noise again." In the memory there are 14 entries about Noor, and 200 about others. Which ones should Pip see? Showing all would be the shelf from Chapter 7 again. So you look, in this order:</p>
<ol><li><b>By key</b>: only entries about C-1. Always, as a hard filter in the code</li><li><b>By date</b>: expired ones out, newer ones before older ones</li><li><b>By words</b>: "noise" finds "noise"</li><li><b>By meaning</b>: "making that noise" also finds "The brakes were squeaking in November"</li></ol>
<p>For number 4, texts are turned into rows of numbers (embeddings), as in the AI Engineering course. For a few dozen entries per person, you often don't need it at all: give the model all of this person's entries, in short lines.</p>
`
    },
    {
      heading: 'The filter comes first, and it\'s in the code',
      html: `
<p>Never let the model decide whose memories it searches: <code>search(customer="C-1", ...)</code> would be an input that somebody can talk it into changing. Your code knows who's signed in, and puts in the id itself.</p>
`,
      examples: [
        { caption: 'Four sieves, one after the other', code: `import re

CARDS = [
    ("C-1", "2026-11-12", None, "The brakes were squeaking after the rain."),
    ("C-1", "2026-03-02", None, "Prefers messages to phone calls."),
    ("C-1", "2026-12-20", "2027-01-02", "Away until 2 January."),
    ("C-2", "2026-12-28", None, "The chain makes a noise in top gear."),
]
SAME = {"noise": {"squeak", "squeaking", "rattle", "creak"}}            # stands for "by meaning"

def search(who, query, today, meaning=False):
    words = set(re.findall(r"[a-z]{4,}", query.lower()))
    if meaning:
        words |= {s for w in words for s in SAME.get(w, ())}
    hits = []
    for about, on, until, text in CARDS:
        if about != who or (until and until < today):                    # hard filters: person and date
            continue
        n = len(words & set(re.findall(r"[a-z]{4,}", text.lower())))
        if n:
            hits.append((n, on, text))
    return [t for _, _, t in sorted(hits, reverse=True)]

query = "It is making that noise again"
print("by words:  ", search("C-1", query, "2027-01-04"))
print("by meaning:", search("C-1", query, "2027-01-04", meaning=True))
print("without the filter, there would be a card about C-2 here: a stranger's chain")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'finding-memory-1',
      title: 'The best three',
      instructions: `<p>Write <code>recall(cards, who, words, today, k=3)</code>. A card is a dictionary with <code>about</code>, <code>on</code>, <code>until</code> (or <code>None</code>), <code>text</code>. Give back the texts of the best <code>k</code> cards:</p>
<ul><li>only cards about <code>who</code>, and not expired (<code>until</code> before <code>today</code>)</li><li>points: 2 for each word from <code>words</code> that's in the text (small and capital letters don't matter), plus 1 if the card is at most 90 days old</li><li>only cards with at least one <b>word</b> in them</li><li>sorted by points, then newer first</li></ul>`,
      starter: `from datetime import date

def recall(cards, who, words, today, k=3):
    return []

C = [{"about": "C-1", "on": "2026-11-12", "until": None, "text": "The brakes were squeaking."}]
print(recall(C, "C-1", ["brakes"], "2027-01-04"))
`,
      hint: '<code>(date.fromisoformat(today) - date.fromisoformat(card["on"])).days</code>. Sort by the pair <code>(points, on)</code>, with <code>reverse=True</code>.',
      solution: `from datetime import date

def recall(cards, who, words, today, k=3):
    hits = []
    for c in cards:
        if c["about"] != who or (c["until"] and c["until"] < today):
            continue
        n = sum(w.lower() in c["text"].lower() for w in words)
        if n:
            age = (date.fromisoformat(today) - date.fromisoformat(c["on"])).days
            hits.append((2 * n + (age <= 90), c["on"], c["text"]))
    return [text for _, _, text in sorted(hits, reverse=True)[:k]]

C = [{"about": "C-1", "on": "2026-11-12", "until": None, "text": "The brakes were squeaking."}]
print(recall(C, "C-1", ["brakes"], "2027-01-04"))
`,
      tests: `K = lambda about, on, text, until=None: {"about": about, "on": on, "until": until, "text": text}
D = [K("C-1", "2025-01-01", "Old brakes, old wheel"), K("C-1", "2026-12-01", "New brakes"), K("C-2", "2026-12-01", "Brakes of somebody else"), K("C-1", "2026-12-20", "Brakes: away", "2027-01-02")]
test("Never somebody else's", lambda: assert_true("Brakes of somebody else" not in recall(D, "C-1", ["brakes"], "2027-01-04"), "a card about C-2 slipped in"))
test("Newer first, expired ones out", lambda: assert_equal(recall(D, "C-1", ["brakes"], "2027-01-04"), ["New brakes", "Old brakes, old wheel"]))
test("Two words beat freshness", lambda: assert_equal(recall(D, "C-1", ["brakes", "wheel"], "2027-01-04")[0], "Old brakes, old wheel"))
test("At most k", lambda: assert_equal(len(recall(D, "C-1", ["brakes"], "2027-01-04", k=1)), 1))
test("Nothing fits", lambda: assert_equal(recall(D, "C-1", ["saddle"], "2027-01-04"), []))
`
    }
  ],
  quiz: [
    { q: 'Which filter always comes first?', options: ['About whom it is, set by the code', 'The meaning, because the best matches should be at the top of the list', 'The length'], answer: 0, explain: 'Otherwise a stranger\'s memory gets into the conversation.' },
    { q: 'When don\'t you need a search by meaning?', options: ['Never', 'When one person only has a few entries: then give all of them to the model', 'When the texts are long, because then ordinary words are enough to find them'], answer: 1, explain: 'The simplest thing that works.' },
    { q: 'Why shouldn\'t the model choose the customer\'s id for the search?', options: ['It can\'t write ids reliably, because it mixes up long rows of digits', 'That would be slow', 'Because somebody could talk it into using a different one'], answer: 2, explain: 'The code knows who\'s signed in.' }
  ],
  project:
  {
    id: 'finding-memory-p',
    title: 'How would yours search?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What\'s the key?', placeholder: '...', rows: 4 }, { label: '2. How many entries will one person have after a year?', placeholder: '...', rows: 4 }, { label: '3. Do you need a search by meaning at all?', placeholder: '...', rows: 4 }, { label: '4. A question that a search by words would miss', placeholder: '...', rows: 4 }],
    checklist: ['The key is set by the code, not by the model'],
    model: `<p><b>1:</b> the number of the plot, from the sign-in.</p>
<p><b>2:</b> perhaps ten.</p>
<p><b>3:</b> no. All ten fit in as short lines.</p>
<p><b>4:</b> "Is the thing with the pipe settled?" The entry says "water leak in June".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
