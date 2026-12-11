window.LESSONS.push({
  id: 'text-unicode',
  title: 'Text Processing and Unicode',
  summary: 'How Python stores text: code points, bytes and UTF-8, encoding and decoding, normalising accents, casefold for comparisons, and the tools for cleaning and reshaping real-world text.',
  sections: [
    {
      heading: 'A str is a sequence of code points',
      html: `
        <p>Every character in the world has a number in <b>Unicode</b>, called its <b>code point</b>: <code>A</code> is 65, <code>é</code> is 233, <code>€</code> is 8364, <code>😀</code> is 128512. A Python <code>str</code> is a sequence of these code points, so <code>len()</code> counts code points, and indexing never cuts a character in half.</p>
        <ul>
          <li><code>ord(ch)</code> gives the code point; <code>chr(n)</code> goes back.</li>
          <li><code>"\\u00e9"</code> and <code>"\\N{EURO SIGN}"</code> write a character by number or by name.</li>
          <li><code>unicodedata.name(ch)</code> tells you what a character is: very handy for mystery symbols.</li>
        </ul>`,
      examples: [
        {
          code: py`import unicodedata

for ch in "Aé€😀":
    print(ch, ord(ch), hex(ord(ch)), unicodedata.name(ch))

print(chr(9731), "\u00e9", "\N{EURO SIGN}")
print(len("naïve café 😀"))`
        }
      ]
    },
    {
      heading: 'Bytes and UTF-8',
      html: `
        <p>Files, networks and databases do not store code points; they store <b>bytes</b> (numbers 0 to 255). An <b>encoding</b> is the rule that turns code points into bytes. <b>UTF-8</b> is the standard: ASCII characters take 1 byte, accented letters 2, most other scripts 3, and emoji 4.</p>
        <ul>
          <li><code>text.encode("utf-8")</code> gives a <code>bytes</code> object; <code>data.decode("utf-8")</code> turns it back into a <code>str</code>.</li>
          <li>Decoding with the wrong encoding gives <b>mojibake</b> like <code>cafÃ©</code>, or a <code>UnicodeDecodeError</code>.</li>
          <li><code>errors="replace"</code> or <code>"ignore"</code> lets you carry on with damaged data, at the cost of losing some characters.</li>
        </ul>
        <p>Type some text below and see each character's code point and UTF-8 bytes.</p>`,
      examples: [
        {
          code: py`text = "café €5"
data = text.encode("utf-8")
print(data, len(text), "characters", len(data), "bytes")
print(list(data))
print(data.decode("utf-8"))

print(data.decode("latin-1"))                  # wrong decoding: mojibake
print(b"caf\xe9".decode("utf-8", errors="replace"))`
        },
        {
          code: py`b"caf\xe9".decode("utf-8")`,
          expectError: true
        }
      ],
      tip: 'Decode as early as possible (when reading) and encode as late as possible (when writing). Inside your program, work only with str. And always pass encoding="utf-8" to open().'
    },
    {
      heading: 'Same text, different code points: normalisation',
      html: `
        <p><code>é</code> can be stored as one code point (233) or as <code>e</code> followed by a <b>combining</b> accent (769). They look identical but are not <code>==</code>. Text copied from different apps often mixes the two. <code>unicodedata.normalize</code> fixes it:</p>
        <ul>
          <li><code>"NFC"</code> composes into single code points where possible (the usual choice for storage).</li>
          <li><code>"NFD"</code> decomposes into base letters plus accents. Dropping the combining marks then gives you accent-free text for search or URLs.</li>
          <li><code>"NFKC"</code> also folds look-alikes such as the ligature <code>ﬁ</code> into <code>fi</code> and full-width digits into normal ones.</li>
        </ul>`,
      examples: [
        {
          code: py`import unicodedata

a = "caf\u00e9"          # é as one code point
b = "cafe\u0301"         # e + combining acute accent
print(a, b, a == b, len(a), len(b))

nfc = lambda s: unicodedata.normalize("NFC", s)
print(nfc(a) == nfc(b))

def strip_accents(s):
    decomposed = unicodedata.normalize("NFD", s)
    return "".join(ch for ch in decomposed if not unicodedata.combining(ch))
print(strip_accents("Crème brûlée à São Paulo"))

print(unicodedata.normalize("NFKC", "ﬁle №５"))`
        }
      ]
    },
    {
      heading: 'Comparing text: casefold',
      html: `
        <p><code>lower()</code> is fine for English, but some languages have case rules it misses: the German <code>ß</code> is "ss" in upper case. <code>casefold()</code> is the stronger version made for <b>comparing</b> text without caring about case. For a robust match, normalise and casefold.</p>`,
      examples: [
        {
          code: py`import unicodedata

print("Straße".lower(), "Straße".casefold(), "STRASSE".casefold())
print("Straße".lower() == "STRASSE".lower())
print("Straße".casefold() == "STRASSE".casefold())

def same_text(a, b):
    key = lambda s: unicodedata.normalize("NFC", s).casefold().strip()
    return key(a) == key(b)
print(same_text("  Café ", "CAFE\u0301"))`
        }
      ]
    },
    {
      heading: 'Cleaning and reshaping text',
      html: `
        <p>A few more tools that save a lot of loops:</p>
        <ul>
          <li><code>" ".join(s.split())</code> collapses every run of whitespace (spaces, tabs, newlines) into one space.</li>
          <li><code>str.maketrans</code> plus <code>translate</code> replaces or deletes many characters in one pass.</li>
          <li><code>textwrap.fill</code>, <code>shorten</code> and <code>dedent</code> wrap and trim paragraphs.</li>
          <li><code>str.isdigit</code>, <code>isalpha</code>, <code>isspace</code> work on all scripts, not only ASCII.</li>
        </ul>`,
      examples: [
        {
          code: py`import textwrap, string

messy = "  Hello,\t\tWORLD!!  \n  How   are you?  "
print(repr(" ".join(messy.split())))

no_punct = str.maketrans("", "", string.punctuation)
print("Hello, world! (yes)".translate(no_punct))
smart = str.maketrans({"\u201c": '"', "\u201d": '"', "\u2019": "'"})
print("\u201cIt\u2019s fine,\u201d she said.".translate(smart))

text = "Python strings are sequences of Unicode code points, and that makes most text work painless."
print(textwrap.fill(text, width=32))
print(textwrap.shorten(text, width=40, placeholder=" ..."))
print("٣".isdigit(), int("٣"))      # an Arabic-Indic digit three`
        }
      ]
    }
  ],
  mistakes: [
    'Mixing up <code>str</code> and <code>bytes</code>: you cannot concatenate them, and <code>len()</code> counts different things.',
    'Opening files without <code>encoding="utf-8"</code> and getting a different result on another computer.',
    'Comparing user text with <code>==</code> or <code>lower()</code> only, so "Café" typed two ways never matches.',
    'Assuming one character is one byte. UTF-8 uses 1 to 4.'
  ],
  recap: [
    'A <code>str</code> holds code points; <code>ord</code> and <code>chr</code> convert.',
    '<code>encode</code> turns text into bytes, <code>decode</code> turns bytes back. Use UTF-8.',
    'Normalise with <code>unicodedata.normalize</code> (NFC to store, NFD to strip accents).',
    'Compare with <code>casefold()</code>.',
    '<code>split</code>/<code>join</code>, <code>translate</code> and <code>textwrap</code> clean and reshape text.'
  ],
  exercises: [
    {
      id: 'tu-slug',
      title: 'Make a URL slug',
      instructions: `<p>Write <code>slugify(title)</code> that turns any title into a URL-friendly slug: remove accents (normalise to NFD and drop combining marks), casefold, turn every run of characters that are not ASCII letters or digits into a single <code>-</code>, and trim <code>-</code> from both ends. <code>"Crème Brûlée: 10 Tips!"</code> becomes <code>"creme-brulee-10-tips"</code>.</p>`,
      starter: py`import unicodedata, re

def slugify(title):
    return title`,
      hint: 'Strip accents first, then .casefold(), then re.sub(r"[^a-z0-9]+", "-", s), then .strip("-").',
      solution: py`import unicodedata, re

def slugify(title):
    s = unicodedata.normalize("NFD", title)
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = s.casefold()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")`,
      tests: py`
test('accents and punctuation', lambda: assert_equal(slugify("Crème Brûlée: 10 Tips!"), "creme-brulee-10-tips"))
test('spaces everywhere', lambda: assert_equal(slugify("  Hello   World  "), "hello-world"))
test('German', lambda: assert_equal(slugify("Straße in München"), "strasse-in-munchen"))
test('composed vs combining', lambda: assert_equal(slugify("cafe\u0301"), slugify("caf\u00e9")))
test('nothing left', lambda: assert_equal(slugify("!!!"), ""))
`
    },
    {
      id: 'tu-bytes',
      title: 'Count the bytes',
      instructions: `<p>A text message system charges per UTF-8 byte. Write <code>byte_report(text)</code> that returns a dict: <code>"chars"</code> (code points), <code>"bytes"</code> (UTF-8 length) and <code>"widest"</code>, a list of the characters that need the most bytes, in order of first appearance and without repeats. Then write <code>truncate_bytes(text, limit)</code> that returns the longest start of <code>text</code> whose UTF-8 encoding fits in <code>limit</code> bytes, never cutting a character in half.</p>`,
      starter: py`def byte_report(text):
    return {}

def truncate_bytes(text, limit):
    return text`,
      hint: 'len(ch.encode("utf-8")) is the size of one character. For truncate: encode, slice the bytes to limit, then decode with errors="ignore" (which drops a half character at the end).',
      solution: py`def byte_report(text):
    sizes = {ch: len(ch.encode("utf-8")) for ch in text}
    most = max(sizes.values(), default=0)
    return {
        "chars": len(text),
        "bytes": len(text.encode("utf-8")),
        "widest": [ch for ch in sizes if sizes[ch] == most],
    }

def truncate_bytes(text, limit):
    return text.encode("utf-8")[:limit].decode("utf-8", errors="ignore")`,
      tests: py`
test('report', lambda: assert_equal(byte_report("café €5 😀!"), {"chars": 10, "bytes": 16, "widest": ["😀"]}))
test('ties in order', lambda: assert_equal(byte_report("é€a€é")["widest"], ["€"]))
test('two-byte ties', lambda: assert_equal(byte_report("aéñé")["widest"], ["é", "ñ"]))
test('empty', lambda: assert_equal(byte_report(""), {"chars": 0, "bytes": 0, "widest": []}))
test('truncate ascii', lambda: assert_equal(truncate_bytes("hello", 3), "hel"))
test('never half a character', lambda: assert_equal([truncate_bytes("a€b", n) for n in range(6)], ["", "a", "a", "a", "a€", "a€b"]))
`
    }
  ],
  quiz: [
    { q: 'What does <code>len("é")</code> return when é is stored as one code point?', options: ['1', '2', '3', 'It depends on the file'], answer: 0, explain: 'len counts code points. Its UTF-8 encoding is 2 bytes, but that is a bytes length.' },
    { q: 'How many bytes is "😀" in UTF-8?', options: ['1', '2', '3', '4'], answer: 3, explain: 'Characters outside the Basic Multilingual Plane take 4 bytes.' },
    { q: 'You read a file and see "cafÃ©". What happened?', options: ['The file is corrupt', 'UTF-8 bytes were decoded with the wrong encoding', 'Python does not support accents', 'The font is missing'], answer: 1, explain: 'Classic mojibake: UTF-8 decoded as Latin-1 or Windows-1252.' },
    { q: 'Which makes "cafe\\u0301" == "caf\\u00e9" true?', options: ['lower() on both', 'unicodedata.normalize("NFC", ...) on both', 'strip() on both', 'Nothing can'], answer: 1, explain: 'NFC composes e + accent into the single é code point.' },
    { q: 'Which is best for case-insensitive comparison?', options: ['lower()', 'upper()', 'casefold()', 'title()'], answer: 2, explain: 'casefold handles cases like ß that lower() does not.' }
  ],
  project: {
    id: 'tu-project',
    title: 'Project: A name index',
    instructions: `<p>A library has author names typed in by many people: different accents, capitals, extra spaces, and both ways of storing accented letters. Write:</p>
      <ul>
        <li><code>clean(name)</code>: NFC-normalise, collapse runs of whitespace to one space and trim. Keep the accents and capitals.</li>
        <li><code>key(name)</code>: a comparison key: <code>clean</code>, then remove accents (NFD, drop combining marks), then <code>casefold()</code>.</li>
        <li><code>build_index(names)</code>: a dict from each <b>first letter</b> of <code>key(name)</code> (upper case) to a list of distinct names, where two names are the same if their keys are equal. Keep the <b>first-seen</b> spelling (after <code>clean</code>). Sort each list by key, and the dict by letter. Names that start with a non-letter go under <code>"#"</code>, after the letters.</li>
      </ul>`,
    starter: py`import unicodedata

def clean(name):
    return name

def key(name):
    return name

def build_index(names):
    return {}`,
    hint: 'Keep a dict seen = {key: cleaned}. Then group by key(name)[0].upper() if it .isalpha() else "#". Build the result with sorted letters, "#" last.',
    solution: py`import unicodedata

def clean(name):
    return " ".join(unicodedata.normalize("NFC", name).split())

def key(name):
    s = unicodedata.normalize("NFD", clean(name))
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    return s.casefold()

def build_index(names):
    seen = {}
    for n in names:
        k = key(n)
        if k and k not in seen:
            seen[k] = clean(n)
    groups = {}
    for k, n in seen.items():
        letter = k[0].upper() if k[0].isalpha() else "#"
        groups.setdefault(letter, []).append(n)
    order = sorted(l for l in groups if l != "#") + (["#"] if "#" in groups else [])
    return {l: sorted(groups[l], key=key) for l in order}`,
    tests: py`
NAMES = ["  Émile   Zola", "emile zola", "Gabriel García Márquez", "gabriel garcia marquez",
         "Ana\u0301 Pérez", "Ángela Ruiz", "zadie smith", "8 Authors Collective", "Chinua Achebe"]
test('clean', lambda: assert_equal(clean("  Ana \t Pérez \n"), "Ana Pérez"))
test('clean composes', lambda: assert_equal(len(clean("Ana\u0301")), 3))
test('key', lambda: assert_equal(key("  ÉMILE   Zola"), "emile zola"))
test('index', lambda: assert_equal(build_index(NAMES), {
    "A": ["Ana\u0301 Pérez".replace("a\u0301", "á"), "Ángela Ruiz"],
    "C": ["Chinua Achebe"],
    "E": ["Émile Zola"],
    "G": ["Gabriel García Márquez"],
    "Z": ["zadie smith"],
    "#": ["8 Authors Collective"],
}))
test('# goes last', lambda: assert_equal(list(build_index(NAMES))[-1], "#"))
test('empty', lambda: assert_equal(build_index([]), {}))
`
  }
});
