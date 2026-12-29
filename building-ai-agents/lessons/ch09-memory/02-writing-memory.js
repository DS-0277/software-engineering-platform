window.LESSONS.push({
  id: 'writing-memory',
  title: 'Writing a memory',
  summary: 'Who decides, when, and in what form.',
  sections: [
    {
      heading: 'Three ways to write',
      html: `
<ul><li><b>The agent decides during the conversation</b>, with a tool <code>remember</code>. Good when somebody says: "Please remember that ..."</li><li><b>Afterwards</b>: a second pass reads the finished conversation and picks out what's worth it. Calmer, and it doesn't disturb anybody</li><li><b>The person</b> writes it into a form. The most reliable one</li></ul>
<p>Many systems do the first and the second. The important thing is what the agent writes down <b>about</b> the memory.</p>
`
    },
    {
      heading: 'One sentence isn\'t enough',
      html: `
<p>"Doesn't want calls." Who? Since when? Did they say so, or was it guessed? A useful entry has:</p>
<ol><li><b>what</b>: one single fact, in one sentence that can be understood alone</li><li><b>about whom</b>: an id, not only a first name</li><li><b>where from</b>: said, seen in the data, or concluded</li><li><b>when</b></li><li><b>until when</b>, if it ends</li></ol>
<p>Look closely at the entry: it says "I ride an electric bike <b>now</b>" and "Please remember that". The practice model has copied the sentence word for word. A real one would phrase it better, but it, too, needs to be told <b>how</b>. That's what the description of the tool is for.</p>
`,
      examples: [
        { caption: 'Noor\'s bicycle', code: `from spoke import tool, Agent, Model, Shop, show
import json

MEMORY = []

@tool
def remember(fact: str):
    """Save one fact about the customer that is still useful next month.
    fact: One short sentence that can be understood on its own"""
    MEMORY.append({"about": "C-1", "fact": fact, "from": "said", "on": "2027-01-04"})
    return "Saved."

@tool
def recall(topic: str = ""):
    """Look up what is known about this customer from earlier conversations.
    topic: What you want to know"""
    return {"text": " ".join(m["fact"] for m in MEMORY if m["about"] == "C-1") or "Nothing is known yet."}

rules = "You are Pip. Today is 2027-01-04. You talk to customer C-1."
tools = [remember, recall]
Agent(Model(seed=1), rules, tools).run("Please remember that I ride an electric bike now.")
print("In the memory:", json.dumps(MEMORY))
show(Agent(Model(seed=2), rules, tools).run("What do you know about my bike?"))      # a new conversation: nothing but the memory connects them`, jsCaption: 'The same in JavaScript:', js: `const MEMORY = [];
const remember = tool({
  name: "remember", description: "Save one fact about the customer that is still useful next month.",
  input: { fact: "One short sentence that can be understood on its own" },
  run: ({ fact }) => { MEMORY.push({ about: "C-1", fact, from: "said", on: "2027-01-04" }); return "Saved."; },
});
const recall = tool({
  name: "recall", description: "Look up what is known about this customer from earlier conversations.",
  input: { topic: "What you want to know" }, required: [],
  run: () => ({ text: MEMORY.filter((m) => m.about === "C-1").map((m) => m.fact).join(" ") || "Nothing is known yet." }),
});
const rules = "You are Pip. Today is 2027-01-04. You talk to customer C-1.";
const tools = [remember, recall];
await new Agent({ model: new Model({ seed: 1 }), rules, tools }).run("Please remember that I ride an electric bike now.");
console.log("In the memory:", JSON.stringify(MEMORY));
show(await new Agent({ model: new Model({ seed: 2 }), rules, tools }).run("What do you know about my bike?"));` }
      ]
    },
    {
      heading: 'Ask before you write',
      html: `
<p>A new fact might already be there, a little different. Before you save, look: is there something on the same subject? Then <b>replace</b>, don't add. More on that in Lesson 9.4.</p>
`
    }
  ],
  exercises: [
    {
      id: 'writing-memory-1',
      title: 'A proper entry',
      instructions: `<p>Write <code>make_entry(about, fact, source, today, days=None)</code>. Give back a dictionary with <code>about</code>, <code>fact</code>, <code>from</code>, <code>on</code> and <code>until</code>:</p>
<ul><li><code>fact</code>: without spaces at the ends, with a full stop at the end, first letter as a capital</li><li><code>until</code>: <code>today</code> plus <code>days</code> as a date text, or <code>None</code></li><li>A <code>ValueError</code> if <code>fact</code> is empty, contains more than one sentence (a full stop, <code>!</code> or <code>?</code> followed by a space and more text), or begins with <code>I </code> or contains <code>my </code> (then nobody knows later who's meant)</li></ul>`,
      starter: `from datetime import date, timedelta

def make_entry(about, fact, source, today, days=None):
    return {"about": about, "fact": fact}

print(make_entry("C-1", "rides an electric bike", "said", "2027-01-04"))
`,
      hint: '<code>(date.fromisoformat(today) + timedelta(days=days)).isoformat()</code>. For the sentences: <code>re.search(r"[.!?]\\s+\\S", fact)</code>.',
      solution: `from datetime import date, timedelta
import re

def make_entry(about, fact, source, today, days=None):
    fact = fact.strip()
    if not fact:
        raise ValueError("The fact is empty.")
    if re.search(r"[.!?]\\s+\\S", fact):
        raise ValueError("One fact per entry, please.")
    if re.search(r"\\b(I|my)\\b", fact, re.I):
        raise ValueError("Write about the customer, not with I or my.")
    fact = fact[0].upper() + fact[1:].rstrip(".") + "."
    until = (date.fromisoformat(today) + timedelta(days=days)).isoformat() if days else None
    return {"about": about, "fact": fact, "from": source, "on": today, "until": until}

print(make_entry("C-1", "rides an electric bike", "said", "2027-01-04"))
`,
      tests: `test("A clean entry", lambda: assert_equal(make_entry("C-1", " rides an electric bike ", "said", "2027-01-04"), {"about": "C-1", "fact": "Rides an electric bike.", "from": "said", "on": "2027-01-04", "until": None}))
test("With an end", lambda: assert_equal(make_entry("C-1", "Away on holiday.", "said", "2027-01-30", 14)["until"], "2027-02-13"))
test("Two facts are two entries", lambda: assert_raises(ValueError, lambda: make_entry("C-1", "Rides a bike. Hates rain.", "said", "2027-01-04")))
test("Who is I?", lambda: assert_raises(ValueError, lambda: make_entry("C-1", "I ride an electric bike", "said", "2027-01-04")))
test("Empty", lambda: assert_raises(ValueError, lambda: make_entry("C-1", "  ", "said", "2027-01-04")))
`
    }
  ],
  quiz: [
    { q: 'What belongs in an entry besides the fact?', options: ['About whom, where from, and when', 'The whole conversation it comes from, so that nothing is taken out of context', 'The name of the model'], answer: 0, explain: 'Without that, nobody can decide later which of two entries is right.' },
    { q: 'Why one fact per entry?', options: ['To save room, because short entries take up less space in the database', 'So that it can be found, replaced and deleted on its own', 'Models can\'t read long sentences'], answer: 1, explain: '"Rides an electric bike and is away in May" would have to be deleted in June, halfway.' },
    { q: '"I don\'t want calls." What\'s wrong with saving it like that?', options: ['It\'s too short', 'Nothing', 'Later, nobody knows who "I" is, nor since when it\'s true'], answer: 2, explain: 'An entry has to be understandable on its own.' }
  ],
  project:
  {
    id: 'writing-memory-p',
    title: 'Your form for memories',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which fields does an entry have in your case?', placeholder: '...', rows: 4 }, { label: '2. Who writes: agent, a pass afterwards, or the person?', placeholder: '...', rows: 4 }, { label: '3. The description of the tool `remember`', placeholder: '...', rows: 4 }, { label: '4. Two example entries', placeholder: '...', rows: 4 }],
    checklist: ['An entry can be understood without the conversation', 'It says where it comes from'],
    model: `<p><b>1:</b> plot, fact, from, on, until.</p>
<p><b>2:</b> the agent, only if somebody asks for it. And a form in the profile.</p>
<p><b>3:</b> "Save one fact about a plot or a member that will still matter next season. Not moods, not quarrels."</p>
<p><b>4:</b> "Plot 14 has a greenhouse of 6 m². (list, 2027-03-01)". "Mina wants answers by mail, not by phone. (said, 2027-04-12)".</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
