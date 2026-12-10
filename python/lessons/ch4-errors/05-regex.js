window.LESSONS.push({
  id: 'regex',
  title: 'Regular Expressions',
  summary: 'Describe text patterns with the re module: character classes, quantifiers, anchors, groups and named groups, findall, sub, and when to use plain string methods instead.',
  sections: [
    {
      heading: 'Patterns, not exact text',
      html: `
        <p>A <b>regular expression</b> (regex) describes a <i>pattern</i> of text: "three digits, a dash, four digits", "a word that starts with a capital". The <code>re</code> module searches text for such patterns.</p>
        <p>Write patterns as <b>raw strings</b>, <code>r"..."</code>, so backslashes reach the regex engine untouched.</p>
        <ul>
          <li><code>re.search(p, text)</code>: the first match anywhere, or <code>None</code>.</li>
          <li><code>re.fullmatch(p, text)</code>: does the <b>whole</b> text match?</li>
          <li><code>re.findall(p, text)</code>: a list of all matches.</li>
        </ul>`,
      examples: [
        {
          code: py`import re

text = "Call 555-0134 or 555-0199 before 9pm."

m = re.search(r"\d\d\d-\d\d\d\d", text)
print(m.group(), "found at", m.start())

print(re.findall(r"\d{3}-\d{4}", text))
print(re.fullmatch(r"\d{3}-\d{4}", "555-0134") is not None)
print(re.search(r"\d{3}-\d{4}", "no numbers here"))`
        }
      ]
    },
    {
      heading: 'The building blocks',
      html: `
        <table class="tbl">
          <tr><th>Pattern</th><th>Matches</th></tr>
          <tr><td><code>.</code></td><td>any character except newline</td></tr>
          <tr><td><code>\\d</code> / <code>\\D</code></td><td>a digit / a non-digit</td></tr>
          <tr><td><code>\\w</code> / <code>\\W</code></td><td>a word character (letter, digit, _) / not one</td></tr>
          <tr><td><code>\\s</code> / <code>\\S</code></td><td>whitespace / non-whitespace</td></tr>
          <tr><td><code>[aeiou]</code>, <code>[A-Z]</code>, <code>[^0-9]</code></td><td>one character from a set, a range, or NOT in a set</td></tr>
          <tr><td><code>*</code> <code>+</code> <code>?</code></td><td>0 or more, 1 or more, 0 or 1 of the thing before</td></tr>
          <tr><td><code>{3}</code>, <code>{2,4}</code></td><td>exactly 3; between 2 and 4</td></tr>
          <tr><td><code>^</code> <code>$</code></td><td>start / end of the text</td></tr>
          <tr><td><code>\\b</code></td><td>a word boundary</td></tr>
          <tr><td><code>a|b</code></td><td>a or b</td></tr>
          <tr><td><code>\\.</code></td><td>a real dot (escape special characters)</td></tr>
        </table>
        <p>Use the regex tester below to try patterns live.</p>`,
      examples: [
        {
          code: py`import re

text = "The cat sat on the mat with a hat. Category: cats!"

print(re.findall(r"[a-z]at", text))        # three letters ending in 'at'
print(re.findall(r"\bcat\b", text))        # 'cat' as a whole word only
print(re.findall(r"\b[A-Z]\w*", text))     # words starting with a capital
print(re.findall(r"\w+[.!]", text))        # word followed by . or !
print(re.findall(r"colou?r", "color colour colouur"))`
        }
      ]
    },
    {
      heading: 'Groups: pull out the parts',
      html: `
        <p>Parentheses make a <b>group</b>, which captures part of the match. Use <code>m.group(1)</code>, <code>m.groups()</code>, or give groups names with <code>(?P&lt;name&gt;...)</code> and read them with <code>m["name"]</code> or <code>m.groupdict()</code>.</p>
        <p>With groups, <code>findall</code> returns the groups (as tuples if there are several) instead of the whole match.</p>`,
      examples: [
        {
          code: py`import re

m = re.search(r"(\d{4})-(\d{2})-(\d{2})", "Released on 2026-03-14 at noon")
print(m.group(0), m.group(1), m.groups())

pattern = r"(?P<user>[\w.]+)@(?P<domain>[\w.]+\.\w+)"
m = re.search(pattern, "write to ada.l@example.org today")
print(m["user"], m["domain"])
print(m.groupdict())

log = "ERROR 12:01 disk full\nINFO 12:02 retry\nERROR 12:05 disk still full"
print(re.findall(r"^(\w+) (\d\d:\d\d)", log, flags=re.MULTILINE))`
        }
      ]
    },
    {
      heading: 'Replacing and splitting',
      html: `
        <ul>
          <li><code>re.sub(p, replacement, text)</code> replaces every match. In the replacement, <code>\\1</code> or <code>\\g&lt;name&gt;</code> refers to a group, and you can even pass a function.</li>
          <li><code>re.split(p, text)</code> splits wherever the pattern matches.</li>
          <li>Flags: <code>re.IGNORECASE</code> (<code>re.I</code>), <code>re.MULTILINE</code> (<code>^</code>/<code>$</code> work per line).</li>
          <li><code>re.compile(p)</code> builds a reusable pattern object.</li>
        </ul>`,
      examples: [
        {
          code: py`import re

print(re.sub(r"\s+", " ", "too    many     spaces   here"))
print(re.sub(r"(\d{4})-(\d{2})-(\d{2})", r"\3/\2/\1", "Due 2026-03-14"))
print(re.sub(r"\d", "#", "Card 4111 2222 3333 4444"[:-4]) + "4444")
print(re.split(r"[,;]\s*", "apples, pears;plums ,  figs"))

def shout(m):
    return m.group().upper()
print(re.sub(r"\bpython\b", shout, "I like python and Python", flags=re.I))

word = re.compile(r"\b\w{6,}\b")
print(word.findall("Short words and considerably longer vocabulary"))`
        }
      ]
    },
    {
      heading: 'Greedy versus lazy',
      html: `
        <p>Quantifiers are <b>greedy</b>: <code>.*</code> grabs as much as it can. Add <code>?</code> to make them <b>lazy</b> (as little as possible): <code>.*?</code>, <code>+?</code>.</p>`,
      examples: [
        {
          code: py`import re
html = "<b>bold</b> and <i>italic</i>"
print(re.findall(r"<.*>", html))    # greedy: one huge match
print(re.findall(r"<.*?>", html))   # lazy: each tag
print(re.findall(r"<(\w+)>", html)) # just the opening tag names`
        }
      ],
      tip: 'Regex is powerful but hard to read. If a string method does the job (<code>startswith</code>, <code>split</code>, <code>in</code>, <code>replace</code>, <code>isdigit</code>), use that. And never parse real HTML or JSON with regex; use a proper parser.'
    }
  ],
  mistakes: [
    'Forgetting the <code>r</code> prefix, so <code>"\\b"</code> becomes a backspace character.',
    'Using <code>re.search</code> to validate input, which accepts extra text around the match. Use <code>re.fullmatch</code>.',
    'Forgetting to escape special characters like <code>.</code> <code>?</code> <code>(</code> <code>$</code>.',
    'Calling <code>.group()</code> on <code>None</code> when there was no match: check first.',
    'Greedy <code>.*</code> matching far more than intended.'
  ],
  recap: [
    'Write patterns as raw strings: <code>r"\\d+"</code>.',
    '<code>search</code> finds one, <code>fullmatch</code> validates, <code>findall</code> lists all.',
    'Classes <code>\\d \\w \\s [..]</code>, quantifiers <code>* + ? {n,m}</code>, anchors <code>^ $ \\b</code>.',
    'Groups <code>( )</code> and named groups <code>(?P&lt;name&gt; )</code> capture parts.',
    '<code>re.sub</code> replaces (with <code>\\1</code> or a function); <code>re.split</code> splits.'
  ],
  exercises: [
    {
      id: 're-hashtags',
      title: 'Find hashtags',
      instructions: `<p>Write <code>hashtags(text)</code> that returns a list of all hashtags (without the <code>#</code>), lower-cased, in order. A hashtag is <code>#</code> followed by one or more word characters.</p>`,
      starter: py`import re

def hashtags(text):
    pass

print(hashtags("Loving #Python and #regex! #100DaysOfCode"))`,
      hint: 'Use a group so findall returns only the part after #: re.findall(r"#(\\w+)", text)',
      solution: py`import re

def hashtags(text):
    return [tag.lower() for tag in re.findall(r"#(\w+)", text)]

print(hashtags("Loving #Python and #regex! #100DaysOfCode"))`,
      tests: py`
test('three tags', lambda: assert_equal(hashtags("Loving #Python and #regex! #100DaysOfCode"), ["python", "regex", "100daysofcode"]))
test('none', lambda: assert_equal(hashtags("no tags # here"), []))
test('uses re', lambda: assert_true(calls("findall") or calls("finditer"), "Use re.findall."))
`
    },
    {
      id: 're-postcode',
      title: 'Validate a code',
      instructions: `<p>Write <code>valid_code(text)</code> that returns <code>True</code> only for product codes like <code>AB-1234</code>: exactly two capital letters, a dash, then exactly four digits, and nothing else.</p>`,
      starter: py`import re

def valid_code(text):
    return re.search(r"[A-Z]{2}-\d{4}", text) is not None`,
      hint: 'search accepts extra text around the match. Use re.fullmatch instead.',
      solution: py`import re

def valid_code(text):
    return re.fullmatch(r"[A-Z]{2}-\d{4}", text) is not None`,
      tests: py`
test('AB-1234', lambda: assert_true(valid_code("AB-1234")))
test('lowercase', lambda: assert_true(not valid_code("ab-1234")))
test('extra text', lambda: assert_true(not valid_code("XAB-12345")))
test('too short', lambda: assert_true(not valid_code("AB-123")))
test('returns a bool', lambda: assert_equal(valid_code("ZZ-0000"), True))
`
    },
    {
      id: 're-dates',
      title: 'Reformat dates',
      instructions: `<p>Write <code>us_to_iso(text)</code> that rewrites every US-style date <code>MM/DD/YYYY</code> in the text into ISO style <code>YYYY-MM-DD</code>, leaving everything else unchanged.</p>`,
      starter: py`import re

def us_to_iso(text):
    pass

print(us_to_iso("Start 03/14/2026, end 12/01/2026."))`,
      hint: 're.sub(r"(\\d{2})/(\\d{2})/(\\d{4})", r"\\3-\\1-\\2", text)',
      solution: py`import re

def us_to_iso(text):
    return re.sub(r"(\d{2})/(\d{2})/(\d{4})", r"\3-\1-\2", text)

print(us_to_iso("Start 03/14/2026, end 12/01/2026."))`,
      tests: py`
test('two dates', lambda: assert_equal(us_to_iso("Start 03/14/2026, end 12/01/2026."), "Start 2026-03-14, end 2026-12-01."))
test('no dates', lambda: assert_equal(us_to_iso("nothing"), "nothing"))
`
    },
    {
      id: 're-log',
      title: 'Parse log lines',
      instructions: `<p>Each log line looks like <code>[2026-05-01 14:03:22] WARNING disk: almost full</code>. Write <code>parse(line)</code> that returns a dict with the keys <code>date</code>, <code>time</code>, <code>level</code>, <code>source</code> and <code>message</code>, using <b>named groups</b> and <code>groupdict()</code>. Return <code>None</code> if the line does not match.</p>`,
      starter: py`import re

def parse(line):
    pass

print(parse("[2026-05-01 14:03:22] WARNING disk: almost full"))`,
      hint: 'r"\\[(?P<date>[\\d-]+) (?P<time>[\\d:]+)\\] (?P<level>[A-Z]+) (?P<source>\\w+): (?P<message>.*)" with re.fullmatch',
      solution: py`import re

LINE = re.compile(r"\[(?P<date>[\d-]+) (?P<time>[\d:]+)\] (?P<level>[A-Z]+) (?P<source>\w+): (?P<message>.*)")

def parse(line):
    m = LINE.fullmatch(line)
    return m.groupdict() if m else None

print(parse("[2026-05-01 14:03:22] WARNING disk: almost full"))`,
      tests: py`
test('warning line', lambda: assert_equal(parse("[2026-05-01 14:03:22] WARNING disk: almost full"), {"date": "2026-05-01", "time": "14:03:22", "level": "WARNING", "source": "disk", "message": "almost full"}))
test('message with colon', lambda: assert_equal(parse("[2026-05-02 09:00:00] ERROR net: timeout: 30s")["message"], "timeout: 30s"))
test('garbage', lambda: assert_equal(parse("hello"), None))
test('named groups', lambda: assert_true("?P<" in source, "Use named groups (?P<name>...)."))
`
    }
  ],
  quiz: [
    { q: 'Why write regex patterns as <code>r"..."</code>?', options: ['They run faster', 'Backslashes are kept as typed', 'It makes them case-insensitive', 'It is required by re'], answer: 1, explain: 'Raw strings stop Python turning \\b or \\d into something else.' },
    { q: 'What does <code>\\d+</code> match?', options: ['One digit', 'One or more digits', 'The letter d', 'Zero or more digits'], answer: 1, explain: '\\d is a digit, + means one or more.' },
    { q: 'Which function checks that the <b>whole</b> text matches?', options: ['re.search', 're.findall', 're.fullmatch', 're.sub'], answer: 2, explain: 'search finds a match anywhere; fullmatch needs all of it.' },
    { q: 'What does <code>re.findall(r"(\\w)(\\d)", "a1 b2")</code> return?', options: ["['a1', 'b2']", "[('a', '1'), ('b', '2')]", "['a', 'b']", 'None'], answer: 1, explain: 'With several groups, findall returns tuples of the groups.' },
    { q: 'What is the difference between <code>.*</code> and <code>.*?</code>?', options: ['None', 'Greedy versus lazy', '.*? is invalid', '.*? matches newlines'], answer: 1, explain: '.*? matches as little as possible.' },
    { q: 'In <code>re.sub(r"(\\w+) (\\w+)", r"\\2 \\1", "hello world")</code> the result is...', options: ['hello world', 'world hello', '\\2 \\1', 'helloworld'], answer: 1, explain: '\\1 and \\2 refer to the captured groups, swapped.' }
  ],
  project: {
    id: 're-extractor',
    title: 'Project: Contact info extractor',
    instructions: `<p>Write <code>extract(text)</code> that pulls contact details out of messy text and returns a dict:</p>
      <ul>
        <li><code>"emails"</code>: every email address, lower-cased, without duplicates, in order of first appearance.</li>
        <li><code>"phones"</code>: phone numbers written as <code>555-123-4567</code>, <code>(555) 123-4567</code> or <code>555.123.4567</code>, all normalised to <code>555-123-4567</code>.</li>
        <li><code>"urls"</code>: every <code>http://</code> or <code>https://</code> link, without trailing punctuation <code>.,)</code>.</li>
      </ul>
      <p>Then write <code>redact(text)</code> that replaces every email with <code>[email]</code> and every phone number with <code>[phone]</code>.</p>`,
    starter: py`import re

def extract(text):
    pass

def redact(text):
    pass

sample = """Hi! Reach Ada at ADA@Example.com or (555) 123-4567.
Backup: bob.smith@mail.co.uk, 555.987.6543. Site: https://example.com/about.
Ada again: ada@example.com"""
print(extract(sample))
print(redact(sample))`,
    hint: 'Phone: r"\\(?(\\d{3})\\)?[-. ]?(\\d{3})[-.](\\d{4})" then join the 3 groups with "-". Email: r"[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+". URL: r"https?://\\S+" then .rstrip(".,)").',
    solution: py`import re

EMAIL = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
PHONE = re.compile(r"\(?(\d{3})\)?[-. ]?(\d{3})[-.](\d{4})")
URL = re.compile(r"https?://\S+")

def extract(text):
    emails = []
    for e in EMAIL.findall(text):
        e = e.lower()
        if e not in emails:
            emails.append(e)
    phones = ["-".join(groups) for groups in PHONE.findall(text)]
    urls = [u.rstrip(".,)") for u in URL.findall(text)]
    return {"emails": emails, "phones": phones, "urls": urls}

def redact(text):
    text = EMAIL.sub("[email]", text)
    return PHONE.sub("[phone]", text)

sample = """Hi! Reach Ada at ADA@Example.com or (555) 123-4567.
Backup: bob.smith@mail.co.uk, 555.987.6543. Site: https://example.com/about.
Ada again: ada@example.com"""
print(extract(sample))
print(redact(sample))`,
    tests: py`
r = extract(sample)
test('emails', lambda: assert_equal(r["emails"], ["ada@example.com", "bob.smith@mail.co.uk"]))
test('phones', lambda: assert_equal(r["phones"], ["555-123-4567", "555-987-6543"]))
test('urls', lambda: assert_equal(r["urls"], ["https://example.com/about"]))
test('dash phone', lambda: assert_equal(extract("call 555-000-1111")["phones"], ["555-000-1111"]))
test('redact', lambda: assert_equal(redact("Mail a@b.com or 555.111.2222 now"), "Mail [email] or [phone] now"))
`,
    stretch: ['Also find dates in several formats and normalise them.', 'Count how many times each email domain appears.']
  }
});
