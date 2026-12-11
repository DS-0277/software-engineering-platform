window.LESSONS.push({
  id: 'dates-times',
  title: 'Dates & Times',
  summary: 'Work with dates and times correctly: date, time, datetime and timedelta; formatting and parsing; time zones with zoneinfo; and the classic mistakes that cause off-by-one-hour bugs.',
  sections: [
    {
      heading: 'The datetime types',
      html: `
        <table class="tbl">
          <tr><th>Type</th><th>Holds</th><th>Example</th></tr>
          <tr><td><code>date</code></td><td>a calendar day</td><td><code>date(2025, 3, 14)</code></td></tr>
          <tr><td><code>time</code></td><td>a time of day</td><td><code>time(9, 30)</code></td></tr>
          <tr><td><code>datetime</code></td><td>both, optionally with a time zone</td><td><code>datetime(2025, 3, 14, 9, 30)</code></td></tr>
          <tr><td><code>timedelta</code></td><td>a duration</td><td><code>timedelta(days=2, hours=3)</code></td></tr>
        </table>
        <p>All of them are immutable: methods like <code>replace()</code> return new objects.</p>`,
      examples: [
        {
          code: py`from datetime import date, time, datetime, timedelta

launch = date(2025, 3, 14)
print(launch, launch.year, launch.month, launch.day)
print(launch.strftime("%A"), launch.isoweekday())     # day name, Monday = 1

meeting = datetime(2025, 3, 14, 9, 30)
print(meeting, meeting.date(), meeting.time())
print(meeting.replace(hour=14))`
        }
      ]
    },
    {
      heading: 'Date arithmetic with timedelta',
      html: `
        <p>Add or subtract a <code>timedelta</code> to move in time. Subtracting two dates or datetimes gives a <code>timedelta</code>. A timedelta stores days, seconds and microseconds; <code>total_seconds()</code> gives the whole duration as one number.</p>
        <p>There is no "months" in timedelta, because months have different lengths. For "one month later", decide on a rule (same day number, clamped to the month's last day) and code it.</p>`,
      examples: [
        {
          code: py`from datetime import date, datetime, timedelta

today = date(2025, 1, 30)
print(today + timedelta(days=3))           # crosses into February
print(today - timedelta(weeks=5))

deadline = datetime(2025, 2, 1, 17, 0)
start = datetime(2025, 1, 30, 9, 15)
left = deadline - start
print(left, "|", left.days, "days", left.seconds // 3600, "hours")
print(left.total_seconds() / 3600, "hours in total")

birthday = date(1990, 7, 24)
on = date(2025, 7, 23)
age = on.year - birthday.year - ((on.month, on.day) < (birthday.month, birthday.day))
print("age:", age)`
        }
      ]
    },
    {
      heading: 'Formatting and parsing',
      html: `
        <p><code>strftime</code> (string <b>f</b>rom time) formats; <code>strptime</code> (string <b>p</b>arse time) reads. The codes are the same: <code>%Y</code> year, <code>%m</code> month, <code>%d</code> day, <code>%H:%M:%S</code> time, <code>%A</code>/<code>%a</code> weekday, <code>%B</code>/<code>%b</code> month name.</p>
        <p>For data exchange, use <b>ISO 8601</b> (<code>2025-03-14T09:30:00</code>): <code>isoformat()</code> and <code>fromisoformat()</code> handle it with no format codes at all, and ISO strings sort correctly as text.</p>`,
      examples: [
        {
          code: py`from datetime import datetime

dt = datetime(2025, 3, 14, 9, 5)
print(dt.strftime("%d/%m/%Y %H:%M"))
print(dt.strftime("%A %d %B %Y, %I:%M %p"))
print(f"{dt:%Y-%m-%d}")                         # format spec in an f-string

parsed = datetime.strptime("14/03/2025 17:45", "%d/%m/%Y %H:%M")
print(parsed, type(parsed).__name__)

text = dt.isoformat()
print(text, datetime.fromisoformat(text) == dt)`
        }
      ]
    },
    {
      heading: 'Time zones',
      html: `
        <p>A datetime without a time zone is <b>naive</b>: Python does not know which 9:30 it is. One with <code>tzinfo</code> is <b>aware</b>. Rules for staying sane:</p>
        <ol>
          <li>Store and compute in <b>UTC</b> (<code>datetime.now(timezone.utc)</code>).</li>
          <li>Convert to the user's zone only for display, with <code>astimezone(...)</code>.</li>
          <li>Use named zones (<code>ZoneInfo</code>), not fixed offsets: names know about daylight saving time.</li>
        </ol>`,
      examples: [
        {
          caption: 'Aware datetimes with fixed offsets run anywhere, including here.',
          code: py`from datetime import datetime, timezone, timedelta

utc = datetime(2025, 3, 30, 0, 30, tzinfo=timezone.utc)
zones = {"New York (EDT)": -4, "London (BST)": 1, "Tokyo (JST)": 9}
for name, hours in zones.items():
    local = utc.astimezone(timezone(timedelta(hours=hours)))
    print(f"{name:15} {local:%Y-%m-%d %H:%M} (UTC{local:%z})")

naive = datetime(2025, 3, 30, 0, 30)
print(naive.tzinfo, utc.tzinfo)
try:
    naive < utc
except TypeError as e:
    print("TypeError:", e)`
        },
        {
          caption: 'Named zones with zoneinfo. Run this on your own computer: the in-browser Python here ships without the time-zone database (on Windows, also run pip install tzdata).',
          noRun: true,
          code: py`from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

utc = datetime(2025, 3, 30, 0, 30, tzinfo=timezone.utc)
print(utc.astimezone(ZoneInfo("Europe/London")))      # 2025-03-30 00:30:00+00:00 (GMT)

before = datetime(2025, 3, 30, 0, 30, tzinfo=ZoneInfo("Europe/London"))
after = (before.astimezone(timezone.utc) + timedelta(hours=2)).astimezone(ZoneInfo("Europe/London"))
print(after)                                         # 2025-03-30 03:30:00+01:00: clocks went forward`
        }
      ],
      tip: 'Comparing a naive and an aware datetime raises TypeError. That error is your friend: it stops you mixing "some 9:30" with "9:30 in Tokyo".'
    }
  ],
  mistakes: [
    'Storing local times without a zone, then comparing times from different places.',
    'Using a fixed offset like UTC+1 for a city that has daylight saving time.',
    'Adding <code>timedelta(days=30)</code> and calling it "a month".',
    'Mixing up <code>%m</code> (month) and <code>%M</code> (minute) in format codes.'
  ],
  recap: [
    '<code>date</code>, <code>time</code>, <code>datetime</code> and <code>timedelta</code> are immutable.',
    'Subtract to get a timedelta; add a timedelta to move in time.',
    '<code>strftime</code>/<code>strptime</code> for custom formats; <code>isoformat</code>/<code>fromisoformat</code> for exchange.',
    'Work in UTC, convert with <code>ZoneInfo</code> for display.'
  ],
  exercises: [
    {
      id: 'dt-workdays',
      title: 'Count working days',
      instructions: `<p>Write <code>workdays(start, end)</code>: the number of Monday-to-Friday days from <code>start</code> to <code>end</code>, <b>both included</b>. Both are <code>date</code> objects. Return 0 if <code>end</code> is before <code>start</code>.</p>`,
      starter: py`from datetime import date, timedelta

def workdays(start, end):
    return 0`,
      hint: 'd = start; while d <= end: if d.weekday() < 5: count += 1; d += timedelta(days=1)',
      solution: py`from datetime import date, timedelta

def workdays(start, end):
    count = 0
    d = start
    while d <= end:
        if d.weekday() < 5:
            count += 1
        d += timedelta(days=1)
    return count`,
      tests: py`
test('one week', lambda: assert_equal(workdays(date(2025, 3, 10), date(2025, 3, 16)), 5))
test('weekend only', lambda: assert_equal(workdays(date(2025, 3, 15), date(2025, 3, 16)), 0))
test('a month', lambda: assert_equal(workdays(date(2025, 3, 1), date(2025, 3, 31)), 21))
test('reversed', lambda: assert_equal(workdays(date(2025, 3, 10), date(2025, 3, 1)), 0))
`
    },
    {
      id: 'dt-parse',
      title: 'Normalise dates',
      instructions: `<p>A form accepted dates in three formats: <code>"2025-03-14"</code>, <code>"14/03/2025"</code> and <code>"Mar 14, 2025"</code>. Write <code>normalise(text)</code> that returns the ISO string <code>"2025-03-14"</code> for any of them (ignore surrounding spaces), or raises <code>ValueError</code> if none fits.</p>`,
      starter: py`from datetime import datetime

def normalise(text):
    return text`,
      hint: 'for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%b %d, %Y"): try: return datetime.strptime(text.strip(), fmt).date().isoformat() except ValueError: pass. After the loop, raise ValueError.',
      solution: py`from datetime import datetime

FORMATS = ("%Y-%m-%d", "%d/%m/%Y", "%b %d, %Y")

def normalise(text):
    for fmt in FORMATS:
        try:
            return datetime.strptime(text.strip(), fmt).date().isoformat()
        except ValueError:
            pass
    raise ValueError(f"unknown date format: {text!r}")`,
      tests: py`
test('iso', lambda: assert_equal(normalise("2025-03-14"), "2025-03-14"))
test('slashes', lambda: assert_equal(normalise(" 01/12/2024 "), "2024-12-01"))
test('words', lambda: assert_equal(normalise("Mar 14, 2025"), "2025-03-14"))
test('bad', lambda: assert_raises(ValueError, normalise, "14.03.2025"))
test('impossible date', lambda: assert_raises(ValueError, normalise, "31/02/2025"))
`
    }
  ],
  quiz: [
    { q: 'What type is <code>date(2025, 3, 2) - date(2025, 3, 1)</code>?', options: ['int', 'date', 'timedelta', 'float'], answer: 2, explain: 'Subtracting dates gives a duration.' },
    { q: 'Why is there no <code>timedelta(months=1)</code>?', options: ['It was forgotten', 'Months have different lengths, so "a month" is not a fixed duration', 'Use years instead', 'It exists'], answer: 1, explain: 'You must choose a rule for month arithmetic.' },
    { q: 'Which format reads <code>"14/03/2025"</code>?', options: ['%Y/%m/%d', '%d/%m/%Y', '%m/%d/%Y', '%d/%M/%Y'], answer: 1, explain: '%M would be minutes.' },
    { q: 'What is the safest way to store timestamps?', options: ['Local time strings', 'Aware datetimes in UTC', 'Naive datetimes', 'Unix time as text'], answer: 1, explain: 'Convert to local time only for display.' },
    { q: 'What happens when you compare a naive and an aware datetime?', options: ['The naive one is assumed UTC', 'TypeError', 'Always False', 'It works'], answer: 1, explain: 'Python refuses to guess.' }
  ],
  project: {
    id: 'dt-project',
    title: 'Project: Meeting planner across time zones',
    instructions: `<p>Write <code>plan(start_utc, minutes, people)</code>. <code>start_utc</code> is an ISO string like <code>"2025-06-10T14:00"</code> meaning UTC, and <code>people</code> is a dict from name to that person's UTC offset in hours on that day (for example <code>-3</code>, <code>9</code> or <code>5.5</code>). Return a list of dicts, one per person in name order:</p>
      <pre>{"name": ..., "local_start": "YYYY-MM-DD HH:MM", "local_end": "HH:MM", "ok": True/False}</pre>
      <p><code>ok</code> is True when the whole meeting falls between 08:00 and 18:00 local time on a weekday (Mon to Fri) for that person, and does not cross midnight. Use aware datetimes and <code>astimezone</code>. (In a real app you would look the offsets up with <code>ZoneInfo</code>.)</p>`,
    starter: py`from datetime import datetime, timedelta, timezone

def plan(start_utc, minutes, people):
    return []`,
    hint: 'start = datetime.fromisoformat(start_utc).replace(tzinfo=timezone.utc). For each person: s = start.astimezone(timezone(timedelta(hours=offset))); e = s + timedelta(minutes=minutes). ok = s.weekday() < 5 and s.date() == e.date() and s.hour >= 8 and (e.hour, e.minute) <= (18, 0).',
    solution: py`from datetime import datetime, timedelta, timezone

def plan(start_utc, minutes, people):
    start = datetime.fromisoformat(start_utc).replace(tzinfo=timezone.utc)
    rows = []
    for name in sorted(people):
        s = start.astimezone(timezone(timedelta(hours=people[name])))
        e = s + timedelta(minutes=minutes)
        ok = s.weekday() < 5 and s.date() == e.date() and s.hour >= 8 and (e.hour, e.minute) <= (18, 0)
        rows.append({"name": name, "local_start": f"{s:%Y-%m-%d %H:%M}", "local_end": f"{e:%H:%M}", "ok": ok})
    return rows`,
    tests: py`
TEAM = {"Ana": -3, "Kenji": 9, "Lena": 2}
rows = plan("2025-06-10T14:00", 60, TEAM)
test('local times', lambda: assert_equal([(r["name"], r["local_start"], r["local_end"]) for r in rows], [("Ana", "2025-06-10 11:00", "12:00"), ("Kenji", "2025-06-10 23:00", "00:00"), ("Lena", "2025-06-10 16:00", "17:00")]))
test('ok flags', lambda: assert_equal([r["ok"] for r in rows], [True, False, True]))
test('half-hour offset', lambda: assert_equal(plan("2025-01-15T03:00", 30, {"Priya": 5.5})[0]["local_start"], "2025-01-15 08:30"))
test('weekend', lambda: assert_equal(plan("2025-06-14T10:00", 30, {"Lena": 2})[0]["ok"], False))
test('ends exactly at 18:00', lambda: assert_equal(plan("2025-06-10T15:00", 60, {"Lena": 2})[0]["ok"], True))
test('day before for Ana', lambda: assert_equal(plan("2025-06-10T01:00", 30, {"Ana": -3})[0]["local_start"], "2025-06-09 22:00"))
`
  }
});
