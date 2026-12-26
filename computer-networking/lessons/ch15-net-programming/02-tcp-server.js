window.LESSONS.push({
  id: 'tcp-server',
  title: 'A TCP server',
  summary: 'Bind, listen, accept: how a program waits for others, and why a port is sometimes still in use.',
  sections: [
    {
      heading: 'Four calls instead of one',
      html: `
<p>A client calls. A server has to be there before, and wait. For that it needs four steps:</p>
<ol><li><code>socket</code> creates the socket. <code>AF_INET</code> means IPv4, <code>SOCK_STREAM</code> means TCP.</li><li><code>bind</code> says at which address and port.</li><li><code>listen</code> opens the door. From here on, the system accepts connections and lines them up.</li><li><code>accept</code> takes the next one from the queue, or waits for one. It returns a <b>new</b> socket for this one customer.</li></ol>
`,
      examples: [
        { caption: 'hello.py: the smallest server', noRun: true, lang: 'python', code: `import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(("0.0.0.0", 7000))
server.listen()

while True:
    conn, addr = server.accept()
    with conn:
        conn.sendall(f"Hello {addr[0]}!\\n".encode())` }
      ]
    },
    {
      heading: 'The door socket and the talk socket',
      html: `
<p>This is the part that confuses many beginners. The socket with <code>listen</code> only takes in new customers. No byte of data ever runs through it. For each customer, <code>accept</code> returns another socket, and only with that one you can <code>recv</code> and <code>sendall</code>.</p>
<p>They all use the same port, 7000. The system tells the connections apart by the four numbers you know: address and port of both sides.</p>
`
    },
    {
      heading: 'Which address?',
      html: `
<div class="tbl"><table><tr><th><code>bind</code> to</th><th>Reachable from</th></tr><tr><td><code>"127.0.0.1"</code></td><td>Only this computer itself</td></tr><tr><td><code>"192.168.1.11"</code></td><td>Whoever reaches exactly this address</td></tr><tr><td><code>"0.0.0.0"</code> or <code>""</code></td><td>All IPv4 addresses of this computer</td></tr></table></div>
<p>During development, <code>127.0.0.1</code> is the safe choice: nobody else gets in. The classic mistake is to forget it there.</p>
`
    },
    {
      heading: 'Address already in use',
      html: `
<p>You stop your server, start it again, and get:</p>
<p><code>OSError: [Errno 98] Address already in use</code></p>
<p>There are two reasons. Either the old program is still running: <code>ss -tlnp</code> shows it. Or no program is running, but an old connection still rests in the state <b>TIME_WAIT</b>. You know it from the chapter on TCP: whoever closes first keeps the connection in memory for a minute, in case late packets arrive. As long as that lasts, the system doesn't give the port to a new program.</p>
<p>For a server that is annoying. That is why nearly every server sets this option <b>before</b> <code>bind</code>:</p>
<p>On Linux and macOS, that is safe: two programs still can't listen on the same port at the same time. The short form <code>socket.create_server(("", 7000))</code> sets the option for you there.</p>
`,
      examples: [
        { caption: '"I know what I am doing: give me the port anyway"', noRun: true, lang: 'python', code: `server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)` }
      ],
      tip: 'Ports below 1024 are reserved on Linux. If a program without administrator rights wants port 80, <code>bind</code> says <code>PermissionError: [Errno 13]</code>. During development, take a port like 8000.'
    }
  ],
  exercises: [
    {
      id: 'tcp-server-1',
      title: 'Say hello to the neighbour',
      instructions: `<p>Write a server on Ben's computer, <code>hello.py</code>, on port 7000. Every customer gets one line that begins with <code>Hello</code>, then the connection is closed. The next customer must be served too.</p>
<p>Start it, then connect from Anna's laptop with <code>nc 192.168.1.11 7000</code>.</p>`,
      kind: 'net',
      files: {
      'ben:hello.py': `import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
# Your turn: bind, listen, and then accept forever
`
    },
      net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'ben',
      h: 250,
      cap: 'ben',
      tab: 'code',
      play: `@anna
ping -c 1 192.168.1.11`,
      goals: [
      { t: 'The server listens on port 7000 of Ben\'s computer', f: function (n, h) { return (h.dev('ben').stack.tcp.ports.has(7000)); } },
      { t: 'Anna gets a greeting', f: function (n, h) { return (h.saw('anna', /^Hello/m)); } },
      { t: 'A second customer is greeted as well', f: function (n, h) { return (h.ran('anna', /nc/) && /Hello[^]*Hello/.test((function (r) { return r.out + r.bg.join(''); })(h.py('anna', 'nc 192.168.1.11 7000 ; nc 192.168.1.11 7000', { bg: [['ben', 'python3 hello.py']], ms: 8000 })))); } }
    ],
      hint: 'After <code>bind(("0.0.0.0", 7000))</code> and <code>listen()</code> comes <code>while True:</code> with <code>conn, addr = server.accept()</code> in it.<br><code>with conn:</code> closes the connection at the end of its block, so that Anna\'s <code>nc</code> ends too.',
      solfiles: {
      'ben:hello.py': `import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
server.bind(("0.0.0.0", 7000))
server.listen()
print("waiting on port 7000")

while True:
    conn, addr = server.accept()
    print("customer", addr)
    with conn:
        conn.sendall(f"Hello {addr[0]}!\\n".encode())
`
    },
      solution: `@write ben:hello.py
@ben
python3 hello.py &
@anna
nc 192.168.1.11 7000
nc 192.168.1.11 7000`
    },
    {
      id: 'tcp-server-2',
      title: 'It runs, but nobody gets in',
      instructions: `<p>Ben swears: "The server runs, I tested it myself!" Yet Anna gets <code>Connection refused</code>. Try both. Then look with <code>ss -tlnp</code> on Ben's computer where the program listens, and repair it.</p>`,
      kind: 'net',
      files: {
      'ben:prices.py': `import socket

server = socket.create_server(("127.0.0.1", 7000))
print("price server ready")
while True:
    conn, addr = server.accept()
    with conn:
        conn.sendall(b"chair 89 euro\\n")
`
    },
      net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'ben',
      h: 250,
      cap: 'ben',
      tab: 'code',
      play: `@ben
python3 prices.py &
@anna
ping -c 1 192.168.1.11`,
      goals: [
      { t: 'You looked where the program listens', f: function (n, h) { return (h.ran('ben', /ss .*l|netstat/)); } },
      { t: 'Anna gets the price', f: function (n, h) { return (h.saw('anna', /chair 89/)); } }
    ],
      hint: 'In the column "Local Address:Port" stands the address from <code>bind</code>.<br>Stop the old program with <code>kill %1</code>, change the address to <code>"0.0.0.0"</code> or <code>""</code>, and start it again with <code>python3 prices.py &amp;</code>.',
      solfiles: {
      'ben:prices.py': `import socket

server = socket.create_server(("0.0.0.0", 7000))
print("price server ready")
while True:
    conn, addr = server.accept()
    with conn:
        conn.sendall(b"chair 89 euro\\n")
`
    },
      solution: `@write ben:prices.py
@ben
ss -tlnp
kill %1
python3 prices.py &
@anna
nc 192.168.1.11 7000`
    },
    {
      id: 'tcp-server-3',
      title: 'The minute after',
      instructions: `<p>This server closes first, so the TIME_WAIT stays on Ben's side. Start it, let Anna visit it, and watch it end. Then start it again <b>at once</b>. Look at the reason with <code>ss -tan</code>, and repair the program so that a restart always works.</p>`,
      kind: 'net',
      files: {
      'ben:once.py': `import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.bind(("", 7000))
server.listen()
conn, addr = server.accept()   # one single customer
conn.sendall(b"Good morning\\n")
conn.close()
server.close()
print("served", addr)
`
    },
      net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'ben',
      h: 250,
      cap: false,
      tab: 'code',
      play: `@anna
ping -c 1 192.168.1.11`,
      goals: [
      { t: 'You saw the error "Address already in use"', f: function (n, h) { return (h.saw('ben', /Errno 98/)); } },
      { t: 'You found the old connection in TIME-WAIT', f: function (n, h) { return (h.ran('ben', /ss .*-?\w*a/) && h.saw('ben', /TIME-WAIT/)); } },
      { t: 'The program now starts although the old connection still rests there', f: function (n, h) { return (/REUSEADDR|create_server/.test(h.dev('ben').files['once.py']) && h.dev('ben').stack.tcp.ports.has(7000) && h.dev('ben').stack.tcp.list().some(function (c) { return c.state === 'TIME_WAIT'; })); } }
    ],
      hint: '<code>python3 once.py &amp;</code> runs it in the background. Then on Anna\'s laptop: <code>nc 192.168.1.11 7000</code>.<br>The option belongs between <code>socket.socket(...)</code> and <code>bind</code>.<br>If more than a minute has passed, the TIME_WAIT is gone. Then let Anna visit once more.',
      solfiles: {
      'ben:once.py': `import socket

server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
server.bind(("", 7000))
server.listen()
conn, addr = server.accept()   # one single customer
conn.sendall(b"Good morning\\n")
conn.close()
server.close()
print("served", addr)
`
    },
      solution: `@ben
python3 once.py &
@anna
nc 192.168.1.11 7000
@wait 1
@ben
python3 once.py
ss -tan
@write ben:once.py
python3 once.py &`
    },
    {
      id: 'tcp-server-4',
      title: 'Put a server together',
      instructions: `<p>From the first to the last step.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Create a socket', 'Set SO_REUSEADDR', 'bind to an address and a port', 'listen', 'accept a customer', 'recv and sendall with the new socket', 'Close the customer\'s socket']
    }
  ],
  quiz: [
    { q: 'What does <code>accept</code> return?', options: ['The first message of the customer', 'A new socket for this customer, and the customer\'s address', 'The port number of the server', 'The same socket that listens'], answer: 1, explain: 'The listening socket goes on waiting at the door. Each customer gets a socket of their own.' },
    { q: 'A server is bound to <code>127.0.0.1</code>. Who can reach it?', options: ['Only programs on the same computer', 'Everybody in the same network', 'Everybody on the internet', 'Nobody'], answer: 0, explain: '127.0.0.1 is the loopback address. Packets to it never leave the computer.' },
    { q: 'You restart a server and get "Address already in use", although <code>ss -tlnp</code> shows no program on the port. Why?', options: ['The firewall blocks the port', 'The port is below 1024', 'An old connection is still in TIME_WAIT', 'The network cable is out'], answer: 2, explain: 'Whoever closes first keeps the connection for a while. SO_REUSEADDR allows the server to start anyway.' },
    { q: 'When does SO_REUSEADDR have to be set?', options: ['Before bind', 'After listen', 'After accept', 'Only when the server ends'], answer: 0, explain: 'The check happens in bind. An option that is set later comes too late.' }
  ],
  project:
  {
    id: 'tcp-server-p',
    title: 'A price server for the shop',
    instructions: `<p>Write <code>prices.py</code> on Ben's computer, port 7000. It waits for one line with the name of a thing and answers with one line:</p>
<ol><li><code>chair</code> gives <code>89</code>, <code>table</code> gives <code>240</code>, <code>lamp</code> gives <code>35</code>.</li><li>For anything else, it answers <code>unknown</code>.</li><li>After each answer it closes the connection, and goes on to the next customer.</li><li>A customer who connects and leaves without a word must not make it crash.</li></ol>
<p>Test it from Anna's laptop with <code>echo chair | nc 192.168.1.11 7000</code>.</p>`,
    kind: 'net',
    files: {
    'ben:prices.py': `import socket

PRICES = {"chair": 89, "table": 240, "lamp": 35}

# Your turn
`
  },
    net: `laptop anna 14,30 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label="Stock server"
anna -- sw1
ben -- sw1
sw1 -- srv`,
    open: 'ben',
    h: 250,
    cap: 'ben',
    tab: 'code',
    play: `@anna
ping -c 1 192.168.1.11`,
    goals: [
    { t: 'Anna gets the price of a chair', f: function (n, h) { return (h.saw('anna', /^89\s*$/m)); } },
    { t: 'All three prices are right', f: function (n, h) { return (h.ran('anna', /nc/) && ['chair 89', 'table 240', 'lamp 35'].every(function (x) { x = x.split(' '); return h.py('anna', 'echo ' + x[0] + ' | nc 192.168.1.11 7000', { bg: [['ben', 'python3 prices.py']], ms: 6000 }).out.trim() === x[1]; })); } },
    { t: 'Other things are unknown', f: function (n, h) { return (h.ran('anna', /nc/) && /^unknown/.test(h.py('anna', 'echo sofa | nc 192.168.1.11 7000', { bg: [['ben', 'python3 prices.py']], ms: 6000 }).out)); } },
    { t: 'A silent visitor does no harm', f: function (n, h) { return (h.ran('anna', /nc/) && h.py('anna', 'nc -z 192.168.1.11 7000 ; echo lamp | nc 192.168.1.11 7000', { bg: [['ben', 'python3 prices.py']], ms: 8000 }).out.includes('35')); } }
  ],
    hint: '<code>thing = conn.recv(100).decode().strip()</code> reads the question. For a visitor who leaves, it is the empty text.<br><code>PRICES.get(thing, "unknown")</code> gives the price or the word.',
    solfiles: {
    'ben:prices.py': `import socket

PRICES = {"chair": 89, "table": 240, "lamp": 35}

server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        try:
            conn.settimeout(5)
            thing = conn.recv(100).decode().strip()
            if thing:
                conn.sendall(f"{PRICES.get(thing, 'unknown')}\\n".encode())
        except (OSError, UnicodeDecodeError) as e:
            print("problem with", addr, e)
`
  },
    solution: `@write ben:prices.py
@ben
python3 prices.py &
@anna
echo chair | nc 192.168.1.11 7000
echo sofa | nc 192.168.1.11 7000`
  }
});
