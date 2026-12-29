window.LESSONS.push({
  id: 'more-than-chat',
  title: 'More than a chat box',
  summary: 'Buttons, forms, inbox or nothing at all.',
  sections: [
    {
      heading: 'An empty box is a difficult question',
      html: `
<p>"How can I help you?" and below it an empty line. For the builder, that's convenient: everything fits in there. For Noor, it's a riddle: what can this thing do? How should I say it? Must I type a whole sentence just to book Friday at ten?</p>
<p>A chat is good if <b>nobody knows beforehand what's coming</b>. For everything else, there's often something better.</p>
`
    },
    {
      heading: 'Which one fits?',
      html: `
<div class="tbl"><table><tr><th>Situation</th><th>Design</th></tr><tr><td>Always the same details</td><td>A <b>form</b> with sensible suggestions. The agent only helps where something's unclear</td></tr><tr><td>One step in the work of a person</td><td>A <b>button</b> where the work is: "Suggest an answer"</td></tr><tr><td>Many cases that a person decides</td><td>An <b>inbox</b>: finished suggestions, one click each</td></tr><tr><td>Regular work without questions</td><td><b>Nothing.</b> A result on Monday, a message only when something's unusual</td></tr><tr><td>Open, different every time</td><td>A <b>chat</b>, with three examples to click on</td></tr></table></div>
<p>They can be mixed: a chat that shows <b>buttons</b> when there are only three possible times. Nobody wants to type "Friday the 8th at ten o'clock, please".</p>
`,
      examples: [
        { caption: 'Who needs how many actions?', code: `WAYS = {"chat, all typed": {"typing": 95, "clicks": 3, "reading": 60}, "chat with buttons": {"typing": 22, "clicks": 3, "reading": 40},
        "form": {"typing": 14, "clicks": 5, "reading": 25}, "button in the calendar": {"typing": 0, "clicks": 2, "reading": 12}}
for name, w in WAYS.items():
    seconds = w["typing"] * 0.4 + w["clicks"] * 1.5 + w["reading"] * 0.25          # rough guesses for a phone
    print(f"{name:24} {seconds:4.0f} seconds  {'#' * round(seconds / 2)}")` }
      ],
      tip: 'Try it like this: do the task yourself, on the phone, with one hand. Then you\'ll know whether it should be a chat.'
    }
  ],
  exercises: [
    {
      id: 'more-than-chat-1',
      title: 'Words or buttons?',
      instructions: `<p>Write <code>show(question, options)</code>. It decides how a question is shown. <code>options</code> is a list of texts (possibly empty). Give back a dictionary with <code>"kind"</code> and possibly <code>"options"</code>:</p>
<ul><li>no options: <code>{"kind": "text"}</code></li><li>exactly <code>["yes", "no"]</code> (in any order, upper or lower case): <code>{"kind": "confirm"}</code></li><li>1 to 4 options, none longer than 25 characters: <code>{"kind": "buttons", "options": [...]}</code></li><li>up to 12: <code>{"kind": "list", "options": [...]}</code></li><li>more: <code>{"kind": "search", "options": the first 5}</code></li></ul>
<p>With <code>buttons</code> and <code>list</code>, the option <code>"something else"</code> is always added at the end, unless it's there already.</p>`,
      starter: `def show(question, options):
    return {"kind": "text"}

print(show("When?", ["Fri 10:00", "Fri 14:00"]))
`,
      hint: 'Compare <code>sorted(o.lower() for o in options)</code> with <code>["no", "yes"]</code>.',
      solution: `def show(question, options):
    if not options:
        return {"kind": "text"}
    if sorted(o.lower() for o in options) == ["no", "yes"]:
        return {"kind": "confirm"}
    if len(options) > 12:
        return {"kind": "search", "options": options[:5]}
    kind = "buttons" if len(options) <= 4 and all(len(o) <= 25 for o in options) else "list"
    return {"kind": kind, "options": options + ([] if "something else" in options else ["something else"])}

print(show("When?", ["Fri 10:00", "Fri 14:00"]))
`,
      tests: `test("Text and yes or no", lambda: assert_equal((show("?", []), show("?", ["No", "Yes"])), ({"kind": "text"}, {"kind": "confirm"})))
test("Buttons with a way out", lambda: assert_equal(show("?", ["Fri", "Sat"]), {"kind": "buttons", "options": ["Fri", "Sat", "something else"]}))
test("Too long for buttons", lambda: assert_equal(show("?", ["a" * 26])["kind"], "list"))
test("Many", lambda: assert_equal((show("?", list("abcde"))["kind"], show("?", list("abcdefghijklm"))), ("list", {"kind": "search", "options": list("abcde")})))
test("Your list stays as it was", lambda: (lambda o: (show("?", o), assert_equal(o, ["x"])))(["x"]))
`
    }
  ],
  quiz: [
    { q: 'When\'s an empty chat box a good choice?', options: ['If nobody knows beforehand what\'s coming', 'Always, because people know it by now and don\'t have to learn anything new', 'If there\'s little space'], answer: 0, explain: 'With fixed details, a form or button is quicker.' },
    { q: 'Pip asks for a time, and three are free. How?', options: ['"Please write the date and time."', 'Three buttons, and "something else"', 'With a calendar of the whole year'], answer: 1, explain: 'And it should still be possible to type.' },
    { q: 'Rosa has to decide on 40 suggestions a day. Which design fits?', options: ['40 chats, one for each, so that Rosa can ask questions about every one of them', 'An e-mail for each', 'An inbox: suggestion, reason, one click'], answer: 2, explain: 'See Lesson 12.5 as well.' }
  ],
  project:
  {
    id: 'more-than-chat-p',
    title: 'A screen for your agent',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Who uses it, where, and with how much time?', placeholder: '...', rows: 4 }, { label: '2. Chat, button, form, inbox or nothing? Why?', placeholder: '...', rows: 4 }, { label: '3. What could be a button instead of typing?', placeholder: '...', rows: 4 }, { label: '4. The three examples you show at the start', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried the task on a phone, with one hand'],
    model: `<p><b>1:</b> members, standing on the plot, on the phone, 30 seconds.</p>
<p><b>2:</b> a photo button for the meter reading; a chat for questions.</p>
<p><b>3:</b> "The reading is right", "Take another photo".</p>
<p><b>4:</b> "Is a plot free?", "When's the water off?", "Report damage."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
