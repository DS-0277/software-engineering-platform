window.LESSONS.push({
  id: 'working-while-talking',
  title: 'Working while talking',
  summary: 'Using tools without silence.',
  sections: [
    {
      heading: 'Four seconds in the dark',
      html: `
<p>Looking in the calendar takes 1.5 seconds, the supplier's stock 4. In a chat there's a little wheel turning. On the phone there's: nothing. And "nothing" sounds like "hung up".</p>
<p>What does a person do? They say "One moment, I'll have a look", and keep looking while they speak.</p>
`
    },
    {
      heading: 'Four tricks',
      html: `
<ol><li><b>Announce it</b>: "I'll have a look." Short, and not the same sentence every time</li><li><b>Work in advance.</b> If the number's known, load the customer's job while the phone is still ringing. "Hello Noor, are you ringing about the blue bike?"</li><li><b>Load on suspicion.</b> If the caller says "Friday", you can fetch the calendar for Friday before the sentence is over. If it was wrong, you throw it away. But <b>only for reading!</b></li><li><b>Long things: say so and go on.</b> "That'll take a moment. Shall I send you a message when I've got it?"</li></ol>
`,
      examples: [
        { caption: 'Silence, measured', code: `def call(tools, announce=True, ahead=()):
    """How long is it quiet? tools: (name, seconds). An announcement takes 1.2 s and runs alongside."""
    work = sum(s for name, s in tools if name not in ahead)
    return round(max(0, work - (1.2 if announce and work > 0.8 else 0)), 1)

TOOLS = [("find_customer", 0.6), ("repair_status", 0.9), ("part_stock", 2.5)]
print("nothing said:             ", call(TOOLS, announce=False), "s of silence")
print("announced:                ", call(TOOLS), "s of silence")
print("customer already loaded:  ", call(TOOLS, ahead=("find_customer", "repair_status")), "s of silence")
print("stock checked every night:", call(TOOLS, ahead=("find_customer", "repair_status", "part_stock")), "s of silence")` }
      ]
    },
    {
      heading: 'What the phone changes about tools',
      html: `
<ul><li><b>Results must be speakable.</b> Not <code>{"free": ["09:00", "09:30", "10:00", ...]}</code>, but at most three suggestions. Nobody can remember twelve times</li><li><b>Speak for ears</b>: "on Friday, the eighth, at two", not "2027-01-08T14:00"</li><li><b>No lists, no links, no bold type.</b> For everything written, there's a message to the phone</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'working-while-talking-1',
      title: 'For ears, not eyes',
      instructions: `<p>Write <code>say_time(iso)</code>, which turns <code>"2027-01-08T14:30"</code> into <code>"on Friday, 8 January, at 14 30"</code>; on the full hour only <code>"at 14"</code> is said: <code>"on Friday, 8 January, at 14 o'clock"</code>. And <code>offer(times)</code>: at most three times (only the hour texts such as <code>"14:00"</code>) as a sentence: none gives <code>"Nothing free that day."</code>, one gives <code>"I have 14 o'clock."</code>, several <code>"I have 9 o'clock, 10 30 or 14 o'clock."</code>. With more than three, take the first, the middle one (index <code>len // 2</code>) and the last.</p>`,
      starter: `def say_time(iso):
    return iso

def offer(times):
    return "I have " + ", ".join(times)

print(say_time("2027-01-08T14:30"), "|", offer(["09:00", "14:00"]))
`,
      hint: 'A helper <code>clock("09:30")</code> that gives <code>"9 30"</code> or <code>"9 o\'clock"</code>. <code>datetime.fromisoformat</code> knows the weekday: <code>strftime("%A")</code>.',
      solution: `from datetime import datetime

def clock(text):
    hour, minute = text.split(":")
    return f"{int(hour)} o'clock" if minute == "00" else f"{int(hour)} {minute}"

def say_time(iso):
    d = datetime.fromisoformat(iso)
    return f"on {d.strftime('%A')}, {d.day} {d.strftime('%B')}, at {clock(iso[11:16])}"

def offer(times):
    if not times:
        return "Nothing free that day."
    if len(times) > 3:
        times = [times[0], times[len(times) // 2], times[-1]]
    said = [clock(t) for t in times]
    return "I have " + (", ".join(said[:-1]) + " or " if said[1:] else "") + said[-1] + "."

print(say_time("2027-01-08T14:30"), "|", offer(["09:00", "14:00"]))
`,
      tests: `test("Day and time", lambda: assert_equal((say_time("2027-01-08T14:30"), say_time("2027-01-05T09:00")), ("on Friday, 8 January, at 14 30", "on Tuesday, 5 January, at 9 o'clock")))
test("None, one, two", lambda: assert_equal((offer([]), offer(["14:00"]), offer(["09:00", "10:30"])), ("Nothing free that day.", "I have 14 o'clock.", "I have 9 o'clock or 10 30.")))
test("Three", lambda: assert_equal(offer(["09:00", "10:30", "14:00"]), "I have 9 o'clock, 10 30 or 14 o'clock."))
test("Seven become three", lambda: assert_equal(offer(["09:00", "09:30", "10:00", "11:00", "13:00", "14:00", "15:00"]), "I have 9 o'clock, 11 o'clock or 15 o'clock."))
`
    }
  ],
  quiz: [
    { q: 'A tool takes four seconds. What does the agent do on the phone?', options: ['Nothing, it\'s working', 'It says that it\'s looking, and works at the same time', 'It plays music until the result is there, just as in any other hotline'], answer: 1, explain: 'Silence sounds like "hung up".' },
    { q: 'What may be done in advance, on suspicion?', options: ['Reading: calendar, customer\'s job', 'Booking', 'Paying'], answer: 0, explain: 'Whatever changes something waits for a clear yes.' },
    { q: 'There are twelve free times. What does Pip say?', options: ['All twelve', '"Many"', 'Three good suggestions'], answer: 2, explain: 'Nobody can remember twelve times by ear.' }
  ],
  project:
  {
    id: 'working-while-talking-p',
    title: 'Your agent\'s voice',
    instructions: `<p>Take three of its written answers and turn them into spoken ones.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Written, and then for the ear', placeholder: '...', rows: 4 }, { label: '2. Again', placeholder: '...', rows: 4 }, { label: '3. And again', placeholder: '...', rows: 4 }, { label: '4. Which of its tools takes longer than a second? What does it say in the meantime?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve read them out loud'],
    model: `<p><b>1:</b> "Water: 1 April to 30 Sept, 6 to 9 and 18 to 21" becomes "Yes, it's on until nine this evening."</p>
<p><b>2:</b> the shed rules become "Up to ten square metres, you don't need to ask. Shall I send you the rule?"</p>
<p><b>3:</b> the list of free plots becomes "At the moment, only plot nine."</p>
<p><b>4:</b> the weather, two seconds. "Let me have a look at the sky."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
