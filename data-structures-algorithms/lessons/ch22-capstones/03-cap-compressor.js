window.LESSONS.push({
  id: 'cap-compressor',
  title: 'File Compressor',
  summary: 'Frequent letters get short codes. A text becomes smaller and comes back without a single mistake.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A program that makes a text smaller and later restores it exactly. It uses the Huffman codes from Chapter 16: frequent letters get few bits, rare ones get many.</p>`
    },
    {
      heading: 'From codes to bytes',
      html: `
        <p>A computer stores <b>bytes</b>: 8 bits at a time. The code <code>10110</code> has only 5. So we put all bits in one long row, cut it into pieces of 8, and fill the last one up with zeros. Then the reader must know <b>how many letters</b> there are, or it would read the filling as letters.</p>`,
      examples: [
        { code: py`
bits = "1011001110"
padded = bits + "0" * (-len(bits) % 8)                  # up to the next multiple of 8
data = bytes(int(padded[i:i + 8], 2) for i in range(0, len(padded), 8))
print(padded, list(data))
print("".join(f"{b:08b}" for b in data))                 # and back again
` }
      ]
    },
    {
      heading: 'The reader needs the codes too',
      html: `
        <p>A file that nobody can read is useless. So the codes must travel with the data, in a <b>header</b>. There is a clever trick: <b>canonical codes</b>. If both sides build the codes by the same rule, it is enough to send the <b>length</b> of each code.</p>
        <p>The rule: sort the letters by (length, letter). The first gets zeros. Each next one gets the number before <b>plus 1</b>. When the length grows, add zeros at the end.</p>`,
      examples: [
        { code: py`
def canonical(lengths):                                   # letter -> number of bits
    code, last, out = -1, 0, {}
    for letter, n in sorted(lengths.items(), key=lambda x: (x[1], x[0])):
        code = (code + 1) << (n - last)
        last = n
        out[letter] = f"{code:0{n}b}"
    return out

print(canonical({"a": 1, "b": 3, "c": 3, "d": 2}))
` }
      ],
      tip: 'The zip format works in the same way. It first replaces repeated parts by "the same as 40 letters ago", then uses canonical Huffman codes.'
    }
  ],
  exercises: [
    {
      id: 'cap-compressor-1',
      title: 'Milestone 1: how long is each code?',
      instructions: `<p>Write <code>code_lengths(text)</code>: a dictionary letter to number of bits. Join the two rarest groups again and again. Each time, all letters in both groups get one bit more. A text with only <b>one</b> different letter needs length 1. An empty text gives <code>{}</code>.</p>
        <p>Several results can be right. The test looks at the total number of bits.</p>`,
      starter: py`
import heapq
from collections import Counter

def code_lengths(text):
    pass

print(code_lengths("abracadabra"))
`,
      hint: 'Heap entries: (count, number for equal counts, list of letters). Pop two, add 1 to the length of all their letters, push the joined group.',
      solution: py`
import heapq
from collections import Counter

def code_lengths(text):
    count = Counter(text)
    if len(count) == 1:
        return dict.fromkeys(count, 1)
    length = dict.fromkeys(count, 0)
    heap = [(n, i, [c]) for i, (c, n) in enumerate(count.items())]
    heapq.heapify(heap)
    while len(heap) > 1:
        n1, i, a = heapq.heappop(heap)
        n2, _, b = heapq.heappop(heap)
        for c in a + b:
            length[c] += 1
        heapq.heappush(heap, (n1 + n2, i, a + b))
    return length

print(code_lengths("abracadabra"))
`,
      tests: py`
from collections import Counter
def total(t): L = code_lengths(t); return sum(L[c] for c in t)
@test("As few bits as possible")
def _(): assert_equal([total("abracadabra"), total("aabbccdd"), total("aaaab")], [23, 16, 5])
@test("One letter and none")
def _(): assert_equal([code_lengths("aaa"), code_lengths("")], [{"a": 1}, {}])
@test("The lengths fit together")
def _():
    t = "the parcel for the postman is in the post office"; L = code_lengths(t); assert_equal(set(L), set(t)); assert_close(sum(2.0 ** -n for n in L.values()), 1.0)
`
    },
    {
      id: 'cap-compressor-2',
      title: 'Milestone 2: bits to bytes and back',
      instructions: `<p>Write <code>pack(bits)</code>: a text of <code>0</code> and <code>1</code> to bytes, filled up with zeros at the end. And <code>unpack(data)</code>: bytes back to a text of bits (with the filling).</p>`,
      starter: py`
def pack(bits):
    pass

def unpack(data):
    pass
`,
      hint: 'int(piece, 2) and f"{byte:08b}"',
      solution: py`
def pack(bits):
    bits += "0" * (-len(bits) % 8)
    return bytes(int(bits[i:i + 8], 2) for i in range(0, len(bits), 8))

def unpack(data):
    return "".join(f"{b:08b}" for b in data)
`,
      tests: py`
test('pack("1") gives b"\\x80"', lambda: assert_equal(pack("1"), b"\x80"))
test('pack("") gives b""', lambda: assert_equal(pack(""), b""))
test('pack("0000000111111111") gives b"\\x01\\xff"', lambda: assert_equal(pack("0000000111111111"), b"\x01\xff"))
test('unpack(b"\\x01\\xff") gives "0000000111111111"', lambda: assert_equal(unpack(b"\x01\xff"), "0000000111111111"))
test('unpack(pack("10110")) gives "10110000"', lambda: assert_equal(unpack(pack("10110")), "10110000"))
test('len(pack("1" * 80001)) gives 10001', lambda: assert_equal(len(pack("1" * 80001)), 10001))
`
    },
    {
      id: 'cap-compressor-3',
      title: 'Milestone 3: codes and letters',
      instructions: `<p>Write <code>encode(text, codes)</code>: the bits as a text. And <code>decode(bits, codes, n)</code>: the first <code>n</code> letters. Stop after <code>n</code>, because the rest is filling. No code is the beginning of another one, so you know at once when a letter is complete.</p>`,
      starter: py`
def encode(text, codes):
    pass

def decode(bits, codes, n):
    pass
`,
      hint: 'Turn the dictionary round: code to letter. Collect bits until they are a key.',
      solution: py`
def encode(text, codes):
    return "".join(codes[c] for c in text)

def decode(bits, codes, n):
    letters = {code: c for c, code in codes.items()}
    out, now = [], ""
    for b in bits:
        if len(out) == n:
            break
        now += b
        if now in letters:
            out.append(letters[now])
            now = ""
    return "".join(out)
`,
      tests: py`
test('encode("abad", {"a": "0", "b": "110", "d": "10"}) gives "0110010"', lambda: assert_equal(encode("abad", {"a": "0", "b": "110", "d": "10"}), "0110010"))
test('decode("01100100", {"a": "0", "b": "110", "d": "10"}, 4) gives "abad"', lambda: assert_equal(decode("01100100", {"a": "0", "b": "110", "d": "10"}, 4), "abad"))
test('decode("0000", {"a": "0"}, 2) gives "aa"', lambda: assert_equal(decode("0000", {"a": "0"}, 2), "aa"))
test('encode("", {}) gives ""', lambda: assert_equal(encode("", {}), ""))
test('decode("", {}, 0) gives ""', lambda: assert_equal(decode("", {}, 0), ""))
`
    }
  ],
  quiz: [
    { q: 'Why must the number of letters be stored?', options: ['For the progress bar', 'The zeros that fill the last byte could be read as letters', 'To check the spelling'], answer: 1, explain: 'Without the number, the reader does not know when to stop.' },
    { q: 'What must be in the header with canonical codes?', options: ['All codes in full', 'Nothing', 'Only the length of each code'], answer: 2, explain: 'Both sides build the same codes from the lengths.' },
    { q: 'A file with random bytes is "compressed". What happens?', options: ['It gets a little bigger', 'It gets half as big', 'It is lost'], answer: 0, explain: 'All bytes are equally frequent, so no code is shorter. The header comes on top.' }
  ],
  project: {
    id: 'cap-compressor-p',
    title: 'The compressor',
    instructions: `<p>Write <code>compress(text)</code> to bytes and <code>decompress(data)</code> back to the text. All letters of the world must work, also <code>é</code> and <code>😀</code>. The test packs texts and restores them. A long English text must shrink to less than 65 percent.</p>
      <p>You choose the format. A suggestion for the header:</p>
      <ol><li>4 bytes: the number of letters</li><li>2 bytes: the number of <b>different</b> letters</li><li>for each different letter 3 bytes for its number (<code>ord</code>), and 1 byte for the length of its code</li><li>then the packed bits</li></ol>
      <p><code>n.to_bytes(4, "big")</code> and <code>int.from_bytes(data[:4], "big")</code> turn numbers into bytes and back.</p>`,
    starter: py`
def compress(text):
    pass

def decompress(data):
    pass

if compress("hello"):
    print(len(compress("hello")), decompress(compress("hello")))
`,
    hint: 'compress: lengths, canonical codes, header, pack(encode(…)). decompress: read the header, build the same canonical codes, decode(unpack(rest), codes, n).',
    solution: py`
import heapq
from collections import Counter

def code_lengths(text):
    count = Counter(text)
    if len(count) == 1:
        return dict.fromkeys(count, 1)
    length = dict.fromkeys(count, 0)
    heap = [(n, i, [c]) for i, (c, n) in enumerate(count.items())]
    heapq.heapify(heap)
    while len(heap) > 1:
        n1, i, a = heapq.heappop(heap)
        n2, _, b = heapq.heappop(heap)
        for c in a + b:
            length[c] += 1
        heapq.heappush(heap, (n1 + n2, i, a + b))
    return length

def canonical(lengths):
    code, last, out = -1, 0, {}
    for letter, n in sorted(lengths.items(), key=lambda x: (x[1], x[0])):
        code = (code + 1) << (n - last)
        last = n
        out[letter] = f"{code:0{n}b}"
    return out

def compress(text):
    lengths = code_lengths(text)
    codes = canonical(lengths)
    head = len(text).to_bytes(4, "big") + len(lengths).to_bytes(2, "big")
    for c, n in lengths.items():
        head += ord(c).to_bytes(3, "big") + bytes([n])
    bits = "".join(codes[c] for c in text)
    bits += "0" * (-len(bits) % 8)
    return head + bytes(int(bits[i:i + 8], 2) for i in range(0, len(bits), 8))

def decompress(data):
    n, kinds = int.from_bytes(data[:4], "big"), int.from_bytes(data[4:6], "big")
    end = 6 + 4 * kinds
    lengths = {chr(int.from_bytes(data[i:i + 3], "big")): data[i + 3] for i in range(6, end, 4)}
    letters = {code: c for c, code in canonical(lengths).items()}
    out, now = [], ""
    for b in "".join(f"{x:08b}" for x in data[end:]):
        if len(out) == n:
            break
        now += b
        if now in letters:
            out.append(letters[now])
            now = ""
    return "".join(out)

if compress("hello"):
    print(len(compress("hello")), decompress(compress("hello")))
`,
    tests: py`
import random
T = "It was a quiet morning in Parcel Town. The clerk opened the door, looked at the long shelf and began to sort the letters. " * 40
def both(t):
    d = compress(t); assert_true(isinstance(d, (bytes, bytearray)), "compress must return bytes."); assert_equal(decompress(bytes(d)), t); return len(d)
@test("Everything comes back")
def _():
    for t in ("hello", "", "a", "aaaaaaaaa", "ab", "Smørrebrød, café, 你好, 😀😀!", "\n\t \x00"): both(t)
@test("A long text gets smaller")
def _(): n = both(T); assert_true(n < len(T) * 0.65, f"{n} bytes for {len(T)} letters. That is not small enough.")
@test("Random letters")
def _():
    r = random.Random(8)
    for n in (1, 7, 8, 9, 500): both("".join(chr(r.randint(32, 400)) for _ in range(n)))
@test("One letter, 10,000 times")
def _(): assert_true(both("x" * 10000) < 1300)
`
  }
});
