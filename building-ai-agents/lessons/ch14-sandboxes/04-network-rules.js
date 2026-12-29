window.LESSONS.push({
  id: 'network-rules',
  title: 'Network rules',
  summary: 'Allowed addresses and nothing else.',
  sections: [
    {
      heading: 'The quiet way out',
      html: `
<p>Imagine foreign code runs in a well-built room. It can't reach your files, there are no keys. But it can reach the internet. Then it can <b>send away</b> what's in the room: the customer's receipts, line by line, to any address. And it can <b>fetch</b> new programs.</p>
<p>So the network is the most important wall after the files. The rule is simple: <b>closed, except for a short list.</b></p>
`
    },
    {
      heading: 'What belongs on the list, and what doesn\'t',
      html: `
<ul><li>Only addresses that this job needs: <code>pypi.org</code> for packages, your own service</li><li><b>Exact names.</b> <code>*.example.com</code> is fine if all of that belongs to you. <code>*.storage-service.com</code> isn't: anybody can rent a corner there</li><li><b>Never your own inside</b>: <code>localhost</code>, <code>10.*</code>, <code>192.168.*</code>, and above all the address <code>169.254.169.254</code>, at which many cloud computers hand out their own keys</li><li><b>Look at the name lookups too</b>: even the question "what's the address of <code>secret-data-123.evil.example</code>?" carries something out</li></ul>
<p>Look at lines 2 and 3: both <b>contain</b> <code>pypi.org</code>, and lead somewhere else. Never check addresses with "contains". Take them apart and compare the name.</p>
`,
      examples: [
        { caption: 'A gatekeeper for addresses', code: `import ipaddress
from urllib.parse import urlsplit

ALLOWED = {"pypi.org", "api.northwheel.example"}

def may_go(url):
    parts = urlsplit(url)
    host = (parts.hostname or "").lower().rstrip(".")
    if parts.scheme != "https":
        return "refused: only https"
    try:
        ipaddress.ip_address(host)
        return "refused: names only, no numbers"
    except ValueError:
        pass
    return "ok" if host in ALLOWED else "refused: not on the list"

for url in ["https://pypi.org/simple/", "https://pypi.org.evil.example/", "https://pypi.org@evil.example/", "http://pypi.org/", "https://169.254.169.254/keys", "https://PYPI.org./x"]:
    print(f"{may_go(url):34} {url}")` }
      ],
      tip: 'The gatekeeper sits <b>outside</b> the room. A rule inside the room could be changed by the code that lives there.'
    }
  ],
  exercises: [
    {
      id: 'network-rules-1',
      title: 'Names with a star',
      instructions: `<p>Write <code>allowed(host, rules)</code>. <code>rules</code> is a list such as <code>["pypi.org", "*.spoke.example"]</code>. A rule without a star only fits exactly. <code>*.spoke.example</code> fits <code>api.spoke.example</code> and <code>a.b.spoke.example</code>, but not <code>spoke.example</code> itself and not <code>evilspoke.example</code>. Small and capital letters and a full stop at the end don't matter. <code>localhost</code> and names made up only of digits and full stops are always forbidden.</p>`,
      starter: `def allowed(host, rules):
    return any(r in host for r in rules)

print(allowed("api.spoke.example", ["*.spoke.example"]), allowed("evilspoke.example", ["*.spoke.example"]))
`,
      hint: 'For <code>*.spoke.example</code>, take the rule without the star, <code>.spoke.example</code>, and check with <code>endswith</code>.',
      solution: `import re

def allowed(host, rules):
    h = host.lower().rstrip(".")
    if h == "localhost" or re.fullmatch(r"[\\d.]+", h):
        return False
    return any(h.endswith(r[1:]) if r.startswith("*.") else h == r for r in (x.lower() for x in rules))

print(allowed("api.spoke.example", ["*.spoke.example"]), allowed("evilspoke.example", ["*.spoke.example"]))
`,
      tests: `L = ["pypi.org", "*.spoke.example"]
test("Exactly", lambda: assert_equal((allowed("pypi.org", L), allowed("PyPI.org.", L), allowed("files.pypi.org", L)), (True, True, False)))
test("With a star", lambda: assert_equal((allowed("api.spoke.example", L), allowed("a.b.spoke.example", L), allowed("spoke.example", L)), (True, True, False)))
test("Look-alikes", lambda: assert_equal((allowed("evilspoke.example", L), allowed("pypi.org.evil.example", L)), (False, False)))
test("Never inside", lambda: assert_equal((allowed("localhost", ["localhost"]), allowed("169.254.169.254", ["169.254.169.254"])), (False, False)))
`
    }
  ],
  quiz: [
    { q: 'Why is an open network dangerous in a room without keys?', options: ['It isn\'t', 'The code can send away the data it\'s working on', 'The room gets slower, because other programs use the same line as well'], answer: 1, explain: 'And fetch new programs.' },
    { q: '"The address contains pypi.org." Is that a good check?', options: ['Yes', 'Only on weekdays', 'No: <code>pypi.org.evil.example</code> contains it too'], answer: 2, explain: 'Take it apart and compare the name exactly.' },
    { q: 'Where does the gatekeeper sit?', options: ['Outside the room', 'In the program that\'s being checked', 'In the instructions'], answer: 0, explain: 'Otherwise the code could remove it.' }
  ],
  project:
  {
    id: 'network-rules-p',
    title: 'Your list',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which addresses does the code in your room need?', placeholder: '...', rows: 4 }, { label: '2. What could be sent out through each of them?', placeholder: '...', rows: 4 }, { label: '3. Who\'s allowed to extend the list?', placeholder: '...', rows: 4 }, { label: '4. What happens with a refused request?', placeholder: '...', rows: 4 }],
    checklist: ['The list is as short as possible'],
    model: `<p><b>1:</b> none for the statistics. For the frost warning: the weather service, but that's fetched by a fixed tool outside.</p>
<p><b>2:</b> the weather service only gets the place.</p>
<p><b>3:</b> Karin and I, with a reason.</p>
<p><b>4:</b> it's written down. Three in a row stop the run and send me a message.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
