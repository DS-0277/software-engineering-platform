/* Python version of lessons/ch06-rag/07-law-library.js: the code, and the words that differ. */
window.PY_LESSON('law-library', {
  text: [
    ["<code>AI.lawSearch</code>", "<code>AI.law_search</code>"]
  ],
  examples: [
    py`
def in_force(articles, date):
    return [a for a in articles if a["from"] <= date and (a["to"] is None or date <= a["to"])]

question = "How much deposit can my landlord ask for?"
print("No date filter:", AI.law_search(AI.laws, question, 2))

for date in ["2025-06-01", "2026-12-01"]:
    library = in_force(AI.laws, date)
    best = AI.law_search(library, question, 1)[0]
    print(date, "→", next(a["text"] for a in library if a["id"] == best["id"]))
`,
    py`
TODAY = "2026-12-28"
library = [a for a in AI.laws if a["from"] <= TODAY and (a["to"] is None or TODAY <= a["to"])]
titles = {a["id"]: a["title"] for a in library}

for q in ["I was fired without notice. What am I owed?", "How long can probation last?", "What does Article 9 of the Tenancies Act say?", "Can I get a divorce?"]:
    print(q)
    for hit in AI.law_search(library, q, 3):
        print(f"    {hit['score']:.2f} {hit['id']} {titles[hit['id']]}")
`
  ],
  tasks: {
    'll-parse': {
      instructions: `<p>Write <code>parse_law(text)</code> for the file format shown in the lesson. Go through the lines and return one dict per article heading:</p>
          <ul>
            <li><code>id</code>: the code, a dash and the article number, like <code>"TEN-7"</code></li>
            <li><code>law</code>: the text after <code># </code></li>
            <li><code>title</code>: the text after <code>Article 7. </code></li>
            <li><code>from</code> and <code>to</code>: the dates in the <code>[in force …]</code> line. <code>to</code> is <code>None</code> if there is only one date.</li>
            <li><code>text</code>: the lines that follow, joined with a space</li>
          </ul>
          <p>Lines starting <code>## </code> are part headings: skip them. Blank lines are skipped too. If an article number appears twice, return both versions.</p>`,
      hint: "Keep a variable for the current article. A heading line starts a new one; a dates line and plain lines add to it. re.findall(r\"\\d{4}-\\d{2}-\\d{2}\", line) finds the dates.",
      starter: py`
import re

def parse_law(text):
    articles = []
    for line in text.splitlines():
        # "# ..." is the law's name, "code: ..." its code, "Article 7. ..." starts a new article
        pass
    return articles
`,
      solution: py`
import re

def parse_law(text):
    articles = []
    law, code, current = "", "", None
    for line in text.splitlines():
        if line.startswith("## ") or not line.strip():
            continue
        if line.startswith("# "):
            law = line[2:]
        elif line.startswith("code: "):
            code = line[6:].strip()
        elif m := re.match(r"Article (\d+)\. (.+)$", line):
            current = {"id": f"{code}-{m[1]}", "law": law, "title": m[2], "from": "", "to": None, "text": ""}
            articles.append(current)
        elif current and line.startswith("[in force"):
            dates = re.findall(r"\d{4}-\d{2}-\d{2}", line)
            current["from"] = dates[0]
            current["to"] = dates[1] if len(dates) > 1 else None
        elif current:
            current["text"] = f"{current['text']} {line.strip()}".strip()
    return articles
`,
      demo: py`
for article in parse_law(AI.law_files["tenancies.md"])[:3]:
    print(article)
`,
      tests: py`
tiny = "# Library Act 2020\ncode: LIB\n\n## Part 1: Loans\n\nArticle 3. Loan period\n[in force 2020-05-01]\nA book may be kept for 21 days.\nA film may be kept for 7 days.\n\nArticle 12. Fines\n[in force 2020-05-01 to 2023-12-31; repealed]\nA late book costs 10 cents a day."
@test("one article, all fields, text joined")
def _(): assert_equal(parse_law(tiny)[0], {"id": "LIB-3", "law": "Library Act 2020", "title": "Loan period", "from": "2020-05-01", "to": None, "text": "A book may be kept for 21 days. A film may be kept for 7 days."})
@test("an end date is kept")
def _(): assert_equal(parse_law(tiny)[1]["to"], "2023-12-31")
@test("two-digit article numbers")
def _(): assert_equal(parse_law(tiny)[1]["id"], "LIB-12")
@test("both versions of Article 7 are returned")
def _(): assert_equal([a["from"] for a in parse_law(AI.law_files["tenancies.md"]) if a["id"] == "TEN-7"], ["2020-01-01", "2026-01-01"])
@test("part headings do not leak into the text")
def _(): found = parse_law(AI.law_files["employment.md"]); assert_true(found and all("Part" not in a["text"] for a in found), "a part heading is inside an article")
@test("every article in all three files")
def _(): assert_equal(sum(len(parse_law(t)) for t in AI.law_files.values()), 25)
`
    },
    'll-status': {
      instructions: `<p>Write <code>version_on(articles, id, date)</code>. Return <code>{"status": ..., "article": ...}</code>:</p>
          <ul>
            <li><code>"in force"</code> with the version that applied on that date (start and end days both count),</li>
            <li><code>"not yet in force"</code> with <code>article: None</code> if the earliest version starts after the date,</li>
            <li><code>"no longer in force"</code> with the version that ended most recently, if every version that had started has ended,</li>
            <li><code>"unknown"</code> with <code>article: None</code> if there is no such id.</li>
          </ul>`,
      hint: "Sort the versions by start date with sorted(..., key=...), keep those that have started, then look for one that has not ended.",
      starter: py`
def version_on(articles, id, date):
    pass
`,
      solution: py`
def version_on(articles, id, date):
    versions = sorted((a for a in articles if a["id"] == id), key=lambda a: a["from"])
    if not versions:
        return {"status": "unknown", "article": None}
    started = [a for a in versions if a["from"] <= date]
    if not started:
        return {"status": "not yet in force", "article": None}
    for a in started:
        if a["to"] is None or date <= a["to"]:
            return {"status": "in force", "article": a}
    return {"status": "no longer in force", "article": started[-1]}
`,
      demo: py`
print(version_on(AI.laws, "TEN-7", "2025-06-01"))
print(version_on(AI.laws, "TEN-17", "2026-12-01"))
`,
      tests: py`
@test("the old deposit limit in 2025")
def _(): r = version_on(AI.laws, "TEN-7", "2025-06-01"); assert_equal(r["status"], "in force"); assert_true("two months" in r["article"]["text"], r["article"]["text"])
@test("the last day still counts")
def _(): assert_equal(version_on(AI.laws, "TEN-7", "2025-12-31")["article"]["from"], "2020-01-01")
@test("the new limit from its first day")
def _(): assert_equal(version_on(AI.laws, "TEN-7", "2026-01-01")["article"]["from"], "2026-01-01")
@test("a repealed article")
def _(): r = version_on(AI.laws, "TEN-17", "2026-12-01"); assert_equal(r["status"], "no longer in force"); assert_equal(r["article"]["to"], "2024-06-30")
@test("before the law began")
def _(): assert_equal(version_on(AI.laws, "EMP-12", "2019-01-01"), {"status": "not yet in force", "article": None})
@test("an id that does not exist")
def _(): assert_equal(version_on(AI.laws, "TEN-99", "2026-12-01"), {"status": "unknown", "article": None})
`
    },
    'll-project': {
      instructions: `<p>Put the pieces together. Write <code>class Library</code>, created with <code>Library(articles)</code>, with three methods:</p>
<ol>
  <li><code>on(date)</code>: the article versions in force on that date.</li>
  <li><code>history(id)</code>: every version of an article, oldest first, as strings like <code>"2020-01-01 to 2025-12-31"</code>. Use <code>"2026-01-01 to today"</code> when there is no end date.</li>
  <li><code>search(question, date, k=3)</code>: search only what was in force on <code>date</code> with <code>AI.law_search</code>, drop hits scoring below <code>0.45</code>, and return the full article records with a <code>"score"</code> added, best first.</li>
</ol>
<p>You will use the same three steps in Lesson 6.8.</p>`,
      hint: "Write on(date) first, then call self.on(date) inside search. Copy the article into a new dict to add the score: {**article, \"score\": score}.",
      starter: py`
class Library:
    def __init__(self, articles):
        self.articles = articles

    def on(self, date):
        pass

    def history(self, id):
        pass

    def search(self, question, date, k=3):
        pass
`,
      solution: py`
class Library:
    def __init__(self, articles):
        self.articles = articles

    def on(self, date):
        return [a for a in self.articles if a["from"] <= date and (a["to"] is None or date <= a["to"])]

    def history(self, id):
        versions = sorted((a for a in self.articles if a["id"] == id), key=lambda a: a["from"])
        return [f"{a['from']} to {a['to'] or 'today'}" for a in versions]

    def search(self, question, date, k=3):
        live = {a["id"]: a for a in self.on(date)}
        hits = AI.law_search(list(live.values()), question, k)
        return [{**live[h["id"]], "score": h["score"]} for h in hits if h["score"] >= 0.45]
`,
      demo: py`
lib = Library(AI.laws)
print(lib.history("TEN-7"))
print(lib.search("How many days of holiday do I get each year?", "2026-12-01"))
`,
      tests: py`
lib = Library(AI.laws)
@test("on() keeps one version of each article")
def _(): ids = [a["id"] for a in lib.on("2026-12-01")]; assert_equal(len(ids), len(set(ids))); assert_equal(len(ids), 22)
@test("nothing was in force in 2010")
def _(): assert_equal(lib.on("2010-01-01"), [])
@test("history of an amended article")
def _(): assert_equal(lib.history("TEN-7"), ["2020-01-01 to 2025-12-31", "2026-01-01 to today"])
@test("history of a repealed article")
def _(): assert_equal(lib.history("TEN-17"), ["2020-01-01 to 2024-06-30"])
@test("today: 20 days of leave")
def _(): assert_true("20 working days" in lib.search("How many days of holiday do I get each year?", "2026-12-01")[0]["text"], "expected the new wording")
@test("in 2024: 15 days of leave")
def _(): assert_true("15 working days" in lib.search("How many days of holiday do I get each year?", "2024-03-01")[0]["text"], "expected the old wording")
@test("a repealed article is found only in its own time")
def _():
    q = "Can the tenant pay for urgent repairs and take the cost from the rent?"
    assert_equal(lib.search(q, "2023-01-01")[0]["id"], "TEN-17")
    assert_true(all(a["id"] != "TEN-17" for a in lib.search(q, "2026-12-01")), "TEN-17 was repealed in 2024")
@test("an uncovered question finds nothing")
def _(): assert_equal(lib.search("Can I get a divorce?", "2026-12-01"), [])
@test("results carry a score")
def _(): assert_true(lib.search("How long can probation last?", "2026-12-01")[0]["score"] > 0.45, "score too low")
`
    }
  }
});
