window.LESSONS.push({
  id: 'first-server',
  title: 'Your first server',
  summary: 'Tools for Spoke & Bell\'s calendar.',
  sections: [
    {
      heading: 'Fifteen lines',
      html: `
<p>This is the calendar as a server, with the official Python package (version 2, checked in December 2026). It needs a computer of its own, so here you only read it:</p>
<p>You know all of this already: name, description, inputs. The package makes the schema out of the types, just like our <code>@tool</code>.</p>
`,
      examples: [
        { caption: 'server.py', noRun: true, lang: 'python', code: `from mcp.server import MCPServer
from calendar_core import free_slots, book          # your tested functions

mcp = MCPServer("Spoke & Bell calendar")

@mcp.tool()
def free_times(day: str) -> list[str]:
    """Free appointment times on one day. day: a date like 2027-01-08"""
    return free_slots(day)

@mcp.tool()
def book_time(customer: str, day: str, time: str, work: str) -> dict:
    """Book a repair appointment. Changes the calendar.
    Look for a free time with free_times first."""
    return book(customer, day, time, work)

if __name__ == "__main__":
    mcp.run()                                       # or transport="streamable-http"` }
      ]
    },
    {
      heading: 'What goes over the line',
      html: `
<p>Below it, there's nothing mysterious: <b>JSON</b>, back and forth. A client asks <code>tools/list</code>, later <code>tools/call</code>. The name for this format is JSON-RPC: each question has an <code>id</code>, and the answer carries the same one.</p>
`
    },
    {
      heading: 'Two ways in',
      html: `
<ul><li><b>stdio</b>: the client starts your server as a program on the same computer and talks to it through input and output. Good for tools on one's own machine</li><li><b>Streamable HTTP</b>: the server runs somewhere on the network. Good for everything that several people use</li></ul>
<p>With stdio, there's a classic trap: an ordinary <code>print()</code> for debugging lands right in the middle of the messages, and the client hangs up. Print to <code>stderr</code> instead.</p>
<p>Look at the two kinds of errors. "Friday isn't a date" comes back as a normal <b>result</b> with <code>isError</code>, because the model can do something about it. "That method doesn't exist" is a protocol <b>error</b>: that's for whoever wrote the client.</p>
`,
      examples: [
        { caption: 'A tiny server, built by hand', code: `from spoke import Shop, ToolError
import json

shop = Shop()
NAMES = ["free_slots", "book_repair"]

def handle(text):
    q = json.loads(text)
    answer = {"jsonrpc": "2.0", "id": q["id"]}
    if q["method"] == "tools/list":
        tools = [{"name": t["name"], "description": t["description"], "inputSchema": t["input_schema"]} for t in shop.tools(NAMES)]
        answer["result"] = {"resultType": "complete", "tools": tools, "ttlMs": 60000, "cacheScope": "public"}
    elif q["method"] == "tools/call" and q["params"]["name"] in NAMES:
        try:
            out, bad = shop.run(q["params"]["name"], q["params"]["arguments"]), False
        except ToolError as error:
            out, bad = str(error), True                      # an error for the model
        answer["result"] = {"resultType": "complete", "content": [{"type": "text", "text": out}], "isError": bad}
    else:
        answer["error"] = {"code": -32601, "message": "Unknown method or tool"}      # an error for the programmer
    return json.dumps(answer)

ask = lambda method, **params: json.dumps({"jsonrpc": "2.0", "id": 7, "method": method, "params": params})
print(handle(ask("tools/list"))[:180], "...")
print(handle(ask("tools/call", name="free_slots", arguments={"day": "2027-01-08"})))
print(handle(ask("tools/call", name="free_slots", arguments={"day": "Friday"})))
print(handle(ask("coffee/make")))` }
      ]
    }
  ],
  exercises: [
    {
      id: 'first-server-1',
      title: 'The core of a server',
      instructions: `<p>Write <code>handle(q, tools)</code>. <code>q</code> is the request as a dictionary, <code>tools</code> a dictionary from name to function. Give back the answer as a dictionary with <code>jsonrpc</code>, <code>id</code>, and:</p>
<ul><li><code>tools/call</code>, tool exists: <code>result</code> with <code>content</code> (a list with one text) and <code>isError: False</code></li><li>The function raises a <code>ValueError</code>: the same with its text and <code>isError: True</code></li><li>Unknown tool or method: <code>error</code> with <code>code</code> -32601</li></ul>
<p>In every <code>result</code>, <code>resultType</code> is <code>"complete"</code>.</p>`,
      starter: `def handle(q, tools):
    return {"jsonrpc": "2.0", "id": 0}

print(handle({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "hello", "arguments": {"who": "Rosa"}}}, {"hello": lambda who: f"Hello {who}"}))
`,
      hint: '<code>tools[name](**arguments)</code> calls it. The text goes into <code>[{"type": "text", "text": str(out)}]</code>.',
      solution: `def handle(q, tools):
    base = {"jsonrpc": "2.0", "id": q["id"]}
    p = q.get("params", {})
    if q["method"] != "tools/call" or p.get("name") not in tools:
        return {**base, "error": {"code": -32601, "message": "Unknown method or tool"}}
    try:
        out, bad = tools[p["name"]](**p.get("arguments", {})), False
    except ValueError as error:
        out, bad = error, True
    return {**base, "result": {"resultType": "complete", "content": [{"type": "text", "text": str(out)}], "isError": bad}}

print(handle({"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "hello", "arguments": {"who": "Rosa"}}}, {"hello": lambda who: f"Hello {who}"}))
`,
      tests: `def no(day): raise ValueError("no such day")
Q = lambda name, method="tools/call", **a: {"jsonrpc": "2.0", "id": 5, "method": method, "params": {"name": name, "arguments": a}}
T = {"hello": lambda who: f"Hello {who}", "no": no}
test("A call gives a result", lambda: assert_equal(handle(Q("hello", who="Rosa"), T)["result"], {"resultType": "complete", "content": [{"type": "text", "text": "Hello Rosa"}], "isError": False}))
test("The id comes back", lambda: assert_equal(handle(Q("hello", who="x"), T)["id"], 5))
test("An error for the model is a result", lambda: assert_equal((handle(Q("no", day="x"), T)["result"]["isError"], handle(Q("no", day="x"), T)["result"]["content"][0]["text"]), (True, "no such day")))
test("An unknown tool is a protocol error", lambda: assert_equal(handle(Q("x"), T)["error"]["code"], -32601))
test("An unknown method too", lambda: assert_equal(handle(Q("hello", method="coffee/make"), T)["error"]["code"], -32601))
`
    }
  ],
  quiz: [
    { q: 'What goes back and forth between client and server?', options: ['JSON messages with a method and an id', 'Python code that the server runs and whose result it sends back as a file', 'Pictures of the screen'], answer: 0, explain: 'That\'s why client and server can be written in different languages.' },
    { q: '"Friday" isn\'t a valid date. How does the server report it?', options: ['With a crash', 'As a normal result with <code>isError</code>, so that the model can correct itself', 'As an "unknown method", so that the client asks for the list of tools again'], answer: 1, explain: 'Protocol errors are for people who write clients.' },
    { q: 'Your stdio server dies as soon as you add a <code>print("here")</code>. Why?', options: ['print is too slow', 'Python doesn\'t allow it', 'The text lands between the JSON messages'], answer: 2, explain: 'Debugging output belongs on stderr.' }
  ],
  project:
  {
    id: 'first-server-p',
    title: 'Your server on one page',
    instructions: `<p>Plan a server for the tools of your own agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Its name, and the two or three tools', placeholder: '...', rows: 4 }, { label: '2. stdio or HTTP? Why?', placeholder: '...', rows: 4 }, { label: '3. A mistake the model can correct, and the text for it', placeholder: '...', rows: 4 }, { label: '4. If you have Python on your computer: `uv add "mcp[cli]"`, then try the fifteen lines with `uv run mcp dev server.py`. What did you see?', placeholder: '...', rows: 4 }],
    checklist: ['The tools are functions that also work without the server'],
    model: `<p><b>1:</b> "Garden club": <code>search_rules</code>, <code>water_days</code>.</p>
<p><b>2:</b> HTTP, because the committee and the display at the gate both need it.</p>
<p><b>3:</b> "There is no month 'Jun 2027'. Write only the name, like June."</p>
<p><b>4:</b> the inspector opens in the browser, with both tools in a list. I called <code>water_days</code> with "June" and saw the JSON.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
