window.LESSONS.push({
  id: 'reading-invoices',
  title: 'Reading invoices',
  summary: 'Fields, doubt and a person for unclear cases.',
  sections: [
    {
      heading: 'A box full of paper',
      html: `
<p>Twenty invoices a week: as a PDF, as a photo, one still by fax. Rosa types them in on Sundays. Models that can see read such documents well by now. The question isn't "can it?", but: <b>what happens to the one in twenty that it reads wrongly?</b></p>
<p>So the result isn't just the fields, but fields <b>with doubt</b>: how sure is this value, and where on the page is it?</p>
`
    },
    {
      heading: 'Three nets',
      html: `
<ol><li><b>Do the sums.</b> The items must add up to the total, plus tax. That's pure arithmetic, and it finds most of the misreadings</li><li><b>Compare with what you know.</b> Do you know this supplier? Is the account number the same as last time? Does the order exist?</li><li><b>A person for the rest.</b> Show the picture and the value side by side, with the doubtful place marked. Two seconds per field</li></ol>
`,
      examples: [
        { caption: 'Does it add up?', code: `INVOICE = {"supplier": "Northwheel", "items": [("CH-11", 10, 28.00), ("BP-02", 5, 14.00)], "net": 350.00, "tax": 70.00, "total": 420.00}

def sums(inv, tax_rate=0.20):
    problems = []
    items = round(sum(n * price for _, n, price in inv["items"]), 2)
    if items != inv["net"]:
        problems.append(f"items make {items}, net says {inv['net']}")
    if round(inv["net"] * tax_rate, 2) != inv["tax"]:
        problems.append(f"tax should be {round(inv['net'] * tax_rate, 2)}, says {inv['tax']}")
    if round(inv["net"] + inv["tax"], 2) != inv["total"]:
        problems.append(f"net and tax make {round(inv['net'] + inv['tax'], 2)}, total says {inv['total']}")
    return problems or ["adds up"]

print(sums(INVOICE))
print(sums({**INVOICE, "items": [("CH-11", 10, 28.00), ("BP-02", 6, 14.00)]}), "<- 5 read as 6")
print(sums({**INVOICE, "total": 470.00}), "<- 2 read as 7")` }
      ],
      tip: 'A <b>new account number</b> never goes through by itself, however clearly it can be read. "Our bank details have changed" is one of the most widespread frauds there is. Ring them up, on the number from the last invoice.'
    },
    {
      heading: 'Doubt you can use',
      html: `
<p>"How sure are you, from 0 to 100?" is something that models answer badly: nearly always 95. Better signs:</p>
<ul><li><b>Read twice</b>, with a different question or a different model. Are they the same?</li><li><b>Ask for the exact spot</b>: "Quote the line". If it isn't there, the value's invented</li><li><b>Allow "not legible"</b> as an answer. Otherwise it guesses</li></ul>
`
    }
  ],
  exercises: [
    {
      id: 'reading-invoices-1',
      title: 'Through, or to Rosa?',
      instructions: `<p>Write <code>decide(first, second, known)</code>. <code>first</code> and <code>second</code> are two readings of the same invoice: dictionaries with <code>supplier</code>, <code>account</code>, <code>items</code> (list of <code>(quantity, price)</code>), <code>total</code>. A value may be <code>None</code> (not legible). <code>known</code> goes from supplier to account number. Give back a sorted list of the reasons why a person has to look (empty: goes through):</p>
<ul><li><code>"FIELD: not legible"</code> if the first or second reading is <code>None</code></li><li><code>"FIELD: two readings"</code> if they differ</li><li><code>"sum"</code> if <code>items</code> and <code>total</code> are legible in the first reading, but don't add up (rounded to 2 places)</li><li><code>"new supplier"</code> or <code>"new account"</code>, if the supplier is legible in the first reading, and it's unknown or the account differs from the known one (whether it's legible or not)</li></ul>`,
      starter: `def decide(first, second, known):
    return []

a = {"supplier": "Northwheel", "account": "NW-1", "items": [(10, 28.0)], "total": 280.0}
print(decide(a, a, {"Northwheel": "NW-1"}), decide(a, {**a, "total": 230.0}, {"Northwheel": "NW-9"}))
`,
      hint: 'Go through the fields with one loop: first the case <code>None</code>, then the case "different".',
      solution: `def decide(first, second, known):
    out = []
    for field in ("supplier", "account", "items", "total"):
        if first[field] is None or second[field] is None:
            out.append(f"{field}: not legible")
        elif first[field] != second[field]:
            out.append(f"{field}: two readings")
    if first["items"] is not None and first["total"] is not None and round(sum(n * p for n, p in first["items"]), 2) != round(first["total"], 2):
        out.append("sum")
    if first["supplier"] is not None:
        if first["supplier"] not in known:
            out.append("new supplier")
        elif known[first["supplier"]] != first["account"]:
            out.append("new account")
    return sorted(out)

a = {"supplier": "Northwheel", "account": "NW-1", "items": [(10, 28.0)], "total": 280.0}
print(decide(a, a, {"Northwheel": "NW-1"}), decide(a, {**a, "total": 230.0}, {"Northwheel": "NW-9"}))
`,
      tests: `A = {"supplier": "N", "account": "1", "items": [(10, 28.0), (5, 14.0)], "total": 350.0}
K = {"N": "1"}
test("Goes through", lambda: assert_equal(decide(A, A, K), []))
test("Not legible isn't guessed", lambda: assert_equal(decide({**A, "total": None}, A, K), ["total: not legible"]))
test("Two readings, and the sum notices it too", lambda: assert_equal(decide({**A, "total": 850.0}, A, K), ["sum", "total: two readings"]))
test("A new account always goes to a person", lambda: assert_equal(decide({**A, "account": "9"}, {**A, "account": "9"}, K), ["new account"]))
test("Somebody new", lambda: assert_equal(decide({**A, "supplier": "X"}, {**A, "supplier": "X"}, K), ["new supplier"]))
`
    }
  ],
  quiz: [
    { q: 'What finds most of the misreadings on an invoice?', options: ['Doing the sums again', 'Asking the model whether it\'s sure', 'A bigger screen'], answer: 0, explain: 'Items, tax and total have to fit together.' },
    { q: 'The supplier has a new account number, clearly legible. What happens?', options: ['It\'s taken over', 'A person rings up, on the known number', 'The invoice is thrown away'], answer: 1, explain: 'A classic fraud.' },
    { q: '"How sure are you?" The model says 95. What\'s that worth?', options: ['A lot', '95%', 'Little. Reading twice and comparing says more'], answer: 2, explain: 'Models nearly always feel sure.' }
  ],
  project:
  {
    id: 'reading-invoices-p',
    title: 'Your paper',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which documents does your agent read? Which fields?', placeholder: '...', rows: 4 }, { label: '2. Which sum or comparison would reveal a misreading?', placeholder: '...', rows: 4 }, { label: '3. Which value never goes through by itself?', placeholder: '...', rows: 4 }, { label: '4. How does a person check a doubtful value in two seconds?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried it with a bad photo, too'],
    model: `<p><b>1:</b> water meter readings as photos: plot, reading, date.</p>
<p><b>2:</b> the reading must be higher than last month's, but not by more than 5,000 litres.</p>
<p><b>3:</b> the first reading of a new meter.</p>
<p><b>4:</b> photo on the left, number large on the right, "yes" or type it in.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
