window.LESSONS.push({
  id: 'live-updates',
  title: 'Live updates',
  summary: 'Streaming, reconnecting, several devices.',
  sections: [
    {
      heading: 'The underground arrives',
      html: `
<p>Noor starts Pip in the train and goes underground. The connection breaks off. What should happen?</p>
<p><b>Wrong:</b> the run hangs on the connection. When it breaks, the run dies, perhaps in the middle of a booking.</p>
<p><b>Right:</b> the run belongs to the server. The page is only a <b>window</b> onto it. If somebody closes the window, work goes on. If somebody opens it again, also on another device, they see everything up to now.</p>
`
    },
    {
      heading: 'How it\'s built',
      html: `
<ol><li><b>Starting</b> gives back a run number at once: <code>POST /runs</code> gives <code>{"id": "R-77"}</code></li><li>The worker writes every event into a <b>list with numbers</b>: 1, 2, 3 ... (that's the trail from Chapter 11)</li><li>The page asks for events: <code>GET /runs/R-77/events?after=0</code>, and the server keeps the line open and sends each new one. For this, there's a simple standard in the browser, <b>server-sent events</b></li><li>After a break, the browser says the last number it's seen: <code>after=14</code>. It gets 15, 16, 17, no gap and nothing double</li></ol>
<p>The numbers are the whole trick.</p>
`,
      examples: [
        { caption: 'Lost and found again', code: `class Events:
    def __init__(self):
        self.list = []

    def add(self, text):
        self.list.append({"n": len(self.list) + 1, "text": text})

    def after(self, n):
        return self.list[n:]

run = Events()
phone = {"seen": 0, "screen": []}

def look(device):
    for e in run.after(device["seen"]):
        device["screen"].append(e["text"])
        device["seen"] = e["n"]

run.add("Looking at your job"); run.add("Checking the brake pads"); look(phone)
print("before the tunnel:", phone)
run.add("They're there"); run.add("Is Friday at 10 all right?")            # nobody's looking
look(phone); print("after the tunnel: ", phone)
laptop = {"seen": 0, "screen": []}; look(laptop); print("on the laptop:    ", laptop["screen"])` }
      ]
    },
    {
      heading: 'Two small traps',
      html: `
<ul><li><b>Text that arrives piece by piece</b> ("Fri", "day at", " 10") needn't be stored piece by piece. Store it when a paragraph's finished, and send the pieces only live</li><li><b>Two devices, two answers.</b> Noor says "yes" on the phone and "no" on the laptop. The <b>first</b> one counts, and the other device shows: "already answered"</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'live-updates-1',
      title: 'Without gaps, without doubles',
      instructions: `<p>Write the class <code>Screen</code>. <code>receive(event)</code> gets an event <code>{"n": number, "text": ...}</code>. Events can come double or in the wrong order. <code>screen.text</code> is the list of texts that may be shown: only <b>without a gap</b> from number 1. If 1, 2 and 4 have arrived, only 1 and 2 are shown, and 4 waits until 3 comes. <code>screen.after()</code> gives the last number without a gap (0 at the beginning): from there, the page asks again after a break. <code>receive</code> gives back <code>True</code> if something new became visible.</p>`,
      starter: `class Screen:
    def __init__(self):
        self.text = []

    def receive(self, event):
        self.text.append(event["text"])
        return True

    def after(self):
        return len(self.text)

s = Screen()
for n in (1, 2, 4, 2, 3):
    print(n, s.receive({"n": n, "text": f"event {n}"}), s.text)
`,
      hint: 'Keep those that are too early in a dictionary <code>waiting</code>. Then: <code>while len(self.text) + 1 in self.waiting:</code>.',
      solution: `class Screen:
    def __init__(self):
        self.text, self.waiting = [], {}

    def receive(self, event):
        if event["n"] <= len(self.text):
            return False
        self.waiting[event["n"]] = event["text"]
        before = len(self.text)
        while len(self.text) + 1 in self.waiting:
            self.text.append(self.waiting.pop(len(self.text) + 1))
        return len(self.text) > before

    def after(self):
        return len(self.text)

s = Screen()
for n in (1, 2, 4, 2, 3):
    print(n, s.receive({"n": n, "text": f"event {n}"}), s.text)
`,
      tests: `def feed(*ns):
    s = Screen(); r = [s.receive({"n": n, "text": str(n)}) for n in ns]; return r, s.text, s.after()
test("In order", lambda: assert_equal(feed(1, 2), ([True, True], ["1", "2"], 2)))
test("Double", lambda: assert_equal(feed(1, 1, 2, 1), ([True, False, True, False], ["1", "2"], 2)))
test("A gap that's filled", lambda: assert_equal(feed(1, 4, 3, 2), ([True, False, False, True], ["1", "2", "3", "4"], 4)))
test("A gap that stays", lambda: assert_equal(feed(2, 3), ([False, False], [], 0)))
`
    }
  ],
  quiz: [
    { q: 'The connection breaks off in the middle of a run. What should happen?', options: ['The run goes on, and the page catches up on what\'s missing later', 'The run stops at once', 'Everything begins again from the start as soon as the connection is back'], answer: 0, explain: 'The page is a window, not the engine.' },
    { q: 'How does the page know what it\'s missed?', options: ['It guesses', 'Every event has a number, and it asks from the last one it\'s seen', 'It asks the model'], answer: 1, explain: 'No gaps, no doubles.' },
    { q: '"Yes" on the phone, "no" on the laptop. What counts?', options: ['The laptop\'s, because people read more carefully on a bigger screen', 'Both', 'The first answer. The other device shows that it\'s been answered'], answer: 2, explain: 'Otherwise something\'s booked and cancelled at the same time.' }
  ],
  project:
  {
    id: 'live-updates-p',
    title: 'A window, not a wire',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What happens with a run of yours if the page is closed?', placeholder: '...', rows: 4 }, { label: '2. Where are the events stored, and for how long?', placeholder: '...', rows: 4 }, { label: '3. How does somebody find their run again tomorrow?', placeholder: '...', rows: 4 }, { label: '4. Two answers from two devices: what then?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried it: started, switched off the network, and on again'],
    model: `<p><b>1:</b> at the moment it stops. In future it goes on.</p>
<p><b>2:</b> in the database, 90 days.</p>
<p><b>3:</b> "My questions", and a link in the mail.</p>
<p><b>4:</b> the first one counts.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
