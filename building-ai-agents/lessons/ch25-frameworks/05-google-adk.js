window.LESSONS.push({
  id: 'google-adk',
  title: 'Google ADK',
  summary: 'Fixed and free steps together.',
  sections: [
    {
      heading: 'A free agent and a fixed line',
      html: `
<p>Google's Agent Development Kit (ADK) has two building blocks that fit into one another: <b><code>Agent</code></b> (free: the model decides) and <b><code>Workflow</code></b> (fixed: you decide). A line such as "read, look up, write" has fixed steps, and inside each one, a model or a function can do the work. That's the lesson from Chapter 8 as a library.</p>
<p>It exists for Python, TypeScript, Java and Go, it's made for Gemini models but takes others too, and it brings a web page for trying things out: <code>adk web</code>.</p>
`
    },
    {
      heading: 'What stands out',
      html: `
<ul><li><b>Functions are simply tools</b>: name, types and docstring are enough</li><li><b>Approval</b> is an option on the tool: <code>require_confirmation=True</code></li><li>In a <code>Workflow</code>, a <b>plain function</b> can stand between two models. <code>look_up</code> needs no intelligence, only the stock list</li><li>What one step gives back is the input of the next</li><li>It's at home in Google Cloud. It runs elsewhere, but some of the comforts are only there</li></ul>
`,
      examples: [
        { caption: 'Fixed where possible, free where necessary', code: `from spoke import Shop, Model, Agent

shop = Shop()
mail = "Hello, do you have brake pads BP-02 for my bike? Felix"

def reader(text):                                        # stands in for a model: finds the part number
    import re
    return re.search(r"[A-Z]{2}-\\d{2}", text).group()

def look_up(part):                                       # code: can't be mistaken about the stock
    return shop.part_stock(part)

def writer(stock):                                       # stands in for a model: friendly words
    return f"Yes, we have {stock['stock']} of them, for \${stock['price']} each." if stock["stock"] else "Sorry, none at the moment."

value = mail
for step in (reader, look_up, writer):
    value = step(value)
    print(f"{step.__name__:8} gives {value}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'google-adk-1',
      title: 'Lines with branches',
      instructions: `<p>Write <code>workflow(edges, steps, value)</code>. <code>edges</code> goes from the name of a step to the next one: either a name, <code>None</code> (end), or a dictionary from <b>answer</b> to name (<code>"else"</code> for all the rest). It begins at <code>edges["START"]</code>. <code>steps</code> goes from name to function. With an ordinary edge, the value passes on. With a dictionary, the result of the step decides about the way, and the value stays as it was <b>before</b> this step. Give back <code>(value, path)</code>, <code>path</code> being the names in order. More than 50 steps: <code>RuntimeError("too many steps")</code>.</p>`,
      starter: `def workflow(edges, steps, value):
    name, path = edges["START"], []
    return value, path

edges = {"START": "kind", "kind": {"complaint": "rosa", "else": "answer"}, "rosa": None, "answer": None}
steps = {"kind": lambda t: "complaint" if "angry" in t else "question", "rosa": lambda t: "To Rosa: " + t, "answer": lambda t: "Hello!"}
print(workflow(edges, steps, "I'm angry"))
`,
      hint: '<code>target = edges[name]</code>; <code>if isinstance(target, dict): name = target.get(result, target.get("else"))</code>.',
      solution: `def workflow(edges, steps, value):
    name, path = edges["START"], []
    while name is not None:
        if len(path) == 50:
            raise RuntimeError("too many steps")
        path.append(name)
        result, target = steps[name](value), edges[name]
        if isinstance(target, dict):
            name = target.get(result, target.get("else"))
        else:
            value, name = result, target
    return value, path

edges = {"START": "kind", "kind": {"complaint": "rosa", "else": "answer"}, "rosa": None, "answer": None}
steps = {"kind": lambda t: "complaint" if "angry" in t else "question", "rosa": lambda t: "To Rosa: " + t, "answer": lambda t: "Hello!"}
print(workflow(edges, steps, "I'm angry"))
`,
      tests: `test("A straight line", lambda: assert_equal(workflow({"START": "a", "a": "b", "b": None}, {"a": lambda x: x + 1, "b": lambda x: x * 10}, 1), (20, ["a", "b"])))
E = {"START": "kind", "kind": {"complaint": "rosa", "else": "answer"}, "rosa": None, "answer": None}
S = {"kind": lambda t: "complaint" if "angry" in t else "question", "rosa": lambda t: "To Rosa: " + t, "answer": lambda t: "Hello!"}
test("The question keeps its text at the fork", lambda: assert_equal(workflow(E, S, "I'm angry"), ("To Rosa: I'm angry", ["kind", "rosa"])))
test("All the rest", lambda: assert_equal(workflow(E, S, "hi"), ("Hello!", ["kind", "answer"])))
test("A loop with an end", lambda: assert_equal(workflow({"START": "add", "add": "big", "big": {True: None, "else": "add"}}, {"add": lambda x: x + 1, "big": lambda x: x > 2}, 0), (3, ["add", "big"] * 3)))
test("A loop without an end", lambda: assert_raises(RuntimeError, lambda: workflow({"START": "a", "a": "a"}, {"a": lambda x: x}, 0)))
`
    }
  ],
  quiz: [
    { q: 'What fits together in Google\'s ADK?', options: ['Fixed lines (<code>Workflow</code>) and free agents (<code>Agent</code>)', 'Only free agents', 'Only Gemini and Java, because Google doesn\'t allow anything else in it'], answer: 0, explain: 'You decide the way where you know it.' },
    { q: 'In a line, there\'s a function without a model between two agents. Why?', options: ['By mistake', 'The stock can be looked up exactly. That needs no model', 'Because of the costs of storage, which are lower in the middle of a line'], answer: 1, explain: 'Fixed where possible, free where necessary.' },
    { q: 'How does a function become a tool in ADK?', options: ['With a file of JSON that you write by hand and keep beside the function', 'Not at all', 'You put it into the list: name, types and docstring are enough'], answer: 2, explain: 'So a good docstring matters twice.' }
  ],
  project:
  {
    id: 'google-adk-p',
    title: 'Fixed or free?',
    instructions: `<p>Take a task with at least four steps.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which steps are always the same?', placeholder: '...', rows: 4 }, { label: '2. Which of them can be done by an ordinary function?', placeholder: '...', rows: 4 }, { label: '3. Where must a model decide freely?', placeholder: '...', rows: 4 }, { label: '4. Where does the line branch?', placeholder: '...', rows: 4 }],
    checklist: ['The free part is as small as possible'],
    model: `<p><b>1:</b> read the reading, compare, enter, thank.</p>
<p><b>2:</b> compare and enter.</p>
<p><b>3:</b> if the photo is unclear: what to ask for.</p>
<p><b>4:</b> plausible or not.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
