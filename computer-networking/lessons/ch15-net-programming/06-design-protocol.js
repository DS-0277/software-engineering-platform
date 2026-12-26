window.LESSONS.push({
  id: 'design-protocol',
  title: 'Design a protocol',
  summary: 'Decide who says what, when, and what happens after nonsense: a small chat protocol from the first idea to the working program.',
  sections: [
    {
      heading: 'What a protocol has to answer',
      html: `
<p>You have used other people's protocols for fourteen chapters. Now you make one: a chat for the workshop. Before you write a line of code, six questions need an answer, best on one page:</p>
<ol><li><b>Transport:</b> TCP or UDP? A chat must not lose lines, so TCP.</li><li><b>Framing:</b> where does a message end? One line per message.</li><li><b>Format:</b> how is it written? As JSON. That is easy to read and to extend.</li><li><b>Order:</b> who begins, and what may come when?</li><li><b>Mistakes:</b> what does the server do with nonsense?</li><li><b>Version:</b> how do old and new programs get along?</li></ol>
`
    },
    {
      heading: 'The birch chat, version 1',
      html: `
<p>Every message is one line of JSON with a field <code>type</code>.</p>
<div class="tbl"><table><tr><th>Direction</th><th>Message</th><th>Meaning</th></tr><tr><td>Client</td><td><code>{"type": "hello", "version": 1, "name": "Anna"}</code></td><td>Must be the first</td></tr><tr><td>Server</td><td><code>{"type": "welcome", "people": ["Ben"]}</code></td><td>You are in</td></tr><tr><td>Client</td><td><code>{"type": "say", "text": "Good morning"}</code></td><td>For everybody</td></tr><tr><td>Server</td><td><code>{"type": "said", "name": "Anna", "text": "Good morning"}</code></td><td>To everybody</td></tr><tr><td>Server</td><td><code>{"type": "error", "text": "..."}</code></td><td>That didn't work</td></tr></table></div>
<p>Whoever closes the connection has left.</p>
`
    },
    {
      heading: 'Never trust what comes in',
      html: `
<p>Whatever arrives from the network was written by somebody else: a buggy program, an old version, or an attacker. So the server checks <b>everything</b> before it uses it:</p>
<ul><li>Is the line valid JSON, and is it an object?</li><li>Is the field there, and does it have the right type?</li><li>Is it short enough? Without a limit, somebody sends one endless line until the memory is full.</li><li>Does it fit the state? Nobody may speak before <code>hello</code>.</li></ul>
<p>There are two answers to a mistake. If the rest can still be understood, send an <code>error</code> and go on. If the framing is broken, nobody knows where the next message begins: send an <code>error</code> and close.</p>
`
    },
    {
      heading: 'Versions: be ready for tomorrow',
      html: `
<p>Programs are never updated all at the same time. Two habits save a lot of trouble:</p>
<ul><li><b>Say the version at the start.</b> Then the server can still refuse, or speak the old way.</li><li><b>Skip unknown fields.</b> If version 2 adds <code>"color": "red"</code>, an old program simply ignores it. That way, new fields don't break anything.</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'design-protocol-1',
      title: 'The server that falls over',
      instructions: `<p>The chat server runs on <code>srv</code>. Anna and Ben chat happily with <code>chat.py</code>. Then somebody types nonsense with <code>nc</code>, and the server is gone. Try it:</p>
<p><code>echo hello | nc 192.168.1.5 7000</code></p>
<p>Harden the server: nonsense gets an <code>error</code> line, and the others chat on.</p>`,
      kind: 'net',
      files: {
      'srv:server.py': `import json
import select
import socket

def send(conn, **message):
    conn.sendall(json.dumps(message).encode() + b"\\n")

server = socket.create_server(("", 7000))
names = {}      # socket : name
buffers = {}    # socket : what has arrived, up to the next line end

def handle(conn, line):
    message = json.loads(line)
    if message["type"] == "hello":
        send(conn, type="welcome", people=list(names.values()))
        names[conn] = message["name"]
    elif message["type"] == "say":
        for other in names:
            send(other, type="said", name=names[conn], text=message["text"])

def leave(conn):
    names.pop(conn, None)
    buffers.pop(conn, None)
    conn.close()

while True:
    ready, _, _ = select.select([server, *buffers], [], [])
    for conn in ready:
        if conn is server:
            new, addr = server.accept()
            buffers[new] = b""
            continue
        try:
            data = conn.recv(4096)
        except OSError:
            data = b""
        if not data:
            leave(conn)
            continue
        buffers[conn] += data
        while conn in buffers and b"\\n" in buffers[conn]:
            line, buffers[conn] = buffers[conn].split(b"\\n", 1)
            handle(conn, line)
`,
      'anna:chat.py': `import json
import socket
import sys
import threading

name = sys.argv[1] if len(sys.argv) > 1 else "Anna"
s = socket.create_connection(("192.168.1.5", 7000), timeout=5)
s.settimeout(None)

def send(**message):
    s.sendall(json.dumps(message).encode() + b"\\n")

def listen():
    for line in s.makefile("r"):
        m = json.loads(line)
        if m["type"] == "said":
            print(f"{m['name']}: {m['text']}")
        else:
            print(m)
    print("The server has closed.")

threading.Thread(target=listen, daemon=True).start()
send(type="hello", version=1, name=name)
for line in sys.stdin:
    send(type="say", text=line.strip())
`
    },
      net: `laptop anna 14,24 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Chat server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'srv',
      h: 250,
      cap: 'srv',
      tab: 'code',
      play: `@srv
python3 server.py &
@anna
ping -c 1 192.168.1.5`,
      goals: [
      { t: 'You brought the first server down', f: function (n, h) { return (!h.dev('srv').stack.tcp.ports.has(7000) || (n.lines || []).some(function (l) { return !l.before && l.dev !== 'srv' && /nc /.test(l.line); })); } },
      { t: 'Text that isn\'t JSON gets an error line', f: function (n, h) { return (h.ran('srv', /python3 server/) && /"type": ?"error"/.test(h.py('anna', 'echo hello | nc -w 3 192.168.1.5 7000', { bg: [['srv', 'python3 server.py']], ms: 8000 }).out)); } },
      { t: 'A say before hello, a missing field and a number instead of an object do no harm either', f: function (n, h) { return (h.ran('srv', /python3 server/) && [ '{"type":"say","text":"x"}', '{"type":"hello"}', '17', '{"text":"x"}' ].every(function (m) { return /"error"/.test(h.py('anna', "echo '" + m + "' | nc -w 3 192.168.1.5 7000", { bg: [['srv', 'python3 server.py']], ms: 8000 }).out); })); } },
      { t: 'Afterwards, the server still runs and greets a polite guest', f: function (n, h) { return (h.ran('srv', /python3 server/) && /welcome/.test(h.py('ben', "echo '" + '{"type":"hello","version":1,"name":"Ben"}' + "' | nc -w 3 192.168.1.5 7000", { bg: [['srv', 'python3 server.py'], ['anna', "echo hello | nc -w 1 192.168.1.5 7000"]], ms: 8000 }).out)); } }
    ],
      hint: '<code>json.loads</code> raises <code>json.JSONDecodeError</code>, which is a kind of <code>ValueError</code>.<br><code>isinstance(message, dict)</code> checks for an object, <code>isinstance(message.get("name"), str)</code> for a text that is really there.<br>Put all the checks into <code>handle</code>. For a mistake: <code>send(conn, type="error", text="...")</code> and <code>return</code>.',
      solfiles: {
      'srv:server.py': `import json
import select
import socket

LONGEST = 10000

def send(conn, **message):
    try:
        conn.sendall(json.dumps(message).encode() + b"\\n")
    except OSError:
        pass   # this one has just left; select will tell us

server = socket.create_server(("", 7000))
names = {}      # socket : name
buffers = {}    # socket : what has arrived, up to the next line end

def handle(conn, line):
    try:
        message = json.loads(line)
    except ValueError:
        return send(conn, type="error", text="this is not JSON")
    if not isinstance(message, dict):
        return send(conn, type="error", text="expected an object")
    kind = message.get("type")
    if kind == "hello":
        if not isinstance(message.get("name"), str):
            return send(conn, type="error", text="hello needs a name")
        send(conn, type="welcome", people=list(names.values()))
        names[conn] = message["name"][:30]
    elif conn not in names:
        send(conn, type="error", text="say hello first")
    elif kind == "say" and isinstance(message.get("text"), str):
        for other in list(names):
            send(other, type="said", name=names[conn], text=message["text"])
    else:
        send(conn, type="error", text="I don't understand that")

def leave(conn):
    names.pop(conn, None)
    buffers.pop(conn, None)
    conn.close()

while True:
    ready, _, _ = select.select([server, *buffers], [], [])
    for conn in ready:
        if conn is server:
            new, addr = server.accept()
            buffers[new] = b""
            continue
        try:
            data = conn.recv(4096)
        except OSError:
            data = b""
        if not data:
            leave(conn)
            continue
        buffers[conn] += data
        while conn in buffers and b"\\n" in buffers[conn]:
            line, buffers[conn] = buffers[conn].split(b"\\n", 1)
            handle(conn, line)
        if len(buffers.get(conn, b"")) > LONGEST:
            send(conn, type="error", text="line too long")
            leave(conn)
`
    },
      solution: `@anna
echo hello | nc -w 3 192.168.1.5 7000
@srv
@write srv:server.py
python3 server.py &
@anna
echo hello | nc -w 3 192.168.1.5 7000`
    },
    {
      id: 'design-protocol-2',
      title: 'An old client meets a new server',
      instructions: `<p>The new server sends <code>{"type": "said", "name": "Anna", "text": "Hi", "color": "red"}</code>. The old client knows no <code>color</code>. What should it do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Close the connection', why: 'The message is perfectly usable without the field.' },
      { text: 'End with an error', why: 'Then every small addition would break all the old programs.' },
      { text: 'Show the line and ignore the unknown field', why: 'So both sides can be updated at different times.' },
      { text: 'Ask the server what color means', why: 'Nobody has written code for the answer.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'Why does the client send its version at the start?', options: ['So that the server knows its operating system', 'So that the server can refuse old programs or speak their way', 'Because TCP needs it', 'So that the connection gets encrypted'], answer: 1, explain: 'Programs are never all updated at the same time. With the version, both sides know what the other understands.' },
    { q: 'A message can\'t be parsed, but the lines are still clean. What should the server do?', options: ['Send an error and go on with the next line', 'End the program', 'Close all connections', 'Guess what was meant'], answer: 0, explain: 'The framing still works, so the next message can be read. Only if nobody knows where it begins does the server have to close.' },
    { q: 'Why does a server need a longest allowed length for a message?', options: ['Long messages are always wrong', 'TCP can\'t carry more than 1500 bytes', 'Otherwise a single client could fill its memory', 'So that all messages look alike'], answer: 2, explain: 'Without a limit, a client can send bytes forever without ever finishing the line.' },
    { q: 'Which decision belongs to the design of a protocol?', options: ['The language in which the server is written', 'The brand of the switch', 'The colour of the chat window', 'Who speaks first, and what happens after a mistake'], answer: 3, explain: 'A protocol is an agreement about the talk. How each side is built inside doesn\'t matter to the other.' }
  ],
  project:
  {
    id: 'design-protocol-p',
    title: 'Chat across the map',
    instructions: `<p>Now the whole thing. The server on <code>srv</code> is hardened, but one thing is missing: private messages. Extend the protocol and the program:</p>
<ol><li>A new message <code>{"type": "whisper", "to": "Ben", "text": "..."}</code>.</li><li>Only Ben gets it, as <code>{"type": "whispered", "name": "Anna", "text": "..."}</code>.</li><li>If nobody has this name, the sender gets an <code>error</code>.</li><li>In <code>chat.py</code> on Anna's laptop, a line such as <code>/w Ben Lunch at twelve?</code> sends a whisper. What arrives is shown as <code>Anna whispers: ...</code>. Both computers use the same program.</li></ol>
<p>Start the server with <code>python3 server.py &amp;</code>, then <code>chat.py</code> on both computers, and talk.</p>`,
    kind: 'net',
    files: {
    'srv:server.py': `import json
import select
import socket

def send(conn, **message):
    try:
        conn.sendall(json.dumps(message).encode() + b"\\n")
    except OSError:
        pass

server = socket.create_server(("", 7000))
names = {}      # socket : name
buffers = {}    # socket : what has arrived, up to the next line end

def handle(conn, line):
    try:
        message = json.loads(line)
    except ValueError:
        return send(conn, type="error", text="this is not JSON")
    if not isinstance(message, dict):
        return send(conn, type="error", text="expected an object")
    kind = message.get("type")
    if kind == "hello" and isinstance(message.get("name"), str):
        send(conn, type="welcome", people=list(names.values()))
        names[conn] = message["name"][:30]
    elif conn not in names:
        send(conn, type="error", text="say hello first")
    elif kind == "say" and isinstance(message.get("text"), str):
        for other in list(names):
            send(other, type="said", name=names[conn], text=message["text"])
    else:
        send(conn, type="error", text="I don't understand that")

def leave(conn):
    names.pop(conn, None)
    buffers.pop(conn, None)
    conn.close()

while True:
    ready, _, _ = select.select([server, *buffers], [], [])
    for conn in ready:
        if conn is server:
            new, addr = server.accept()
            buffers[new] = b""
            continue
        try:
            data = conn.recv(4096)
        except OSError:
            data = b""
        if not data:
            leave(conn)
            continue
        buffers[conn] += data
        while conn in buffers and b"\\n" in buffers[conn]:
            line, buffers[conn] = buffers[conn].split(b"\\n", 1)
            handle(conn, line)
`,
    'anna:chat.py': `import json
import socket
import sys
import threading

name = sys.argv[1] if len(sys.argv) > 1 else "Anna"
s = socket.create_connection(("192.168.1.5", 7000), timeout=5)
s.settimeout(None)

def send(**message):
    s.sendall(json.dumps(message).encode() + b"\\n")

def listen():
    for line in s.makefile("r"):
        m = json.loads(line)
        if m["type"] == "said":
            print(f"{m['name']}: {m['text']}")
        else:
            print(m)
    print("The server has closed.")

threading.Thread(target=listen, daemon=True).start()
send(type="hello", version=1, name=name)
for line in sys.stdin:
    send(type="say", text=line.strip())
`,
    'ben:chat.py': `# Copy Anna's program here when it is finished,
# or start with the raw protocol:  nc 192.168.1.5 7000
import json
import socket
import sys
import threading

name = sys.argv[1] if len(sys.argv) > 1 else "Ben"
s = socket.create_connection(("192.168.1.5", 7000), timeout=5)
s.settimeout(None)

def listen():
    for line in s.makefile("r"):
        m = json.loads(line)
        if m["type"] == "said":
            print(f"{m['name']}: {m['text']}")
        elif m["type"] == "whispered":
            print(f"{m['name']} whispers: {m['text']}")
        else:
            print(m)

threading.Thread(target=listen, daemon=True).start()
s.sendall(json.dumps({"type": "hello", "version": 1, "name": name}).encode() + b"\\n")
for line in sys.stdin:
    s.sendall(json.dumps({"type": "say", "text": line.strip()}).encode() + b"\\n")
`
  },
    net: `laptop anna 14,24 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Chat server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
    open: 'srv',
    h: 250,
    cap: 'srv',
    tab: 'code',
    play: `@anna
ping -c 1 192.168.1.5
@ben
ping -c 1 192.168.1.5`,
    goals: [
    { t: 'Anna and Ben were both in the chat', f: function (n, h) { return (h.ran('srv', /python3 server/) && h.seen('tcp.port == 7000 && data.data contains "hello"', 'anna') && h.seen('tcp.port == 7000 && data.data contains "hello"', 'ben')); } },
    { t: 'The server passes a whisper to Ben only', f: function (n, h) { return (h.ran('srv', /python3 server/) && (function (r) { return /Anna whispers: secret/.test(r.bg[1]) && !/secret/.test(r.bg[2]); })(h.py('anna', 'python3 chat.py', { bg: [['srv', 'python3 server.py'], ['ben', 'python3 chat.py Ben'], ['srv', "printf '" + '{"type":"hello","version":1,"name":"Tom"}' + "\\n' | nc -w 20 127.0.0.1 7000"]], type: ['/w Ben secret', 'good morning'] }))); } },
    { t: 'Ordinary lines still reach everybody', f: function (n, h) { return (h.ran('srv', /python3 server/) && /Anna: good morning/.test(h.py('anna', 'python3 chat.py', { bg: [['srv', 'python3 server.py'], ['ben', 'python3 chat.py Ben']], type: ['good morning'] }).bg[1])); } },
    { t: 'A whisper to nobody gives an error', f: function (n, h) { return (h.ran('srv', /python3 server/) && /error/.test(h.py('anna', 'python3 chat.py', { bg: [['srv', 'python3 server.py']], type: ['/w Zoe hello?'] }).out)); } }
  ],
    hint: 'Server: another <code>elif kind == "whisper"</code>, before the <code>else</code>. Search <code>names.items()</code> for the name in <code>message.get("to")</code>.<br>Client: <code>if line.startswith("/w "):</code> and then <code>_, to, text = line.strip().split(" ", 2)</code>.<br><code>split(" ", 2)</code> gives fewer than three parts if somebody types only <code>/w Ben</code>. Check that before you use it.',
    solfiles: {
    'srv:server.py': `import json
import select
import socket

def send(conn, **message):
    try:
        conn.sendall(json.dumps(message).encode() + b"\\n")
    except OSError:
        pass

server = socket.create_server(("", 7000))
names = {}      # socket : name
buffers = {}    # socket : what has arrived, up to the next line end

def handle(conn, line):
    try:
        message = json.loads(line)
    except ValueError:
        return send(conn, type="error", text="this is not JSON")
    if not isinstance(message, dict):
        return send(conn, type="error", text="expected an object")
    kind = message.get("type")
    if kind == "hello" and isinstance(message.get("name"), str):
        send(conn, type="welcome", people=list(names.values()))
        names[conn] = message["name"][:30]
    elif conn not in names:
        send(conn, type="error", text="say hello first")
    elif kind == "say" and isinstance(message.get("text"), str):
        for other in list(names):
            send(other, type="said", name=names[conn], text=message["text"])
    elif kind == "whisper" and isinstance(message.get("text"), str):
        targets = [c for c, n in names.items() if n == message.get("to")]
        for other in targets:
            send(other, type="whispered", name=names[conn], text=message["text"])
        if not targets:
            send(conn, type="error", text=f"nobody here is called {message.get('to')}")
    else:
        send(conn, type="error", text="I don't understand that")

def leave(conn):
    names.pop(conn, None)
    buffers.pop(conn, None)
    conn.close()

while True:
    ready, _, _ = select.select([server, *buffers], [], [])
    for conn in ready:
        if conn is server:
            new, addr = server.accept()
            buffers[new] = b""
            continue
        try:
            data = conn.recv(4096)
        except OSError:
            data = b""
        if not data:
            leave(conn)
            continue
        buffers[conn] += data
        while conn in buffers and b"\\n" in buffers[conn]:
            line, buffers[conn] = buffers[conn].split(b"\\n", 1)
            handle(conn, line)
`,
    'anna:chat.py': `import json
import socket
import sys
import threading

name = sys.argv[1] if len(sys.argv) > 1 else "Anna"
s = socket.create_connection(("192.168.1.5", 7000), timeout=5)
s.settimeout(None)

def send(**message):
    s.sendall(json.dumps(message).encode() + b"\\n")

def listen():
    for line in s.makefile("r"):
        m = json.loads(line)
        if m["type"] == "said":
            print(f"{m['name']}: {m['text']}")
        elif m["type"] == "whispered":
            print(f"{m['name']} whispers: {m['text']}")
        else:
            print(m)
    print("The server has closed.")

threading.Thread(target=listen, daemon=True).start()
send(type="hello", version=1, name=name)
for line in sys.stdin:
    parts = line.strip().split(" ", 2)
    if parts[0] == "/w" and len(parts) == 3:
        send(type="whisper", to=parts[1], text=parts[2])
    elif parts[0] == "/w":
        print("Write it like this: /w Ben Lunch at twelve?")
    else:
        send(type="say", text=line.strip())
`
  },
    solution: `@write srv:server.py
@write anna:chat.py
@srv
python3 server.py &
@ben
python3 chat.py &
@anna
python3 chat.py &
@type anna Good morning
@type anna /w Ben Lunch at twelve?
@wait 1
@type ben Yes, please`
  }
});
