window.LESSONS.push({
  id: 'web-formats',
  title: 'Web Data Formats',
  summary: 'The formats data arrives in from the web, all with the standard library: URLs and query strings with urllib.parse, JSON Lines, base64 and checksums, XML with ElementTree, and safe HTML escaping.',
  sections: [
    {
      heading: 'Taking a URL apart',
      html: `
        <p>A URL has named parts: <b>scheme</b>, <b>host</b> (netloc), <b>path</b>, <b>query</b> and <b>fragment</b>. Never cut URLs up with <code>split("/")</code>: use <code>urllib.parse</code>.</p>
        <ul>
          <li><code>urlsplit(url)</code> returns the parts as a named tuple.</li>
          <li><code>parse_qs(query)</code> turns <code>"a=1&amp;b=2&amp;b=3"</code> into <code>{"a": ["1"], "b": ["2", "3"]}</code> (lists, because a key can repeat). <code>parse_qsl</code> gives pairs.</li>
          <li><code>urljoin(base, link)</code> resolves a relative link the way a browser does.</li>
        </ul>
        <p>Edit the URL below to see how Python splits it.</p>`,
      examples: [
        {
          code: py`from urllib.parse import urlsplit, parse_qs, urljoin

url = "https://shop.example.com:8443/search/books?q=python+course&page=2&tag=new&tag=sale#results"
parts = urlsplit(url)
print(parts.scheme, parts.hostname, parts.port)
print(parts.path, parts.fragment)
print(parse_qs(parts.query))

base = "https://example.com/docs/guide/intro.html"
for link in ["setup.html", "../api/", "/about", "https://other.org/x"]:
    print(f"{link:22} -> {urljoin(base, link)}")`
        }
      ]
    },
    {
      heading: 'Building URLs safely',
      html: `
        <p>Spaces, <code>&amp;</code>, <code>?</code> and non-ASCII letters must be <b>percent-encoded</b> before they go into a URL, or the URL means something else. <code>urlencode(dict)</code> builds a query string, <code>quote</code> encodes one piece of a path, and <code>unquote</code> reverses it.</p>`,
      examples: [
        {
          code: py`from urllib.parse import urlencode, quote, unquote, urlunsplit

params = {"q": "fish & chips", "city": "São Paulo", "page": 1}
query = urlencode(params)
print(query)

path = "/files/" + quote("my report (final).pdf")
print(path, "->", unquote(path))

print(urlunsplit(("https", "api.example.com", path, query, "")))`
        }
      ]
    },
    {
      heading: 'JSON Lines: one record per line',
      html: `
        <p>Logs, exports and data dumps often use <b>JSON Lines</b> (<code>.jsonl</code>): one complete JSON object per line. Unlike one big JSON array, you can append to it and stream it line by line without loading everything. Read it with a loop and <code>json.loads</code>; write it with <code>json.dumps</code> plus a newline.</p>`,
      examples: [
        {
          code: py`import json

events = [{"user": "ana", "action": "login"}, {"user": "bo", "action": "buy", "amount": 12.5}]
with open("events.jsonl", "w", encoding="utf-8") as f:
    for e in events:
        f.write(json.dumps(e) + "\n")

with open("events.jsonl", "a", encoding="utf-8") as f:     # appending is easy
    f.write(json.dumps({"user": "ana", "action": "logout"}) + "\n")

with open("events.jsonl", encoding="utf-8") as f:
    for n, line in enumerate(f, start=1):
        if line.strip():
            record = json.loads(line)
            print(n, record["user"], record["action"])`
        }
      ]
    },
    {
      heading: 'base64 and checksums',
      html: `
        <p>Some channels (JSON, email, URLs) can only carry text. <b>base64</b> packs any bytes into 64 safe characters, about a third bigger. It is an <b>encoding, not encryption</b>: anyone can decode it. <code>urlsafe_b64encode</code> swaps <code>+</code> and <code>/</code> for URL-safe characters.</p>
        <p>A <b>checksum</b> from <code>hashlib</code> proves a download was not damaged or changed: the same bytes always give the same SHA-256 digest, and a single changed byte gives a completely different one.</p>`,
      examples: [
        {
          code: py`import base64, hashlib

data = "héllo 👋".encode("utf-8")
packed = base64.b64encode(data)
print(packed, "->", base64.b64decode(packed).decode("utf-8"))
print(base64.urlsafe_b64encode(b"\xfb\xff\xfe"))

print(hashlib.sha256(b"the file contents").hexdigest())
print(hashlib.sha256(b"the file content!").hexdigest())`
        }
      ]
    },
    {
      heading: 'XML with ElementTree',
      html: `
        <p>Older APIs, RSS feeds, office files and SVG images are <b>XML</b>: nested elements with attributes and text. <code>xml.etree.ElementTree</code> parses it into a tree of elements:</p>
        <ul>
          <li><code>ET.fromstring(text)</code> parses; <code>elem.tag</code>, <code>elem.attrib</code>, <code>elem.text</code> read an element.</li>
          <li><code>findall("item")</code> finds direct children; <code>iter("item")</code> or <code>findall(".//item")</code> searches the whole tree.</li>
          <li><code>findtext("title", default="")</code> reads a child's text safely.</li>
        </ul>`,
      examples: [
        {
          code: py`import xml.etree.ElementTree as ET

feed = """<rss><channel>
  <title>Python News</title>
  <item id="1"><title>3.14 released</title><category>release</category></item>
  <item id="2"><title>Typing tips</title><category>howto</category><category>typing</category></item>
</channel></rss>"""

root = ET.fromstring(feed)
print(root.findtext("channel/title"))
for item in root.iter("item"):
    cats = [c.text for c in item.findall("category")]
    print(item.get("id"), item.findtext("title"), cats)

new = ET.Element("item", id="3")
ET.SubElement(new, "title").text = "Fish & chips"
print(ET.tostring(new, encoding="unicode"))      # & is escaped for you`
        }
      ],
      tip: 'Never parse XML from untrusted sources with ElementTree in production: specially built files can use huge amounts of memory. The defusedxml package is the safe drop-in.'
    },
    {
      heading: 'Escaping HTML',
      html: `
        <p>Putting user text into HTML without escaping lets someone inject a <code>&lt;script&gt;</code>. <code>html.escape</code> turns <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code> and quotes into entities that display as text; <code>html.unescape</code> turns entities such as <code>&amp;eacute;</code> back into characters.</p>`,
      examples: [
        {
          code: py`import html

comment = '<script>alert("hi")</script> Tom & Jerry'
safe = html.escape(comment)
print(safe)
print(f"<p>{safe}</p>")
print(html.unescape("Caf&eacute; &lt;3 &#128512;"))`
        }
      ]
    }
  ],
  mistakes: [
    'Splitting URLs by hand instead of using <code>urlsplit</code> and <code>parse_qs</code>.',
    'Gluing user input into a URL without <code>urlencode</code> or <code>quote</code>.',
    'Treating base64 as encryption. It hides nothing.',
    'Forgetting that <code>parse_qs</code> values are lists.',
    'Inserting user text into HTML without <code>html.escape</code>.'
  ],
  recap: [
    '<code>urllib.parse</code>: <code>urlsplit</code>, <code>parse_qs</code>, <code>urljoin</code>, <code>urlencode</code>, <code>quote</code>.',
    'JSON Lines: one JSON object per line; easy to append and stream.',
    'base64 makes bytes text-safe; <code>hashlib.sha256</code> checks integrity.',
    'ElementTree: <code>fromstring</code>, <code>iter</code>, <code>findall</code>, <code>findtext</code>, <code>get</code>.',
    '<code>html.escape</code> before putting text into HTML.'
  ],
  exercises: [
    {
      id: 'wf-utm',
      title: 'Clean tracking links',
      instructions: `<p>Marketing links are full of tracking parameters. Write <code>clean_url(url)</code> that removes every query parameter whose name starts with <code>utm_</code>, plus <code>fbclid</code> and <code>gclid</code>, keeps the others in their original order (repeated keys included), and drops the fragment. If no query is left, there should be no <code>?</code>.</p>`,
      starter: py`from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

def clean_url(url):
    return url`,
      hint: 'p = urlsplit(url); pairs = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if ...]; return urlunsplit((p.scheme, p.netloc, p.path, urlencode(pairs), "")).',
      solution: py`from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode

DROP = {"fbclid", "gclid"}

def clean_url(url):
    p = urlsplit(url)
    pairs = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True)
             if not k.startswith("utm_") and k not in DROP]
    return urlunsplit((p.scheme, p.netloc, p.path, urlencode(pairs), ""))`,
      tests: py`
test('removes tracking', lambda: assert_equal(clean_url("https://x.com/a?id=5&utm_source=mail&utm_medium=web&ref=home#top"), "https://x.com/a?id=5&ref=home"))
test('nothing left', lambda: assert_equal(clean_url("https://x.com/p?utm_campaign=sale&fbclid=abc"), "https://x.com/p"))
test('repeated keys', lambda: assert_equal(clean_url("https://x.com/s?tag=a&gclid=1&tag=b"), "https://x.com/s?tag=a&tag=b"))
test('re-encodes', lambda: assert_equal(clean_url("https://x.com/s?q=fish+%26+chips&utm_x=1"), "https://x.com/s?q=fish+%26+chips"))
test('no query at all', lambda: assert_equal(clean_url("https://x.com/"), "https://x.com/"))
`
    },
    {
      id: 'wf-xml',
      title: 'Read an XML price list',
      instructions: `<p>Write <code>parse_catalog(xml_text)</code> for XML like the example below. Return a list of dicts <code>{"sku": ..., "name": ..., "price": float, "tags": [...]}</code> for every <code>product</code>, wherever it is nested. The sku is an attribute. A product with no <code>price</code> element, or a price that is not a number, is skipped. Products without tags get an empty list.</p>
        <pre>&lt;catalog&gt;&lt;section name="input"&gt;
  &lt;product sku="K1"&gt;&lt;name&gt;Keyboard&lt;/name&gt;&lt;price&gt;45.00&lt;/price&gt;&lt;tag&gt;usb&lt;/tag&gt;&lt;/product&gt;
&lt;/section&gt;&lt;/catalog&gt;</pre>`,
      starter: py`import xml.etree.ElementTree as ET

def parse_catalog(xml_text):
    return []`,
      hint: 'for p in ET.fromstring(xml_text).iter("product"): try float(p.findtext("price")) (findtext returns None if missing, and float(None) raises TypeError).',
      solution: py`import xml.etree.ElementTree as ET

def parse_catalog(xml_text):
    out = []
    for p in ET.fromstring(xml_text).iter("product"):
        try:
            price = float(p.findtext("price"))
        except (TypeError, ValueError):
            continue
        out.append({
            "sku": p.get("sku"),
            "name": p.findtext("name", default="").strip(),
            "price": price,
            "tags": [t.text for t in p.findall("tag")],
        })
    return out`,
      tests: py`
X = """<catalog>
<section name="input">
  <product sku="K1"><name>Keyboard</name><price>45.00</price><tag>usb</tag><tag>wired</tag></product>
  <product sku="M1"><name> Mouse </name><price>19.5</price></product>
</section>
<section name="screens"><group>
  <product sku="S1"><name>Monitor</name><price>call us</price></product>
  <product sku="S2"><name>Big monitor</name></product>
  <product sku="S3"><name>Small monitor</name><price>99</price><tag>hd</tag></product>
</group></section>
</catalog>"""
r = parse_catalog(X)
test('count', lambda: assert_equal([p["sku"] for p in r], ["K1", "M1", "S3"]))
test('first', lambda: assert_equal(r[0], {"sku": "K1", "name": "Keyboard", "price": 45.0, "tags": ["usb", "wired"]}))
test('no tags, trimmed name', lambda: assert_equal(r[1], {"sku": "M1", "name": "Mouse", "price": 19.5, "tags": []}))
test('nested deeply', lambda: assert_equal(r[2]["price"], 99.0))
`
    }
  ],
  quiz: [
    { q: 'What does <code>parse_qs("a=1&amp;a=2")</code> return?', options: ['{"a": "2"}', '{"a": ["1", "2"]}', '[("a", "1"), ("a", "2")]', '{"a": 1}'], answer: 1, explain: 'Values are lists, because keys can repeat.' },
    { q: 'What does <code>urljoin("https://x.com/docs/a.html", "b.html")</code> give?', options: ['https://x.com/b.html', 'https://x.com/docs/b.html', 'https://x.com/docs/a.html/b.html', 'b.html'], answer: 1, explain: 'A relative link replaces the last part of the path, like in a browser.' },
    { q: 'Is base64 a safe way to hide a password?', options: ['Yes', 'No, anyone can decode it', 'Only url-safe base64', 'Only with a checksum'], answer: 1, explain: 'It is an encoding, not encryption.' },
    { q: 'Why use JSON Lines instead of one big JSON array for logs?', options: ['It is smaller', 'You can append records and read them one line at a time', 'It supports comments', 'It is faster to type'], answer: 1, explain: 'Each line is a complete record.' },
    { q: 'Which finds <code>item</code> elements at any depth?', options: ['root.find("item")', 'root.findall("item")', 'root.iter("item")', 'root.get("item")'], answer: 2, explain: 'iter walks the whole tree; findall("item") only looks at direct children.' }
  ],
  project: {
    id: 'wf-project',
    title: 'Project: A feed digest',
    instructions: `<p>Write <code>digest(feed_xml, base_url, seen_path)</code> for an RSS-style feed (items with <code>title</code>, <code>link</code>, <code>category</code> elements and an <code>id</code> attribute):</p>
      <ul>
        <li>Links may be relative: resolve them with <code>urljoin(base_url, link)</code> and remove any <code>utm_</code> query parameters (other parameters stay, fragment dropped).</li>
        <li><code>seen_path</code> is a JSON Lines file of items already sent, one <code>{"id": ...}</code> per line. It may not exist yet. Skip items whose id is in it.</li>
        <li>Return an HTML string: <code>&lt;ul&gt;</code> then one <code>&lt;li&gt;&lt;a href="LINK"&gt;TITLE&lt;/a&gt; [CATEGORY]&lt;/li&gt;</code> per new item, in feed order, then <code>&lt;/ul&gt;</code>, all on one line. Escape the title, link and category with <code>html.escape</code>. Use <code>[]</code> if an item has no category.</li>
        <li>Append each new item's id to <code>seen_path</code>, so running it again returns an empty list <code>&lt;ul&gt;&lt;/ul&gt;</code>.</li>
      </ul>`,
    starter: py`import json, html, os
import xml.etree.ElementTree as ET
from urllib.parse import urljoin, urlsplit, urlunsplit, parse_qsl, urlencode

def digest(feed_xml, base_url, seen_path):
    return ""`,
    hint: 'Load seen ids with a loop over the file (if os.path.exists). For each item: link = clean(urljoin(base_url, item.findtext("link", ""))). Build parts in a list and "".join them. Open the seen file with "a" to append.',
    solution: py`import json, html, os
import xml.etree.ElementTree as ET
from urllib.parse import urljoin, urlsplit, urlunsplit, parse_qsl, urlencode

def clean_link(url):
    p = urlsplit(url)
    pairs = [(k, v) for k, v in parse_qsl(p.query, keep_blank_values=True) if not k.startswith("utm_")]
    return urlunsplit((p.scheme, p.netloc, p.path, urlencode(pairs), ""))

def load_seen(path):
    seen = set()
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    seen.add(json.loads(line)["id"])
    return seen

def digest(feed_xml, base_url, seen_path):
    seen = load_seen(seen_path)
    parts, new_ids = ["<ul>"], []
    for item in ET.fromstring(feed_xml).iter("item"):
        item_id = item.get("id")
        if item_id in seen:
            continue
        link = clean_link(urljoin(base_url, item.findtext("link", default="").strip()))
        title = item.findtext("title", default="").strip()
        cat = item.findtext("category", default="").strip()
        parts.append(f'<li><a href="{html.escape(link)}">{html.escape(title)}</a> [{html.escape(cat)}]</li>')
        new_ids.append(item_id)
    parts.append("</ul>")
    with open(seen_path, "a", encoding="utf-8") as f:
        for i in new_ids:
            f.write(json.dumps({"id": i}) + "\n")
    return "".join(parts)`,
    files: { 'seen.jsonl': '{"id": "a1"}\n' },
    tests: py`
FEED = """<rss><channel>
<item id="a1"><title>Old news</title><link>/old</link></item>
<item id="a2"><title>Fish &amp; chips &lt;3</title><link>posts/fish?utm_source=rss&amp;page=2#top</link><category>food</category></item>
<item id="a3"><title>Elsewhere</title><link>https://other.org/x?y=1&amp;z=2</link></item>
</channel></rss>"""
def first_run():
    out = digest(FEED, "https://blog.example.com/en/", "seen.jsonl")
    assert_equal(out, '<ul><li><a href="https://blog.example.com/en/posts/fish?page=2">Fish &amp; chips &lt;3</a> [food]</li>'
                      '<li><a href="https://other.org/x?y=1&amp;z=2">Elsewhere</a> []</li></ul>')
    assert_equal(digest(FEED, "https://blog.example.com/en/", "seen.jsonl"), "<ul></ul>")
    with open("seen.jsonl", encoding="utf-8") as f:
        assert_equal([json.loads(l)["id"] for l in f if l.strip()], ["a1", "a2", "a3"])
test('digest, then nothing new', first_run)
def fresh_file():
    out = digest(FEED, "https://blog.example.com/en/", "new-seen.jsonl")
    assert_true(out.count("<li>") == 3, "With no seen file, all three items are new.")
test('seen file does not exist yet', fresh_file)
`
  }
});
