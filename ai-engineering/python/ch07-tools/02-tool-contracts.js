/* Python version of lessons/ch07-tools/02-tool-contracts.js: the code, and the words that differ. */
window.PY_LESSON('tool-contracts', {
  text: [
    ["<code>additionalProperties: false</code>", "<code>additionalProperties: False</code>"],
    ["<code>reason: 'damaged' | 'late' | 'unwanted' | 'other'</code>", "<code>reason: \"damaged\" | \"late\" | \"unwanted\" | \"other\"</code>"],
    ["<code>isError: true</code>", "<code>is_error: True</code>"],
    ["isError", "is_error"]
  ],
  examples: [
    py`
get_order = next(t for t in AI.shop().tools if t["name"] == "get_order")
for args in [{"order_id": "OL-1042"}, {"order_id": "1042"}, {}, {"order_id": "OL-1042", "include_history": True}]:
    print(args, "→", AI.validate(get_order["input_schema"], args))
`,
    py`
shop = AI.shop()
r = shop.run("find_customer", {"email": "ana@example.com"})
print(len(r["content"]), "characters:", r["content"])
print("≈ tokens:", AI.count_tokens(r["content"]))
`
  ],
  tasks: {
    'tk-lint': {
      instructions: `<p>Write <code>lint_tool(tool)</code> that returns a list of problems (strings, in this order of checks) for a tool definition <code>{"name": ..., "description": ..., "input_schema": ...}</code>:</p>
<ol>
  <li><code>"name must be snake_case"</code> unless the whole name matches <code>[a-z][a-z0-9]*(_[a-z0-9]+)+</code> (lowercase words joined by underscores, at least two words, like <code>get_order</code>).</li>
  <li><code>"description too short"</code> if the description is missing or under 30 characters.</li>
  <li><code>"schema must set additionalProperties: False"</code> unless <code>input_schema["additionalProperties"]</code> is <code>False</code>.</li>
  <li>For each property, in order, without a <code>description</code> and without an <code>enum</code>: <code>"describe parameter NAME"</code>.</li>
</ol>
<p>A clean tool returns <code>[]</code>.</p>`,
      hint: "Four checks in order. re.fullmatch checks the whole name, and .items() keeps the property order.",
      starter: py`
def lint_tool(tool):
    pass
`,
      solution: py`
import re

def lint_tool(tool):
    problems = []
    if not re.fullmatch(r"[a-z][a-z0-9]*(_[a-z0-9]+)+", tool.get("name", "")):
        problems.append("name must be snake_case")
    if len(tool.get("description", "")) < 30:
        problems.append("description too short")
    schema = tool.get("input_schema", {})
    if schema.get("additionalProperties") is not False:
        problems.append("schema must set additionalProperties: False")
    for name, prop in schema.get("properties", {}).items():
        if "description" not in prop and "enum" not in prop:
            problems.append(f"describe parameter {name}")
    return problems
`,
      demo: py`print(lint_tool({"name": "lookup", "description": "Gets data.", "input_schema": {"type": "object", "properties": {"id": {"type": "string"}}}}))`,
      tests: py`
@test("weak tool")
def _(): assert_equal(lint_tool({"name": "lookup", "description": "Gets data.", "input_schema": {"type": "object", "properties": {"id": {"type": "string"}}}}), ["name must be snake_case", "description too short", "schema must set additionalProperties: False", "describe parameter id"])
@test("clean tool")
def _(): assert_equal(lint_tool({"name": "get_order", "description": "Get one order by its order id, like OL-1042.", "input_schema": {"type": "object", "properties": {"order_id": {"type": "string", "description": "like OL-1042"}}, "additionalProperties": False}}), [])
@test("enum counts as described")
def _(): assert_equal(lint_tool({"name": "set_reason", "description": "Set the reason on a refund request, as one of four codes.", "input_schema": {"type": "object", "properties": {"reason": {"enum": ["a", "b"]}, "note": {}}, "additionalProperties": False}}), ["describe parameter note"])
@test("camelCase and single words are not snake_case")
def _():
    for name in ["getOrder", "orders"]: assert_equal(lint_tool({"name": name, "description": "x" * 40, "input_schema": {"additionalProperties": False}}), ["name must be snake_case"])
@test("the shop get_order tool passes")
def _(): assert_equal(lint_tool(AI.shop().tools[2]), [])
`
    },
    'tk-project': {
      instructions: `<p>Write <code>class Tool</code>, created with <code>Tool(name, description, input_schema, handler, max_chars=300)</code>. It keeps <code>name</code>, <code>description</code> and <code>input_schema</code> as attributes, and has a method <code>call(args)</code> that returns <code>{"content": ..., "is_error": ...}</code> and never raises an error:</p>
<ol>
  <li>Validate with <code>AI.validate(input_schema, args)</code>. If there are problems, return <code>is_error</code> <code>True</code> with content <code>"Invalid input: "</code> plus the problems joined by <code>"; "</code>, without calling the handler.</li>
  <li>Run <code>handler(**args)</code>. If it raises an error, return <code>is_error</code> <code>True</code> with the error's message.</li>
  <li>Turn the result into text: strings stay as they are, anything else goes through <code>json.dumps</code>.</li>
  <li>If the text is longer than <code>max_chars</code>, keep the first <code>max_chars</code> characters and add <code>" … [truncated N chars]"</code> where N is how many were cut.</li>
</ol>`,
      hint: "Validate, then try/except around the handler, then json.dumps and cut.",
      starter: py`
class Tool:
    def __init__(self, name, description, input_schema, handler, max_chars=300):
        self.name = name
        self.description = description
        self.input_schema = input_schema
        self.handler = handler
        self.max_chars = max_chars

    def call(self, args):
        pass
`,
      solution: py`
import json

class Tool:
    def __init__(self, name, description, input_schema, handler, max_chars=300):
        self.name = name
        self.description = description
        self.input_schema = input_schema
        self.handler = handler
        self.max_chars = max_chars

    def call(self, args):
        problems = AI.validate(self.input_schema, args)
        if problems:
            return {"content": "Invalid input: " + "; ".join(problems), "is_error": True}
        try:
            result = self.handler(**args)
        except Exception as error:
            return {"content": str(error), "is_error": True}
        text = result if isinstance(result, str) else json.dumps(result)
        extra = len(text) - self.max_chars
        if extra > 0:
            text = f"{text[:self.max_chars]} … [truncated {extra} chars]"
        return {"content": text, "is_error": False}
`,
      demo: py`
echo = Tool(
    name="echo_text",
    description="Return the text you are given, unchanged.",
    input_schema={"type": "object", "properties": {"text": {"type": "string"}}, "required": ["text"], "additionalProperties": False},
    handler=lambda text: text,
)
print(echo.call({"text": "hello"}), echo.call({}))
`,
      tests: py`
schema = {"type": "object", "properties": {"text": {"type": "string"}}, "required": ["text"], "additionalProperties": False}
def tool(handler, **k): return Tool(name="a_b", description="d", input_schema=schema, handler=handler, **k)
def broken(text): raise RuntimeError("service down")
@test("keeps the definition")
def _(): t = Tool("echo_text", "d", schema, lambda text: text); assert_equal(t.name, "echo_text"); assert_equal(t.input_schema, schema); assert_equal(t.call({"text": "a"})["content"], "a")
@test("runs and returns text")
def _(): assert_equal(tool(lambda text: text).call({"text": "hi"}), {"content": "hi", "is_error": False})
@test("validation error without calling the handler")
def _():
    ran = []
    assert_equal(tool(lambda **k: ran.append(1)).call({"text": 1, "extra": 2}), {"content": "Invalid input: text must be a string; unknown field extra", "is_error": True}); assert_equal(ran, [])
@test("handler errors become results")
def _(): assert_equal(tool(broken).call({"text": "x"}), {"content": "service down", "is_error": True})
@test("dicts become JSON")
def _(): assert_equal(tool(lambda text: {"n": len(text)}).call({"text": "abc"})["content"], '{"n": 3}')
@test("long results are truncated and say so")
def _(): assert_equal(tool(lambda text: text * 10, max_chars=12).call({"text": "abcd"})["content"], "abcdabcdabcd … [truncated 28 chars]")
`
    }
  }
});
