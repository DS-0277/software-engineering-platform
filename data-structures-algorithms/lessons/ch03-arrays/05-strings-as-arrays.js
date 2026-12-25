window.LESSONS.push({
  id: 'strings-as-arrays',
  title: 'Strings as Arrays',
  summary: 'A string is a row of characters that cannot be changed. That one fact decides what is cheap and what is not.',
  sections: [
    {
      heading: 'Read like a list, change like a copy',
      html: `
        <p>You can read <code>text[3]</code>, take slices and loop over a string. But in Python and JavaScript a string <b>cannot be changed</b>. Every "change" makes a new string and copies all characters.</p>
        <p>So building a text with <code>+=</code> in a loop can cost <code>O(n²)</code>. Collect the pieces in a list and join them once.</p>`,
      examples: [
        { code: py`
def shout(words):
    pieces = []                      # good: collect, then join once
    for word in words:
        pieces.append(word.upper())
    return " ".join(pieces)

print(shout(["two", "small", "boats"]))

letters = list("cat")                # to change letters, use a list
letters[0] = "b"
print("".join(letters))
` }
      ]
    },
    {
      heading: 'Palindromes',
      html: `
        <p>A palindrome reads the same from both sides: "level". Compare the first with the last, the second with the one before the last, until you meet in the middle.</p>`,
      examples: [
        { code: py`
def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True

for word in ("level", "abba", "abc", ""):
    print(repr(word), is_palindrome(word))
` }
      ]
    },
    {
      heading: 'Anagrams',
      html: `
        <p>Two words are anagrams when they use the same letters: "listen" and "silent". Sort both and compare: <code>O(n log n)</code>. Or count the letters: <code>O(n)</code>.</p>`,
      examples: [
        { code: py`
from collections import Counter

def anagrams(a, b):
    return Counter(a) == Counter(b)

print(anagrams("listen", "silent"), anagrams("aab", "abb"))
` }
      ],
      tip: 'Some letters, like é, can be stored in two ways, and an emoji can be made of several characters. For real names and texts, see <a href="../python/index.html#/lesson/text-unicode/learn">Unicode in the Python course</a>.'
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Read one character <code>O(1)</code></li><li>Join n pieces once <code>O(n)</code></li><li>Add with += in a loop up to <code>O(n²)</code></li><li>Search with "in" <code>O(n × m) at worst</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(n) for each new string</p></div><div style="--cc:#48691f"><b>Use it when</b><p>short texts, words, keys</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>you change single characters often: use a list</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'strings-as-arrays-1',
      title: 'Palindrome with noise',
      instructions: `<p>Write <code>is_clean_palindrome(text)</code>. Ignore everything that is not a letter or a digit, and ignore big and small letters. "A man, a plan, a canal: Panama" is one.</p>`,
      starter: py`
def is_clean_palindrome(text):
    pass

print(is_clean_palindrome("A man, a plan, a canal: Panama"))
`,
      hint: 'First build a list of the good characters: c.lower() for c in text if c.isalnum(). Then compare it with its reverse, or use two positions.',
      solution: py`
def is_clean_palindrome(text):
    good = [c.lower() for c in text if c.isalnum()]
    left, right = 0, len(good) - 1
    while left < right:
        if good[left] != good[right]:
            return False
        left += 1
        right -= 1
    return True

print(is_clean_palindrome("A man, a plan, a canal: Panama"))
`,
      tests: py`
test('is_clean_palindrome("A man, a plan, a canal: Panama") gives True', lambda: assert_equal(is_clean_palindrome("A man, a plan, a canal: Panama"), True))
test('is_clean_palindrome("race a car") gives False', lambda: assert_equal(is_clean_palindrome("race a car"), False))
test('is_clean_palindrome(" .,") gives True', lambda: assert_equal(is_clean_palindrome(" .,"), True))
test('is_clean_palindrome("0P") gives False', lambda: assert_equal(is_clean_palindrome("0P"), False))
`
    },
    {
      id: 'strings-as-arrays-2',
      title: 'Squeeze a text',
      instructions: `<p>Write <code>squeeze(text)</code>. Equal neighbours become the letter and a number: <code>"aaabcc"</code> becomes <code>"a3b1c2"</code>. If the result is not shorter, return the original text.</p>`,
      starter: py`
def squeeze(text):
    pass

print(squeeze("aaaabbbcc"))
`,
      hint: 'Walk through the text and count the current run. When the letter changes, append letter and count to a list. Do not forget the last run.',
      solution: py`
def squeeze(text):
    pieces = []
    i = 0
    while i < len(text):
        j = i
        while j < len(text) and text[j] == text[i]:
            j += 1
        pieces.append(text[i] + str(j - i))
        i = j
    small = "".join(pieces)
    return small if len(small) < len(text) else text

print(squeeze("aaaabbbcc"))
`,
      tests: py`
test('squeeze("aaaabbbcc") gives "a4b3c2"', lambda: assert_equal(squeeze("aaaabbbcc"), "a4b3c2"))
test('squeeze("abc") gives "abc"', lambda: assert_equal(squeeze("abc"), "abc"))
test('squeeze("") gives ""', lambda: assert_equal(squeeze(""), ""))
test('squeeze("aaaaaaaaaaaa") gives "a12"', lambda: assert_equal(squeeze("aaaaaaaaaaaa"), "a12"))
test('squeeze("aabb") gives "aabb"', lambda: assert_equal(squeeze("aabb"), "aabb"))
`
    }
  ],
  quiz: [
    { q: 'Why can <code>text += c</code> in a loop be slow?', options: ['Adding letters needs a dictionary', 'Each time a new string may be made and everything copied', 'Strings are sorted'], answer: 1, explain: '1 + 2 + 3 + … copies add up to about n² / 2.' },
    { q: 'How do you change the first letter of a string in Python?', options: ['<code>text[0] = "b"</code>', 'Build a new string, for example <code>"b" + text[1:]</code>', '<code>text.first("b")</code>'], answer: 1, explain: 'Strings cannot be changed. The first line stops with a TypeError.' },
    { q: 'What is the fastest general way to compare two words as anagrams?', options: ['Count the letters of both: <code>O(n)</code>', 'Try all orders of the letters', 'Compare them letter by letter'], answer: 0, explain: 'Sorting works too, but costs <code>O(n log n)</code>.' }
  ],
  project: {
    id: 'strings-as-arrays-p',
    title: 'Caesar\'s messenger',
    instructions: `<p>Write <code>encode(text, shift)</code>. Every letter moves <code>shift</code> places on in the alphabet and wraps around after z. Capital letters stay capital, everything else stays as it is. <code>shift</code> can be negative, so <code>encode(encode(t, 3), -3) == t</code>.</p>`,
    starter: py`
def encode(text, shift):
    pass

print(encode("Hello, Zoe!", 3))
`,
    hint: 'ord("a") is 97. For a small letter: (ord(c) - 97 + shift) % 26 + 97, then chr. Python\'s % is never negative here. Join the pieces at the end.',
    solution: py`
def encode(text, shift):
    pieces = []
    for c in text:
        if "a" <= c <= "z":
            c = chr((ord(c) - 97 + shift) % 26 + 97)
        elif "A" <= c <= "Z":
            c = chr((ord(c) - 65 + shift) % 26 + 65)
        pieces.append(c)
    return "".join(pieces)

print(encode("Hello, Zoe!", 3))
`,
    tests: py`
test('encode("Hello, Zoe!", 3) gives "Khoor, Crh!"', lambda: assert_equal(encode("Hello, Zoe!", 3), "Khoor, Crh!"))
test('encode("xyz", 3) gives "abc"', lambda: assert_equal(encode("xyz", 3), "abc"))
test('encode("abc", -3) gives "xyz"', lambda: assert_equal(encode("abc", -3), "xyz"))
test('encode(encode("Meet at 10.", 30), -30) gives "Meet at 10."', lambda: assert_equal(encode(encode("Meet at 10.", 30), -30), "Meet at 10."))
test('encode("", 5) gives ""', lambda: assert_equal(encode("", 5), ""))
`
  }
});
