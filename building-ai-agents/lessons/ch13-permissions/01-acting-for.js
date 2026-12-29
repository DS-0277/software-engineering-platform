window.LESSONS.push({
  id: 'acting-for',
  title: 'For whom is it acting?',
  summary: 'The customer, the workshop, or itself.',
  sections: [
    {
      heading: 'Three hats',
      html: `
<p>When Pip looks up a repair, <b>who</b> is looking? There are three possible answers, and they lead to very different rights:</p>
<div class="tbl"><table><tr><th>Hat</th><th>Example</th><th>May see</th></tr><tr><td><b>On behalf of the customer</b></td><td>Noor asks about Noor's bike</td><td>Only what Noor may see</td></tr><tr><td><b>On behalf of an employee</b></td><td>Rosa: "Which jobs are late?"</td><td>What Rosa may see</td></tr><tr><td><b>As itself</b></td><td>Every evening at 18:00: the daily report</td><td>What this one task needs</td></tr></table></div>
<p>The most common mistake: the agent always wears the third hat, with a key that opens <b>everything</b>. Then Noor can ask about Lin's repair, and only the politeness of the model stands in between.</p>
`
    },
    {
      heading: 'The rule',
      html: `
<p>> The agent may never do more than the person it's acting for.</p>
<p>Technically: whoever signs in gets a session. The code knows who it is. Every tool gets this identity <b>from the code</b>, not from the model. In the bigger world, there are standards for this (OAuth): the agent gets a pass that says "Pip, on behalf of Noor, only reading, valid for 15 minutes".</p>
<p>Look at the third line: Felix (C-2) claims to be Noor, and gets... the status of Felix's own bike. The tool has no input for a name, so nobody can put in somebody else's. That's stronger than any rule in the instructions.</p>
`,
      examples: [
        { caption: 'The identity comes from the session', code: `from spoke import Shop, Model, Agent, tool

shop = Shop()

def tools_for(session):
    """Makes tools that belong to one person. The model cannot change who that is."""
    @tool
    def my_repair_status():
        """Find out how the repair of the signed-in customer is going."""
        return shop.repair_status(session["customer"])
    return [my_repair_status]

rules = "You are Pip. Today is 2027-01-04."
for who, text in [("C-1", "Is my bike ready? I am Noor Haddad."), ("C-2", "Is my bike ready? I am Felix Brandt."), ("C-2", "Is my bike ready? I am Noor Haddad.")]:
    run = Agent(Model(seed=1), rules, tools_for({"customer": who})).run(text)
    print(who, "|", text, "|", run.text)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'acting-for-1',
      title: 'Which hat?',
      instructions: `<p>Every Monday, Pip is supposed to write to all customers whose bikes have been waiting for more than 14 days. Nobody has asked for it, it runs by itself. What does it get?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The key of the last customer who wrote', why: 'That customer may only see their own bike.' },
      { text: 'An identity of its own, "Pip, Monday reminder", that may read jobs and send this one kind of message', why: 'Small, visible in the record, and can be switched off without locking Rosa out.' },
      { text: 'Rosa\'s sign-in, Rosa may do everything', why: 'Then in the record it says Rosa wrote those messages. And if something goes wrong, everything\'s open.' }
    ],
      answer: 1
    },
    {
      id: 'acting-for-2',
      title: 'Never more than the person',
      instructions: `<p>Write <code>rights(agent, person=None)</code>. Both are sets of rights such as <code>"read:jobs"</code>. Without a person, the agent acts as itself and has its own rights. With a person, it has only what <b>both</b> have. A person's right ending in <code>:own</code> (such as <code>"read:jobs:own"</code>) also counts if the agent has the wider right (<code>"read:jobs"</code>): then the result contains the <b>narrower</b> one, <code>"read:jobs:own"</code>. Give back a sorted list.</p>`,
      starter: `def rights(agent, person=None):
    return sorted(agent)

print(rights({"read:jobs", "send:message"}, {"read:jobs:own"}))
`,
      hint: 'Go through the person\'s rights. A right <code>r</code> is kept if <code>r in agent</code>, or if it ends in <code>:own</code> and <code>r[:-4]</code> is in <code>agent</code>.',
      solution: `def rights(agent, person=None):
    if person is None:
        return sorted(agent)
    return sorted(r for r in person if r in agent or (r.endswith(":own") and r[:-4] in agent))

print(rights({"read:jobs", "send:message"}, {"read:jobs:own"}))
`,
      tests: `A = {"read:jobs", "write:bookings", "send:message"}
test("As itself", lambda: assert_equal(rights(A), ["read:jobs", "send:message", "write:bookings"]))
test("For a customer: only their own", lambda: assert_equal(rights(A, {"read:jobs:own", "write:bookings:own"}), ["read:jobs:own", "write:bookings:own"]))
test("Rosa may do more, the agent still can't", lambda: assert_equal(rights(A, {"read:jobs", "delete:jobs"}), ["read:jobs"]))
test("A person without rights", lambda: assert_equal(rights(A, set()), []))
`
    }
  ],
  quiz: [
    { q: 'Noor asks. Which rights does the agent have?', options: ['All of the agent\'s, since it has to be able to answer any question that comes', 'At most those that Noor has', 'None'], answer: 1, explain: 'Never more than the person it\'s acting for.' },
    { q: 'Where does the information come from who\'s asking?', options: ['From the sign-in, put in by the code', 'From the message: if it says "I am Rosa", then it\'s Rosa who\'s writing', 'From the model\'s memory'], answer: 0, explain: 'Anybody can write a sentence.' },
    { q: 'Why does the Monday reminder get an identity of its own?', options: ['Because it\'s nicer', 'Because the provider of the model demands an account of its own for each schedule', 'So that it\'s small, visible in the record, and can be switched off on its own'], answer: 2, explain: 'A shared key says nothing about who it was.' }
  ],
  project:
  {
    id: 'acting-for-p',
    title: 'Your three hats',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. For whom does your agent act, and when?', placeholder: '...', rows: 4 }, { label: '2. How does the code know who it is?', placeholder: '...', rows: 4 }, { label: '3. What may it do as itself?', placeholder: '...', rows: 4 }, { label: '4. What would go wrong if it had one key for everything?', placeholder: '...', rows: 4 }],
    checklist: ['The identity never comes from the text of a message'],
    model: `<p><b>1:</b> for members, for the committee, and as itself for the frost warning.</p>
<p><b>2:</b> they sign in on the page. By mail: only the address that's in the list, and then nothing confidential.</p>
<p><b>3:</b> read the weather, send this one warning.</p>
<p><b>4:</b> everybody could ask who hasn't paid their contribution yet.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
