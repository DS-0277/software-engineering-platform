window.LESSONS.push({
  id: 'many-clients',
  title: 'Many clients at once',
  summary: 'One customer must not make all the others wait. Three ways: threads, select and asyncio.',
  sections: [
    {
      heading: 'One clerk, one window',
      html: `
<p>The servers so far serve one customer after the other. As long as each takes a few milliseconds, nobody notices. But one single customer who connects and then says nothing blocks everybody.</p>
`
    },
    {
      heading: 'Way 1: a thread for each customer',
      html: `
<p>A <b>thread</b> is a second course of work inside the same program. While one waits in <code>recv</code>, the others go on.</p>
<p>Simple, and the code for one customer stays the same. The price: every thread needs memory, so tens of thousands are too many. And if two threads change the same data, they need a lock.</p>
`,
      examples: [
        { caption: 'The main thread only opens the door', noRun: true, lang: 'python', code: `def serve(conn, addr):
    with conn:
        while data := conn.recv(1024):
            conn.sendall(data)

while True:
    conn, addr = server.accept()
    threading.Thread(target=serve, args=(conn, addr), daemon=True).start()` }
      ]
    },
    {
      heading: 'Way 2: ask the system who is ready',
      html: `
<p>Instead of waiting for one customer, a single clerk can ask the system: <b>which</b> of these sockets has something for me? This is what <code>select</code> does. It waits until at least one is ready, and returns the ready ones.</p>
<p>Large servers such as nginx work this way, with faster relatives of <code>select</code> called <code>epoll</code> and <code>kqueue</code>. But the program has to remember for itself how far it is with every customer. That gets complicated quickly.</p>
`,
      examples: [
        { caption: 'One thread, many customers', noRun: true, lang: 'python', code: `sockets = [server]
while True:
    ready, _, _ = select.select(sockets, [], [])
    for s in ready:
        if s is server:
            conn, addr = server.accept()
            sockets.append(conn)
        else:
            data = s.recv(1024)
            if data:
                s.sendall(data)
            else:
                sockets.remove(s)
                s.close()` }
      ]
    },
    {
      heading: 'Way 3: asyncio',
      html: `
<p><code>asyncio</code> uses the same trick under the hood, but the code reads like the simple version. At every <code>await</code>, the function says: "This takes a while. Meanwhile, somebody else may go on."</p>
<p>One rule applies: <b>never block</b>. A single <code>time.sleep(5)</code> or a long calculation without <code>await</code> stops <b>all</b> the customers, because there is only one clerk. Use <code>await asyncio.sleep(5)</code> instead.</p>
<div class="tbl"><table><tr><th></th><th>Threads</th><th>select</th><th>asyncio</th></tr><tr><td>Customers at once</td><td>hundreds to a few thousand</td><td>tens of thousands</td><td>tens of thousands</td></tr><tr><td>Code</td><td>simple</td><td>complicated</td><td>simple, but <code>await</code> everywhere</td></tr><tr><td>Danger</td><td>two threads change the same thing</td><td>forgotten states</td><td>one blocking call stops everything</td></tr></table></div>
`,
      examples: [
        { caption: 'An echo server with asyncio', noRun: true, lang: 'python', code: `import asyncio

async def serve(reader, writer):
    while line := await reader.readline():
        writer.write(line)
        await writer.drain()
    writer.close()

async def main():
    server = await asyncio.start_server(serve, "", 7000)
    async with server:
        await server.serve_forever()

asyncio.run(main())` }
      ]
    }
  ],
  exercises: [
    {
      id: 'many-clients-1',
      title: 'The customer who says nothing',
      instructions: `<p>Ben has connected to the echo server on <code>srv</code> and gone to lunch. Anna can't get through: try <code>python3 ask.py</code> on her laptop. Then rewrite the server with threads and start it again.</p>`,
      kind: 'net',
      files: {
      'srv:echo.py': `import socket
import threading

server = socket.create_server(("", 7000))

while True:
    conn, addr = server.accept()
    print("serving", addr[0])
    with conn:
        while data := conn.recv(1024):
            conn.sendall(data.upper())
`,
      'anna:ask.py': `import socket

with socket.create_connection(("192.168.1.5", 7000), timeout=4) as s:
    s.sendall(b"hello?\\n")
    print(s.recv(1024).decode())
`,
      'ben:lunch.py': `import socket
import time

s = socket.create_connection(("192.168.1.5", 7000))
time.sleep(100000)   # gone to lunch
`
    },
      net: `laptop anna 14,24 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label=Server
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'anna',
      h: 250,
      cap: 'anna',
      play: `@srv
python3 echo.py &
@ben
python3 lunch.py &
@anna
ping -c 1 192.168.1.5`,
      goals: [
      { t: 'You saw Anna wait in vain', f: function (n, h) { return (h.saw('anna', /TimeoutError/)); } },
      { t: 'Anna is served although Ben says nothing', f: function (n, h) { return (h.ran('srv', /python3 echo/) && /HELLO/.test(h.py('anna', 'python3 ask.py', { bg: [['srv', 'python3 echo.py'], ['ben', 'python3 lunch.py']] }).out) && h.saw('anna', /HELLO/)); } }
    ],
      ask: [
      { q: 'Anna\'s first try: did her connection come about at all?', options: [['No, the SYN got lost', 'Look at the packets: SYN, SYN-ACK and ACK are all there.'], ['Yes, her computer finished the handshake with the server\'s operating system', 'The system accepts connections by itself and lines them up. The program just never came to <code>accept</code>.'], ['No, the server refused it', 'Then there would have been a ConnectionRefusedError at once.']], answer: 1 }
    ],
      hint: 'Put everything that happens with one customer into a function <code>serve(conn, addr)</code>.<br>In the loop, only two lines remain: <code>accept</code>, and <code>threading.Thread(target=serve, args=(conn, addr), daemon=True).start()</code>.<br>On the server: <code>kill %1</code>, then <code>python3 echo.py &amp;</code>.',
      solfiles: {
      'srv:echo.py': `import socket
import threading

server = socket.create_server(("", 7000))

def serve(conn, addr):
    print("serving", addr[0])
    with conn:
        while data := conn.recv(1024):
            conn.sendall(data.upper())

while True:
    conn, addr = server.accept()
    threading.Thread(target=serve, args=(conn, addr), daemon=True).start()
`
    },
      solution: `@anna
python3 ask.py
@srv
kill %1
@write srv:echo.py
python3 echo.py &
@anna
python3 ask.py`
    },
    {
      id: 'many-clients-2',
      title: 'One word stops them all',
      instructions: `<p>This server with asyncio serves both customers at once, or so Ben thought. For each order it has to wait 2 seconds for the printer. Start <code>both.py</code> on Anna's laptop: it sends five orders at the same time. They should be done after 2 seconds, but it takes 10. Find the word that stops everybody.</p>`,
      kind: 'net',
      files: {
      'srv:printer.py': `import asyncio
import time

async def serve(reader, writer):
    order = await reader.readline()
    time.sleep(2)                       # the printer needs its time
    writer.write(b"printed " + order)
    await writer.drain()
    writer.close()

async def main():
    server = await asyncio.start_server(serve, "", 7000)
    async with server:
        await server.serve_forever()

asyncio.run(main())
`,
      'anna:both.py': `import asyncio
import time

async def order(i):
    reader, writer = await asyncio.open_connection("192.168.1.5", 7000)
    writer.write(f"order {i}\\n".encode())
    print((await reader.readline()).decode().strip())
    writer.close()

async def main():
    start = time.perf_counter()
    await asyncio.gather(*(order(i) for i in range(1, 6)))
    print(f"all done after {time.perf_counter() - start:.1f} seconds")

asyncio.run(main())
`
    },
      net: `laptop anna 14,24 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label=Server
anna -- sw1
ben -- sw1
sw1 -- srv`,
      open: 'anna',
      h: 250,
      cap: false,
      play: `@srv
python3 printer.py &
@anna
ping -c 1 192.168.1.5`,
      goals: [
      { t: 'You measured the slow server', f: function (n, h) { return (h.saw('anna', /all done after (9|1\d)\./)); } },
      { t: 'All five are done after about 2 seconds', f: function (n, h) { return (h.saw('anna', /all done after 2\./) && /await asyncio\.sleep/.test(h.dev('srv').files['printer.py'])); } }
    ],
      hint: '<code>time.sleep</code> blocks the only clerk. Which sleep lets the others go on?<br><code>await asyncio.sleep(2)</code>. Without the <code>await</code>, nothing would happen at all.',
      solfiles: {
      'srv:printer.py': `import asyncio

async def serve(reader, writer):
    order = await reader.readline()
    await asyncio.sleep(2)              # the others may go on meanwhile
    writer.write(b"printed " + order)
    await writer.drain()
    writer.close()

async def main():
    server = await asyncio.start_server(serve, "", 7000)
    async with server:
        await server.serve_forever()

asyncio.run(main())
`
    },
      solution: `@anna
python3 both.py
@srv
kill %1
@write srv:printer.py
python3 printer.py &
@anna
python3 both.py`
    },
    {
      id: 'many-clients-3',
      title: 'Which way fits?',
      instructions: `<p>Birch & Co. wants to connect 20000 small sensors. Each keeps its connection open and says something once a minute. Which way?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'asyncio', why: 'Waiting costs almost nothing here, and the code stays readable.' },
      { text: 'One sensor after the other', why: 'The first would block all the others for a minute.' },
      { text: 'A new server for every 100 sensors', why: 'That would be 200 computers for almost no work.' },
      { text: 'One thread per sensor', why: '20000 threads need a lot of memory, and nearly all of them only wait.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'A server accepts one customer at a time. What happens to the second one?', options: ['They get ConnectionRefusedError', 'Their connection stands, but nobody answers until the first one is done', 'They are served by another port', 'Their SYN is thrown away'], answer: 1, explain: 'The operating system finishes the handshake and puts the connection into the queue. The program takes it out only with the next accept.' },
    { q: 'What does <code>select</code> do?', options: ['It waits until at least one of many sockets is ready', 'It chooses the fastest server', 'It starts a thread for each socket', 'It picks the best route'], answer: 0, explain: 'With it, one single thread can look after many connections.' },
    { q: 'What is forbidden inside a coroutine of asyncio?', options: ['await', 'Opening more than one connection', 'Calls that block, such as time.sleep', 'Sending bytes'], answer: 2, explain: 'There is only one thread. If one coroutine blocks it, everybody stands still.' },
    { q: 'What is the main price of one thread per customer?', options: ['The code gets hard to read', 'Memory, and locks for shared data', 'Each customer needs an own port', 'It works only on Linux'], answer: 1, explain: 'Each thread needs its own stack. With tens of thousands of customers, that is too much.' }
  ],
  project:
  {
    id: 'many-clients-p',
    title: 'No places for sleepers',
    instructions: `<p>An open connection costs something, even if nobody speaks. Attackers use this: they open thousands of connections and say nothing.</p>
<p>Write <code>guard.py</code> on the server, port 7000, with threads or with asyncio:</p>
<ol><li>Every line comes back in capital letters. A customer can send several lines.</li><li>Many customers can be there at the same time.</li><li>Whoever says nothing for <b>5 seconds</b> gets the line <code>Bye</code> and is disconnected.</li></ol>
<p><code>lunch.py</code> on Ben's computer connects and says nothing. <code>ask.py</code> on Anna's laptop asks nicely.</p>`,
    kind: 'net',
    files: {
    'srv:guard.py': `# Your turn: threads or asyncio, as you like
`,
    'anna:ask.py': `import socket
import time

with socket.create_connection(("192.168.1.5", 7000), timeout=4) as s:
    for word in ["one", "two", "three"]:
        s.sendall(word.encode() + b"\\n")
        print(s.recv(1024).decode().strip())
        time.sleep(3)   # slower than most, but not asleep
`,
    'ben:lunch.py': `import socket
import time

start = time.perf_counter()
with socket.create_connection(("192.168.1.5", 7000)) as s:
    print("server said", s.recv(1024))
    print("and then", s.recv(1024), f"after {time.perf_counter() - start:.0f} seconds")
`
  },
    net: `laptop anna 14,24 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
pc ben 14,73 ip=192.168.1.11/24 gw=192.168.1.1 label=Ben
switch sw1 50,55 label=Switch
server srv 86,55 ip=192.168.1.5/24 gw=192.168.1.1 label=Server
anna -- sw1
ben -- sw1
sw1 -- srv`,
    open: 'srv',
    h: 250,
    cap: 'srv',
    tab: 'code',
    play: `@anna
ping -c 1 192.168.1.5`,
    goals: [
    { t: 'Anna gets all three words back', f: function (n, h) { return (h.ran('srv', /python3 guard/) && /ONE\s+TWO\s+THREE/.test(h.py('anna', 'python3 ask.py', { bg: [['srv', 'python3 guard.py']] }).out)); } },
    { t: 'Ben gets Bye after 5 seconds', f: function (n, h) { return (h.ran('srv', /python3 guard/) && /Bye[^]*and then b'' after [56] sec/.test(h.py('ben', 'python3 lunch.py', { bg: [['srv', 'python3 guard.py']], ms: 20000 }).out)); } },
    { t: 'Anna doesn\'t have to wait for Ben', f: function (n, h) { return (h.ran('srv', /python3 guard/) && /ONE\s+TWO\s+THREE/.test(h.py('anna', 'python3 ask.py', { bg: [['srv', 'python3 guard.py'], ['ben', 'python3 lunch.py']] }).out)); } }
  ],
    hint: 'With threads: <code>conn.settimeout(5)</code>, and <code>except TimeoutError:</code> sends the farewell.<br>With asyncio: <code>line = await asyncio.wait_for(reader.readline(), 5)</code> raises <code>TimeoutError</code> after 5 seconds.',
    solfiles: {
    'srv:guard.py': `import asyncio

async def serve(reader, writer):
    try:
        while line := await asyncio.wait_for(reader.readline(), 5):
            writer.write(line.upper())
            await writer.drain()
    except TimeoutError:
        writer.write(b"Bye\\n")
    except OSError:
        pass
    writer.close()

async def main():
    server = await asyncio.start_server(serve, "", 7000)
    async with server:
        await server.serve_forever()

asyncio.run(main())
`
  },
    solution: `@write srv:guard.py
@srv
python3 guard.py &
@anna
python3 ask.py
@ben
python3 lunch.py`
  }
});
