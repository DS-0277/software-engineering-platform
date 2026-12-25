window.LESSONS.push({
  id: 'udp-retries',
  title: 'UDP and your own retries',
  summary: 'Without TCP, nobody repeats what gets lost. Build it yourself: a time limit, a second try, a number on every question.',
  sections: [
    {
      heading: 'No connection, no promises',
      html: `
<p>With UDP there is no <code>connect</code> and no <code>accept</code>. Every <code>sendto</code> is one datagram with an address on it, and every <code>recvfrom</code> returns one whole datagram and its sender.</p>
<p>There is good news: message borders are kept. One send, one receive. The bad news: the datagram may get lost, arrive twice, or arrive after a later one. And nobody tells you.</p>
`,
      examples: [
        { caption: 'Client and server in a few lines', noRun: true, lang: 'python', code: `# client
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.sendto(b"temperature?", ("192.168.1.5", 5005))
answer, sender = s.recvfrom(2048)

# server
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 5005))
while True:
    question, sender = s.recvfrom(2048)
    s.sendto(b"21.5", sender)` }
      ]
    },
    {
      heading: 'Ask again',
      html: `
<p>So the client needs a time limit. If no answer has come by then, it asks again. After a few tries it gives up.</p>
<p>How long should it wait? If it always repeats after half a second, a thousand clients hammer on a server that is already overloaded. So the time is <b>doubled</b> at every try: 0.5 s, 1 s, 2 s, 4 s. That is called <b>exponential backoff</b>. And so that not all of them come at the same moment, everybody adds a bit of chance, the <b>jitter</b>.</p>
`
    },
    {
      heading: 'Which answer belongs to which question?',
      html: `
<p>If an answer was only slow and not lost, it arrives after you have asked again. Then it might be taken for the answer to the <b>next</b> question. The remedy: every question gets a number, and the server copies it into the answer. What doesn't fit is thrown away. DNS does exactly this with its 16-bit ID.</p>
`
    },
    {
      heading: 'Twice is not harmless',
      html: `
<p>Asking for the temperature twice does no harm. But what about "order five lamps"? If the <b>answer</b> gets lost, the client repeats, and the server delivers ten.</p>
<p>An action that may be repeated without harm is called <b>idempotent</b>. Reading is. "Set the light to on" is too. "Add one" is not. For those, the server has to recognise repeats: it remembers the numbers of the questions it has done, and for a repeat it sends the <b>same answer</b> again, without doing the work again.</p>
`
    }
  ],
  exercises: [
    {
      id: 'udp-retries-1',
      title: 'The lossy line',
      instructions: `<p>The sensor in the paint shop is connected by an old radio line. About every third packet gets lost. Anna's program asks ten times for the temperature, but sooner or later it hangs forever. Run it, then repair it:</p>
<ol><li>a time limit of at most 1 second,</li><li>up to 6 tries per question,</li><li>at the end, ten temperatures.</li></ol>`,
      kind: 'net',
      files: {
      'anna:ask.py': `import socket

SENSOR = ("192.168.2.5", 5005)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

for i in range(10):
    s.sendto(b"temperature?", SENSOR)
    answer, sender = s.recvfrom(2048)
    print(i + 1, answer.decode())
print("done")
`,
      'srv:sensor.py': `import socket

s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 5005))
n = 0
while True:
    question, sender = s.recvfrom(2048)
    n += 1
    s.sendto(f"{21 + n % 5 / 10} degrees".encode(), sender)
`
    },
      net: `laptop anna 14,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 50,50 g0/0=192.168.1.1/24 g0/1=192.168.2.1/24 label=Router
server srv 86,50 ip=192.168.2.5/24 gw=192.168.2.1 label="Sensor"
anna -- r1:g0/0
r1:g0/1 -- srv loss=0.17 ms=5`,
      open: 'anna',
      h: 230,
      cap: 'anna',
      tab: 'code',
      play: `@srv
python3 sensor.py &
@anna
ping -c 3 192.168.2.5`,
      goals: [
      { t: 'The program gets all ten temperatures', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /ask/.test(l.line) && (l.out.match(/degrees/g) || []).length >= 10; })); } },
      { t: 'It also gets them on another day, with other losses', f: function (n, h) { return (h.ran('anna', /python3 ask/) && (h.py('anna', 'python3 ask.py', { bg: [['srv', 'python3 sensor.py']], ms: 90000 }).out.match(/degrees/g) || []).length >= 10); } },
      { t: 'If the sensor is dead, it stops after a while', f: function (n, h) { return (h.ran('anna', /python3 ask/) && h.py('anna', 'python3 ask.py', { ms: 100000, play: '@power srv off' }).over === true); } }
    ],
      hint: '<code>s.settimeout(0.5)</code> once at the start. Then <code>recvfrom</code> raises <code>TimeoutError</code> when nothing comes.<br>Inside the loop over the questions comes a second loop: <code>for attempt in range(6):</code> with <code>try:</code> send, receive, <code>break</code>, and <code>except TimeoutError:</code> for the next round.<br>A <code>for</code> loop can have an <code>else</code>. It runs only if no <code>break</code> happened: here you can give up.',
      solfiles: {
      'anna:ask.py': `import socket
import sys

SENSOR = ("192.168.2.5", 5005)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

for i in range(10):
    wait = 0.25
    for attempt in range(6):
        s.settimeout(wait)
        s.sendto(b"temperature?", SENSOR)
        try:
            answer, sender = s.recvfrom(2048)
            break
        except TimeoutError:
            wait = min(wait * 2, 1)
    else:
        print("The sensor doesn't answer.")
        sys.exit(1)
    print(i + 1, answer.decode(), "" if attempt == 0 else f"(try {attempt + 1})")
print("done")
`
    },
      solution: `@write anna:ask.py
@anna
python3 ask.py`
    },
    {
      id: 'udp-retries-2',
      title: 'Ten lamps instead of five',
      instructions: `<p>The order program repeats nicely. But in the warehouse, more lamps are booked than were ordered. Run <code>order.py</code> on Anna's laptop and compare both numbers. Then repair the server: it must recognise a repeated order by its number.</p>`,
      kind: 'net',
      files: {
      'anna:order.py': `import json
import socket

SERVER = ("192.168.2.5", 5005)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

def ask(message):
    for attempt in range(8):
        s.settimeout(min(0.2 * 2 ** attempt, 1))
        s.sendto(json.dumps(message).encode(), SERVER)
        try:
            while True:
                answer = json.loads(s.recvfrom(2048)[0])
                if answer["id"] == message["id"]:   # not a late answer to an older question
                    return answer
        except TimeoutError:
            pass
    raise SystemExit("no answer")

for i in range(12):
    ask({"id": i, "do": "order", "lamps": 1})
print("ordered 12 lamps, booked", ask({"id": 99, "do": "count"})["total"])
`,
      'srv:warehouse.py': `import json
import socket

s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 5005))
total = 0
while True:
    data, sender = s.recvfrom(2048)
    message = json.loads(data)
    if message["do"] == "order":
        total += message["lamps"]
    answer = {"id": message["id"], "total": total}
    s.sendto(json.dumps(answer).encode(), sender)
`
    },
      net: `laptop anna 14,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 50,50 g0/0=192.168.1.1/24 g0/1=192.168.2.1/24 label=Router
server srv 86,50 ip=192.168.2.5/24 gw=192.168.2.1 label="Sensor"
anna -- r1:g0/0
r1:g0/1 -- srv loss=0.17 ms=5`,
      open: 'anna',
      h: 230,
      cap: 'srv',
      tab: 'code',
      play: `@srv
python3 warehouse.py &
@anna
ping -c 3 192.168.2.5`,
      goals: [
      { t: 'You saw that too many lamps were booked', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /booked (\d+)/.exec(l.out); return !l.before && m && +m[1] > 12; })); } },
      { t: 'Now exactly 12 lamps are booked', f: function (n, h) { return ((n.lines || []).some(function (l) { return !l.before && l.dev === 'anna' && /booked 12$/m.test(l.out); }) && h.ran('srv', /python3 ware/) && /booked 12$/m.test(h.py('anna', 'python3 order.py', { bg: [['srv', 'python3 warehouse.py']], ms: 90000 }).out)); } }
    ],
      hint: 'Keep a dictionary <code>done = {}</code> with the key <code>(sender, message["id"])</code> and the answer as the value.<br>If the key is already in <code>done</code>, send <code>done[key]</code> again and don\'t count.<br>Stop the old server with <code>kill %1</code> before you start the new one.',
      solfiles: {
      'srv:warehouse.py': `import json
import socket

s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 5005))
total = 0
done = {}   # (sender, number) : answer
while True:
    data, sender = s.recvfrom(2048)
    message = json.loads(data)
    key = (sender, message["id"])
    if key not in done:
        if message["do"] == "order":
            total += message["lamps"]
        done[key] = json.dumps({"id": message["id"], "total": total}).encode()
    s.sendto(done[key], sender)
`
    },
      solution: `@anna
python3 order.py
@srv
kill %1
@write srv:warehouse.py
python3 warehouse.py &
@anna
python3 order.py`
    },
    {
      id: 'udp-retries-3',
      title: 'Harmless or not?',
      instructions: `<p>What happens if the server gets the same question twice?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Harmless', 'Not harmless'],
      items: [
      { text: 'What is the temperature?', bucket: 'Harmless', why: 'Reading changes nothing.' },
      { text: 'Set the thermostat to 21 degrees', bucket: 'Harmless', why: 'After the second time, it is still 21.' },
      { text: 'Take 50 euro from the account', bucket: 'Not harmless', why: 'Twice means 100 euro.' },
      { text: 'Delete the file orders.txt', bucket: 'Harmless', why: 'Gone is gone. The second time, there is only a message.' },
      { text: 'Print one more delivery note', bucket: 'Not harmless', why: 'Two notes come out.' }
    ]
    }
  ],
  quiz: [
    { q: 'What does UDP keep that TCP doesn\'t?', options: ['The order', 'The borders of the messages', 'A guarantee that everything arrives', 'The connection'], answer: 1, explain: 'One sendto is one datagram, and recvfrom returns it whole or not at all.' },
    { q: 'Why is the waiting time doubled at every try?', options: ['Because the packets get slower each time', 'So that the program ends sooner', 'So that an overloaded server or line can recover', 'Because UDP demands it'], answer: 2, explain: 'If all clients repeat at the same quick pace, they keep the overload alive. Doubling takes the pressure away.' },
    { q: 'The client repeats a question, although the server had already done the work. What got lost?', options: ['The question', 'The answer', 'Nothing, that can\'t happen', 'The connection'], answer: 1, explain: 'From the client\'s side, a lost question and a lost answer look the same: nothing comes. That is why repeats can do damage.' },
    { q: 'What does idempotent mean?', options: ['Something is encrypted', 'Something is sent only once', 'Doing it twice has the same effect as doing it once', 'Something works without a server'], answer: 2, explain: 'Reading or setting a fixed value is idempotent. Adding something is not.' }
  ],
  project:
  {
    id: 'udp-retries-p',
    title: 'Measure the line',
    instructions: `<p>Write <code>loss.py</code> on Anna's laptop. The program measures how good the line is:</p>
<ol><li>It sends 50 numbered datagrams to the echo program on the sensor, port 5007. The echo sends back every datagram unchanged.</li><li>For each it waits at most 0.3 seconds, and it does <b>not</b> repeat.</li><li>At the end, it prints the share that got lost, as <code>lost: 16 of 50 (32%)</code>, and the average round trip, as <code>average: 10.4 ms</code>.</li><li>Late answers must not be counted for the wrong number.</li></ol>`,
    kind: 'net',
    files: {
    'anna:loss.py': `import socket
import time

ECHO = ("192.168.2.5", 5007)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.settimeout(0.3)

# Your turn. time.perf_counter() gives the time in seconds, with many digits.
`,
    'srv:echo.py': `import socket

s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 5007))
while True:
    data, sender = s.recvfrom(2048)
    s.sendto(data, sender)
`
  },
    net: `laptop anna 14,50 ip=192.168.1.10/24 gw=192.168.1.1 label=Anna
router r1 50,50 g0/0=192.168.1.1/24 g0/1=192.168.2.1/24 label=Router
server srv 86,50 ip=192.168.2.5/24 gw=192.168.2.1 label="Sensor"
anna -- r1:g0/0
r1:g0/1 -- srv loss=0.17 ms=5`,
    open: 'anna',
    h: 230,
    cap: false,
    tab: 'code',
    play: `@srv
python3 echo.py &
@anna
ping -c 3 192.168.2.5`,
    goals: [
    { t: 'The loss is printed, and it is between 10% and 60%', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /lost: (\d+) of 50 \((\d+)(?:\.\d+)?%\)/.exec(l.out); return !l.before && m && +m[1] >= 5 && +m[1] <= 30 && Math.abs(+m[2] - 2 * +m[1]) < 1.1; })); } },
    { t: 'The average round trip is right, about 10 ms', f: function (n, h) { return ((n.lines || []).some(function (l) { var m = /average: ([\d.]+) ms/.exec(l.out); return !l.before && m && +m[1] > 9.5 && +m[1] < 13; })); } },
    { t: 'With a dead sensor, it reports 50 of 50 and doesn\'t crash', f: function (n, h) { return (h.ran('anna', /python3 loss/) && /lost: 50 of 50/.test(h.py('anna', 'python3 loss.py', { ms: 100000 }).out) && !/Traceback/.test(h.py('anna', 'python3 loss.py', { ms: 100000 }).out)); } }
  ],
    hint: 'Send <code>str(i).encode()</code> and compare it with what comes back. If it isn\'t the same, receive once more.<br>Collect the round trips in a list. The number of lost ones is 50 minus its length.<br>If the list is empty, there is no average: dividing by zero would end the program.',
    solfiles: {
    'anna:loss.py': `import socket
import time

ECHO = ("192.168.2.5", 5007)
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.settimeout(0.3)

times = []
for i in range(50):
    number = str(i).encode()
    start = time.perf_counter()
    s.sendto(number, ECHO)
    try:
        while s.recvfrom(100)[0] != number:
            pass   # a late answer to an older number
        times.append((time.perf_counter() - start) * 1000)
    except OSError:
        pass

lost = 50 - len(times)
print(f"lost: {lost} of 50 ({lost * 2}%)")
if times:
    print(f"average: {sum(times) / len(times):.1f} ms")
`
  },
    solution: `@write anna:loss.py
@anna
python3 loss.py`
  }
});
