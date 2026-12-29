window.LESSONS.push({
  id: 'more-than-tools',
  title: 'More than tools',
  summary: 'Resources, prompts and small app screens.',
  sections: [
    {
      heading: 'Who\'s allowed to start it?',
      html: `
<p>A server can offer three things. The difference is <b>who decides</b> that they're used:</p>
<div class="tbl"><table><tr><th></th><th>Who decides?</th><th>Example at Spoke & Bell</th></tr><tr><td><b>Tools</b></td><td>the model</td><td><code>book_time</code></td></tr><tr><td><b>Resources</b></td><td>the program or the person</td><td>The price list, as a document to attach</td></tr><tr><td><b>Prompts</b></td><td>the person</td><td>"Morning report", chosen from a menu</td></tr></table></div>
<p>A resource has an address, such as <code>workshop://prices/2027</code>. It only gets read, and it changes nothing. A prompt is a prepared request with gaps to fill in.</p>
`
    },
    {
      heading: 'A tool with a face',
      html: `
<p>With <b>MCP Apps</b>, a tool can bring its own small screen: a calendar to click on, a chart, a form. The program shows it right in the conversation, in a locked frame (checked in December 2026). It isn't part of the core, but an <i>extension</i>: a client may or may not support it.</p>
<p>So one rule is important: the tool must <b>always</b> also return useful text. <code>"[calendar shown]"</code> is worthless for the model and for everybody whose program can't show screens. <code>"Friday: 10:00, 14:00, 15:00, 16:00 are free"</code> works everywhere.</p>
`
    },
    {
      heading: 'What you shouldn\'t build any more',
      html: `
<p>The 2026 version marks three older things as on their way out: <i>roots</i>, <i>sampling</i> (the server borrows the client's model) and <i>logging</i>. They still work, but new servers should leave them alone.</p>
`
    }
  ],
  exercises: [
    {
      id: 'more-than-tools-1',
      title: 'Tool, resource or prompt?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tool', 'Resource', 'Prompt'],
      items: [
      { text: 'Book an appointment', bucket: 'Tool', why: 'It changes something, and the model decides when' },
      { text: 'The price list for 2027 as a document', bucket: 'Resource', why: 'It\'s read, not carried out' },
      { text: '"Write the weekly report for Rosa", chosen from the menu', bucket: 'Prompt', why: 'The person starts it' },
      { text: 'Search the guide for "warranty"', bucket: 'Tool', why: 'The model decides that it needs it, and with what words' },
      { text: 'The opening hours at workshop://hours', bucket: 'Resource', why: 'A fixed text at a fixed address' },
      { text: '"/complaint", with a gap for the customer\'s name', bucket: 'Prompt', why: 'A prepared request with something to fill in' }
    ]
    },
    {
      id: 'more-than-tools-2',
      title: 'Resources with a pattern',
      instructions: `<p>A server has addresses with gaps: <code>workshop://jobs/{customer}</code>. Write <code>match(pattern, uri)</code>. It gives back a dictionary with what's in the gaps, or <code>None</code> if the address doesn't fit. A gap takes everything up to the next <code>/</code>.</p>`,
      starter: `import re

def match(pattern, uri):
    return None

print(match("workshop://jobs/{customer}", "workshop://jobs/C-1"))
`,
      hint: 'Turn <code>{name}</code> into the piece <code>(?P&lt;name&gt;[^/]+)</code> with <code>re.sub</code>. Make the rest harmless first with <code>re.escape</code>, which turns <code>{</code> into <code>\\{</code>. Then <code>re.fullmatch</code>.',
      solution: `import re

def match(pattern, uri):
    parts = re.split(r"\\{(\\w+)\\}", pattern)
    regex = "".join(f"(?P<{p}>[^/]+)" if i % 2 else re.escape(p) for i, p in enumerate(parts))
    found = re.fullmatch(regex, uri)
    return found.groupdict() if found else None

print(match("workshop://jobs/{customer}", "workshop://jobs/C-1"))
`,
      tests: `test("One gap", lambda: assert_equal(match("workshop://jobs/{customer}", "workshop://jobs/C-1"), {"customer": "C-1"}))
test("Two gaps", lambda: assert_equal(match("workshop://{year}/prices/{work}", "workshop://2027/prices/puncture"), {"year": "2027", "work": "puncture"}))
test("No gap", lambda: assert_equal(match("workshop://hours", "workshop://hours"), {}))
test("A gap doesn't swallow a slash", lambda: assert_equal(match("workshop://jobs/{c}", "workshop://jobs/../secrets"), None))
test("A dot is a dot", lambda: assert_equal(match("workshop://a.b", "workshop://aXb"), None))
`
    }
  ],
  quiz: [
    { q: 'Who decides that a resource is read?', options: ['The model, as soon as it thinks that it could be useful for the answer', 'The program or the person', 'The server'], answer: 1, explain: 'With tools, it\'s the model. That\'s the main difference.' },
    { q: 'A tool brings a small screen. What must it still give back?', options: ['A text that\'s useful without the screen', 'Nothing', 'Only "[screen shown]", because the person can see everything else anyway'], answer: 0, explain: 'The model reads the text, and many clients show no screens.' },
    { q: 'What\'s a prompt in MCP?', options: ['The rules of the agent', 'An error message', 'A prepared request that a person chooses'], answer: 2, explain: 'Like a menu entry with gaps.' }
  ],
  project:
  {
    id: 'more-than-tools-p',
    title: 'Three offers',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A tool: name and what for', placeholder: '...', rows: 4 }, { label: '2. A resource: address and content', placeholder: '...', rows: 4 }, { label: '3. A prompt that a person would choose from a menu', placeholder: '...', rows: 4 }, { label: '4. Which tool would profit from a screen? What does its text say?', placeholder: '...', rows: 4 }],
    checklist: ['The text of question 4 is useful even without the screen'],
    model: `<p><b>1:</b> <code>search_rules</code>.</p>
<p><b>2:</b> <code>garden://water/2027</code>: the plan for the whole year.</p>
<p><b>3:</b> "Invitation to the work day", with gaps for the date and the job.</p>
<p><b>4:</b> the map of the plots. Text: "Free plots: 14, 22 and 31. 31 is the largest, 240 m²."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
