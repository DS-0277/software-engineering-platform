window.LESSONS.push({
  id: 'framing',
  title: 'Messages, not streams',
  summary: 'TCP delivers bytes, not messages. Where one ends and the next begins, you have to say yourself.',
  sections: [
    {
      heading: 'The mistake everybody makes once',
      html: `
<p>Ben sends two orders, one right after the other:</p>
<p>The server reads with <code>recv(1024)</code>, and gets <code>b"chair 2table 1"</code>. Or <code>b"chair 2ta"</code> and then <code>b"ble 1"</code>. Or both cleanly apart, just as he expected, and that is the worst case: on his own computer it always works, and it breaks weeks later at the customer's.</p>
<p>TCP is a <b>stream</b>, like water in a pipe. It promises that all the bytes arrive, in the right order. It promises nothing about the pieces they arrive in. Two small sends may travel in one packet, one large send is cut into many.</p>
`,
      examples: [
        { caption: 'Two calls of sendall', noRun: true, lang: 'python', code: `s.sendall(b"chair 2")
s.sendall(b"table 1")` }
      ]
    },
    {
      heading: 'Three ways to mark the end',
      html: `
<div class="tbl"><table><tr><th>Way</th><th>Looks like</th><th>Good</th><th>Watch out</th></tr><tr><td><b>An end mark</b></td><td><code>chair 2\\n</code></td><td>Readable, easy to test with <code>nc</code></td><td>The mark must not appear in the text</td></tr><tr><td><b>The length first</b></td><td><code>0007chair 2</code></td><td>Works for every kind of data</td><td>Read exactly as many bytes as announced</td></tr><tr><td><b>Close at the end</b></td><td><code>chair 2</code>, then FIN</td><td>Very simple</td><td>One message per connection</td></tr></table></div>
<p>HTTP uses all three: headers end with an empty line, the length of the page stands in <code>Content-Length</code>, and the very old HTTP/1.0 simply closed.</p>
`
    },
    {
      heading: 'Reading lines',
      html: `
<p>With an end mark, you collect the pieces until the mark has arrived. <code>makefile</code> does that for you:</p>
`,
      examples: [
        { caption: 'A line always arrives whole', noRun: true, lang: 'python', code: `with conn, conn.makefile("r") as lines:
    for line in lines:
        order(line.strip())` }
      ]
    },
    {
      heading: 'The length first',
      html: `
<p>For pictures or other data, no byte is free to be the end mark. Then you send the length first, as a number with a fixed size: here four bytes.</p>
<p>Even the four bytes of the length can arrive in two pieces. So they too are read with <code>read_exactly</code>.</p>
`,
      examples: [
        { caption: 'Reading exactly n bytes', noRun: true, lang: 'python', code: `def read_exactly(sock, n):
    data = b""
    while len(data) < n:
        piece = sock.recv(n - len(data))
        if not piece:
            raise ConnectionError("closed in the middle of a message")
        data += piece
    return data

length = struct.unpack("!I", read_exactly(sock, 4))[0]
message = read_exactly(sock, length)` }
      ]
    },
    {
      heading: 'Byte order: which end first?',
      html: `
<p>The number 1000 fills two bytes: 3 and 232, because 3 times 256 plus 232 is 1000. But which one is sent first?</p>
<ul><li><b>Big endian:</b> the big part first, <code>03 e8</code>. This is the <b>network byte order</b>. All the headers you know use it.</li><li><b>Little endian:</b> the small part first, <code>e8 03</code>. This is how most processors store numbers.</li></ul>
<p>In Python, <code>struct</code> does the work. The <code>!</code> at the front means network byte order:</p>
<div class="tbl"><table><tr><th>Code</th><th>Size</th><th>For</th></tr><tr><td><code>!B</code></td><td>1 byte</td><td>0 to 255</td></tr><tr><td><code>!H</code></td><td>2 bytes</td><td>0 to 65535, for example a port</td></tr><tr><td><code>!I</code></td><td>4 bytes</td><td>0 to about 4.3 billion, for example an IPv4 address</td></tr><tr><td><code>!h</code>, <code>!i</code></td><td>2, 4 bytes</td><td>the same with a minus sign</td></tr></table></div>
`
    }
  ],
  exercises: [
    {
      id: 'framing-1',
      title: 'Two orders, one mess',
      instructions: `<p>Ben's program sends two orders. Start the server on Anna's laptop, then Ben's program, and look at what the server printed. How many orders did it think it had?</p>
<p>Then repair <b>both</b> programs: each order gets a line end, and the server reads line by line.</p>`,
      kind: 'net',
      files: {
      'anna:orders.py': `import socket

server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        while data := conn.recv(1024):
            print("ORDER", repr(data.decode()))
`,
      'ben:send.py': `import socket

with socket.create_connection(("192.168.1.10", 7000), timeout=5) as s:
    s.sendall(b"chair 2")
    s.sendall(b"table 1")
    s.sendall(b"lamp 5")
`,
      'ben:slow.py': `# sends one order in two pieces, half a second apart
import socket
import time

with socket.create_connection(("192.168.1.10", 7000), timeout=5) as s:
    s.sendall(b"cha")
    time.sleep(0.5)
    s.sendall(b"ir 2\\n")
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
      play: `@anna
python3 orders.py &
@ben
ping -c 1 192.168.1.10`,
      goals: [
      { t: 'Ben sent his orders to the first server', f: function (n, h) { return (h.ran('ben', /python3 send/)); } },
      { t: 'Now each order arrives alone, even when they travel together', f: function (n, h) { return (/\\n/.test(h.dev('ben').files['send.py']) && h.ran('anna', /python3 orders/) && (function (o) { return (o.match(/ORDER/g) || []).length === 3 && /chair 2/.test(o) && /table 1/.test(o) && /lamp 5/.test(o); })(h.py('ben', 'python3 send.py', { bg: [['anna', 'python3 orders.py']] }).bg.join(''))); } },
      { t: 'An order that arrives in two pieces is still one order', f: function (n, h) { return (h.ran('anna', /python3 orders/) && (function (o) { return (o.match(/ORDER/g) || []).length === 1 && /chair 2/.test(o); })(h.py('ben', 'python3 slow.py', { bg: [['anna', 'python3 orders.py']] }).bg.join(''))); } }
    ],
      hint: 'In <code>send.py</code>, add <code>\\n</code> at the end of each order.<br>In <code>orders.py</code>, replace the inner loop: <code>with conn, conn.makefile("r") as lines:</code> and <code>for line in lines:</code> with <code>print("ORDER", line.strip())</code> in it.<br>After changing the server, stop the old one with <code>kill %1</code> on Anna\'s laptop and start it again with <code>python3 orders.py &amp;</code>.',
      solfiles: {
      'ben:send.py': `import socket

with socket.create_connection(("192.168.1.10", 7000), timeout=5) as s:
    s.sendall(b"chair 2\\n")
    s.sendall(b"table 1\\n")
    s.sendall(b"lamp 5\\n")
`,
      'anna:orders.py': `import socket

server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn, conn.makefile("r") as lines:
        for line in lines:
            print("ORDER", line.strip())
`
    },
      solution: `@write ben:send.py
@write anna:orders.py
@ben
ping -c 1 192.168.1.10
@anna
kill %1
python3 orders.py &
@ben
python3 send.py`
    },
    {
      id: 'framing-2',
      title: 'Send a picture',
      instructions: `<p>The camera program on Ben's computer sends a picture, 40000 bytes. Anna's program saves it, but the file is always too small. The sender puts the length in front, 4 bytes in network byte order. Repair <code>save.py</code> so that the whole picture arrives, and check the fingerprint that it prints.</p>`,
      kind: 'net',
      files: {
      'ben:camera.py': `import hashlib
import socket
import struct

picture = bytes(i * i % 251 for i in range(40000))

server = socket.create_server(("", 7000))
print("fingerprint", hashlib.sha256(picture).hexdigest()[:12])
while True:
    conn, addr = server.accept()
    with conn:
        try:
            conn.sendall(struct.pack("!I", len(picture)))
            conn.sendall(picture)
        except OSError:
            print("the other side left too early")
`,
      'anna:save.py': `import hashlib
import socket
import struct

with socket.create_connection(("192.168.1.11", 7000), timeout=5) as s:
    length = struct.unpack("!I", s.recv(4))[0]
    print("announced:", length)
    picture = s.recv(length)

print("received: ", len(picture))
print("fingerprint", hashlib.sha256(picture).hexdigest()[:12])
open("picture.raw", "wb").write(picture)
`,
      'srv:half.py': `import socket
import struct
server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        conn.sendall(struct.pack("!I", 40000) + b"x" * 100)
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
      cap: false,
      tab: 'code',
      play: `@ben
python3 camera.py &
@wait 3
@anna
ping -c 1 192.168.1.11`,
      goals: [
      { t: 'You saw that the first version receives too little', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /received:\s+(\d+)/.exec(l.out); return !l.before && m && +m[1] < 40000; })); } },
      { t: 'All 40000 bytes arrive, with the right fingerprint', f: function (n, h) { return (h.saw('anna', /received:\s+40000[^]*fingerprint 925329e7a0a6/)); } },
      { t: 'A sender that leaves in the middle is noticed', f: function (n, h) { return (h.ran('anna', /python3 save/) && (function (r) { return r.over && !/received:\s+100\b/.test(r.out); })(h.py('anna', 'python3 save.py', { bg: [['srv', 'python3 half.py']], play: '@set ben ip=192.168.1.77/24\n@set srv ip=192.168.1.11/24', ms: 20000 }))); } }
    ],
      hint: 'Take <code>read_exactly</code> from the lesson, and use it twice: for the length and for the picture.<br><code>recv</code> returns <code>b""</code> when the other side has closed. If that happens before everything has arrived, the function must raise an error, otherwise it loops forever.',
      solfiles: {
      'anna:save.py': `import hashlib
import socket
import struct

def read_exactly(sock, n):
    data = b""
    while len(data) < n:
        piece = sock.recv(n - len(data))
        if not piece:
            raise ConnectionError("closed in the middle of a message")
        data += piece
    return data

with socket.create_connection(("192.168.1.11", 7000), timeout=5) as s:
    length = struct.unpack("!I", read_exactly(s, 4))[0]
    print("announced:", length)
    picture = read_exactly(s, length)

print("received: ", len(picture))
print("fingerprint", hashlib.sha256(picture).hexdigest()[:12])
open("picture.raw", "wb").write(picture)
`
    },
      solution: `@anna
python3 save.py
@write anna:save.py
python3 save.py`
    },
    {
      id: 'framing-3',
      title: 'End mark or length first?',
      instructions: `<p>What fits better?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['End mark', 'Length first'],
      items: [
      { text: 'A chat where people type one line at a time', bucket: 'End mark', why: 'A line end is a natural mark, and nobody types it by accident.' },
      { text: 'Photos of the finished furniture', bucket: 'Length first', why: 'Every byte value can appear in a photo, so no mark is safe.' },
      { text: 'Commands that you want to test by hand with nc', bucket: 'End mark', why: 'Lines are easy to type.' },
      { text: 'Encrypted data', bucket: 'Length first', why: 'It looks like chance, and contains every byte.' },
      { text: 'Messages in which the text itself may contain line ends', bucket: 'Length first', why: 'The mark would cut the text in the middle.' }
    ]
    }
  ],
  quiz: [
    { q: 'A client calls <code>sendall</code> three times. How often must the server call <code>recv</code> to get everything?', options: ['Exactly three times', 'Exactly once', 'It can\'t know: any number of pieces is possible', 'Never, TCP does it by itself'], answer: 2, explain: 'TCP is a stream. The borders between the sends are not kept.' },
    { q: 'What is the network byte order?', options: ['Big endian: the part with the largest weight comes first', 'Little endian: the part with the smallest weight comes first', 'The order in which the packets arrive', 'It depends on the processor'], answer: 0, explain: 'All protocol headers of the internet use big endian. In Python\'s struct, the exclamation mark stands for it.' },
    { q: 'You read a message of 500 bytes, and <code>recv</code> returns <code>b""</code> after 300. What does it mean?', options: ['The network is slow, try again', 'The message has only 300 bytes, all is well', 'The other side has closed: the message is incomplete', 'The timeout is too short'], answer: 2, explain: 'An empty result always means the end of the stream. A careful program treats the piece as an error.' },
    { q: 'Why isn\'t a line end a good end mark for photos?', options: ['Photos are too large', 'The byte of the line end can appear in the photo itself', 'Line ends are not allowed in TCP', 'Photos have no text'], answer: 1, explain: 'In a photo, every byte value can appear. The receiver would stop too early. So the length goes first.' }
  ],
  project:
  {
    id: 'framing-p',
    title: 'The weather station',
    instructions: `<p>On the roof of the workshop, a sensor sends a measurement every second, packed tightly, 7 bytes each:</p>
<div class="tbl"><table><tr><th>Bytes</th><th>Meaning</th><th>Code</th></tr><tr><td>1</td><td>Number of the sensor</td><td><code>B</code></td></tr><tr><td>4</td><td>Seconds since the start</td><td><code>I</code></td></tr><tr><td>2</td><td>Temperature in tenths of a degree, may be negative</td><td><code>h</code></td></tr></table></div>
<p>All in network byte order. Finish <code>weather.py</code> on Anna's laptop. It reads <b>five</b> measurements and prints each as <code>sensor 3 at 1 s: -2.5 degrees</code>. Careful: the sensor sends in odd pieces.</p>`,
    kind: 'net',
    files: {
    'ben:sensor.py': `import socket
import struct
import time

VALUES = [-25, -18, -4, 12, 37, 40]

server = socket.create_server(("", 7000))
while True:
    conn, addr = server.accept()
    with conn:
        data = b"".join(struct.pack("!BIh", 3, i + 1, v) for i, v in enumerate(VALUES))
        try:
            for i in range(0, len(data), 5):
                conn.sendall(data[i:i + 5])
                time.sleep(0.3)
        except OSError:
            pass
`,
    'anna:weather.py': `import socket
import struct

with socket.create_connection(("192.168.1.11", 7000), timeout=5) as s:
    data = s.recv(7)
    print(data)
    # Your turn: unpack it, print it nicely, and do that five times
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
    play: `@ben
python3 sensor.py &
@anna
ping -c 1 192.168.1.11`,
    goals: [
    { t: 'The first measurement is right', f: function (n, h) { return (h.saw('anna', /sensor 3 at 1 s: -2\.5 degrees/)); } },
    { t: 'All five are right', f: function (n, h) { return (h.saw('anna', /1 s: -2\.5[^]*2 s: -1\.8[^]*3 s: -0\.4[^]*4 s: 1\.2[^]*5 s: 3\.7/)); } }
  ],
    hint: '<code>struct.unpack("!BIh", data)</code> gives three numbers. The temperature has to be divided by 10.<br><code>recv(7)</code> may return 5 bytes. You need <code>read_exactly</code> again.',
    solfiles: {
    'anna:weather.py': `import socket
import struct

def read_exactly(sock, n):
    data = b""
    while len(data) < n:
        piece = sock.recv(n - len(data))
        if not piece:
            raise ConnectionError("closed in the middle of a message")
        data += piece
    return data

with socket.create_connection(("192.168.1.11", 7000), timeout=5) as s:
    for _ in range(5):
        sensor, seconds, tenths = struct.unpack("!BIh", read_exactly(s, 7))
        print(f"sensor {sensor} at {seconds} s: {tenths / 10} degrees")
`
  },
    solution: `@write anna:weather.py
@anna
python3 weather.py`
  }
});
