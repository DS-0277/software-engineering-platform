window.LESSONS.push({
  id: 'sets',
  title: 'Sets',
  summary: 'Every thing once, and quick answers to "is it there?".',
  sections: [
    {
      heading: 'Each only once',
      html: `
        <p>A <code>Set</code> has no order and no duplicates. In return, <code>contains</code> is quick, however large it is. A set looks like an array in code, so you have to name the type.</p>`,
      examples: [
        { code: sw`
var ports: Set<String> = ["Oslo", "Bergen", "Oslo"]
print(ports.count, ports.contains("Bergen"))

let (added, _) = ports.insert("Voss")
let (again, _) = ports.insert("Voss")
print(added, again)
ports.remove("Oslo")
print(ports.sorted())` }
      ]
    },
    {
      heading: 'Two sets together',
      html: `
        <p>Four operations answer nearly all questions about two groups.</p>`,
      examples: [
        { code: sw`
let monday: Set = ["Ada", "Bo", "Cleo"]
let tuesday: Set = ["Bo", "Dag"]
print(monday.union(tuesday).sorted())                 // on either day
print(monday.intersection(tuesday).sorted())          // on both
print(monday.subtracting(tuesday).sorted())           // only Monday
print(monday.symmetricDifference(tuesday).sorted())   // on exactly one` }
      ]
    },
    {
      heading: 'Comparing sets',
      html: `
        <p></p>`,
      examples: [
        { code: sw`
let crew: Set = ["Ada", "Bo"]
let everyone: Set = ["Ada", "Bo", "Cleo"]
print(crew.isSubset(of: everyone), everyone.isSuperset(of: crew))
print(crew.isDisjoint(with: ["Dag"]), crew == ["Bo", "Ada"])` }
      ]
    },
    {
      heading: 'Removing duplicates',
      html: `
        <p><code>Set(list)</code> throws them away, and the order too. If you need the order, let a set remember what you have already seen.</p>`,
      examples: [
        { code: sw`
let arrivals = ["Tern", "Heron", "Tern", "Kong", "Heron"]
print(Set(arrivals).count)

var seen = Set<String>()
let unique = arrivals.filter { seen.insert($0).inserted }
print(unique)` }
      ]
    },
    {
      heading: 'Which collection?',
      html: `
        <ul><li>The <b>order</b> matters, or things may appear twice: <code>Array</code></li><li>You look something up by a <b>name or number</b>: <code>Dictionary</code></li><li>The question is only <b>"is it in there?"</b>: <code>Set</code></li></ul>`,
      tip: 'Apple\'s package swift-collections adds <code>OrderedSet</code>, <code>OrderedDictionary</code>, <code>Deque</code> and <code>Heap</code>, for when these three are not enough.'
    }
  ],
  exercises: [
    {
      id: 'se-missing',
      title: 'Who is missing?',
      instructions: `<p><code>missing</code> gives the sorted names of those who booked but did not come.</p>`,
      starter: sw`
func missing(booked: [String], onBoard: [String]) -> [String] {
    return []
}
print(missing(booked: ["Ada", "Bo", "Cleo"], onBoard: ["Bo"]))`,
      hint: 'Set(booked).subtracting(onBoard).sorted()',
      solution: sw`
func missing(booked: [String], onBoard: [String]) -> [String] {
    Set(booked).subtracting(onBoard).sorted()
}
print(missing(booked: ["Ada", "Bo", "Cleo"], onBoard: ["Bo"]))`,
      tests: sw`
test("two missing") { expect(missing(booked: ["Cleo", "Ada", "Bo"], onBoard: ["Bo", "Dag"]), ["Ada", "Cleo"]) }
test("nobody") { expect(missing(booked: ["Bo"], onBoard: ["Bo"]), []) }`
    },
    {
      id: 'se-dup',
      title: 'Anything twice?',
      instructions: `<p><code>hasDuplicates</code> is <code>true</code> when at least one thing appears twice. One line is enough.</p>`,
      starter: sw`
func hasDuplicates(_ list: [String]) -> Bool {
    return false
}`,
      hint: 'Compare the count of the set with the count of the list.',
      solution: sw`
func hasDuplicates(_ list: [String]) -> Bool {
    Set(list).count < list.count
}`,
      tests: sw`
test("yes and no") { expect(hasDuplicates(["a", "b", "a"]), true); expect(hasDuplicates(["a", "b"]), false); expect(hasDuplicates([]), false) }`
    }
  ],
  quiz: [
    { q: 'What does a set never contain?', options: ['Texts', 'The same element twice', 'More than 100 elements', 'Numbers'], answer: 1, explain: 'Inserting it again changes nothing.' },
    { q: 'Who came on both days?', options: ['<code>union</code>', '<code>intersection</code>', '<code>subtracting</code>', '<code>symmetricDifference</code>'], answer: 1, explain: 'It keeps what is in both sets.' },
    { q: 'Why must you write <code>Set</code> in <code>let s: Set = [1, 2]</code>?', options: ['Without it, square brackets mean an array', 'It is faster', 'For the order', 'You do not have to'], answer: 0, explain: 'Both are written with the same brackets.' },
    { q: 'You check 10,000 times if a name is in a large list. What is best?', options: ['An array', 'A set', 'A text', 'A tuple'], answer: 1, explain: '<code>contains</code> on an array looks at one element after the other. A set goes to the right place at once.' }
  ],
  project: {
    id: 'se-crew',
    title: 'Project: planning the crew',
    instructions: `<p>Every trip needs some skills, and every sailor has some. Write:</p>
      <ul><li><code>canSail(_ crew: [Sailor], needs: Set&lt;String&gt;) -&gt; Bool</code>: together they have everything</li><li><code>missing(_ crew:, needs:) -&gt; [String]</code>: the skills nobody has, sorted</li><li><code>useful(_ crew:, needs:) -&gt; [String]</code>: the names of those who have at least one needed skill, in the order of the list</li><li><code>onlyOne(_ crew:) -&gt; [String]</code>: the skills that exactly one person has, sorted</li></ul>`,
    starter: sw`
struct Sailor { let name: String; let skills: Set<String> }`,
    hint: 'All skills together: crew.reduce(into: Set<String>()) { $0.formUnion($1.skills) }. For onlyOne, count in a dictionary.',
    solution: sw`
struct Sailor { let name: String; let skills: Set<String> }

func allSkills(_ crew: [Sailor]) -> Set<String> {
    crew.reduce(into: []) { $0.formUnion($1.skills) }
}
func canSail(_ crew: [Sailor], needs: Set<String>) -> Bool {
    needs.isSubset(of: allSkills(crew))
}
func missing(_ crew: [Sailor], needs: Set<String>) -> [String] {
    needs.subtracting(allSkills(crew)).sorted()
}
func useful(_ crew: [Sailor], needs: Set<String>) -> [String] {
    crew.filter { !$0.skills.isDisjoint(with: needs) }.map(\.name)
}
func onlyOne(_ crew: [Sailor]) -> [String] {
    var count: [String: Int] = [:]
    for sailor in crew { for skill in sailor.skills { count[skill, default: 0] += 1 } }
    return count.filter { $0.value == 1 }.keys.sorted()
}`,
    tests: sw`
let testCrew = [Sailor(name: "Ada", skills: ["radio", "engine"]), Sailor(name: "Bo", skills: ["cook"]), Sailor(name: "Cleo", skills: ["radio", "chart"])]
test("can sail") { expect(canSail(testCrew, needs: ["radio", "chart"]), true); expect(canSail(testCrew, needs: ["radio", "dive"]), false) }
test("missing") { expect(missing(testCrew, needs: ["dive", "cook", "climb"]), ["climb", "dive"]) }
test("useful") { expect(useful(testCrew, needs: ["radio", "dive"]), ["Ada", "Cleo"]) }
test("only one") { expect(onlyOne(testCrew), ["chart", "cook", "engine"]) }`
  }
});
