window.LESSONS.push({
  id: 'one-request',
  title: 'One request, piece by piece',
  summary: 'Rules, tools, history and the reply.',
  sections: [
    {
      heading: 'Four things go in',
      html: `
<p>Every step of an agent is one request to the model. It contains:</p>
<ul><li><b>Rules</b> (often called the system prompt): who you are, what always holds</li><li><b>Tools</b>: a name, a description and the inputs of each one</li><li><b>Messages</b>: everything that has happened so far, in order</li><li><b>Settings</b>: which model, how much effort, how long the answer may be</li></ul>
<p>And one thing comes out: a <b>reply</b>. It holds text, or wishes for tools, or both, and a reason why it stopped.</p>
`
    },
    {
      heading: 'Look at it yourself',
      html: `
<p>The practice model has a single method: <code>ask</code>. It's built like the real ones, only smaller.</p>
<p>The reply hasn't looked anything up. It only says: "I'd like to call <code>find_customer</code> with this name." The next move is yours.</p>
`,
      examples: [
        { caption: 'Ask once, by hand', code: `from spoke import Shop, Model
import json

shop, model = Shop(), Model(seed=1)
messages = [{"role": "user", "content": "Is my bike ready? I am Noor Haddad."}]

reply = model.ask(rules="You are Pip. Today is 2027-01-04.", messages=messages, tools=shop.tools(["find_customer", "repair_status"]))
print("text: ", reply.text)
print("calls:", reply.calls)
print("stop: ", reply.stop)
print("tokens in and out:", reply.tokens_in, reply.tokens_out)

print("\\nWhat a tool looks like to the model:")
print(json.dumps(shop.tools(["repair_status"])[0], indent=2))`, jsCaption: 'The same in JavaScript:', js: `const shop = new Shop(), model = new Model({ seed: 1 });
const messages = [{ role: "user", content: "Is my bike ready? I am Noor Haddad." }];

const reply = model.ask({ rules: "You are Pip. Today is 2027-01-04.", messages, tools: shop.tools(["find_customer", "repair_status"]) });
console.log("text: ", reply.text);
console.log("calls:", reply.calls);
console.log("stop: ", reply.stop);
console.log("tokens in and out:", reply.tokensIn, reply.tokensOut);

console.log("\\nWhat a tool looks like to the model:");
console.log(JSON.stringify(shop.tools(["repair_status"])[0], null, 2));` }
      ]
    },
    {
      heading: 'Two kinds of stop',
      html: `
<p><code>reply.stop</code> says why the model has finished writing:</p>
<ul><li><code>"tools"</code>: it wants something and is waiting for the results</li><li><code>"end"</code>: it has nothing more to ask for. This is the answer</li></ul>
<p>Real ones know a few more: cut off because the answer got too long, refused, or paused. An agent has to deal with each of them, because a reply that was cut off may contain <b>half</b> a tool call.</p>
`
    },
    {
      heading: 'The same with a real model',
      html: `
<p>This is how it looks with Claude's Python library. The names differ a little, the parts are the same:</p>
`,
      examples: [
        { caption: 'One request to a real model (checked in December 2026). Needs an account and a key, so it doesn\'t run in this page:', noRun: true, lang: 'python', code: `import anthropic

client = anthropic.Anthropic()

response = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=16000,
    system="You are Pip. Today is 2027-01-04.",
    tools=[{
        "name": "repair_status",
        "description": "Status of the repair job of one customer.",
        "input_schema": {
            "type": "object",
            "properties": {"customer": {"type": "string", "description": "Customer id, like C-1"}},
            "required": ["customer"],
        },
    }],
    messages=[{"role": "user", "content": "Is my bike ready? I am customer C-1."}],
)

print(response.stop_reason)                      # "tool_use" or "end_turn"
for block in response.content:
    if block.type == "tool_use":
        print(block.id, block.name, block.input)` }
      ]
    }
  ],
  exercises: [
    {
      id: 'one-request-1',
      title: 'Two requests, one answer',
      instructions: `<p>Finish the second request by hand. The model wants <code>repair_status</code> for C-1. Run the tool with <code>shop.run(name, input)</code>, which gives back text. Then add two messages to the list: the reply itself (<code>reply.message()</code>), and the result as <code>{"role": "tool", "id": call.id, "content": result}</code>. Then ask again.</p>`,
      starter: `from spoke import Shop, Model

shop, model = Shop(), Model(seed=2)
rules, tools = "You are Pip.", shop.tools(["repair_status"])
messages = [{"role": "user", "content": "Is my bike ready? I am customer C-1."}]

reply = model.ask(rules=rules, messages=messages, tools=tools)
call = reply.calls[0]

# 1. run the tool    2. add two messages    3. ask again
answer = reply

print(answer.text)
`,
      hint: 'First <code>messages.append(reply.message())</code>, then the result. The id tells the model which of its wishes the result belongs to.',
      solution: `from spoke import Shop, Model

shop, model = Shop(), Model(seed=2)
rules, tools = "You are Pip.", shop.tools(["repair_status"])
messages = [{"role": "user", "content": "Is my bike ready? I am customer C-1."}]

reply = model.ask(rules=rules, messages=messages, tools=tools)
call = reply.calls[0]

result = shop.run(call.name, call.input)
messages.append(reply.message())
messages.append({"role": "tool", "id": call.id, "content": result})
answer = model.ask(rules=rules, messages=messages, tools=tools)

print(answer.text)
`,
      tests: `test("The tool really ran", lambda: assert_equal(shop.calls, [{"tool": "repair_status", "input": {"customer": "C-1"}}]))
test("Three messages: question, wish, result", lambda: assert_equal([m["role"] for m in messages], ["user", "assistant", "tool"]))
test("The result has the id of the wish", lambda: assert_equal(messages[-1]["id"], messages[1]["calls"][0]["id"]))
test("The last reply is an answer", lambda: assert_equal((answer.stop, "$85" in answer.text), ("end", True)))
`
    }
  ],
  quiz: [
    { q: 'What\'s in a request to a model that works as an agent?', options: ['Rules, tools, all the messages so far, and settings', 'Only the latest message, because the provider still knows everything that came before it', 'The code of the tools'], answer: 0, explain: 'The model never sees your code, only the description. And it gets everything again each time.' },
    { q: 'The reply says <code>stop: "tools"</code>. What now?', options: ['The work is finished', 'The model is running the tools now, so you wait until it sends you the finished answer', 'You run them, add the results to the messages, and ask again'], answer: 2, explain: 'That sentence is the whole loop of Chapter 3.' },
    { q: 'Why does a result carry an id?', options: ['For the bill', 'So that the model knows which of its wishes it belongs to', 'So that nobody can read it'], answer: 1, explain: 'With three calls at the same time, that\'s essential.' }
  ],
  project:
  {
    id: 'one-request-p',
    title: 'Draw your request',
    instructions: `<p>On paper or in words: what does one request of your own agent contain?</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Rules, in three sentences', placeholder: '...', rows: 4 }, { label: '2. Two tools: name, one sentence, inputs', placeholder: '...', rows: 4 }, { label: '3. The first three messages of a typical conversation', placeholder: '...', rows: 4 }, { label: '4. What should the last reply look like?', placeholder: '...', rows: 4 }],
    checklist: ['Each tool says what goes in', 'I wrote down what the model asks for, and what my code does with it'],
    model: `<p><b>1:</b> You help members of the allotment club. Today is ... Answer from the rules and name the paragraph.</p>
<p><b>2:</b> <code>search_rules(question)</code>: finds paragraphs. <code>water_days(month)</code>: gives the dates.</p>
<p><b>3:</b> user: "When is the water on in June?" Assistant wants <code>water_days("June")</code>. Result: "Mon and Thu, 7 to 9".</p>
<p><b>4:</b> "Mondays and Thursdays from 7 to 9, says paragraph 12."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
