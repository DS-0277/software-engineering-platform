window.LESSONS.push({
  id: 'parameters',
  title: 'Defaults, Variadics and inout',
  summary: 'Parameters you can leave out, any number of values, and changing the caller\'s variable.',
  sections: [
    {
      heading: 'Default values',
      html: `
        <p>With a value after the type, the caller may leave the argument out. Put these parameters last.</p>
        <p>Many languages need several versions of a function for this. In Swift, one is enough.</p>`,
      examples: [
        { code: sw`
func ticket(_ name: String, seats: Int = 1, food: Bool = false) -> String {
    "\(name), \(seats) seat(s)\(food ? ", with food" : "")"
}
print(ticket("Ada"))
print(ticket("Bo", seats: 3))
print(ticket("Cleo", food: true))` }
      ]
    },
    {
      heading: 'Any number of values',
      html: `
        <p>Three dots after the type make a <b>variadic</b> parameter. Inside it is an array.</p>`,
      examples: [
        { code: sw`
func total(_ prices: Int..., discount: Int = 0) -> Int {
    var sum = 0
    for p in prices { sum += p }
    return sum - discount
}
print(total(10, 20, 30))
print(total(50, 50, discount: 15))
print(total())` }
      ]
    },
    {
      heading: 'Parameters are constants',
      html: `
        <p>A function gets a value, not your variable. It cannot change the parameter.</p>`,
      examples: [
        { expectError: true, code: sw`
func refuel(_ fuel: Int) {
    fuel += 50
}
var tank = 10
refuel(tank)
print(tank)` }
      ]
    },
    {
      heading: 'inout: borrowed and given back',
      html: `
        <p><code>inout</code> lends the caller's variable to the function. The <code>&amp;</code> at the call shows the reader that something may be different afterwards.</p>
        <p>Think of a toolbox: you lend it, somebody works with it, and it comes back with the changes inside.</p>`,
      examples: [
        { code: sw`
func refuel(_ fuel: inout Int, by litres: Int = 50) {
    fuel += litres
}
var tank = 10
refuel(&tank)
refuel(&tank, by: 5)
print(tank)

var a = "Heron", b = "Tern"
swap(&a, &b)
print(a, b)` }
      ]
    },
    {
      heading: 'Better a result?',
      html: `
        <p>Most of the time a function that <b>returns</b> a new value is easier to follow. Use <code>inout</code> when the change itself is the point, as with <code>swap</code> or <code>append</code>.</p>`,
      examples: [
        { code: sw`
func refuelled(_ fuel: Int, by litres: Int = 50) -> Int { fuel + litres }
let before = 10
let after = refuelled(before)
print(before, after)` }
      ],
      tip: 'You cannot pass a constant with <code>&amp;</code>, and also not a number written in the code. There would be nothing to give back to.'
    }
  ],
  exercises: [
    {
      id: 'pa-default',
      title: 'A usual speed',
      instructions: `<p><code>arrival</code> should also work without <code>speed</code>. Then 10 is used.</p>`,
      starter: sw`
func arrival(distance: Int, speed: Int) -> Int {
    distance / speed
}
print(arrival(distance: 40, speed: 20))`,
      hint: 'speed: Int = 10',
      solution: sw`
func arrival(distance: Int, speed: Int = 10) -> Int {
    distance / speed
}
print(arrival(distance: 40, speed: 20))`,
      tests: sw`
test("with speed") { expect(arrival(distance: 40, speed: 20), 2) }
test("without") { expect(arrival(distance: 40), 4) }`
    },
    {
      id: 'pa-inout',
      title: 'Top up',
      instructions: `<p>Write <code>double(_:)</code>, which doubles the variable of the caller.</p>`,
      starter: sw`
// write the function here

var crates = 6
double(&crates)
print(crates)`,
      hint: 'func double(_ n: inout Int) { … }',
      solution: sw`
func double(_ n: inout Int) {
    n *= 2
}

var crates = 6
double(&crates)
print(crates)`,
      tests: sw`
test("the output") { expect(output, "12") }
test("another variable") { var n = 7; double(&n); expect(n, 14) }`
    }
  ],
  quiz: [
    { q: 'What is <code>prices</code> inside <code>func total(_ prices: Int...)</code>?', options: ['One <code>Int</code>', 'An array of <code>Int</code>', 'A tuple', 'A range'], answer: 1, explain: 'That is why you can loop over it.' },
    { q: 'What does the <code>&amp;</code> in <code>refuel(&amp;tank)</code> tell the reader?', options: ['<code>tank</code> is a pointer', '<code>tank</code> may have another value afterwards', '<code>tank</code> is copied', '<code>tank</code> is constant'], answer: 1, explain: 'Without the sign, a function can never change your variable.' },
    { q: '<code>refuel(&amp;10)</code>. Why is that not possible?', options: ['10 is too small', '<code>&amp;</code> only works for texts', 'There is no variable that could take the new value', 'It is possible'], answer: 2, explain: '<code>inout</code> needs a <code>var</code>.' },
    { q: 'Why put parameters with defaults last?', options: ['It is required', 'The calls are easier to read when things are left out at the end', 'They are slower', 'Because of the memory'], answer: 1, explain: 'Swift allows other orders, thanks to the labels. At the end is still the best place.' }
  ],
  project: {
    id: 'pa-cargo',
    title: 'Project: load the boat',
    instructions: `<p>Write <code>load(_ weights: Int..., into cargo: inout Int, limit: Int = 100) -&gt; Int</code>. It goes through the weights in order. A weight that still fits under the limit is added to <code>cargo</code>. One that does not fit stays on land, and the function goes on with the next. It returns how many stayed on land.</p>`,
    starter: sw`
var cargo = 0`,
    hint: 'for w in weights { if cargo + w <= limit { … } else { … } }',
    solution: sw`
func load(_ weights: Int..., into cargo: inout Int, limit: Int = 100) -> Int {
    var left = 0
    for w in weights {
        if cargo + w <= limit {
            cargo += w
        } else {
            left += 1
        }
    }
    return left
}
var cargo = 0
print(load(60, 50, 30, 20, into: &cargo), cargo)`,
    tests: sw`
test("the usual limit") { var c = 0; expect(load(60, 50, 30, 20, into: &c), 2); expect(c, 90) }
test("another limit") { var c = 10; expect(load(5, 5, into: &c, limit: 15), 1); expect(c, 15) }
test("nothing to load") { var c = 3; expect(load(into: &c), 0); expect(c, 3) }`
  }
});
