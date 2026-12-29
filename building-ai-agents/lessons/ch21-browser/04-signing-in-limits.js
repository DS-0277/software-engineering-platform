window.LESSONS.push({
  id: 'signing-in-limits',
  title: 'Signing in and limits',
  summary: 'Accounts, site rules, steps kept for people.',
  sections: [
    {
      heading: 'A browser with your name on it',
      html: `
<p>As soon as an agent works in a browser in which <b>you</b> are signed in, it can do everything you can: read mail, buy, delete accounts. And it reads pages that strangers have written. You know this combination from Chapter 15: it's the most dangerous there is.</p>
<p>So:</p>
<ul><li><b>A browser profile of its own</b>, without your private accounts. Only the page it needs for this job</li><li><b>An account of its own</b> at the dealer, with a limit</li><li><b>You sign in</b>, not the agent. Passwords and codes never go into the context. The agent waits, you type, it goes on</li><li><b>A list of allowed addresses.</b> Velo Direct yes, the rest of the internet no (Lesson 14.4)</li></ul>
`
    },
    {
      heading: 'What does the website want?',
      html: `
<p>Not everything that's technically possible is all right:</p>
<ul><li><b>Terms of use</b>: some sites forbid programs. Read them, or ask. There's often an interface</li><li><b><code>robots.txt</code></b>: a file in which a website says what programs should stay out of. Keep to it</li><li><b>"I'm not a robot"</b>: that's exactly what this question is there for. The agent stops here and fetches a person. Getting round it isn't cleverness but a breach of the rules</li><li><b>Speed</b>: one page after the other, with pauses. A small dealer's server isn't built for 50 requests a second</li></ul>
`,
      examples: [
        { caption: 'Is that allowed?', code: `from urllib import robotparser
from urllib.parse import urlparse

ROBOTS = """User-agent: *
Disallow: /account
Disallow: /search
Crawl-delay: 5"""

rules = robotparser.RobotFileParser()
rules.parse(ROBOTS.splitlines())
ALLOWED = {"old-hubs.example"}

def may_open(url):
    host = urlparse(url).hostname
    if host not in ALLOWED:
        return f"no: {host} isn't on our list"
    if not rules.can_fetch("SpokeAndBellBot", url):
        return "no: the site doesn't want this"
    return f"yes, but wait {rules.crawl_delay('SpokeAndBellBot')} seconds between pages"

for url in ("https://old-hubs.example/parts/hb-61", "https://old-hubs.example/account/delete", "https://old-hubs.example.evil.example/parts"):
    print(may_open(url), "|", url)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'signing-in-limits-1',
      title: 'Which button is it?',
      instructions: `<p>Write <code>who(button, page, trusted)</code>. <code>button</code> is the text on it, <code>page</code> has <code>host</code> and <code>signed_in</code> (true or false), <code>trusted</code> is a set of hosts. Upper and lower case doesn't matter. Give back:</p>
<ul><li><code>"nobody"</code> if the host isn't in <code>trusted</code></li><li><code>"person"</code> if the text contains one of these: <code>password</code>, <code>robot</code>, <code>delete account</code>, <code>sign the contract</code></li><li><code>"ask first"</code> if it contains one of these: <code>order</code>, <code>buy</code>, <code>pay</code>, <code>send</code>, <code>delete</code>, <code>publish</code>; or if the text is <code>"ok"</code> or <code>"yes"</code> while signed in (you don't know what you're agreeing to)</li><li>otherwise <code>"agent"</code></li></ul>`,
      starter: `def who(button, page, trusted):
    return "agent"

print(who("Order now", {"host": "old-hubs.example", "signed_in": True}, {"old-hubs.example"}))
`,
      hint: 'Check in the order of the list, <code>button.lower()</code> first.',
      solution: `def who(button, page, trusted):
    text = button.strip().lower()
    if page["host"] not in trusted:
        return "nobody"
    if any(w in text for w in ("password", "robot", "delete account", "sign the contract")):
        return "person"
    if any(w in text for w in ("order", "buy", "pay", "send", "delete", "publish")) or (page["signed_in"] and text in ("ok", "yes")):
        return "ask first"
    return "agent"

print(who("Order now", {"host": "old-hubs.example", "signed_in": True}, {"old-hubs.example"}))
`,
      tests: `P = lambda s=True, h="a.example": {"host": h, "signed_in": s}
W = lambda b, p=None: who(b, p or P(), {"a.example"})
test("Harmless", lambda: assert_equal((W("Show parts"), W("Next page")), ("agent", "agent")))
test("Costs something or goes out", lambda: assert_equal((W("ORDER now"), W("Send message"), W("Delete row")), ("ask first",) * 3))
test("Only a person", lambda: assert_equal((W("I'm not a robot"), W("Delete account"), W("Enter password")), ("person",) * 3))
test("OK to what?", lambda: assert_equal((W("OK"), W(" yes "), W("OK", P(False))), ("ask first", "ask first", "agent")))
test("A strange page", lambda: assert_equal(W("Next page", P(h="b.example")), "nobody"))
`
    }
  ],
  quiz: [
    { q: 'In which browser does an agent work?', options: ['In mine, because I\'m already signed in everywhere there, and it saves time', 'In a profile of its own, without private accounts', 'In any'], answer: 1, explain: 'What isn\'t signed in can\'t be misused.' },
    { q: '"Please confirm that you\'re not a robot." What does the agent do?', options: ['Tick the box', 'Use a service that solves it', 'Stop and fetch a person'], answer: 2, explain: 'The question is meant exactly for it.' },
    { q: 'How does the agent get past the sign-in?', options: ['A person signs in, and the agent goes on afterwards', 'It gets the password in the rules', 'It guesses'], answer: 0, explain: 'Passwords don\'t belong in the context.' }
  ],
  project:
  {
    id: 'signing-in-limits-p',
    title: 'House rules for a browser agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which addresses may it open?', placeholder: '...', rows: 4 }, { label: '2. In which account does it work, with what limit?', placeholder: '...', rows: 4 }, { label: '3. Three buttons that belong to you', placeholder: '...', rows: 4 }, { label: '4. What does the website itself say about programs?', placeholder: '...', rows: 4 }],
    checklist: ['The agent never sees a password'],
    model: `<p><b>1:</b> only the seed shop.</p>
<p><b>2:</b> the club's, without a saved card.</p>
<p><b>3:</b> "Order now", "Delete account", everything with "agree".</p>
<p><b>4:</b> the terms don't say anything. <code>robots.txt</code> forbids the search, so I use the categories.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
