/* Python version of lessons/ch04-prompting/03-structured-output.js: the code, and the words that differ. */
window.PY_LESSON('structured-output', {
  examples: [
    py`
import json, re

def parse_model_json(text):
    cleaned = re.sub(r"^\`\`\`(json)?|\`\`\`\s*$", "", text, flags=re.M)
    start, end = cleaned.find("{"), cleaned.rfind("}")
    if start == -1 or end < start:
        return {"ok": False, "error": "no JSON object found"}
    try:
        return {"ok": True, "value": json.loads(cleaned[start:end + 1])}
    except json.JSONDecodeError as e:
        return {"ok": False, "error": str(e)}

print(parse_model_json('Sure! Here it is:\n\`\`\`json\n{"category": "billing", "urgent": true}\n\`\`\`'))
print(parse_model_json('{"category": "billing",}'))
`
  ],
  tasks: {
    'so-validate': {
      instructions: `<p>Write <code>validate(schema, value)</code> that returns a list of error strings (empty if valid) for this small subset of JSON Schema. <code>value</code> is what <code>json.loads</code> returned, so a JSON object is a <code>dict</code> and JSON's <code>null</code> is <code>None</code>.</p>
<ul>
  <li><code>schema["type"]</code> is <code>"object"</code> with <code>properties</code>, <code>required</code> (a list) and optional <code>"additionalProperties": False</code>.</li>
  <li>Each property has a <code>type</code>: one of <code>"string"</code>, <code>"number"</code>, <code>"boolean"</code>, or a list of types that may include <code>"null"</code>. It may have an <code>enum</code>.</li>
</ul>
<p>Error messages, exactly: <code>"not an object"</code>, <code>"missing NAME"</code>, <code>"unexpected NAME"</code>, <code>"NAME should be TYPE"</code> (TYPE joined with <code>" or "</code> if it is a list), <code>"NAME must be one of A, B, C"</code>. Check in this order: object, then required fields in order, then each key of the value in order (unexpected, then type, then enum).</p>`,
      hint: "Write a small function that names the JSON type of a Python value. Check bool before numbers, because in Python True is also an int.",
      starter: py`
def validate(schema, value):
    pass
`,
      solution: py`
def json_type(v):
    if v is None:
        return "null"
    if isinstance(v, bool):             # before int: True is an int in Python
        return "boolean"
    if isinstance(v, (int, float)):
        return "number"
    return "string" if isinstance(v, str) else "object"

def validate(schema, value):
    if not isinstance(value, dict):
        return ["not an object"]
    errors = [f"missing {name}" for name in schema.get("required", []) if name not in value]
    for name, v in value.items():
        prop = schema["properties"].get(name)
        if prop is None:
            if schema.get("additionalProperties") is False:
                errors.append(f"unexpected {name}")
            continue
        types = prop["type"] if isinstance(prop["type"], list) else [prop["type"]]
        if json_type(v) not in types:
            errors.append(f"{name} should be {' or '.join(types)}")
        elif "enum" in prop and v not in prop["enum"]:
            errors.append(f"{name} must be one of {', '.join(prop['enum'])}")
    return errors
`,
      demo: py`
schema = {
    "type": "object",
    "properties": {
        "category": {"type": "string", "enum": ["billing", "delivery", "returns", "other"]},
        "order_id": {"type": ["string", "null"]},
        "urgent": {"type": "boolean"},
    },
    "required": ["category", "order_id", "urgent"],
    "additionalProperties": False,
}
print(validate(schema, {"category": "billing", "order_id": None, "urgent": True}))
print(validate(schema, {"category": "shipping", "urgent": "yes", "mood": "cross"}))
`,
      tests: py`
S = {"type": "object", "properties": {"category": {"type": "string", "enum": ["billing", "delivery", "returns", "other"]}, "order_id": {"type": ["string", "null"]}, "urgent": {"type": "boolean"}}, "required": ["category", "order_id", "urgent"], "additionalProperties": False}
@test("a valid object has no errors")
def _(): assert_equal(validate(S, {"category": "billing", "order_id": None, "urgent": True}), [])
@test("not an object")
def _():
    for v in ["hi", None, []]: assert_equal(validate(S, v), ["not an object"])
@test("all the errors, in order")
def _(): assert_equal(validate(S, {"category": "shipping", "urgent": "yes", "mood": "cross"}), ["missing order_id", "category must be one of billing, delivery, returns, other", "urgent should be boolean", "unexpected mood"])
@test("nullable types")
def _(): assert_equal(validate(S, {"category": "other", "order_id": 5, "urgent": False}), ["order_id should be string or null"])
@test("True is a boolean, not a number")
def _(): assert_equal(validate({"properties": {"n": {"type": "number"}}}, {"n": True}), ["n should be number"])
@test("extra keys allowed without additionalProperties: False")
def _(): assert_equal(validate({k: v for k, v in S.items() if k != "additionalProperties"}, {"category": "other", "order_id": "A-1", "urgent": False, "x": 1}), [])
`
    },
    'so-project': {
      instructions: `<p>Build an extraction loop with one repair attempt. Write <code>extract(email, ask)</code> where <code>ask(messages)</code> is a function that calls a model and returns its <b>text</b>. (The checks pass in fake models.)</p>
<ol>
  <li>Call <code>ask([{"role": "user", "content": "Extract JSON {order_id, urgent} from:\\n" + email}])</code>.</li>
  <li>Parse the text with <code>json.loads</code> (catch errors). Check: <code>order_id</code> is a string that <b>appears in the email</b> or is <code>None</code>; <code>urgent</code> is a <code>bool</code>. Collect error strings.</li>
  <li>If valid, return <code>{"ok": True, "value": ..., "attempts": 1}</code>.</li>
  <li>If not, call <code>ask</code> once more with the first message, an <code>assistant</code> message containing the bad text, and a <code>user</code> message <code>"Fix these problems and reply with JSON only: " + "; ".join(errors)</code>. Validate again; return <code>{"ok": True, "value": ..., "attempts": 2}</code> or <code>{"ok": False, "errors": ..., "attempts": 2}</code>.</li>
</ol>
<p>Use these error strings: <code>"invalid JSON"</code>, <code>"order_id not in email"</code>, <code>"urgent must be boolean"</code>.</p>`,
      hint: "Write a check(text, email) helper that returns the value and a list of errors, and use it twice. A bad json.loads raises json.JSONDecodeError.",
      starter: py`
import json

def extract(email, ask):
    pass
`,
      solution: py`
import json

def check(text, email):
    try:
        value = json.loads(text)
    except json.JSONDecodeError:
        return None, ["invalid JSON"]
    errors = []
    order_id = value.get("order_id")
    if order_id is not None and not (isinstance(order_id, str) and order_id in email):
        errors.append("order_id not in email")
    if not isinstance(value.get("urgent"), bool):
        errors.append("urgent must be boolean")
    return value, errors

def extract(email, ask):
    messages = [{"role": "user", "content": "Extract JSON {order_id, urgent} from:\n" + email}]
    for attempt in (1, 2):
        text = ask(messages)
        value, errors = check(text, email)
        if not errors:
            return {"ok": True, "value": value, "attempts": attempt}
        messages = messages + [
            {"role": "assistant", "content": text},
            {"role": "user", "content": "Fix these problems and reply with JSON only: " + "; ".join(errors)},
        ]
    return {"ok": False, "errors": errors, "attempts": 2}
`,
      demo: py`
email = "Hi, order A-1234 never arrived and I need it for tomorrow!"
replies = iter(['{"order_id": "A-9999", "urgent": true}', '{"order_id": "A-1234", "urgent": true}'])
print(extract(email, lambda messages: next(replies)))
`,
      tests: py`
EMAIL = "Hi, order A-1234 never arrived and I need it for tomorrow!"
def fake(*replies):
    left, seen = list(replies), []
    def ask(messages): seen.append(messages); return left.pop(0)
    ask.seen = seen
    return ask
@test("valid first time")
def _(): assert_equal(extract(EMAIL, fake('{"order_id": "A-1234", "urgent": true}')), {"ok": True, "value": {"order_id": "A-1234", "urgent": True}, "attempts": 1})
@test("a null order id is allowed")
def _(): assert_equal(extract("Where is my parcel?", fake('{"order_id": null, "urgent": false}'))["ok"], True)
@test("repairs a wrong order id")
def _(): assert_equal(extract(EMAIL, fake('{"order_id": "A-9999", "urgent": true}', '{"order_id": "A-1234", "urgent": true}')), {"ok": True, "value": {"order_id": "A-1234", "urgent": True}, "attempts": 2})
@test("sends the errors back")
def _():
    f = fake('{"order_id": "A-9999", "urgent": "yes"}', '{"order_id": "A-1234", "urgent": true}'); extract(EMAIL, f); m = f.seen[1]
    assert_equal(len(m), 3); assert_equal(m[1], {"role": "assistant", "content": '{"order_id": "A-9999", "urgent": "yes"}'})
    assert_equal(m[2]["content"], "Fix these problems and reply with JSON only: order_id not in email; urgent must be boolean")
@test("gives up after one repair")
def _(): assert_equal(extract(EMAIL, fake("oops", "still not json")), {"ok": False, "errors": ["invalid JSON"], "attempts": 2})
`
    }
  }
});
