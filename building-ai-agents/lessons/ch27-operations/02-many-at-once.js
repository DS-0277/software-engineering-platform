window.LESSONS.push({
  id: 'many-at-once',
  title: 'Many runs at once',
  summary: 'Queues, fairness and provider limits.',
  sections: [
    {
      heading: 'Monday, nine o\'clock',
      html: `
<p>All weekend, people have ridden, and things have broken. On Monday at nine, 60 people write in ten minutes. On Tuesday afternoon, it's two.</p>
<p>What's scarce then is rarely your computer. It's the <b>provider's limit</b>: so many requests and so many tokens per minute. Whoever is above it gets an error (429), and has to wait.</p>
`
    },
    {
      heading: 'More workers don\'t always help',
      html: `
<p>If the provider lets through 30 requests a minute, 50 workers bring no more than 10. They only step on each other's toes: everybody asks, everybody gets a 429, everybody tries again. So:</p>
<ul><li><b>As many workers as the limit can bear</b>, no more</li><li>After a 429, <b>wait</b> and with chance added, so that not all of them come back in the same second (Lesson 11.6)</li><li><b>What's urgent first</b>: a person waiting in the chat before the Monday report</li><li><b>Shift what can wait</b> to the night. Many providers do it at half price then ("batch")</li></ul>
`
    },
    {
      heading: 'Fair, not only quick',
      html: `
<p>Felix's shop system sends 400 questions at once. If the queue's strictly in order, Noor waits behind all 400. <b>Fair</b> means: take turns among customers. Felix still gets everything, but Noor's one question is second in line, not 401st.</p>
`,
      examples: [
        { caption: 'First come or taking turns', code: `from collections import deque

JOBS = ["Felix"] * 6 + ["Noor", "Lin"]

def in_order(jobs):
    return list(jobs)

def taking_turns(jobs):
    lines, out = {}, []
    for who in jobs:
        lines.setdefault(who, deque()).append(who)
    while lines:
        for who in list(lines):
            out.append(lines[who].popleft())
            if not lines[who]:
                del lines[who]
    return out

for way in (in_order, taking_turns):
    order = way(JOBS)
    print(f"{way.__name__:13} {order}\\n{'':13} Noor is number {order.index('Noor') + 1}, Felix is finished at number {len(order) - order[::-1].index('Felix')}")` }
      ]
    }
  ],
  exercises: [
    {
      id: 'many-at-once-1',
      title: 'A fair queue',
      instructions: `<p>Write the class <code>FairQueue(limit)</code>. <code>add(customer, job)</code> puts a job in. <code>take()</code> gives back <code>(customer, job)</code> or <code>None</code>: customers take turns, in the order in which they first came, and a customer never has more than <code>limit</code> jobs <b>running at the same time</b> (they're passed over). <code>done(customer)</code> reports that a job of this customer is finished. Whoever has just had a turn goes to the back of the line of customers.</p>`,
      starter: `class FairQueue:
    def __init__(self, limit):
        self.limit, self.jobs = limit, []

    def add(self, customer, job):
        self.jobs.append((customer, job))

    def take(self):
        return self.jobs.pop(0) if self.jobs else None

    def done(self, customer):
        pass

q = FairQueue(limit=2)
for i in range(4):
    q.add("Felix", i)
q.add("Noor", "a")
print([q.take() for _ in range(4)])
`,
      hint: 'Keep a list <code>self.order</code> of the customers and a dictionary with a list of jobs for each. In <code>take</code>, go through <code>self.order</code>; at the first one that has jobs and isn\'t at the limit, move the name to the end.',
      solution: `class FairQueue:
    def __init__(self, limit):
        self.limit, self.order, self.waiting, self.running = limit, [], {}, {}

    def add(self, customer, job):
        if customer not in self.waiting:
            self.order.append(customer)
            self.waiting[customer] = []
        self.waiting[customer].append(job)

    def take(self):
        for customer in self.order:
            if self.waiting[customer] and self.running.get(customer, 0) < self.limit:
                self.order.remove(customer)
                self.order.append(customer)
                self.running[customer] = self.running.get(customer, 0) + 1
                return customer, self.waiting[customer].pop(0)
        return None

    def done(self, customer):
        self.running[customer] = max(0, self.running.get(customer, 0) - 1)

q = FairQueue(limit=2)
for i in range(4):
    q.add("Felix", i)
q.add("Noor", "a")
print([q.take() for _ in range(4)])
`,
      tests: `def turns():
    q = FairQueue(9); [q.add("F", i) for i in range(3)]; q.add("N", "a"); q.add("L", "b"); assert_equal([q.take() for _ in range(6)], [("F", 0), ("N", "a"), ("L", "b"), ("F", 1), ("F", 2), None])
test("Taking turns", turns)
def limit():
    q = FairQueue(1); q.add("F", 1); q.add("F", 2); q.add("N", 3); a = [q.take(), q.take(), q.take()]; q.done("F"); assert_equal(a + [q.take(), q.take()], [("F", 1), ("N", 3), None, ("F", 2), None])
test("At most so many at the same time", limit)
test("Empty", lambda: assert_equal(FairQueue(1).take(), None))
`
    }
  ],
  quiz: [
    { q: 'The provider lets 30 requests through a minute, and 10 workers already manage that. What do 50 bring?', options: ['Five times as much, because five times as many are working at the same time', 'Nothing but more refusals', 'Lower costs'], answer: 1, explain: 'The limit is somewhere else.' },
    { q: 'One customer sends 400 jobs, another one. What\'s fair?', options: ['The 400 first, they were earlier', 'Whoever pays more', 'Taking turns among customers'], answer: 2, explain: 'The one is second in line, and the 400 still get done.' },
    { q: 'What do you do with work that has time until tomorrow?', options: ['Do it at night, often at a reduced price', 'Do it first', 'Throw it away'], answer: 0, explain: 'It frees the limit for people who are waiting.' }
  ],
  project:
  {
    id: 'many-at-once-p',
    title: 'Your rush hour',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. When do most of them come, and how many?', placeholder: '...', rows: 4 }, { label: '2. What\'s scarce then?', placeholder: '...', rows: 4 }, { label: '3. What\'s urgent, what can wait till tonight?', placeholder: '...', rows: 4 }, { label: '4. Who could block everybody else, and how do you prevent it?', placeholder: '...', rows: 4 }],
    checklist: ['I know my provider\'s limit in numbers'],
    model: `<p><b>1:</b> on the first of the month: 60 photos of water meters within an hour.</p>
<p><b>2:</b> requests per minute.</p>
<p><b>3:</b> all the photos can wait. Questions in the chat can't.</p>
<p><b>4:</b> somebody who sends the same photo 20 times. At most 3 per member at a time.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
