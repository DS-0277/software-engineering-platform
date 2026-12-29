window.LESSONS.push({
  id: 'second-tool',
  title: 'A second tool',
  summary: 'Letting the model choose.',
  sections: [
    {
      heading: 'A function becomes a tool',
      html: `
<p>So far, Pip has used the workshop's ready-made tools. Now you make one yourself. A tool is a function plus a description for the model:</p>
<p><code>@tool</code> reads the function: its name, the text below it, the inputs and their types. From that, it writes what the model gets to see. Almost every library works like this.</p>
`,
      examples: [
        { caption: 'A tool of your own', code: `from spoke import tool, Agent, Model, show
import json

@tool
def tyre_pressure(work: str, weight: int = 75):
    """Recommended tyre pressure in bar for one kind of bike.
    work: Kind of bike: city, racing or mountain
    weight: Weight of the rider in kilograms"""
    base = {"city": 4.0, "racing": 7.0, "mountain": 2.2}[work]
    return {"bike": work, "bar": round(base * weight / 75, 1)}

print(json.dumps({k: tyre_pressure[k] for k in ("name", "description", "input_schema")}, indent=1))
print(tyre_pressure["run"]("racing", 90))`, jsCaption: 'The same in JavaScript:', js: `const tyrePressure = tool({
  name: "tyre_pressure",
  description: "Recommended tyre pressure in bar for one kind of bike.",
  input: { work: "Kind of bike: city, racing or mountain", weight: "Weight of the rider in kilograms" },
  run: ({ work, weight = 75 }) => ({ bike: work, bar: Math.round({ city: 4, racing: 7, mountain: 2.2 }[work] * weight / 7.5) / 10 })
});
console.log(tyrePressure.name, tyrePressure.input_schema.properties);
console.log(tyrePressure.run({ work: "racing", weight: 90 }));` }
      ]
    },
    {
      heading: 'The model chooses by the words',
      html: `
<p>The model never sees your code. It decides between two tools <b>only by name and description</b>. So this is the text you should put the most work into:</p>
<p>A good description says three things: <b>what</b> it does, <b>when</b> to use it (and when not), and <b>what comes back</b>.</p>
`,
      examples: [
        { caption: 'Before and after:', noRun: true, lang: 'text', code: `get_data: Gets data.

part_stock: How many of a part are in stock, its price, and the day
when more arrive. Use it before every booking that needs a part.
Not for the price of a repair: that is price_of.` }
      ],
      tip: 'Give the description to a colleague without the code. If they ask "and which one do I take for ...?", then the model is asking itself the same thing.'
    }
  ],
  exercises: [
    {
      id: 'second-tool-1',
      title: 'One of two',
      instructions: `<p>There are <code>search_guide</code> ("Searches the guide") and <code>price_of</code> ("Price and minutes for one kind of work"). For "What does a new chain cost?", Pip often takes the guide. What helps first?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Write into the rules in capital letters that prices are important', why: 'Far away from the place where the choice is made, and it says nothing about which tool.' },
      { text: 'Take the guide away', why: 'Then questions about warranty and opening hours can\'t be answered any more.' },
      { text: 'Say in the description of the guide what\'s in it, and that prices aren\'t', why: 'The model can only choose by what it reads. Now it reads the difference.' }
    ],
      answer: 2
    },
    {
      id: 'second-tool-2',
      title: 'A tool for the loan bikes',
      instructions: `<p>Write the tool <code>loan_bike(days)</code>. It tells whether a loan bike is available for a number of days. There are two of them, <code>LENT</code> says how many are out. The result: <code>{"available": True, "price": 0}</code>. For more than 14 days, it raises a <code>ToolError</code> with a text that contains <code>14</code>. The description must say what it's for, and the line for <code>days</code> must have a text.</p>`,
      starter: `from spoke import tool, ToolError

LENT = 1

@tool
def loan_bike(days: int):
    """Loan."""
    return {}

print(loan_bike["description"], loan_bike["input_schema"]["properties"])
`,
      hint: 'The docstring has two parts: the sentence, and a line <code>days: How many days ...</code>. The type <code>int</code> becomes "integer".',
      solution: `from spoke import tool, ToolError

LENT = 1

@tool
def loan_bike(days: int):
    """Tells whether a loan bike is free while the customer's own bike is being repaired, and what it costs.
    days: How many days the customer needs it, 1 to 14"""
    if days > 14:
        raise ToolError("A loan bike can be lent for 14 days at most. Ask for a shorter time.")
    return {"available": LENT < 2, "price": 0}

print(loan_bike["description"], loan_bike["input_schema"]["properties"])
`,
      tests: `test("One bike is still free", lambda: assert_equal(loan_bike["run"](days=3), {"available": True, "price": 0}))
def none():
    g = loan_bike["run"].__globals__; old = g["LENT"]; g["LENT"] = 2
    try: assert_equal(loan_bike["run"](days=3)["available"], False)
    finally: g["LENT"] = old
test("When both are out, it says so", none)
def long():
    try: loan_bike["run"](days=20)
    except ToolError as e: assert_true("14" in str(e), "name the limit"); return
    raise AssertionError("20 days must raise a ToolError")
test("20 days are too long", long)
test("The description says what it is for", lambda: assert_true(len(loan_bike["description"].split()) >= 8 and "bike" in loan_bike["description"].lower(), "write at least 8 words"))
test("The input is described, and is a whole number", lambda: assert_equal((loan_bike["input_schema"]["properties"]["days"]["type"], loan_bike["input_schema"]["properties"]["days"]["description"] != ""), ("integer", True)))
`
    }
  ],
  quiz: [
    { q: 'By what does a model choose a tool?', options: ['By name, description and inputs', 'By reading the code of the functions and estimating which one is the quickest', 'By the order in the list'], answer: 0, explain: 'That\'s why the description is a piece of work of its own.' },
    { q: 'What belongs in a good description?', options: ['How it was programmed', 'What it does, when to use it, and what comes back', 'As many words as possible, so that every conceivable question about it is answered'], answer: 1, explain: 'And what it\'s <i>not</i> for, if there\'s a tool that looks similar.' },
    { q: 'What does <code>@tool</code> do here?', options: ['It runs the function at once', 'It makes the function faster', 'It reads name, text and inputs, and builds the description for the model from them'], answer: 2, explain: 'The function itself stays an ordinary function that you can test.' }
  ],
  project:
  {
    id: 'second-tool-p',
    title: 'Two tools for your agent',
    instructions: `<p>Write the descriptions for the two most important tools of your own agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. First tool: name, what, when, what comes back', placeholder: '...', rows: 4 }, { label: '2. Second tool: the same', placeholder: '...', rows: 4 }, { label: '3. One question where both could fit. How does the model tell them apart?', placeholder: '...', rows: 4 }],
    checklist: ['Each name begins with a verb or says exactly what comes back', 'Somebody else could pick the right one by reading only the text'],
    model: `<p><b>1:</b> <code>search_rules(question)</code>: finds up to three paragraphs of the club rules, with their numbers. For everything that is allowed or forbidden.</p>
<p><b>2:</b> <code>water_days(month)</code>: the days and times when the water is on. Not for the price of water: that's in the rules.</p>
<p><b>3:</b> "What does watering in June cost?" The second description sends it to the rules.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
