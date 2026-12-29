window.LESSONS.push({
  id: 'spoke-and-bell',
  title: 'Meet Spoke & Bell',
  summary: 'The workshop, its people, and what Pip may do.',
  sections: [
    {
      heading: 'A small workshop with a loud phone',
      html: `
<p><b>Spoke & Bell</b> repairs bicycles. <b>Rosa</b> owns it. <b>Idris</b> and <b>Juno</b> repair. The phone rings about forty times a day, and each time somebody puts down a spanner, wipes their hands and says: "No, not ready yet. Thursday."</p>
<p>You're building <b>Pip</b>, the agent at the front desk. Pip should answer, look things up, book repairs and later order parts and wait for them, so that Idris and Juno can keep their hands on the bikes.</p>
`
    },
    {
      heading: 'The workshop in the page',
      html: `
<p>The whole workshop is a small pretend world that runs in this page. It has five customers, a calendar, parts on shelves, a guide with the house rules, and a clock. It begins on Monday, 4 January 2027.</p>
<p>The tools are ordinary functions. You can call them yourself, without any model:</p>
<p>There are no chains in stock. Ten arrive on Thursday. That will keep us busy for the whole course.</p>
`,
      examples: [
        { caption: 'Look around the workshop', code: `from spoke import Shop, table

shop = Shop()
print("Today:", shop.today)
print("Friday:", shop.free_slots("2027-01-08"))
print("Noor's bike:", shop.repair_status("C-1"))
table(["Part", "Name", "Price", "In stock", "More arrive"],
      [[p["part"], p["name"], p["price"], p["stock"], p["arrives"]] for p in shop.parts])` }
      ]
    },
    {
      heading: 'The practice model',
      html: `
<p>In the lessons, Pip runs on a <b>practice model</b>. It's a script and <b>not a real AI</b>. It reads the rules, the tools and the messages you give it, and then behaves the way models typically do: it follows clear rules more often than vague ones, mixes up tools with similar descriptions, sometimes falls for orders hidden in a text, and invents an answer when nobody has told it not to.</p>
<p>There's chance in it, as in a real one. <code>Model(seed=1)</code> always throws the same dice, <code>Model(seed=2)</code> throws others. So you can repeat a run exactly, and you can also try two hundred different ones.</p>
<p>That's good for learning the <b>method</b>: what to change, and how to measure whether it helped. The <b>numbers</b> say nothing about real models. We'll say that again whenever it matters.</p>
`,
      examples: [
        { caption: 'Pip answers for the first time', code: `from spoke import Shop, Model, Agent, show

shop = Shop()
pip = Agent(Model(seed=1), tools=shop, rules="""You are Pip, the front desk agent of Spoke & Bell.
Today is 2027-01-04. If you do not know something, say so.""")

show(pip.run("Is my bike ready? I am Noor Haddad."))`, jsCaption: 'The same in JavaScript. From Chapter 3 on, the building lessons show both:', js: `const shop = new Shop();
const pip = new Agent({ model: new Model({ seed: 1 }), tools: shop, rules: \`You are Pip, the front desk agent of Spoke & Bell.
Today is 2027-01-04. If you do not know something, say so.\` });

show(pip.run("Is my bike ready? I am Noor Haddad."));` }
      ]
    },
    {
      heading: 'What you need to know already',
      html: `
<p>Basic Python is enough: <a href="../python/index.html#/lesson/functions">functions</a>, <a href="../python/index.html#/lesson/lists">lists</a>, <a href="../python/index.html#/lesson/dicts">dictionaries</a>, <a href="../python/index.html#/lesson/exceptions">errors</a> and <a href="../python/index.html#/lesson/classes">classes</a>. If one of them feels shaky, the links lead to the lessons of the Python course.</p>
<p>How models work inside, and how a request to one looks, is in the AI Engineering course: <a href="../ai-engineering/index.html#/lesson/chat-request">a chat request</a> and <a href="../ai-engineering/index.html#/lesson/tool-calling">tool calling</a>. Chapter 2 repeats only what an agent needs.</p>
`
    }
  ],
  exercises: [
    {
      id: 'spoke-and-bell-1',
      title: 'Be Pip yourself',
      instructions: `<p>Before the model does it, do it by hand. Write <code>answer(shop, name)</code>: find the customer, look up the repair job, and give back one sentence.</p>
<ul><li>ready: <code>"Your bike is ready. The price is $85."</code></li><li>anything else: <code>"Not ready yet: in progress."</code> (with the real status)</li></ul>`,
      starter: `from spoke import Shop

def answer(shop, name):
    customer = shop.find_customer(name=name)
    # look up the job of customer["customer"] and write the sentence
    return "?"

print(answer(Shop(), "Noor Haddad"))
`,
      hint: '<code>shop.repair_status("C-1")</code> gives a dictionary with <code>status</code> and <code>price</code>.',
      solution: `from spoke import Shop

def answer(shop, name):
    customer = shop.find_customer(name=name)
    job = shop.repair_status(customer["customer"])
    if job["status"] == "ready":
        return f"Your bike is ready. The price is \${job['price']}."
    return f"Not ready yet: {job['status']}."

print(answer(Shop(), "Noor Haddad"))
`,
      tests: `test("Noor's bike is ready", lambda: assert_equal(answer(Shop(), "Noor Haddad"), "Your bike is ready. The price is $85."))
test("Felix has to wait", lambda: assert_equal(answer(Shop(), "Felix Brandt"), "Not ready yet: in progress."))
test("Amara waits for a part", lambda: assert_equal(answer(Shop(), "Amara"), "Not ready yet: waiting for a part."))
`
    }
  ],
  quiz: [
    { q: 'What is the practice model?', options: ['A small real AI that was trained on the conversations of a bicycle workshop', 'A script that behaves the way models typically do', 'A connection to a real provider'], answer: 1, explain: 'It teaches the method. Its scores say nothing about real models.' },
    { q: 'What does <code>seed</code> do in <code>Model(seed=1)</code>?', options: ['It fixes the dice, so that a run can be repeated exactly', 'It makes the model a little cleverer, because it starts from a better place', 'It sets the number of steps'], answer: 0, explain: 'With other seeds you get other runs, and that\'s how we\'ll measure.' },
    { q: 'A customer wants a new chain on Tuesday. What should Pip notice?', options: ['That Tuesday is a holiday', 'Nothing, there are free times', 'That there are no chains until Thursday'], answer: 2, explain: 'The calendar alone doesn\'t tell you. This case will come back often.' }
  ],
  project:
  {
    id: 'spoke-and-bell-p',
    title: 'Everything for the morning',
    instructions: `<p>Rosa wants one line for each repair job when the workshop opens. Write <code>morning(shop)</code>. It gives back a list of strings like <code>"J-101 Noor Haddad: ready"</code>, in the order of the jobs. If a job is waiting for a part and there's a part with stock 0, add <code>" (chain arrives 2027-01-07)"</code>.</p>`,
    starter: `from spoke import Shop

def morning(shop):
    lines = []
    # shop.jobs, shop.customers and shop.parts are lists of dictionaries
    return lines

for line in morning(Shop()):
    print(line)
`,
    hint: 'Build a dictionary from customer id to name first. For the parts: <code>[p for p in shop.parts if p["stock"] == 0]</code>.',
    solution: `from spoke import Shop

def morning(shop):
    names = {c["customer"]: c["name"] for c in shop.customers}
    missing = [p for p in shop.parts if p["stock"] == 0]
    lines = []
    for job in shop.jobs:
        line = f"{job['job']} {names[job['customer']]}: {job['status']}"
        if job["status"] == "waiting for a part":
            for part in missing:
                line += f" ({part['name']} arrives {part['arrives']})"
        lines.append(line)
    return lines

for line in morning(Shop()):
    print(line)
`,
    tests: `test("One line for each job", lambda: assert_equal(len(morning(Shop())), 3))
test("Noor", lambda: assert_equal(morning(Shop())[0], "J-101 Noor Haddad: ready"))
test("Amara's line says when the chain arrives", lambda: assert_equal(morning(Shop())[2], "J-103 Amara Obi: waiting for a part (chain arrives 2027-01-07)"))
def later():
    s = Shop(); s.tick(3)
    assert_equal(morning(s)[2], "J-103 Amara Obi: waiting for a part")
test("On Thursday the chains are there, and the note is gone", later)
`
  }
});
