window.LESSONS.push({
  id: 'names-and-numbers',
  title: 'Names, numbers and noise',
  summary: 'Repeating back and spelling out.',
  sections: [
    {
      heading: '"Fifteen or fifty?"',
      html: `
<p>Speech recognition is very good by now, on average. But it's weakest precisely where it matters: <b>names, numbers, addresses</b>. A compressor's running in the background, the line crackles, and "Novak" becomes "no back". In normal text, the sentence helps to guess a word. With a phone number, nothing helps.</p>
`
    },
    {
      heading: 'What helps',
      html: `
<ul><li><b>Repeat back what matters</b>, as part of the answer: "Friday, the fifteenth. One five." Not everything, only what would be expensive if it were wrong</li><li><b>Give a word list.</b> Names of customers, parts, street names: most recognisers can be told which words to expect</li><li><b>Check against the world.</b> Number 555-0105 belongs to Petra Novak. Then "no back" is no longer a riddle</li><li><b>Let them spell</b>, with words: "N as in November". Or better: <b>offer the keypad</b> for numbers</li><li><b>Ask closed questions</b> if it's noisy: "Is it Friday? Yes or no?"</li><li><b>After two attempts, another way</b>: "I'll send you a message with a link."</li></ul>
<p>The second one is too uncertain: better to ask. With the last four digits of the phone number, it's clear.</p>
`,
      examples: [
        { caption: 'Find the right name', code: `from difflib import SequenceMatcher

CUSTOMERS = {"Noor Haddad": "0101", "Felix Brandt": "0102", "Amara Obi": "0103", "Lin Wei": "0104", "Petra Novak": "0105"}

def likely(heard, digits=None):
    """Compare what was heard with the names we know. A phone number helps a lot."""
    def score(name):
        s = SequenceMatcher(None, heard.lower(), name.lower()).ratio()
        return round(s + (0.5 if digits and CUSTOMERS[name] == digits else 0), 2)
    ranked = sorted(((score(n), n) for n in CUSTOMERS), reverse=True)
    (first, name), (second, _) = ranked[:2]
    return (name, first) if first >= 0.6 and first - second >= 0.15 else (None, first)

for heard, digits in (("petra no back", None), ("lynn way", None), ("lynn way", "0104"), ("mister miller", None)):
    print(f"{heard!r:16} {digits}: {likely(heard, digits)}")` }
      ],
      tip: 'Recognising isn\'t signing in. That somebody knows a name and a number doesn\'t prove who they are. For everything private: a code to the known number (Lesson 13.1).'
    }
  ],
  exercises: [
    {
      id: 'names-and-numbers-1',
      title: 'Read back',
      instructions: `<p>Write <code>read_back(kind, value)</code>, which says something so that it can't be misheard:</p>
<ul><li><code>"number"</code>: the digits one by one, with a comma after every three (counted from the front): <code>"5550105"</code> becomes <code>"5 5 5, 0 1 0, 5"</code>. Anything that isn't a digit is left out first</li><li><code>"amount"</code>: for <code>15</code> that's <code>"15, one five"</code>; the digits as words, for whole numbers of any length</li><li><code>"letters"</code>: <code>"Novak"</code> becomes <code>"N O V A K"</code></li></ul>
<p>And <code>needs_check(kind, confidence)</code>: <code>True</code> for <code>"number"</code> and <code>"amount"</code> always, for everything else only if <code>confidence</code> is below 0.8.</p>`,
      starter: `def read_back(kind, value):
    return str(value)

def needs_check(kind, confidence):
    return confidence < 0.8

print(read_back("number", "555-0105"), "|", read_back("amount", 15))
`,
      hint: 'Groups of three: <code>[d[i:i + 3] for i in range(0, len(d), 3)]</code>. Join them with <code>" "</code> inside and <code>", "</code> between.',
      solution: `WORDS = "zero one two three four five six seven eight nine".split()

def read_back(kind, value):
    if kind == "number":
        d = "".join(c for c in value if c.isdigit())
        return ", ".join(" ".join(d[i:i + 3]) for i in range(0, len(d), 3))
    if kind == "amount":
        return f"{value}, " + " ".join(WORDS[int(c)] for c in str(value))
    return " ".join(value.upper())

def needs_check(kind, confidence):
    return kind in ("number", "amount") or confidence < 0.8

print(read_back("number", "555-0105"), "|", read_back("amount", 15))
`,
      tests: `test("A phone number", lambda: assert_equal(read_back("number", "555-0105"), "5 5 5, 0 1 0, 5"))
test("Fifteen isn't fifty", lambda: assert_equal((read_back("amount", 15), read_back("amount", 50)), ("15, one five", "50, five zero")))
test("Spelt", lambda: assert_equal(read_back("letters", "Novak"), "N O V A K"))
test("Always check numbers", lambda: assert_equal([needs_check(k, c) for k, c in (("number", 0.99), ("amount", 0.99), ("name", 0.9), ("name", 0.7))], [True, True, False, True]))
`
    }
  ],
  quiz: [
    { q: 'Where is speech recognition weakest?', options: ['With long sentences that have several commas and a verb at the very end', 'With names, numbers and addresses', 'With questions'], answer: 1, explain: 'There, the rest of the sentence doesn\'t help with guessing.' },
    { q: '"Friday the fifteenth" or "the fiftieth"? What does Pip do?', options: ['It repeats: "The fifteenth, one five?"', 'It takes the more likely one, because the fifteenth comes up more often', 'It books both'], answer: 0, explain: 'A short question back is cheaper than a wrong booking.' },
    { q: 'The name was misunderstood twice. What next?', options: ['A third time, louder and slower, until the caller finally says it clearly', 'Hang up', 'Another way: keypad, message, or a person'], answer: 2, explain: 'After two attempts, changing the way helps more than repeating.' }
  ],
  project:
  {
    id: 'names-and-numbers-p',
    title: 'What\'s expensive if it\'s misheard?',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Three things a caller says to your agent, sorted by danger', placeholder: '...', rows: 4 }, { label: '2. How does it repeat the most dangerous one?', placeholder: '...', rows: 4 }, { label: '3. Which word list does it need?', placeholder: '...', rows: 4 }, { label: '4. What does it do after the second misunderstanding?', placeholder: '...', rows: 4 }],
    checklist: ['It doesn\'t repeat everything, only what matters'],
    model: `<p><b>1:</b> the plot number, the name, the date.</p>
<p><b>2:</b> "Plot nineteen, one nine, by the walnut tree?"</p>
<p><b>3:</b> all the members, and "water butt", "raised bed", "compost".</p>
<p><b>4:</b> "I'll send you a message, then you can write it down for me."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
