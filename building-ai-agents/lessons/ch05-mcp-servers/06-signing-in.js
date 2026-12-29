window.LESSONS.push({
  id: 'signing-in',
  title: 'Signing in',
  summary: 'Who may use which tool.',
  sections: [
    {
      heading: 'Two questions',
      html: `
<ol><li><b>Who's there?</b> (signing in)</li><li><b>What may they do?</b> (permissions)</li></ol>
<p>For stdio on your own computer, the first one is answered: it's you. As soon as the server is on the network, both are needed. Otherwise the calendar belongs to anybody who guesses the address.</p>
`
    },
    {
      heading: 'How it works, without the small print',
      html: `
<p>MCP uses the same thing as "Sign in with ..." on websites (OAuth). Your server doesn't handle passwords. It only checks a <b>token</b>: a kind of visitor's badge that another place has issued.</p>
<p>A badge has three things on it that you must check <b>every time</b>:</p>
<ul><li><b>Is it valid?</b> Issued by whom, and until when?</li><li><b>Is it for me?</b> A badge for the library mustn't open the workshop</li><li><b>What's allowed with it?</b> Those are the <i>scopes</i>: <code>calendar:read</code>, <code>calendar:write</code></li></ul>
<p>401 means: I don't know who you are. 403 means: I do know, but you may not do this. A good client signs in again on the first, and asks for more permission on the second.</p>
`,
      examples: [
        { caption: 'Checking a badge', code: `import time

BADGES = {                                                  # in reality: signed, and checked with a key
    "b-rosa": {"who": "rosa", "for": "https://calendar.example", "scopes": ["calendar:read", "calendar:write"], "until": time.time() + 3600},
    "b-shop": {"who": "partner", "for": "https://calendar.example", "scopes": ["calendar:read"], "until": time.time() + 3600},
    "b-old": {"who": "rosa", "for": "https://calendar.example", "scopes": ["calendar:read"], "until": time.time() - 1},
    "b-lib": {"who": "rosa", "for": "https://library.example", "scopes": ["calendar:write"], "until": time.time() + 3600},
}
NEEDS = {"free_times": "calendar:read", "book_time": "calendar:write"}

def check(badge, tool, me="https://calendar.example"):
    b = BADGES.get(badge)
    if not b or b["until"] < time.time():
        return 401, "Please sign in"
    if b["for"] != me:
        return 401, "This badge is for another service"
    if NEEDS[tool] not in b["scopes"]:
        return 403, f"Needs {NEEDS[tool]}"
    return 200, b["who"]

for badge in (None, *BADGES):
    print(f"{str(badge):8}", check(badge, "free_times"), check(badge, "book_time"))` }
      ]
    },
    {
      heading: 'The badge isn\'t a passport to everywhere',
      html: `
<p>Your calendar server needs access to a mail service of its own. The temptation: simply pass on the badge you've just been shown. <b>Don't.</b> It was issued for you, not for the mail service. If everybody passes badges on, one careless server is enough to open all the doors. For the next service, get your own badge.</p>
`
    }
  ],
  exercises: [
    {
      id: 'signing-in-1',
      title: 'A new partner',
      instructions: `<p>A bicycle courier wants to connect their agent. It should see when a bike can be collected. What does it get?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A badge with calendar:read and calendar:write, just in case', why: '"Just in case" is how most accidents begin.' },
      { text: 'A badge of its own with calendar:read, valid for a limited time', why: 'It can do its job, and nothing else. In the record it has its own name, and you can block it without hitting anybody else.' },
      { text: 'Rosa\'s badge, that\'s quickest', why: 'Then the courier can book, cancel, and read every name. And the record says "Rosa" everywhere.' }
    ],
      answer: 1
    },
    {
      id: 'signing-in-2',
      title: 'Rights for tools',
      instructions: `<p>Write <code>allowed(badge, tool, now)</code>. <code>badge</code> is a dictionary like above, or <code>None</code>. Give back <code>(status, scopes)</code>:</p>
<ul><li>no badge, expired (<code>until</code> <= now) or not for <code>ME</code>: <code>(401, [])</code></li><li>missing right: <code>(403, [the missing one])</code></li><li>otherwise: <code>(200, [])</code></li></ul>
<p>An <b>unknown</b> tool needs the right <code>"admin"</code>. That way, nothing is open by accident when somebody adds a new tool.</p>`,
      starter: `ME = "https://calendar.example"
NEEDS = {"free_times": "calendar:read", "book_time": "calendar:write"}

def allowed(badge, tool, now):
    return 200, []

print(allowed({"for": ME, "scopes": ["calendar:read"], "until": 100}, "book_time", 50))
`,
      hint: '<code>NEEDS.get(tool, "admin")</code> takes care of the unknown tool.',
      solution: `ME = "https://calendar.example"
NEEDS = {"free_times": "calendar:read", "book_time": "calendar:write"}

def allowed(badge, tool, now):
    if not badge or badge["until"] <= now or badge["for"] != ME:
        return 401, []
    need = NEEDS.get(tool, "admin")
    return (200, []) if need in badge["scopes"] else (403, [need])

print(allowed({"for": ME, "scopes": ["calendar:read"], "until": 100}, "book_time", 50))
`,
      tests: `B = lambda **k: {**{"for": ME, "scopes": ["calendar:read"], "until": 100}, **k}
test("Allowed", lambda: assert_equal(allowed(B(), "free_times", 50), (200, [])))
test("Not signed in, or expired", lambda: assert_equal((allowed(None, "free_times", 50), allowed(B(), "free_times", 100)), ((401, []), (401, []))))
test("A badge for somebody else", lambda: assert_equal(allowed(B(**{"for": "https://library.example"}), "free_times", 50)[0], 401))
test("Names the missing right", lambda: assert_equal(allowed(B(), "book_time", 50), (403, ["calendar:write"])))
test("A forgotten tool is closed", lambda: assert_equal(allowed(B(), "delete_all", 50), (403, ["admin"])))
`
    }
  ],
  quiz: [
    { q: 'What does a server check with every call?', options: ['The user\'s password, which the client has to send along again each time', 'Whether the badge is valid, whether it\'s for this server, and what it allows', 'Whether the model is good'], answer: 1, explain: 'Passwords never reach the server at all.' },
    { q: 'What\'s the difference between 401 and 403?', options: ['401: I don\'t know you. 403: I know you, but you may not do this', 'None', '401 is worse'], answer: 0, explain: 'The first is solved by signing in, the second only by more rights.' },
    { q: 'Your server needs another service. May it pass on the caller\'s badge?', options: ['Yes, that saves work, and the other service can see straight away who\'s asking', 'Only at night', 'No, it gets a badge of its own for that'], answer: 2, explain: 'Otherwise a badge for one thing opens everything.' }
  ],
  project:
  {
    id: 'signing-in-p',
    title: 'Badges for your server',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who are the clients?', placeholder: '...', rows: 4 }, { label: '2. The rights you need, in the form thing:action', placeholder: '...', rows: 4 }, { label: '3. A table: tool and right', placeholder: '...', rows: 4 }, { label: '4. How do you take a badge away from somebody?', placeholder: '...', rows: 4 }],
    checklist: ['Reading and changing are different rights', 'Every client has a badge of its own'],
    model: `<p><b>1:</b> committee assistant, display at the gate.</p>
<p><b>2:</b> <code>rules:read</code>, <code>water:read</code>, <code>water:write</code>.</p>
<p><b>3:</b> <code>search_rules</code>: rules:read. <code>water_days</code>: water:read. <code>change_water_day</code>: water:write, only for the committee.</p>
<p><b>4:</b> a list with a switch behind each name, and badges expire after a day anyway.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
