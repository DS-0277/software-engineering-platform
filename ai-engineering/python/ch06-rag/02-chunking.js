/* Python version of lessons/ch06-rag/02-chunking.js: the code, and the words that differ. */
window.PY_LESSON('chunking', {
  examples: [
    py`
others = [{"id": d["id"], "text": d["text"]} for d in AI.docs if d["id"] != "RET-05"]
bare = {"id": "CHUNK", "text": "You have 45 days from the day it arrives."}
with_path = {"id": "CHUNK", "text": "Returns in Ireland › Sending items back: " + bare["text"]}

question = "How long do I have to return an item in Ireland?"
for name, chunk in [("As it was cut", bare), ("With its heading path", with_path)]:
    ranked = AI.vector_search([chunk, *others], question)
    place = [r["id"] for r in ranked].index("CHUNK")
    print(f"{name}: place {place + 1} of {len(ranked)}, score {ranked[place]['score']}")
`
  ],
  tasks: {
    'ck-split': {
      instructions: `<p>Write <code>chunk_words(text, size, overlap)</code>. Split the text into words on whitespace (ignore empty strings). Return a list of chunk strings (words joined by single spaces). Each chunk has at most <code>size</code> words; each new chunk starts <code>size - overlap</code> words after the previous start. Stop once a chunk reaches the last word. Raise a <code>ValueError</code> if <code>overlap &gt;= size</code> or <code>size &lt; 1</code>. Empty text gives <code>[]</code>.</p>`,
      hint: "Loop with range(0, len(words), size - overlap); break once start + size reaches the end.",
      starter: py`
def chunk_words(text, size, overlap):
    pass
`,
      solution: py`
def chunk_words(text, size, overlap):
    if size < 1 or overlap >= size:
        raise ValueError("need size >= 1 and overlap < size")
    words = text.split()
    chunks = []
    for start in range(0, len(words), size - overlap):
        chunks.append(" ".join(words[start:start + size]))
        if start + size >= len(words):
            break
    return chunks
`,
      demo: py`print(chunk_words("one two three four five six seven", 3, 1))`,
      tests: py`
@test("overlapping chunks")
def _(): assert_equal(chunk_words("one two three four five six seven", 3, 1), ["one two three", "three four five", "five six seven"])
@test("no overlap")
def _(): assert_equal(chunk_words("a b c d e", 2, 0), ["a b", "c d", "e"])
@test("stops at the end without a tiny tail")
def _(): assert_equal(chunk_words("a b c d", 3, 1), ["a b c", "c d"])
@test("text shorter than size")
def _(): assert_equal(chunk_words("  hello   world ", 5, 2), ["hello world"])
@test("empty text")
def _(): assert_equal(chunk_words("   ", 5, 1), [])
@test("bad overlap raises")
def _(): assert_raises(ValueError, chunk_words, "a b", 2, 2); assert_raises(ValueError, chunk_words, "a b", 0, 0)
`
    },
    'ck-project': {
      instructions: `<p>Write <code>chunk_document(doc, max_words=60)</code>. <code>doc</code> is <code>{"id": ..., "title": ..., "body": ...}</code>, where <code>body</code> uses Markdown: lines starting <code>## </code> are section headings, and paragraphs are separated by blank lines. Text before the first heading belongs to a section with heading <code>""</code>.</p>
        <ul>
          <li>Within each section, group consecutive paragraphs into one chunk while their total word count stays ≤ <code>max_words</code>. A single paragraph longer than <code>max_words</code> becomes several chunks of <code>max_words</code> words (no overlap).</li>
          <li>Each chunk is <code>{"id": ..., "heading": ..., "text": ...}</code>: id is <code>f"{doc['id']}#{n}"</code> counting from 0 across the document; text is <code>title + " › " + heading + ": "</code> followed by the paragraph words joined by single spaces (use <code>title + ": "</code> when the heading is empty).</li>
          <li>Skip sections with no text.</li>
        </ul>`,
      hint: "First split into sections of paragraphs, then group paragraphs by word count.",
      starter: py`
def chunk_document(doc, max_words=60):
    pass
`,
      solution: py`
import re

def read_sections(body):
    sections = [("", [])]
    for block in re.split(r"\n\s*\n", body):
        lines = []
        for line in block.split("\n"):
            if line.startswith("## "):
                sections.append((line[3:].strip(), []))
            elif line.strip():
                lines.append(line.strip())
        if lines:
            sections[-1][1].append(" ".join(lines).split())   # one paragraph, as words
    return sections

def chunk_document(doc, max_words=60):
    chunks = []

    def emit(heading, words):
        path = f"{doc['title']} › {heading}" if heading else doc["title"]
        chunks.append({"id": f"{doc['id']}#{len(chunks)}", "heading": heading, "text": f"{path}: {' '.join(words)}"})

    for heading, paragraphs in read_sections(doc["body"]):
        group = []
        for words in paragraphs:
            if group and len(group) + len(words) > max_words:
                emit(heading, group)
                group = []
            if len(words) > max_words:
                for i in range(0, len(words), max_words):
                    emit(heading, words[i:i + max_words])
            else:
                group += words
        if group:
            emit(heading, group)
    return chunks
`,
      demo: py`
doc = {"id": "returns", "title": "Returns policy", "body": """We want you to love your furniture.

## Time limits

You have 30 days.

In Ireland you have 45 days.

## Exceptions

Mattresses with the seal removed cannot be returned."""}
print(chunk_document(doc, max_words=8))
`,
      tests: py`
doc = {"id": "returns", "title": "Returns policy", "body": """We want you to love your furniture.

## Time limits

You have 30 days.

In Ireland you have 45 days.

## Exceptions

Mattresses with the seal removed cannot be returned."""}
@test("one chunk per small section")
def _(): assert_equal([c["heading"] for c in chunk_document(doc)], ["", "Time limits", "Exceptions"])
@test("heading path is prepended")
def _(): assert_equal(chunk_document(doc)[1]["text"], "Returns policy › Time limits: You have 30 days. In Ireland you have 45 days.")
@test("no heading uses the title only")
def _(): assert_equal(chunk_document(doc)[0]["text"], "Returns policy: We want you to love your furniture.")
@test("ids count across the document")
def _(): assert_equal([c["id"] for c in chunk_document(doc)], ["returns#0", "returns#1", "returns#2"])
@test("paragraphs split into groups by max_words")
def _(): assert_equal([c["text"] for c in chunk_document(doc, max_words=8) if c["heading"] == "Time limits"], ["Returns policy › Time limits: You have 30 days.", "Returns policy › Time limits: In Ireland you have 45 days."])
@test("a long paragraph is cut")
def _(): assert_equal([c["text"] for c in chunk_document({"id": "x", "title": "T", "body": "## H\n\none two three four five"}, max_words=2)], ["T › H: one two", "T › H: three four", "T › H: five"])
@test("empty sections are skipped")
def _(): assert_equal([c["heading"] for c in chunk_document({"id": "y", "title": "T", "body": "## Empty\n\n## Full\n\nHello there."})], ["Full"])
`
    }
  }
});
