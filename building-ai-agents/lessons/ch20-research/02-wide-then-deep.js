window.LESSONS.push({
  id: 'wide-then-deep',
  title: 'Wide, then deep',
  summary: 'Searching broadly, then following the best trail.',
  sections: [
    {
      heading: 'Like a person who\'s good at it',
      html: `
<p>Inexperienced people (and agents) type in a very long, precise query, read the first result to the end, and believe it. Experienced ones do it differently:</p>
<ol><li><b>Wide</b>: three to five <b>short</b> queries with different words. Only look over the titles and first lines</li><li><b>Look round</b>: what is there at all? Which words do the experts use? (Perhaps "chain wear" instead of "lasts long")</li><li><b>Deep</b>: read the two or three best ones properly</li><li><b>Follow the trail</b>: who does this page quote? Go <b>there</b>. The original is nearly always better than the one that retells it</li><li><b>Ask yourself</b>: what's still open? Then back to 1</li></ol>
<p>Look at who says "three times": the maker. The blog only copies it from there. Those aren't two sources, it's <b>one</b>. The test they both could have looked at says something else: 5,100 against 3,200 km, so 1.6 times.</p>
`,
      examples: [
        { caption: 'A small web, a small agent', code: `from collections import Counter

WEB = {
    "velo-direct/everchain": ("EverChain lasts three times as long! Our best chain. Order now.", ["lab/test-2026"]),
    "lab/test-2026": ("Chain wear test 2026: EverChain 5,100 km, CH-11 3,200 km on dry roads, load 80 kg.", []),
    "blog/best-chains": ("The best chains: EverChain is super, it lasts three times as long, says the maker.", ["velo-direct/everchain"]),
    "forum/salt": ("In winter with salt, my EverChain was finished after 2,900 km. Chain wear is a matter of care.", []),
    "news/city-race": ("The city race was won on a Sunday.", []),
    "lab/test-2019": ("Chain wear test 2019: CH-10 2,400 km.", []),
}

def search(words, n=3):
    hits = {url: sum(w in text.lower() for w in words.lower().split()) for url, (text, _) in WEB.items()}
    return [u for u, h in sorted(hits.items(), key=lambda x: (-x[1], x[0])) if h][:n]

# wide: short queries, only look at the titles
wide = Counter(u for q in ("everchain lasts", "chain wear", "chain winter salt", "chain test") for u in search(q))
print("wide:", dict(wide))

# deep: read the best ones, and follow what they quote
read, queue = [], [u for u, _ in wide.most_common(3)]
while queue and len(read) < 5:
    url = queue.pop(0)
    if url not in read:
        read.append(url)
        queue += [link for link in WEB[url][1] if link not in read]
for url in read:
    print("deep:", url, "|", WEB[url][0][:75])` }
      ]
    },
    {
      heading: 'Three tricks for the tool',
      html: `
<ul><li><b>Search gives titles, reading is a tool of its own.</b> Otherwise 20 pages land on the desk with every search</li><li><b>Remember what's been read.</b> Otherwise the agent reads the same page three times</li><li><b>Notes instead of pages</b>: after each page, three lines with the source, then the page goes out of the context (Lesson 7.4)</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'wide-then-deep-1',
      title: 'Who copied from whom?',
      instructions: `<p>Write <code>origins(links, url)</code>. <code>links</code> is a dictionary from page to the list of pages it quotes. Give back the sorted list of the pages where the trail ends: those that can be reached from <code>url</code> and quote nobody themselves (or whose links aren't known). If <code>url</code> quotes nobody, it's its own origin. Pages can quote each other in a circle: that mustn't loop for ever, and pages in a circle without a way out have no origin.</p>`,
      starter: `def origins(links, url):
    return [url]

print(origins({"blog": ["maker"], "maker": ["test"], "test": []}, "blog"))
`,
      hint: 'Walk with a list and a set of the pages already seen. A page without links is an origin.',
      solution: `def origins(links, url):
    seen, todo, ends = set(), [url], set()
    while todo:
        page = todo.pop()
        if page in seen:
            continue
        seen.add(page)
        if links.get(page):
            todo += links[page]
        else:
            ends.add(page)
    return sorted(ends)

print(origins({"blog": ["maker"], "maker": ["test"], "test": []}, "blog"))
`,
      tests: `L = {"blog": ["maker"], "maker": ["test"], "test": [], "news": ["blog", "study"], "a": ["b"], "b": ["a"]}
test("To the end of the trail", lambda: assert_equal(origins(L, "blog"), ["test"]))
test("Two trails", lambda: assert_equal(origins(L, "news"), ["study", "test"]))
test("Its own origin", lambda: assert_equal(origins(L, "test"), ["test"]))
test("They only quote each other", lambda: assert_equal(origins(L, "a"), []))
`
    }
  ],
  quiz: [
    { q: 'How do you begin searching?', options: ['With one long and precise query that contains everything you want to know', 'With several short ones, and only look over the results', 'With the first result'], answer: 1, explain: 'First wide, then deep.' },
    { q: 'Two pages say "three times as long". One of them quotes the other. How many sources are those?', options: ['One', 'Two', 'Three'], answer: 0, explain: 'Go to where the trail ends.' },
    { q: 'Why isn\'t a page simply left in the context after reading?', options: ['Because of copyright: pages may be read, but may not be kept', 'It would be impolite', 'Three lines of notes with the source are enough, and there\'s room for the next page'], answer: 2, explain: 'Lesson 7.4, clearing results.' }
  ],
  project:
  {
    id: 'wide-then-deep-p',
    title: 'Search for real',
    instructions: `<p>Take your question from the last lesson and really do it, 15 minutes.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Your three short queries', placeholder: '...', rows: 4 }, { label: '2. Which better word did you learn on the way?', placeholder: '...', rows: 4 }, { label: '3. A page that only copied, and where from', placeholder: '...', rows: 4 }, { label: '4. The original', placeholder: '...', rows: 4 }],
    checklist: ['I found at least one original source'],
    model: `<p><b>1:</b> "rain amount summer", "shed roof water litres", "rain barrel cost".</p>
<p><b>2:</b> "roof area times rainfall".</p>
<p><b>3:</b> a garden blog with "600 litres a week", from an advertisement for barrels.</p>
<p><b>4:</b> the weather service's table for our station.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
