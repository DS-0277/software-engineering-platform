/* Python version of lessons/ch15-capstones/03-shipping-capstone.js: the code, and the words that differ. */
window.PY_LESSON('shipping-capstone', {
  text: [
    ["<code>null</code>", "<code>None</code>"],
    ["Run a real local Node.js service", "Run a real local Python service"],
    ["Download a small, real <b>Node.js</b> project", "Download a small, real <b>Python</b> project"],
    ["downloads/shipping-capstone.zip", "downloads/shipping-capstone-python.zip"],
    ["Download shipping-capstone.zip</a> (8 KB, 7 files)", "Download shipping-capstone-python.zip</a> (9 KB, 7 files)"],
    ["You need Node.js 22 or newer. Unzip it,", "You need Python 3.10 or newer and nothing to install with pip. Unzip it,"],
    ["<code>node --test\nnode server.mjs</code></pre>", "<code>python3 -m unittest\npython3 server.py</code></pre>\n<p>On Windows, write <code>py</code> instead of <code>python3</code>.</p>"],
    ["<code>policy.mjs</code>", "<code>policy.py</code>"],
    ["<code>server.mjs</code>", "<code>server.py</code>"],
    ["<code>policy.test.mjs</code>", "<code>test_policy.py</code>"],
    ["<code>policy.backup.mjs</code>", "<code>policy_backup.py</code>"],
    ["<code>node --test</code>", "<code>python3 -m unittest</code>"],
    ["or <code>null</code> for \"should abstain\"", "or <code>None</code> for \"should abstain\""],
    ["the server sets request and header timeouts", "the server sets a timeout on every connection"],
    ["Back up policy.mjs", "Back up policy.py"],
    ["Run node --test and see the eval fail", "Run the tests and see the eval fail"]
  ],
  examples: [
    py`
import json

# The same checks as server.py, as a pure function.
def check(content_type, body):
    if content_type != "application/json":
        return {"status": 415, "error": "json_required"}
    if len(body) > 4096:
        return {"status": 413, "error": "body_too_large"}
    try:
        data = json.loads(body)
    except json.JSONDecodeError:
        return {"status": 400, "error": "invalid_json"}
    query = data.get("query") if isinstance(data, dict) else None
    if not isinstance(query, str) or not query.strip():
        return {"status": 400, "error": "query_required"}
    if len(query.strip()) > 320:
        return {"status": 400, "error": "query_too_long"}
    return {"query": query.strip()}

print(check("application/json", '{"query": "  refund timing "}'))
print(check("application/json", '{"query": " "}'))
print(check("text/plain", "hello"))
`
  ],
  tasks: {
    'shp-parse': {
      instructions: `<p>Write <code>read_stream(chunks)</code>. <code>chunks</code> are strings as they arrive from the network; a line may be split across chunks. Join them, split into lines on <code>"\\n"</code>, skip empty lines and parse each as JSON.</p>
          <p>Return <code>{"status": ..., "text": ..., "source": ..., "outcome": ...}</code>:</p>
          <ul>
            <li><code>text</code>: all <code>delta</code> texts joined. <code>source</code>: the source event's id, or <code>None</code>.</li>
            <li><code>status "complete"</code> and <code>outcome</code> from the done event, if a done event arrived and the text after the last newline is empty or whitespace.</li>
            <li><code>status "error"</code> if any event comes after done, a line is not valid JSON, or an event type is unknown. Then <code>source</code> and <code>outcome</code> are <code>None</code>.</li>
            <li>Otherwise <code>status "incomplete"</code>, with <code>source</code> and <code>outcome</code> <code>None</code> (the text is kept, but it is not confirmed).</li>
          </ul>`,
      hint: "Join first, then split; whatever follows the last newline is an unfinished line. *lines, rest = text.split(\"\\n\") separates it.",
      starter: py`
import json

def read_stream(chunks):
    pass
`,
      solution: py`
import json

def read_stream(chunks):
    *lines, rest = "".join(chunks).split("\n")
    text, source, outcome, done = "", None, None, False

    def failed(status):
        return {"status": status, "text": text, "source": None, "outcome": None}

    for line in lines:
        if not line.strip():
            continue
        try:
            event = json.loads(line)
        except json.JSONDecodeError:
            return failed("error")
        if done:
            return failed("error")
        match event:
            case {"type": "start"}:
                pass
            case {"type": "delta", "text": piece}:
                text += piece
            case {"type": "source", "id": source_id}:
                source = source_id
            case {"type": "done", "outcome": result}:
                done, outcome = True, result
            case _:
                return failed("error")

    if not done or rest.strip():
        return failed("incomplete")
    return {"status": "complete", "text": text, "source": source, "outcome": outcome}
`,
      tests: py`
import json
def ev(type, **more): return json.dumps({"type": type, **more}) + "\n"
start = ev("start", requestId="r1") + ev("source", id="SHIP-01", title="Shipping times") + ev("delta", text="Standard ") + ev("delta", text="shipping.")
full = start + ev("done", outcome="grounded")
@test("complete in one chunk")
def _(): assert_equal(read_stream([full]), {"status": "complete", "text": "Standard shipping.", "source": "SHIP-01", "outcome": "grounded"})
@test("split across chunks")
def _(): assert_equal(read_stream([full[:37], full[37:90], full[90:]]), {"status": "complete", "text": "Standard shipping.", "source": "SHIP-01", "outcome": "grounded"})
@test("cut before done")
def _(): assert_equal(read_stream([start]), {"status": "incomplete", "text": "Standard shipping.", "source": None, "outcome": None})
@test("half a line left over")
def _(): assert_equal(read_stream([full + '{"type":"del'])["status"], "incomplete")
@test("event after done")
def _(): assert_equal(read_stream([full + ev("delta", text="x")])["status"], "error")
@test("unknown type")
def _(): assert_equal(read_stream([ev("start") + ev("banner") + ev("done", outcome="abstained")])["status"], "error")
@test("abstention")
def _(): assert_equal(read_stream([ev("start") + ev("delta", text="No evidence.") + ev("done", outcome="abstained")]), {"status": "complete", "text": "No evidence.", "source": None, "outcome": "abstained"})
`
    },
    'shp-project': {
      instructions: `<p>Write <code>read_query(headers, body)</code>, the same checks the server makes before it streams. <code>headers["content-type"]</code> may include parameters such as <code>"; charset=utf-8"</code> and any capitalisation. <code>body</code> is a string.</p>
        <ol>
          <li>Media type (before any <code>;</code>, trimmed, lower-cased) not <code>application/json</code> → <code>{"status": 415, "error": "json_required"}</code></li>
          <li>Body longer than 4096 characters → <code>{"status": 413, "error": "body_too_large"}</code></li>
          <li>Not valid JSON → <code>{"status": 400, "error": "invalid_json"}</code></li>
          <li><code>query</code> missing, not a string, or empty after trimming → <code>{"status": 400, "error": "query_required"}</code></li>
          <li>Trimmed query longer than 320 characters → <code>{"status": 400, "error": "query_too_long"}</code></li>
          <li>Otherwise <code>{"query": ...}</code> with the trimmed query.</li>
        </ol>`,
      hint: "Order matters: type, size, JSON, then the query itself. json.loads(\"null\") gives None, so check for a dict before reading the query.",
      starter: py`
import json

def read_query(headers, body):
    pass
`,
      solution: py`
import json

def problem(status, error):
    return {"status": status, "error": error}

def read_query(headers, body):
    media_type = headers.get("content-type", "").split(";")[0].strip().lower()
    if media_type != "application/json":
        return problem(415, "json_required")
    if len(body) > 4096:
        return problem(413, "body_too_large")
    try:
        data = json.loads(body)
    except json.JSONDecodeError:
        return problem(400, "invalid_json")
    query = data.get("query") if isinstance(data, dict) else None
    if not isinstance(query, str) or not query.strip():
        return problem(400, "query_required")
    if len(query.strip()) > 320:
        return problem(400, "query_too_long")
    return {"query": query.strip()}
`,
      tests: py`
import json
J = {"content-type": "Application/JSON; charset=utf-8"}
@test("valid and trimmed")
def _(): assert_equal(read_query(J, '{"query":"  refund timing  "}'), {"query": "refund timing"})
@test("wrong type")
def _(): assert_equal(read_query({"content-type": "text/plain"}, '{"query":"x"}'), {"status": 415, "error": "json_required"})
@test("missing type")
def _(): assert_equal(read_query({}, '{"query":"x"}')["status"], 415)
@test("too large")
def _(): assert_equal(read_query(J, json.dumps({"query": "x" * 4100})), {"status": 413, "error": "body_too_large"})
@test("bad json")
def _(): assert_equal(read_query(J, "{"), {"status": 400, "error": "invalid_json"})
@test("blank or wrong query")
def _(): assert_equal([read_query(J, body)["error"] for body in ('{"query":"   "}', '{"query":42}', "null")], ["query_required"] * 3)
@test("too long")
def _(): assert_equal(read_query(J, json.dumps({"query": "x" * 321})), {"status": 400, "error": "query_too_long"})
`
    }
  }
});
