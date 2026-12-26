window.LESSONS.push({
  id: 'tcp-client',
  title: 'A TCP client',
  summary: 'Connect, send, receive and stop waiting: the four things every client does.',
  sections: [
    {
      heading: 'Programs talk through sockets',
      html: `
<p>So far, other people's programs used the network: the browser, <code>ping</code>, <code>curl</code>. In this chapter you write your own. We use Python, because its network calls are thin: each one is almost exactly what the operating system does.</p>
<p>A program doesn't build packets. It asks the operating system for a <b>socket</b>: one end of a connection, with a hole to push bytes in and a hole where bytes come out. The headers, the numbering and the repeating of lost packets are the work of the system. You know them from the chapters on TCP.</p>
`,
      tip: 'Every device in this chapter has a <b>Code</b> tab with real files on it. <b>Run</b> types <code>python3 file.py</code> at its command line. The programs run on the simulated computers and use their network.'
    },
    {
      heading: 'A client in eight lines',
      html: `
<ul><li><code>create_connection</code> does the three-way handshake. When it returns, the connection stands.</li><li><code>sendall</code> hands over the bytes. It returns as soon as the system has taken them, <b>not</b> when the other side has read them.</li><li><code>recv(1024)</code> waits until something arrives, and returns <b>at most</b> 1024 bytes. It may be fewer.</li><li><code>with</code> closes the socket at the end, even after an error. Closing sends the FIN.</li></ul>
`,
      examples: [
        { caption: 'client.py asks the stock server how many chairs there are', noRun: true, lang: 'python', code: `import socket

with socket.create_connection(("192.168.1.5", 7000), timeout=5) as s:
    s.sendall(b"chair\\n")
    answer = s.recv(1024)

print(answer.decode())` }
      ]
    },
    {
      heading: 'Bytes, not text',
      html: `
<p>A network carries bytes. Text has to be turned into bytes first, and back again on the other side. Both sides must use the same rule, and today that is nearly always UTF-8.</p>
<p>If you forget it, Python tells you: <code>TypeError: a bytes-like object is required, not 'str'</code>.</p>
`,
      examples: [
        { caption: 'Text to bytes and back', noRun: true, lang: 'python', code: `"Käse".encode()          # b'K\\xc3\\xa4se'   four letters, five bytes
b"K\\xc3\\xa4se".decode()  # 'Käse'` }
      ]
    },
    {
      heading: 'When it goes wrong',
      html: `
<p>A network program has to expect that things fail. Every error tells you how far you got:</p>
<div class="tbl"><table><tr><th>Error</th><th>What happened</th><th>Look at</th></tr><tr><td><code>socket.gaierror</code></td><td>The name could not be turned into an address</td><td>The name, DNS</td></tr><tr><td><code>ConnectionRefusedError</code></td><td>The computer answered: nobody listens on this port</td><td>Is the server running? Right port?</td></tr><tr><td><code>TimeoutError</code></td><td>No answer at all</td><td>Firewall, wrong address, computer off</td></tr><tr><td><code>ConnectionResetError</code></td><td>The other side ended the connection hard</td><td>The server crashed or closed too early</td></tr><tr><td><code>recv</code> returns <code>b""</code></td><td>The other side has closed politely</td><td>The end, not an error</td></tr></table></div>
<p>All of them except the last are kinds of <code>OSError</code>, so one <code>except OSError</code> catches them together.</p>
`
    },
    {
      heading: 'Never wait forever',
      html: `
<p>Without a time limit, <code>recv</code> waits until something comes. If the server hangs, your program hangs too, for hours. So <b>every</b> network call needs a limit: <code>timeout=5</code> when connecting, or <code>s.settimeout(5)</code> later. It counts for each single call.</p>
`
    }
  ],
  exercises: [
    {
      id: 'tcp-client-1',
      title: 'Ask the stock server',
      instructions: `<p>In the workshop, a small server on port 7000 knows how much of everything is there. It speaks a very simple language: you send the name of a thing and a line end, and it sends a number back.</p>
<p>Anna's program connects, but doesn't ask yet. Finish it in the <b>Code</b> tab and run it.</p>`,
      kind: 'net',
      files: {
      'anna:client.py': `import socket

HOST = "192.168.1.5"
PORT = 7000

with socket.create_connection((HOST, PORT), timeout=5) as s:
    print("connected from", s.getsockname())
    # Your turn:
    # 1. send the word chair and a line end, as bytes
    # 2. receive the answer and print it as text
`,
      'srv:stock.py': `import socket

STOCK = {"chair": 12, "table": 4, "lamp": 31}

server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        conn.settimeout(10)
        try:
            thing = conn.recv(100).decode().strip()
            if thing:
                conn.sendall(f"{STOCK.get(thing, 0)}\\n".encode())
        except OSError:
            pass
`
    },
      net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'anna',
      h: 250,
      cap: 'anna',
      tab: 'code',
      play: `@srv
python3 stock.py &
@anna
ping -c 1 192.168.1.5`,
      goals: [
      { t: 'The program asks for the chairs', f: function (n, h) { return (h.seen('tcp.port == 7000 && data.data contains "chair"', 'srv') || h.py('anna', 'python3 client.py', { bg: [['srv', 'python3 stock.py']] }).out.includes('12') && h.ran('anna', /python3 client/)); } },
      { t: 'It prints the answer', f: function (n, h) { return (h.ran('anna', /python3 client/) && /(^|\D)12(\D|$)/m.test((n.lines.filter(function (l) { return !l.before && l.dev === 'anna' && /client/.test(l.line); }).pop() || { out: '' }).out)); } }
    ],
      ask: [
      { q: 'Look at the packets. Which line of the program sent the first one, the SYN?', options: [['create_connection', 'The handshake belongs to connecting. Only after it does the program go on.'], ['sendall', 'By then the connection already stands. This line sends the packet with the word in it.'], ['recv', 'Receiving sends nothing by itself. The system confirms what arrives.']], answer: 0 }
    ],
      hint: '<code>s.sendall(b"chair\\n")</code> sends. <code>print(s.recv(1024).decode())</code> receives and prints.<br>The lines must be indented as far as <code>print</code>, because they belong to the <code>with</code> block.',
      solfiles: {
      'anna:client.py': `import socket

HOST = "192.168.1.5"
PORT = 7000

with socket.create_connection((HOST, PORT), timeout=5) as s:
    print("connected from", s.getsockname())
    s.sendall(b"chair\\n")
    print(s.recv(1024).decode().strip())
`
    },
      solution: `@write anna:client.py
@anna
python3 client.py`
    },
    {
      id: 'tcp-client-2',
      title: 'The program that hangs',
      instructions: `<p>Today the server takes the question but never answers. Anna's program waits, and waits. Run it, see for yourself, and stop it with <b>Ctrl+C</b> (click into the command line first). Then give it a limit of 3 seconds and a kind message instead of a wall of red text.</p>`,
      kind: 'net',
      files: {
      'anna:client.py': `import socket

with socket.create_connection(("192.168.1.5", 7000)) as s:
    s.sendall(b"chair\\n")
    print(s.recv(1024).decode())
`,
      'srv:stock.py': `import socket

server = socket.create_server(("", 7000))
waiting = []
while True:
    waiting.append(server.accept())   # it takes everybody, and answers nobody
`,
      'ben:good.py': `import socket
server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        conn.recv(100)
        conn.sendall(b"12\\n")
`
    },
      net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'anna',
      h: 250,
      cap: 'anna',
      tab: 'code',
      play: `@srv
python3 stock.py &
@anna
ping -c 1 192.168.1.5`,
      goals: [
      { t: 'The program gives up by itself after a few seconds', f: function (n, h) { return (h.ran('anna', /python3 client/) && h.py('anna', 'python3 client.py', { bg: [['srv', 'python3 stock.py']], ms: 15000 }).over === true); } },
      { t: 'It says so in one line, without a Traceback', f: function (n, h) { return (h.ran('anna', /python3 client/) && (function (r) { return r.over && r.out.trim().length > 3 && !/Traceback/.test(r.out); })(h.py('anna', 'python3 client.py', { bg: [['srv', 'python3 stock.py']], ms: 15000 }))); } },
      { t: 'With a server that answers, it still prints the number', f: function (n, h) { return (h.ran('anna', /python3 client/) && /12/.test(h.py('anna', 'python3 client.py', { bg: [['ben', 'python3 good.py']], play: '@set srv ip=192.168.1.99/24\n@set ben ip=192.168.1.5/24' }).out)); } }
    ],
      hint: 'Put <code>timeout=3</code> into <code>create_connection</code>, after the address.<br>Wrap the whole thing: <code>try:</code> ... <code>except TimeoutError:</code> and then <code>print("The server doesn\'t answer.")</code>.',
      solfiles: {
      'anna:client.py': `import socket

try:
    with socket.create_connection(("192.168.1.5", 7000), timeout=3) as s:
        s.sendall(b"chair\\n")
        print(s.recv(1024).decode())
except TimeoutError:
    print("The server doesn't answer. Try again later.")
`
    },
      solution: `@write anna:client.py
@anna
python3 client.py`
    },
    {
      id: 'tcp-client-3',
      title: 'What does the error say?',
      instructions: `<p>A program ends at once with <code>ConnectionRefusedError: [Errno 111] Connection refused</code>. What do you know for sure?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The cable is broken', why: 'Then no answer would come at all.' },
      { text: 'The computer is reachable, but nobody listens on that port', why: 'The refusal is an answer: a packet with RST came back.' },
      { text: 'The name is wrong', why: 'That would be a <code>gaierror</code>, before any connection is tried.' },
      { text: 'The server is too slow', why: 'Slow servers lead to a <code>TimeoutError</code>.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What does <code>s.recv(1024)</code> promise?', options: ['Exactly 1024 bytes :: ', 'At least one byte and at most 1024, or <code>b""</code> when the other side has closed', 'One whole message of the other side', 'Everything the other side has sent'], answer: 1, explain: 'TCP is a stream of bytes. recv returns what is there, up to the limit. Lesson 15.3 deals with the consequences.' },
    { q: 'When does <code>sendall</code> return?', options: ['When the operating system has taken over all the bytes', 'When the other program has read the bytes', 'When the other computer has confirmed the bytes', 'When the connection is closed'], answer: 0, explain: 'The system stores the bytes and sends them in the background. Whether the other program has read them, only an answer from it can tell.' },
    { q: 'Why should every client set a timeout?', options: ['Because the connection gets faster', 'Because Python demands it', 'Because otherwise it waits forever when the other side goes silent', 'Because the server closes after a while'], answer: 2, explain: 'A computer that is switched off or a firewall that throws packets away sends no error. Without a limit, the program would hang.' },
    { q: 'Which error comes when the computer is there, but the program on it isn\'t running?', options: ['TimeoutError', 'ConnectionRefusedError', 'socket.gaierror', 'BrokenPipeError'], answer: 1, explain: 'The operating system of the other computer answers the SYN with RST, because nobody listens on the port.' }
  ],
  project:
  {
    id: 'tcp-client-p',
    title: 'A small stock tool',
    instructions: `<p>Ben wants to use the program every day. Turn it into a tool, <code>stock.py</code> on Anna's laptop, that takes the thing from the command line:</p>
<ol><li><code>python3 stock.py lamp</code> prints a line with the name and the number.</li><li>Without a word after the name, it prints how to use it and doesn't connect at all.</li><li>If the server is switched off or not running, it prints <b>one</b> line, not a Traceback.</li></ol>
<p>The words after the name are in <code>sys.argv</code>: <code>sys.argv[0]</code> is the file, <code>sys.argv[1]</code> the first word.</p>`,
    kind: 'net',
    files: {
    'anna:stock.py': `import socket
import sys

SERVER = ("192.168.1.5", 7000)

# Your turn
`,
    'srv:stock.py': `import socket

STOCK = {"chair": 12, "table": 4, "lamp": 31}

server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        conn.settimeout(10)
        try:
            thing = conn.recv(100).decode().strip()
            if thing:
                conn.sendall(f"{STOCK.get(thing, 0)}\\n".encode())
        except OSError:
            pass
`
  },
    net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
    open: 'anna',
    h: 250,
    cap: 'anna',
    tab: 'code',
    play: `@srv
python3 stock.py &
@anna
ping -c 1 192.168.1.5`,
    goals: [
    { t: 'python3 stock.py lamp prints lamp and 31', f: function (n, h) { return (h.ran('anna', /python3 stock.py \w/) && /lamp.*31/.test(h.py('anna', 'python3 stock.py lamp', { bg: [['srv', 'python3 stock.py']] }).out)); } },
    { t: 'It works for a table too', f: function (n, h) { return (h.ran('anna', /python3 stock.py \w/) && /table.*(\D|^)4(\D|$)/m.test(h.py('anna', 'python3 stock.py table', { bg: [['srv', 'python3 stock.py']] }).out)); } },
    { t: 'Without a word, it explains itself', f: function (n, h) { return (h.ran('anna', /python3 stock.py/) && (function (r) { return r.over && r.out.trim().length > 5 && !/Traceback|\d\d/.test(r.out); })(h.py('anna', 'python3 stock.py', { bg: [['srv', 'python3 stock.py']] }))); } },
    { t: 'Without a server, it prints one line', f: function (n, h) { return (h.ran('anna', /python3 stock.py/) && (function (r) { return r.over && r.out.trim().length > 5 && r.out.trim().split('\n').length === 1; })(h.py('anna', 'python3 stock.py lamp'))); } }
  ],
    hint: '<code>if len(sys.argv) &lt; 2:</code> print the usage and <code>sys.exit(1)</code>.<br><code>ConnectionRefusedError</code>, <code>TimeoutError</code> and the others are all kinds of <code>OSError</code>. One <code>except OSError as e:</code> is enough.',
    solfiles: {
    'anna:stock.py': `import socket
import sys

SERVER = ("192.168.1.5", 7000)

if len(sys.argv) < 2:
    print("Usage: python3 stock.py THING")
    sys.exit(1)

thing = sys.argv[1]
try:
    with socket.create_connection(SERVER, timeout=3) as s:
        s.sendall(thing.encode() + b"\\n")
        answer = s.recv(100).decode().strip()
    print(f"{thing}: {answer} in stock")
except OSError as e:
    print(f"The stock server can't be reached ({e}).")
`
  },
    solution: `@write anna:stock.py
@anna
python3 stock.py
python3 stock.py lamp`
  }
});
