window.LESSONS.push({
  id: 'when-a-call-fails',
  title: 'When a call fails',
  summary: 'Retry, tell the model, or give up.',
  sections: [
    {
      heading: 'Three kinds of errors',
      html: `
<p>In real life, one call in every few hundred fails. An agent with ten steps meets that every day. What matters is <b>who</b> can do something about it:</p>
<div class="tbl"><table><tr><th>Error</th><th>Example</th><th>Who fixes it?</th></tr><tr><td><b>For a moment</b></td><td>The calendar doesn't answer</td><td>Your code: wait and try again</td></tr><tr><td><b>A wrong input</b></td><td><code>"day": "Friday"</code></td><td>The model: tell it what's wrong</td></tr><tr><td><b>For good</b></td><td>The account is locked</td><td>A person</td></tr></table></div>
<p>Whoever treats all three the same either gives up too soon, or tries ten times what can never work.</p>
`
    },
    {
      heading: 'Telling the model',
      html: `
<p>A wrong input isn't a reason to crash. Give the error back as a <b>result</b>. The model reads it and usually does better the next time:</p>
<p>The text of the error did the work here: <code>day must look like 2027-01-08, not "Friday".</code> More on that in Lesson 4.4.</p>
`,
      examples: [
        { caption: 'An error as a result', code: `from spoke import Shop, Script, Agent, show

model = Script([{"name": "free_slots", "input": {"day": "Friday"}},
                {"name": "free_slots", "input": {"day": "2027-01-08"}},
                "On Friday, 10:00, 14:00, 15:00 and 16:00 are free."])
show(Agent(model, "You are Pip.", Shop()).run("When could I come on Friday?"))` }
      ]
    },
    {
      heading: 'Trying again, but properly',
      html: `
<ul><li><b>Wait longer each time</b>: 1, 2, 4 seconds. Otherwise you knock down a service that is just getting up</li><li><b>Add a little chance</b>: so that a thousand agents don't all come back in the same second</li><li><b>Not for ever</b>: three or four times</li><li><b>Careful with everything that changes something.</b> Did the booking fail, or only the <i>reply</i> to it? If you simply try again, Noor may have two appointments. Lesson 11.3 shows the way out</li></ul>
`,
      examples: [
        { caption: 'Try again', code: `from spoke import Shop, ToolError
import random

def with_retry(do, times=4, wait=lambda seconds: print(f"   waiting {seconds:.1f} s")):
    for n in range(times):
        try:
            return do()
        except ToolError as error:
            if "Try again" not in str(error) or n == times - 1:
                raise                                          # no use, or too often
            wait(2 ** n * (0.5 + random.random() / 2))

shop = Shop()
shop.broken = {"free_slots": 2}                                 # fails twice, then it works
random.seed(4)
print(with_retry(lambda: shop.run("free_slots", {"day": "2027-01-08"})))`, jsCaption: 'The same in JavaScript:', js: `function withRetry(run, { times = 4, wait = (s) => console.log("   waiting " + s.toFixed(1) + " s") } = {}) {
  for (let n = 0; ; n++) {
    try { return run(); }
    catch (error) {
      if (!/Try again/.test(error.message) || n === times - 1) throw error;   // no use, or too often
      wait(2 ** n * 0.75);
    }
  }
}

const shop = new Shop();
shop.broken = { free_slots: 2 };                                              // fails twice, then it works
console.log(withRetry(() => shop.run("free_slots", { day: "2027-01-08" })));` }
      ]
    }
  ],
  exercises: [
    {
      id: 'when-a-call-fails-1',
      title: 'Who fixes it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['The code tries again', 'The model gets to know', 'A person'],
      items: [
      { text: 'The supplier\'s site answers after 30 seconds with "busy"', bucket: 'The code tries again', why: 'It\'ll pass' },
      { text: 'The network was gone for a moment while reading the stock', bucket: 'The code tries again', why: 'Reading twice does no harm' },
      { text: '"Unknown work: chain swap. Choose one of: puncture, chain change ..."', bucket: 'The model gets to know', why: 'It can choose better now' },
      { text: 'No customer called "Mr. Haddad"', bucket: 'The model gets to know', why: 'It can search by phone number' },
      { text: '"Your access was withdrawn on 3 January"', bucket: 'A person', why: 'No attempt will change that' },
      { text: 'The bill to the supplier hasn\'t been paid', bucket: 'A person', why: 'That\'s Rosa\'s job' }
    ]
    },
    {
      id: 'when-a-call-fails-2',
      title: 'The right treatment',
      instructions: `<p>Write <code>call_tool(run, name, input, wait)</code>. It gives back a pair <code>(text, is_error)</code>.</p>
<ul><li>If it works: <code>(result, False)</code></li><li>A <code>ToolError</code> with <code>"Try again"</code> in the text: call <code>wait(1)</code>, then <code>wait(2)</code>, three tries in all. If the third fails too: <code>(text of the error, True)</code></li><li>Any other <code>ToolError</code>: straight away <code>(text of the error, True)</code></li><li>A <code>PermissionError</code>: let it through. It's for a person</li></ul>`,
      starter: `from spoke import ToolError

def call_tool(run, name, input, wait):
    return run(name, input), False

print(call_tool(lambda n, i: "ok", "free_slots", {}, print))
`,
      hint: 'A loop over <code>range(3)</code> with <code>try</code> and <code>except ToolError as error</code>. You don\'t have to do anything for <code>PermissionError</code>, as long as you don\'t catch it.',
      solution: `from spoke import ToolError

def call_tool(run, name, input, wait):
    for n in range(3):
        try:
            return run(name, input), False
        except ToolError as error:
            if "Try again" not in str(error) or n == 2:
                return str(error), True
            wait(2 ** n)

print(call_tool(lambda n, i: "ok", "free_slots", {}, print))
`,
      tests: `def shaky(fails, text="Busy. Try again.", kind=ToolError):
    left = [fails]
    def run(name, input):
        run.count += 1
        if left[0]: left[0] -= 1; raise kind(text)
        return "ok"
    run.count = 0
    return run
def twice():
    w = []; assert_equal(call_tool(shaky(2), "x", {}, w.append), ("ok", False)); assert_equal(w, [1, 2])
test("Fails twice, then works", twice)
def never():
    r = shaky(9); assert_equal(call_tool(r, "x", {}, lambda s: None), ("Busy. Try again.", True)); assert_equal(r.count, 3)
test("Three tries, then the model gets to know", never)
def wrong():
    r = shaky(9, "day must look like 2027-01-08"); assert_equal(call_tool(r, "x", {}, lambda s: None)[1], True); assert_equal(r.count, 1)
test("A wrong input isn't tried again", wrong)
test("A locked account goes through to a person", lambda: assert_raises(PermissionError, lambda: call_tool(shaky(1, "locked", PermissionError), "x", {}, lambda s: None)))
`
    }
  ],
  quiz: [
    { q: 'The model fills in a wrong date. What does your code do?', options: ['It gives the error text back as a result, so that the model can correct itself', 'It ends the run', 'It tries the same call three times in a row, and only then does it tell the customer'], answer: 0, explain: 'The same wrong input stays wrong.' },
    { q: 'Why does the waiting time double?', options: ['Because that\'s cheaper', 'So that a service that is struggling gets a chance to recover', 'Because models are slow and need more and more time for each further answer'], answer: 1, explain: 'A little chance on top keeps many clients from coming back at the same moment.' },
    { q: 'When is "simply try again" dangerous?', options: ['When reading', 'When searching', 'When something is changed and only the reply may have got lost'], answer: 2, explain: 'Then the thing happens twice.' }
  ],
  project:
  {
    id: 'when-a-call-fails-p',
    title: 'What can fail in your agent?',
    instructions: `<p>List the tools of your own agent and what happens when they fail.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Tool, and its most likely error', placeholder: '...', rows: 4 }, { label: '2. The same for a second one', placeholder: '...', rows: 4 }, { label: '3. Which of them may be repeated without thinking? Which not?', placeholder: '...', rows: 4 }, { label: '4. After which error should a person get a message?', placeholder: '...', rows: 4 }],
    checklist: ['For every tool that changes something, I thought about "it worked, but the reply got lost"'],
    model: `<p><b>1:</b> <code>search_rules</code>: finds nothing. The model gets "Nothing found. Try one or two words."</p>
<p><b>2:</b> <code>send_mail</code>: the mail server is busy.</p>
<p><b>3:</b> searching, always. Sending mail, no: it may have gone out already.</p>
<p><b>4:</b> when the server refuses my password.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
