/* Python version of lessons/ch07-tools/05-mcp.js: the code, and the words that differ. */
window.PY_LESSON('mcp', {
  tasks: {
    'mcp-rpc': {
      instructions: `<p>Write <code>handle(tools, msg)</code> for a tiny MCP-style server. <code>tools</code> is a list of <code>{"name": ..., "description": ..., "input_schema": ..., "handler": ...}</code>; <code>msg</code> is a JSON-RPC request as a dict. The protocol's own field names are in camelCase, so your replies use <code>inputSchema</code> and <code>isError</code>. Always answer with <code>{"jsonrpc": "2.0", "id": msg["id"], ...}</code>:</p>
<ul>
  <li><code>tools/list</code> → <code>"result": {"resultType": "complete", "tools": [...]}</code> where each tool is <code>{"name": ..., "description": ..., "inputSchema": ...}</code> (no handler).</li>
  <li><code>tools/call</code> with an unknown name in <code>params</code> → <code>"error": {"code": -32602, "message": "Unknown tool: " + name}</code>.</li>
  <li><code>tools/call</code> otherwise → run <code>handler(**arguments)</code>, where <code>arguments</code> comes from <code>params</code> and may be missing. On success: <code>"result": {"resultType": "complete", "content": [{"type": "text", "text": text}], "isError": False}</code>, where <code>text</code> is the return value if it is a string, otherwise its JSON. If the handler raises an error: the same shape with the error message as text and <code>"isError": True</code>.</li>
  <li>Any other method → <code>"error": {"code": -32601, "message": "Method not found: " + method}</code>.</li>
</ul>`,
      hint: "A small reply(**body) helper that adds jsonrpc and id keeps every branch short.",
      starter: py`
import json

def handle(tools, msg):
    pass
`,
      solution: py`
import json

def handle(tools, msg):
    def reply(**body):
        return {"jsonrpc": "2.0", "id": msg["id"], **body}

    def text_result(text, is_error):
        return reply(result={"resultType": "complete", "content": [{"type": "text", "text": text}], "isError": is_error})

    if msg["method"] == "tools/list":
        listed = [{"name": t["name"], "description": t["description"], "inputSchema": t["input_schema"]} for t in tools]
        return reply(result={"resultType": "complete", "tools": listed})

    if msg["method"] == "tools/call":
        params = msg.get("params", {})
        tool = next((t for t in tools if t["name"] == params.get("name")), None)
        if tool is None:
            return reply(error={"code": -32602, "message": f"Unknown tool: {params.get('name')}"})
        try:
            value = tool["handler"](**params.get("arguments", {}))
        except Exception as error:
            return text_result(str(error), True)
        return text_result(value if isinstance(value, str) else json.dumps(value), False)

    return reply(error={"code": -32601, "message": f"Method not found: {msg['method']}"})
`,
      demo: py`
tools = [{"name": "add_numbers", "description": "Add two numbers.", "input_schema": {"type": "object"}, "handler": lambda x, y: x + y}]
print(handle(tools, {"jsonrpc": "2.0", "id": 1, "method": "tools/list"}))
print(handle(tools, {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "add_numbers", "arguments": {"x": 2, "y": 3}}}))
`,
      tests: py`
def fail(): raise RuntimeError("backend down")
TOOLS = [
    {"name": "add_numbers", "description": "Add two numbers.", "input_schema": {"type": "object"}, "handler": lambda x, y: x + y},
    {"name": "fail_now", "description": "Always fails.", "input_schema": {"type": "object"}, "handler": fail},
    {"name": "greet", "description": "Say hello.", "input_schema": {"type": "object"}, "handler": lambda: "hello"},
]
def send(id, method, **params): return handle(TOOLS, {"jsonrpc": "2.0", "id": id, "method": method, **({"params": params} if params else {})})
def text(t, bad): return {"resultType": "complete", "content": [{"type": "text", "text": t}], "isError": bad}
@test("tools/list hides handlers")
def _(): assert_equal(send(1, "tools/list"), {"jsonrpc": "2.0", "id": 1, "result": {"resultType": "complete", "tools": [{"name": t["name"], "description": t["description"], "inputSchema": t["input_schema"]} for t in TOOLS]}})
@test("tools/call success")
def _(): assert_equal(send(2, "tools/call", name="add_numbers", arguments={"x": 2, "y": 3}), {"jsonrpc": "2.0", "id": 2, "result": text("5", False)})
@test("strings stay strings")
def _(): assert_equal(send(3, "tools/call", name="greet")["result"]["content"][0]["text"], "hello")
@test("a failing tool is a result with isError")
def _(): assert_equal(send(4, "tools/call", name="fail_now", arguments={}), {"jsonrpc": "2.0", "id": 4, "result": text("backend down", True)})
@test("unknown tool is a protocol error")
def _(): assert_equal(send(5, "tools/call", name="nope"), {"jsonrpc": "2.0", "id": 5, "error": {"code": -32602, "message": "Unknown tool: nope"}})
@test("unknown method")
def _(): assert_equal(send(6, "resources/list"), {"jsonrpc": "2.0", "id": 6, "error": {"code": -32601, "message": "Method not found: resources/list"}})
`
    },
    'mcp-project': {
      instructions: `<p>Write <code>class McpServer</code>, created with <code>McpServer(name, version, tools, page_size=2)</code>, with one method <code>handle(msg)</code>. Tools are <code>{"name": ..., "description": ..., "input_schema": ..., "handler": ...}</code>. Every response is <code>{"jsonrpc": "2.0", "id": msg["id"]}</code> plus either <code>"result"</code> or <code>"error"</code>. Field names in the replies are the protocol's own, in camelCase.</p>
<ol>
  <li><b>Version check</b>: every request except <code>server/discover</code> must carry <code>params["_meta"]["io.modelcontextprotocol/protocolVersion"]</code> equal to <code>"2026-07-28"</code>. Otherwise answer <code>"error": {"code": -32022, "message": "Unsupported protocol version"}</code>.</li>
  <li><code>server/discover</code> → <code>"result": {"resultType": "complete", "supportedVersions": ["2026-07-28"], "capabilities": {"tools": {}}, "serverInfo": {"name": ..., "version": ...}}</code>.</li>
  <li><code>tools/list</code> → pages of <code>page_size</code> tools (<code>inputSchema</code> in the reply, no handlers). <code>params["cursor"]</code> is the start index as a string (missing means <code>"0"</code>). Include <code>"nextCursor"</code> (the next start index as a string) only when more tools remain. Result: <code>{"resultType": "complete", "tools": [...]}</code>, plus <code>"nextCursor"</code> when needed.</li>
  <li><code>tools/call</code>: unknown tool → error <code>-32602</code> with message <code>"Unknown tool: " + name</code>. Validate the arguments with <code>AI.validate</code>: problems → a result with <code>"isError": True</code> and text <code>"Invalid arguments: "</code> plus problems joined by <code>"; "</code>. Otherwise run <code>handler(**arguments)</code>: a returned dict gives text = its JSON <b>and</b> <code>"structuredContent"</code> = the dict; a string gives just the text; an error gives its message with <code>"isError": True</code>. Results look like <code>{"resultType": "complete", "content": [{"type": "text", "text": ...}], "isError": ...}</code>.</li>
  <li>Other methods → error <code>-32601</code>, <code>"Method not found: " + method</code>.</li>
</ol>`,
      hint: "Handle server/discover first, then the version check, then the other methods.",
      starter: py`
import json

class McpServer:
    def __init__(self, name, version, tools, page_size=2):
        self.info = {"name": name, "version": version}
        self.tools = tools
        self.page_size = page_size

    def handle(self, msg):
        pass
`,
      solution: py`
import json

VERSION = "2026-07-28"

class McpServer:
    def __init__(self, name, version, tools, page_size=2):
        self.info = {"name": name, "version": version}
        self.tools = tools
        self.page_size = page_size

    def handle(self, msg):
        method, params = msg["method"], msg.get("params", {})
        if method == "server/discover":
            body = self.ok(supportedVersions=[VERSION], capabilities={"tools": {}}, serverInfo=self.info)
        elif params.get("_meta", {}).get("io.modelcontextprotocol/protocolVersion") != VERSION:
            body = self.error(-32022, "Unsupported protocol version")
        elif method == "tools/list":
            body = self.list_tools(int(params.get("cursor", "0")))
        elif method == "tools/call":
            body = self.call_tool(params.get("name"), params.get("arguments", {}))
        else:
            body = self.error(-32601, f"Method not found: {method}")
        return {"jsonrpc": "2.0", "id": msg["id"], **body}

    def ok(self, **result):
        return {"result": {"resultType": "complete", **result}}

    def error(self, code, message):
        return {"error": {"code": code, "message": message}}

    def text(self, text, is_error, **extra):
        return self.ok(content=[{"type": "text", "text": text}], isError=is_error, **extra)

    def list_tools(self, start):
        end = start + self.page_size
        page = [{"name": t["name"], "description": t["description"], "inputSchema": t["input_schema"]}
                for t in self.tools[start:end]]
        more = {"nextCursor": str(end)} if end < len(self.tools) else {}
        return self.ok(tools=page, **more)

    def call_tool(self, name, args):
        tool = next((t for t in self.tools if t["name"] == name), None)
        if tool is None:
            return self.error(-32602, f"Unknown tool: {name}")
        problems = AI.validate(tool["input_schema"], args)
        if problems:
            return self.text("Invalid arguments: " + "; ".join(problems), True)
        try:
            value = tool["handler"](**args)
        except Exception as error:
            return self.text(str(error), True)
        if isinstance(value, str):
            return self.text(value, False)
        return self.text(json.dumps(value), False, structuredContent=value)
`,
      demo: py`
shop = AI.shop()
server = McpServer("oak-orders", "1.0.0", [{**t, "handler": shop.handlers[t["name"]]} for t in shop.tools])
meta = {"io.modelcontextprotocol/protocolVersion": "2026-07-28"}
print(server.handle({"jsonrpc": "2.0", "id": 1, "method": "server/discover"}))
print(server.handle({"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"_meta": meta, "name": "get_order", "arguments": {"order_id": "OL-1043"}}}))
`,
      tests: py`
import json
SHOP = AI.shop()
SERVER = McpServer(name="oak-orders", version="1.0.0", tools=[{**t, "handler": SHOP.handlers[t["name"]]} for t in SHOP.tools])
META = {"io.modelcontextprotocol/protocolVersion": "2026-07-28"}
def send(id, method, server=SERVER, **params): return server.handle({"jsonrpc": "2.0", "id": id, "method": method, "params": {"_meta": META, **params}})
@test("discover needs no version")
def _(): assert_equal(SERVER.handle({"jsonrpc": "2.0", "id": 1, "method": "server/discover"}), {"jsonrpc": "2.0", "id": 1, "result": {"resultType": "complete", "supportedVersions": ["2026-07-28"], "capabilities": {"tools": {}}, "serverInfo": {"name": "oak-orders", "version": "1.0.0"}}})
@test("wrong or missing version")
def _():
    assert_equal(SERVER.handle({"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}}), {"jsonrpc": "2.0", "id": 2, "error": {"code": -32022, "message": "Unsupported protocol version"}})
    assert_equal(SERVER.handle({"jsonrpc": "2.0", "id": 3, "method": "tools/list", "params": {"_meta": {"io.modelcontextprotocol/protocolVersion": "2025-06-18"}}})["error"]["code"], -32022)
@test("pagination")
def _():
    p1 = send(4, "tools/list")["result"]; p2 = send(5, "tools/list", cursor=p1["nextCursor"])["result"]
    assert_equal([t["name"] for t in p1["tools"]], ["search_help", "find_customer"]); assert_equal(p1["nextCursor"], "2")
    assert_equal([t["name"] for t in p2["tools"]], ["get_order", "issue_refund"]); assert_true("nextCursor" not in p2, "no more pages")
    assert_equal(sorted(p1["tools"][0]), ["description", "inputSchema", "name"])
@test("structured result")
def _(): r = send(6, "tools/call", name="get_order", arguments={"order_id": "OL-1043"})["result"]; assert_equal(r["isError"], False); assert_equal(r["structuredContent"]["status"], "in_transit"); assert_equal(json.loads(r["content"][0]["text"]), r["structuredContent"])
@test("invalid arguments are a tool error")
def _(): assert_equal(send(7, "tools/call", name="get_order", arguments={"order_id": "1043"})["result"], {"resultType": "complete", "content": [{"type": "text", "text": r'Invalid arguments: order_id "1043" does not match ^OL-\d{4}$'}], "isError": True})
@test("handler failure is a tool error")
def _(): r = send(8, "tools/call", name="get_order", arguments={"order_id": "OL-9999"})["result"]; assert_equal(r["isError"], True); assert_true(r["content"][0]["text"].startswith("No order OL-9999"), r["content"][0]["text"])
@test("unknown tool and method")
def _(): assert_equal(send(9, "tools/call", name="cancel_order")["error"], {"code": -32602, "message": "Unknown tool: cancel_order"}); assert_equal(send(10, "prompts/list")["error"], {"code": -32601, "message": "Method not found: prompts/list"})
@test("string results have no structuredContent")
def _():
    s = McpServer(name="x", version="1", tools=[{"name": "say_hi", "description": "d", "input_schema": {"type": "object"}, "handler": lambda: "hi"}])
    assert_equal(send(11, "tools/call", server=s, name="say_hi")["result"], {"resultType": "complete", "content": [{"type": "text", "text": "hi"}], "isError": False})
`
    }
  }
});
