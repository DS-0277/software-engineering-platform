window.LESSONS.push({
  id: 'huffman',
  title: 'Huffman Coding',
  summary: 'Frequent letters get short codes. So a text becomes smaller without losing anything.',
  sections: [
    {
      heading: 'Not all letters are equal',
      html: `
        <p>In a normal file, each letter takes 8 bits. But in most texts, <code>e</code> is far more frequent than <code>x</code>. Give the frequent letters short codes and the rare ones long codes, and the text shrinks.</p>
        <p>But how do you know where one code ends and the next begins? The rule: <b>no code may be the beginning of another code</b>. This is called a <b>prefix code</b>. You get it for free if the letters are the <b>leaves of a tree</b>: 0 means left, 1 means right.</p>`
    },
    {
      heading: 'How to build the best tree',
      html: `
        <p>In 1952, David Huffman, then a student, found the best way:</p>
        <ol><li>Make a small tree of each letter, with its count.</li><li>Take the <b>two smallest</b>, and join them under a new node. Its count is the sum.</li><li>Put it back, and repeat until one tree is left.</li></ol>
        <p>A heap gives the two smallest. The rare letters are joined early, so they end up deep in the tree, with long codes.</p>
        <p>The <code>number</code> in the heap decides ties. Without it, Python would have to compare a letter with a pair, and that is an error.</p>`,
      examples: [
        { code: py`
import heapq
from collections import Counter

def huffman(text):
    heap = [(count, i, letter) for i, (letter, count) in enumerate(sorted(Counter(text).items()))]
    heapq.heapify(heap)
    number = len(heap)
    while len(heap) > 1:
        a, b = heapq.heappop(heap), heapq.heappop(heap)
        heapq.heappush(heap, (a[0] + b[0], number, (a[2], b[2])))
        number += 1
    codes = {}
    def walk(node, code):
        if isinstance(node, str):
            codes[node] = code or "0"              # a text with only one letter
        else:
            walk(node[0], code + "0")
            walk(node[1], code + "1")
    if heap:
        walk(heap[0][2], "")
    return codes

codes = huffman("parcel appears")
print(codes)
bits = "".join(codes[c] for c in "parcel appears")
print(len(bits), "bits instead of", 8 * len("parcel appears"))
` }
      ]
    },
    {
      heading: 'Why is greedy right here?',
      html: `
        <p>Look at the best possible tree. At its deepest place there are two brothers. If these are not the two rarest letters, swap them with the rarest ones. The rare letters go down, the more frequent ones come up, and the text does not get longer. So there is a best tree in which the two rarest are brothers. That is exactly what Huffman does first.</p>`
    },
    {
      heading: 'Reading it again',
      html: `
        <p>Start at the root. For each bit go left or right. At a leaf, write the letter and start at the root again. You also need the tree, so it must be stored with the data. You build a complete file compressor in the capstones.</p>
        <p>Huffman codes are inside ZIP, PNG, JPEG and MP3 files, usually together with other methods.</p>`
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Build <code>O(n + k log k) for k different letters</code></li><li>Write and read <code>O(n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(k) for the tree</p></div><div style="--cc:#48691f"><b>Use it when</b><p>some symbols are much more frequent than others</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>all symbols are equally frequent: nothing to win</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'huffman-1',
      title: 'Is it a prefix code?',
      instructions: `<p>Write <code>is_prefix_code(codes)</code>: is no code the beginning of another one? <code>codes</code> is a list of texts. Two equal codes are not allowed either.</p>`,
      starter: py`
def is_prefix_code(codes):
    pass
`,
      hint: 'Sort them. A code and its extension then stand next to each other.',
      solution: py`
def is_prefix_code(codes):
    codes = sorted(codes)
    return not any(b.startswith(a) for a, b in zip(codes, codes[1:]))
`,
      tests: py`
test('is_prefix_code(["0", "10", "11"]) gives True', lambda: assert_equal(is_prefix_code(["0", "10", "11"]), True))
test('is_prefix_code(["0", "01", "11"]) gives False', lambda: assert_equal(is_prefix_code(["0", "01", "11"]), False))
test('is_prefix_code(["1", "1"]) gives False', lambda: assert_equal(is_prefix_code(["1", "1"]), False))
test('is_prefix_code([]) gives True', lambda: assert_equal(is_prefix_code([]), True))
test('is_prefix_code(["00", "010", "011", "1"]) gives True', lambda: assert_equal(is_prefix_code(["00", "010", "011", "1"]), True))
`
    },
    {
      id: 'huffman-2',
      title: 'Read the bits',
      instructions: `<p>Write <code>decode(bits, codes)</code>: <code>codes</code> is a dictionary letter to code. Turn the bits back into the text.</p>`,
      starter: py`
def decode(bits, codes):
    pass
`,
      hint: 'Turn the dictionary round. Collect bits until they are a known code, write the letter, and start again.',
      solution: py`
def decode(bits, codes):
    letters, out, code = {c: l for l, c in codes.items()}, [], ""
    for bit in bits:
        code += bit
        if code in letters:
            out.append(letters[code])
            code = ""
    return "".join(out)
`,
      tests: py`
test('decode("0100110", {"a": "0", "b": "10", "c": "11"}) gives "abaca"', lambda: assert_equal(decode("0100110", {"a": "0", "b": "10", "c": "11"}), "abaca"))
test('decode("", {"a": "0"}) gives ""', lambda: assert_equal(decode("", {"a": "0"}), ""))
test('decode("000", {"x": "0"}) gives "xxx"', lambda: assert_equal(decode("000", {"x": "0"}), "xxx"))
test('decode("1100", {"n": "00", "o": "11"}) gives "on"', lambda: assert_equal(decode("1100", {"n": "00", "o": "11"}), "on"))
`
    }
  ],
  quiz: [
    { q: 'Why must no code be the beginning of another code?', options: ['To save memory', 'Otherwise you do not know where one letter ends', 'So that the codes are sorted'], answer: 1, explain: 'With a = 0 and b = 01, the bits 01 could be "b" or the start of "a…".' },
    { q: 'Which letters get the longest codes?', options: ['The rarest', 'The most frequent', 'The last in the alphabet'], answer: 0, explain: 'They are joined first, so they are deepest in the tree.' },
    { q: 'All 256 byte values are equally frequent. What does Huffman win?', options: ['Half of the space', 'Nothing', 'It makes the file 8 times smaller'], answer: 1, explain: 'Every code gets 8 bits, as before. And the tree must be stored too.' }
  ],
  project: {
    id: 'huffman-p',
    title: 'How many bits exactly?',
    instructions: `<p>Write <code>bits_needed(text)</code>: the number of bits of the Huffman code for the text, <b>without</b> building any codes. There is a beautiful short cut: the number of bits is the sum of all <b>joined counts</b>. Why? Every time you join two trees, each letter in them gets one bit more. A text with one kind of letter needs 1 bit per letter.</p>`,
    starter: py`
import heapq
from collections import Counter

def bits_needed(text):
    pass

print(bits_needed("aaabbc"))
`,
    hint: 'Put only the counts into a heap. Pop two, push the sum, and add the sum to the total.',
    solution: py`
import heapq
from collections import Counter

def bits_needed(text):
    heap = list(Counter(text).values())
    if len(heap) == 1:
        return heap[0]
    heapq.heapify(heap)
    total = 0
    while len(heap) > 1:
        both = heapq.heappop(heap) + heapq.heappop(heap)
        total += both
        heapq.heappush(heap, both)
    return total

print(bits_needed("aaabbc"))
`,
    tests: py`
test('bits_needed("aaabbc") gives 9', lambda: assert_equal(bits_needed("aaabbc"), 9))
test('bits_needed("") gives 0', lambda: assert_equal(bits_needed(""), 0))
test('bits_needed("zzz") gives 3', lambda: assert_equal(bits_needed("zzz"), 3))
test('bits_needed("abcd") gives 8', lambda: assert_equal(bits_needed("abcd"), 8))
test('bits_needed("abracadabra") gives 23', lambda: assert_equal(bits_needed("abracadabra"), 23))
`
  }
});
