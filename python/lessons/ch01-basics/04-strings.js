window.LESSONS.push({
  id: 'strings',
  title: 'Strings (Text)',
  summary: 'Create text, pick out characters by index, cut it with slices, and clean it up with string methods.',
  sections: [
    {
      heading: 'Making strings',
      html: `
        <p>A <b>string</b> (<code>str</code>) is text inside quotes. Single <code>'...'</code> and double <code>"..."</code> quotes mean the same thing, so you can pick whichever avoids clashes. Triple quotes <code>"""..."""</code> make text that spans several lines.</p>
        <p><b>Escape sequences</b> start with a backslash: <code>\\n</code> is a new line, <code>\\t</code> a tab, <code>\\"</code> a quote, <code>\\\\</code> a backslash. Put <code>r</code> before the quotes for a <b>raw string</b> that keeps backslashes as they are.</p>`,
      examples: [
        {
          code: py`a = "It's easy"            # double quotes, so ' is fine inside
b = 'She said "hi"'
c = """Line one
Line two"""
print(a)
print(b)
print(c)
print("Tab:\there\nNew line!")
print(r"C:\new\folder")       # raw string: backslashes stay`
        }
      ]
    },
    {
      heading: 'Joining and repeating',
      html: `
        <p><code>+</code> joins strings (this is called <b>concatenation</b>) and <code>*</code> repeats them. You cannot <code>+</code> a string and a number: convert the number with <code>str()</code> first, or use an f-string (next lesson).</p>`,
      examples: [
        {
          code: py`first = "Ada"
last = "Lovelace"
print(first + " " + last)
print("ha" * 3)
print("-" * 20)
age = 36
print("Age: " + str(age))
print(len("Lovelace"))      # len() counts the characters`
        },
        {
          caption: 'This is a TypeError. Read the message and the tip:',
          code: py`age = 36
print("Age: " + age)`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Indexing: one character',
      html: `
        <p>Each character has a position called an <b>index</b>. Counting starts at <b>0</b>. Negative indexes count from the end: <code>-1</code> is the last character.</p>
        <pre>  P   y   t   h   o   n
  0   1   2   3   4   5
 -6  -5  -4  -3  -2  -1</pre>
        <p>Asking for an index that does not exist is an <code>IndexError</code>.</p>`,
      examples: [
        {
          code: py`word = "Python"
print(word[0])     # P
print(word[3])     # h
print(word[-1])    # n
print(word[-2])    # o
print(word[len(word) - 1])   # also n`
        }
      ]
    },
    {
      heading: 'Slicing: a piece of text',
      html: `
        <p>A <b>slice</b> <code>text[start:stop]</code> copies the characters from <code>start</code> up to <b>but not including</b> <code>stop</code>. Leave a side out to go to the edge. Add a third number for the <b>step</b>: <code>text[start:stop:step]</code>.</p>
        <p>Slices never raise IndexError: out-of-range positions are simply clipped.</p>`,
      examples: [
        {
          code: py`word = "Python"
print(word[0:2])    # Py
print(word[2:])     # thon  (to the end)
print(word[:4])     # Pyth  (from the start)
print(word[-3:])    # hon   (last three)
print(word[::2])    # Pto   (every second char)
print(word[::-1])   # nohtyP (reversed!)
print(word[1:100])  # ython (no error)`
        }
      ]
    },
    {
      heading: 'Strings cannot be changed',
      html: `
        <p>Strings are <b>immutable</b>: once made, they never change. <code>word[0] = "J"</code> is an error. Instead you build a <b>new</b> string, and point the name at it.</p>`,
      examples: [
        {
          code: py`word = "Python"
word = "J" + word[1:]     # a new string
print(word)`
        },
        {
          code: py`word = "Python"
word[0] = "J"`,
          expectError: true
        }
      ]
    },
    {
      heading: 'String methods',
      html: `
        <p>A <b>method</b> is a function that belongs to a value. Call it with a dot: <code>text.upper()</code>. Every method returns a <b>new</b> string.</p>
        <table class="tbl">
          <tr><th>Method</th><th>Does</th></tr>
          <tr><td><code>upper()</code>, <code>lower()</code>, <code>title()</code>, <code>capitalize()</code></td><td>change case</td></tr>
          <tr><td><code>strip()</code>, <code>lstrip()</code>, <code>rstrip()</code></td><td>remove spaces (or given characters) from the ends</td></tr>
          <tr><td><code>replace(old, new)</code></td><td>swap every <code>old</code> for <code>new</code></td></tr>
          <tr><td><code>find(sub)</code>, <code>index(sub)</code>, <code>count(sub)</code></td><td>search (find gives -1 if missing, index raises an error)</td></tr>
          <tr><td><code>startswith(s)</code>, <code>endswith(s)</code></td><td>True / False</td></tr>
          <tr><td><code>isdigit()</code>, <code>isalpha()</code>, <code>isspace()</code>, <code>isupper()</code></td><td>what kind of characters?</td></tr>
          <tr><td><code>split(sep)</code>, <code>sep.join(list)</code></td><td>text to a list of pieces, and back</td></tr>
          <tr><td><code>center(w)</code>, <code>ljust(w)</code>, <code>rjust(w)</code>, <code>zfill(w)</code></td><td>pad to a width</td></tr>
        </table>`,
      examples: [
        {
          code: py`msg = "   Hello, World!   "
clean = msg.strip()
print(clean)
print(clean.upper(), clean.lower())
print(clean.replace("World", "Python"))
print(clean.find("World"), clean.find("xyz"))
print(clean.count("l"))
print(clean.startswith("Hello"))
print("42".isdigit(), "4a".isdigit())
print("7".zfill(3), "hi".center(8, "*"))`
        },
        {
          caption: 'split and join are a pair:',
          code: py`words = "red green blue".split()      # split on spaces
print(words)
print(", ".join(words))
print("2026-12-10".split("-"))
print("".join(reversed("stressed")))`
        }
      ],
      tip: 'Methods can be chained: <code>"  Hi  ".strip().lower().replace("h", "j")</code> runs left to right.'
    },
    {
      heading: 'in, comparing and looping over text',
      html: `
        <p><code>"sub" in text</code> asks whether <code>sub</code> appears inside <code>text</code>. Strings compare letter by letter in "dictionary" order (by character code, so all capitals come before lowercase). <code>ord()</code> and <code>chr()</code> convert between a character and its code number.</p>`,
      examples: [
        {
          code: py`print("cat" in "concatenate")
print("dog" not in "concatenate")
print("apple" < "banana")
print("Zebra" < "apple")     # True! capitals come first
print(ord("A"), chr(66))
for ch in "abc":             # a loop over each character (Lesson 1.7)
    print(ch.upper())`
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting that indexes start at 0: the first character is <code>text[0]</code>.',
    'Expecting <code>text[1:4]</code> to include position 4. The stop is never included.',
    'Calling a method and throwing the result away: <code>name.upper()</code> on its own does nothing to <code>name</code>. Write <code>name = name.upper()</code>.',
    'Adding a number to a string with <code>+</code>. Use <code>str(n)</code> or an f-string.'
  ],
  recap: [
    'Quotes make strings; triple quotes allow many lines; <code>\\n</code> is a new line.',
    '<code>s[i]</code> gets one character; negative indexes count from the end.',
    '<code>s[start:stop:step]</code> slices; <code>s[::-1]</code> reverses.',
    'Strings are immutable; methods like <code>upper()</code>, <code>strip()</code> and <code>replace()</code> return new strings.',
    '<code>split()</code> breaks text into a list; <code>sep.join(list)</code> glues it back.'
  ],
  exercises: [
    {
      id: 'str-initials',
      title: 'Initials',
      instructions: `<p>Finish <code>initials(first, last)</code>. Return the first letter of each name in capitals, followed by dots: <code>initials("ada", "lovelace")</code> returns <code>"A.L."</code>.</p>`,
      starter: py`def initials(first, last):
    return ""`,
      hint: 'first[0].upper() + "." + last[0].upper() + "."',
      solution: py`def initials(first, last):
    return first[0].upper() + "." + last[0].upper() + "."`,
      tests: py`
test('initials("ada", "lovelace")', lambda: assert_equal(initials("ada", "lovelace"), "A.L."))
test('initials("Grace", "Hopper")', lambda: assert_equal(initials("Grace", "Hopper"), "G.H."))
`
    },
    {
      id: 'str-palindrome',
      title: 'Palindrome',
      instructions: `<p>A <b>palindrome</b> reads the same forwards and backwards, like "level". Finish <code>is_palindrome(text)</code>. Ignore upper/lower case and spaces, so "Never odd or even" counts.</p>`,
      starter: py`def is_palindrome(text):
    return False`,
      hint: 'Make a cleaned copy: text.lower().replace(" ", ""). Then compare it with cleaned[::-1].',
      solution: py`def is_palindrome(text):
    cleaned = text.lower().replace(" ", "")
    return cleaned == cleaned[::-1]`,
      tests: py`
test('level', lambda: assert_equal(is_palindrome("level"), True))
test('Racecar', lambda: assert_equal(is_palindrome("Racecar"), True))
test('Never odd or even', lambda: assert_equal(is_palindrome("Never odd or even"), True))
test('python', lambda: assert_equal(is_palindrome("python"), False))
`
    },
    {
      id: 'str-domain',
      title: 'Email domain',
      instructions: `<p>Finish <code>domain(email)</code>. Return the part after the <code>@</code>, in lowercase, with spaces around the email removed. <code>domain("  Ada@Example.COM ")</code> returns <code>"example.com"</code>.</p>`,
      starter: py`def domain(email):
    return email`,
      hint: 'Clean it with strip().lower(), then either split("@")[1], or slice from index("@") + 1.',
      solution: py`def domain(email):
    clean = email.strip().lower()
    return clean[clean.index("@") + 1:]`,
      tests: py`
test('ada@example.com', lambda: assert_equal(domain("ada@example.com"), "example.com"))
test('messy input', lambda: assert_equal(domain("  Ada@Example.COM "), "example.com"))
test('sub-domain', lambda: assert_equal(domain("x@mail.uni.edu"), "mail.uni.edu"))
`
    },
    {
      id: 'str-title',
      title: 'Make a slug',
      instructions: `<p>Websites turn titles into "slugs" for links. Finish <code>slug(title)</code>: lowercase, remove spaces at the ends, and join the words with dashes. <code>slug("  Learn Python Fast ")</code> returns <code>"learn-python-fast"</code>. Several spaces in a row count as one.</p>`,
      starter: py`def slug(title):
    return title`,
      hint: 'title.lower().split() splits on any run of spaces and drops the ends. Then "-".join(...)',
      solution: py`def slug(title):
    return "-".join(title.lower().split())`,
      tests: py`
test('simple', lambda: assert_equal(slug("Hello World"), "hello-world"))
test('spaces at the ends', lambda: assert_equal(slug("  Learn Python Fast "), "learn-python-fast"))
test('many spaces', lambda: assert_equal(slug("a   b"), "a-b"))
`
    }
  ],
  quiz: [
    { q: 'What is <code>"Python"[1]</code>?', options: ['P', 'y', 't', 'An error'], answer: 1, explain: 'Indexes start at 0, so index 1 is the second letter, y.' },
    { q: 'What is <code>"Python"[-1]</code>?', options: ['P', 'n', 'o', 'An error'], answer: 1, explain: '-1 is the last character.' },
    { q: 'What is <code>"Python"[1:4]</code>?', options: ['yth', 'ytho', 'Pyt', 'pyth'], answer: 0, explain: 'From index 1 up to, but not including, index 4.' },
    { q: 'After <code>s = "hi"</code> and <code>s.upper()</code>, what is <code>s</code>?', options: ['HI', 'hi', 'Hi', 'None'], answer: 1, explain: 'Strings are immutable. upper() returns a new string, which was thrown away.' },
    { q: 'What does <code>"a,b,c".split(",")</code> give?', options: ['"abc"', "['a', 'b', 'c']", "('a', 'b', 'c')", "['a,b,c']"], answer: 1, explain: 'split returns a list of the pieces.' },
    { q: 'What does <code>"-".join(["a", "b"])</code> give?', options: ['a-b', '-a-b-', "['a-b']", 'ab-'], answer: 0, explain: 'join puts the separator between the items.' },
    { q: 'What is <code>"ab" * 3</code>?', options: ['ab3', 'ababab', 'An error', "['ab', 'ab', 'ab']"], answer: 1, explain: '* repeats a string.' }
  ],
  project: {
    id: 'str-cipher',
    title: 'Project: Secret messages (Caesar cipher)',
    instructions: `<p>Julius Caesar hid messages by shifting every letter along the alphabet. With a shift of 3, <code>a</code> becomes <code>d</code>, <code>b</code> becomes <code>e</code>, and <code>z</code> wraps around to <code>c</code>.</p>
      <p>Write <code>encode(text, shift)</code>:</p>
      <ul>
        <li>Shift lowercase and uppercase letters, keeping their case.</li>
        <li>Wrap around the end of the alphabet (use <code>%</code>).</li>
        <li>Leave everything else (spaces, digits, punctuation) unchanged.</li>
      </ul>
      <p>Then write <code>decode(text, shift)</code>, which undoes it. (Hint: decoding is encoding with the opposite shift.)</p>
      <p>Useful tools: <code>ord("a")</code> is 97, <code>chr(97)</code> is <code>"a"</code>, <code>ch.islower()</code>, <code>ch.isupper()</code>, and a <code>for</code> loop over the text that builds a new string (Lesson 1.7 covers loops; here is the shape):</p>
      <pre>result = ""
for ch in text:
    result += ...</pre>`,
    starter: py`def encode(text, shift):
    result = ""
    for ch in text:
        result += ch
    return result

def decode(text, shift):
    return text`,
    hint: 'For a lowercase ch: chr((ord(ch) - ord("a") + shift) % 26 + ord("a")). Do the same with "A" for capitals. decode(text, shift) is encode(text, -shift).',
    solution: py`def encode(text, shift):
    result = ""
    for ch in text:
        if ch.islower():
            result += chr((ord(ch) - ord("a") + shift) % 26 + ord("a"))
        elif ch.isupper():
            result += chr((ord(ch) - ord("A") + shift) % 26 + ord("A"))
        else:
            result += ch
    return result

def decode(text, shift):
    return encode(text, -shift)`,
    tests: py`
test('abc + 1', lambda: assert_equal(encode("abc", 1), "bcd"))
test('wraps around: xyz + 3', lambda: assert_equal(encode("xyz", 3), "abc"))
test('keeps capitals', lambda: assert_equal(encode("Hello", 3), "Khoor"))
test('leaves punctuation alone', lambda: assert_equal(encode("Hi, Bob! 42", 2), "Jk, Dqd! 42"))
test('decode undoes encode', lambda: assert_equal(decode(encode("Attack at dawn!", 7), 7), "Attack at dawn!"))
test('big shift (29 is the same as 3)', lambda: assert_equal(encode("abc", 29), "def"))
`,
    stretch: ['Crack a message without knowing the shift: try all 26 and print each one.', 'Write <code>rot13(text)</code>. Why is <code>rot13(rot13(x)) == x</code>?']
  }
});
