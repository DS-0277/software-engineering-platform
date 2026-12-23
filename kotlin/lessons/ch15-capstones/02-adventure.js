window.LESSONS.push({
  id: 'cap-adventure',
  title: 'Text Adventure',
  summary: 'A small world in words: rooms, things and a locked door. Sealed types, when, and state that never changes in place.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>In the 1970s, adventure games had no pictures. The computer described a room, and you typed what to do. We build the engine of such a game. The world itself is only data, so you can invent your own.</p>`,
      examples: [
        { noRun: true, lang: 'text', caption: 'This is how it will look', code: `
> look
Garden. A gate leads north. You see: key.
> take key
You take the key.
> north
You unlock the gate. Tower. You see: treasure.
> take treasure
You take the treasure. You have won!` }
      ]
    },
    {
      heading: 'Commands are a sealed type',
      html: `
        <p>The player types text. The rest of the program should never see it. A function turns the text into a <code>Command</code>, once, at the border. After that, <code>when</code> makes sure that no command is forgotten.</p>`,
      examples: [
        { code: kt`
sealed interface Command
data class Go(val direction: String) : Command
data class Take(val thing: String) : Command
data object Look : Command
data class Unknown(val text: String) : Command

fun parse(text: String): Command {
    val words = text.trim().lowercase().split(" ")
    return when (words[0]) {
        "north", "south", "east", "west" -> Go(words[0])
        "take" if words.size == 2 -> Take(words[1])
        "look" -> Look
        else -> Unknown(text)
    }
}

fun main() {
    listOf("NORTH", "take key", "take", "dance").forEach { println(parse(it)) }
}` }
      ]
    },
    {
      heading: 'The state is one value',
      html: `
        <p>Everything that can change is in one data class: the place, what you carry, what lies where. A step of the game is a function: old state and command go in, new state and a text come out. Nothing is changed in place. So you can test every situation directly, and "undo" costs nothing.</p>
        <p>The map of rooms never changes. It does not belong to the state.</p>`,
      examples: [
        { code: kt`
data class Room(val name: String, val exits: Map<String, String>)
data class State(val room: String, val bag: Set<String> = emptySet())

val rooms = listOf(
    Room("garden", mapOf("north" to "tower")),
    Room("tower", mapOf("south" to "garden"))
).associateBy { it.name }

fun go(state: State, direction: String): Pair<State, String> {
    val next = rooms.getValue(state.room).exits[direction]
        ?: return state to "You cannot go $direction."
    return state.copy(room = next) to "You are in the $next."
}

fun main() {
    val (after, text) = go(State("garden"), "north")
    println(text)
    println(go(after, "north").second)
}` }
      ]
    },
    {
      heading: 'Doors that need a key',
      html: `
        <p>An exit can be locked. Instead of a special case in the engine, the exit says so itself: <code>Exit(to, needs)</code>, where <code>needs</code> is the name of a thing or <code>null</code>. With null safety, nobody can forget to ask.</p>`,
      tip: 'If a new idea for the game needs only new data and no new code, your design is good.'
    }
  ],
  exercises: [
    {
      id: 'ad-parse',
      title: 'Milestone 1: understand the player',
      instructions: `<p>Write <code>parse(text)</code>. Capital letters and extra spaces do not matter.</p>
        <ul>
          <li><code>north</code>, <code>south</code>, <code>east</code>, <code>west</code>, their first letters, and <code>go north</code> or <code>go n</code>: <code>Go(Direction.NORTH)</code></li>
          <li><code>take key</code> or <code>get key</code>, <code>drop key</code>: <code>Take("key")</code>, <code>Drop("key")</code>. The name may have several words: <code>take old key</code>.</li>
          <li><code>look</code> or <code>l</code>: <code>Look</code>, and <code>bag</code> or <code>i</code>: <code>Bag</code></li>
          <li>everything else: <code>Unknown</code> with the trimmed text</li>
        </ul>`,
      starter: kt`
enum class Direction { NORTH, SOUTH, EAST, WEST }

sealed interface Command
data class Go(val direction: Direction) : Command
data class Take(val thing: String) : Command
data class Drop(val thing: String) : Command
data object Look : Command
data object Bag : Command
data class Unknown(val text: String) : Command

fun parse(text: String): Command = Unknown(text)

fun main() {
    listOf("Go North", "w", "take old key", "take", "l").forEach { println(parse(it)) }
}`,
      hint: 'val words = text.trim().lowercase().split(Regex("\\\\s+")); a helper direction(word): Direction? = Direction.entries.find { it.name.lowercase() == word || it.name.lowercase().take(1) == word }',
      solution: kt`
enum class Direction { NORTH, SOUTH, EAST, WEST }

sealed interface Command
data class Go(val direction: Direction) : Command
data class Take(val thing: String) : Command
data class Drop(val thing: String) : Command
data object Look : Command
data object Bag : Command
data class Unknown(val text: String) : Command

private fun direction(word: String?): Direction? = Direction.entries.find {
    val name = it.name.lowercase()
    name == word || name.take(1) == word
}

fun parse(text: String): Command {
    val words = text.trim().lowercase().split(Regex("\\s+"))
    val rest = words.drop(1).joinToString(" ")
    val unknown = Unknown(text.trim())
    return when (words[0]) {
        "take", "get" -> if (rest.isEmpty()) unknown else Take(rest)
        "drop" -> if (rest.isEmpty()) unknown else Drop(rest)
        "look", "l" -> Look
        "bag", "i" -> Bag
        "go" -> direction(rest)?.let(::Go) ?: unknown
        else -> if (rest.isEmpty()) direction(words[0])?.let(::Go) ?: unknown else unknown
    }
}

fun main() {
    listOf("Go North", "w", "take old key", "take", "l").forEach { println(parse(it)) }
}`,
      tests: kt`
test("directions") { listOf("north", "N", " go  north ", "go n").forEach { assertEquals(Go(Direction.NORTH), parse(it), it) }; assertEquals(Go(Direction.WEST), parse("w")) }
test("things") { assertEquals(Take("old key"), parse("Take old  KEY")); assertEquals(Take("key"), parse("get key")); assertEquals(Drop("key"), parse("drop key")) }
test("look and bag") { assertEquals(Look, parse("LOOK")); assertEquals(Look, parse("l")); assertEquals(Bag, parse("bag")); assertEquals(Bag, parse("i")) }
test("unknown") { listOf("take", "drop", "go", "go away", "dance", "", "north please").forEach { assertEquals(Unknown(it), parse(it)) } }`
    },
    {
      id: 'ad-map',
      title: 'Milestone 2: is the map right?',
      instructions: `<p>Mistakes in the data should appear at the start, not when a player walks into them. Write <code>problems(rooms, start)</code>, which returns messages in this order:</p>
        <ul>
          <li><code>no start room x</code>, and then nothing else</li>
          <li>for each room and exit in order: <code>garden: north leads to unknown room x</code></li>
          <li>for each room in order that cannot be reached from the start: <code>cannot reach x</code> (ignore locked doors, and exits to unknown rooms)</li>
        </ul>`,
      starter: kt`
data class Room(val name: String, val exits: Map<String, String> = emptyMap())

fun problems(rooms: List<Room>, start: String): List<String> = emptyList()

fun main() {
    val rooms = listOf(Room("garden", mapOf("north" to "tower")), Room("cellar"))
    problems(rooms, "garden").forEach { println(it) }
}`,
      hint: 'Reaching: a set seen and a list of rooms to visit. Take one out, add all its exits that are known and not in seen. Repeat until the list is empty.',
      solution: kt`
data class Room(val name: String, val exits: Map<String, String> = emptyMap())

fun problems(rooms: List<Room>, start: String): List<String> {
    val byName = rooms.associateBy { it.name }
    if (start !in byName) return listOf("no start room $start")

    val unknown = rooms.flatMap { room ->
        room.exits.filterValues { it !in byName }.map { (way, to) -> "\${room.name}: $way leads to unknown room $to" }
    }

    val seen = mutableSetOf(start)
    val waiting = ArrayDeque(listOf(start))
    while (waiting.isNotEmpty()) {
        val room = byName.getValue(waiting.removeFirst())
        for (next in room.exits.values) if (next in byName && seen.add(next)) waiting += next
    }
    return unknown + rooms.filter { it.name !in seen }.map { "cannot reach \${it.name}" }
}

fun main() {
    val rooms = listOf(Room("garden", mapOf("north" to "tower")), Room("cellar"))
    problems(rooms, "garden").forEach { println(it) }
}`,
      tests: kt`
test("a good map") { assertEquals(emptyList<String>(), problems(listOf(Room("a", mapOf("n" to "b")), Room("b", mapOf("s" to "a", "n" to "c")), Room("c")), "a")) }
test("problems in order") { assertEquals(listOf("garden: north leads to unknown room tower", "cannot reach cellar"), problems(listOf(Room("garden", mapOf("north" to "tower")), Room("cellar", mapOf("up" to "garden"))), "garden")) }
test("no start") { assertEquals(listOf("no start room x"), problems(listOf(Room("a", mapOf("n" to "y"))), "x")) }`
    }
  ],
  quiz: [
    { q: 'Why does <code>parse</code> return a sealed type and not a String?', options: ['It is shorter', 'when then checks that every command is handled', 'Strings are slow', 'To save memory'], answer: 1, explain: 'And the rest of the program never has to deal with typing mistakes.' },
    { q: 'What is the advantage of a step function that returns a new state?', options: ['It uses less memory', 'Every situation can be tested directly, and undo is easy', 'It needs no data class', 'It is always faster'], answer: 1, explain: 'You only keep the old value.' },
    { q: 'Why is the map of rooms not part of the state?', options: ['It is too large', 'It never changes', 'Maps cannot be copied', 'It is private'], answer: 1, explain: 'The state holds only what can change.' },
    { q: 'You add <code>data class Open(…) : Command</code>. What happens?', options: ['Nothing', 'Every when over Command without else no longer compiles', 'The game crashes', 'parse finds it by itself'], answer: 1, explain: 'The compiler shows you all places that need the new command.' }
  ],
  project: {
    id: 'ad-project',
    title: 'Capstone: The adventure',
    instructions: `<p>Write <code>step(world, state, command)</code>, which returns a <code>Step(state, text)</code>. The commands are parsed already.</p>
      <ol>
        <li><b>Look:</b> <code>Garden. You see: key, lamp.</code> The title of the room, then its things in alphabetical order. With no things only <code>Garden.</code></li>
        <li><b>Go:</b> without an exit <code>You cannot go north.</code> Through a door that needs something you do not carry: <code>The way is locked. You need: key.</code> Otherwise the new room is described as in Look.</li>
        <li><b>Take:</b> <code>You take the key.</code>, or <code>There is no sword here.</code> You can carry at most 3 things: <code>Your bag is full.</code></li>
        <li><b>Drop:</b> <code>You drop the key.</code>, and it now lies in this room. Or <code>You do not have the sword.</code></li>
        <li><b>Bag:</b> <code>You carry: key, lamp.</code> in alphabetical order, or <code>Your bag is empty.</code></li>
        <li><b>Winning:</b> if you carry <code>world.treasure</code> after a <code>Take</code>, <code> You have won!</code> is added to the text and <code>state.won</code> becomes <code>true</code>. From then on, the answer to every command is <code>The game is over.</code></li>
        <li>For <b>Unknown</b>: <code>I do not understand "dance".</code></li>
      </ol>
      <p>If something does not work, the state stays exactly the same.</p>`,
    starter: kt`
enum class Direction { NORTH, SOUTH, EAST, WEST }

sealed interface Command
data class Go(val direction: Direction) : Command
data class Take(val thing: String) : Command
data class Drop(val thing: String) : Command
data object Look : Command
data object Bag : Command
data class Unknown(val text: String) : Command

data class Exit(val to: String, val needs: String? = null)
data class Room(val title: String, val exits: Map<Direction, Exit> = emptyMap())
data class World(val rooms: Map<String, Room>, val treasure: String)
data class State(
    val room: String,
    val things: Map<String, Set<String>>,        // room -> what lies there
    val bag: Set<String> = emptySet(),
    val won: Boolean = false
)
data class Step(val state: State, val text: String)

fun step(world: World, state: State, command: Command): Step = Step(state, "")

val world = World(mapOf(
    "garden" to Room("Garden", mapOf(Direction.NORTH to Exit("tower", needs = "key"))),
    "tower" to Room("Tower", mapOf(Direction.SOUTH to Exit("garden")))
), treasure = "crown")

fun main() {
    var state = State("garden", mapOf("garden" to setOf("key"), "tower" to setOf("crown")))
    for (command in listOf(Look, Go(Direction.NORTH), Take("key"), Go(Direction.NORTH), Take("crown"))) {
        val (next, text) = step(world, state, command)
        println(text)
        state = next
    }
}`,
    hint: 'Small helpers make it readable: fun State.here() = things[room].orEmpty(), describe(world, state), and no(text) = Step(state, text) for everything that does not work.',
    solution: kt`
enum class Direction { NORTH, SOUTH, EAST, WEST }

sealed interface Command
data class Go(val direction: Direction) : Command
data class Take(val thing: String) : Command
data class Drop(val thing: String) : Command
data object Look : Command
data object Bag : Command
data class Unknown(val text: String) : Command

data class Exit(val to: String, val needs: String? = null)
data class Room(val title: String, val exits: Map<Direction, Exit> = emptyMap())
data class World(val rooms: Map<String, Room>, val treasure: String)
data class State(
    val room: String,
    val things: Map<String, Set<String>>,        // room -> what lies there
    val bag: Set<String> = emptySet(),
    val won: Boolean = false
)
data class Step(val state: State, val text: String)

private const val BAG_SIZE = 3

private val State.here get() = things[room].orEmpty()
private fun Set<String>.names() = sorted().joinToString()

fun describe(world: World, state: State): String {
    val title = world.rooms.getValue(state.room).title
    return if (state.here.isEmpty()) "$title." else "$title. You see: \${state.here.names()}."
}

fun step(world: World, state: State, command: Command): Step {
    if (state.won) return Step(state, "The game is over.")
    return when (command) {
        Look -> Step(state, describe(world, state))
        Bag -> Step(state, if (state.bag.isEmpty()) "Your bag is empty." else "You carry: \${state.bag.names()}.")
        is Go -> go(world, state, command.direction)
        is Take -> take(world, state, command.thing)
        is Drop -> drop(state, command.thing)
        is Unknown -> Step(state, "I do not understand \"\${command.text}\".")
    }
}

private fun go(world: World, state: State, direction: Direction): Step {
    val exit = world.rooms.getValue(state.room).exits[direction]
        ?: return Step(state, "You cannot go \${direction.name.lowercase()}.")
    if (exit.needs != null && exit.needs !in state.bag)
        return Step(state, "The way is locked. You need: \${exit.needs}.")
    val next = state.copy(room = exit.to)
    return Step(next, describe(world, next))
}

private fun take(world: World, state: State, thing: String): Step {
    if (thing !in state.here) return Step(state, "There is no $thing here.")
    if (state.bag.size >= BAG_SIZE) return Step(state, "Your bag is full.")
    val won = thing == world.treasure
    val next = state.copy(
        things = state.things + (state.room to state.here - thing),
        bag = state.bag + thing,
        won = won
    )
    return Step(next, "You take the $thing." + if (won) " You have won!" else "")
}

private fun drop(state: State, thing: String): Step {
    if (thing !in state.bag) return Step(state, "You do not have the $thing.")
    val next = state.copy(things = state.things + (state.room to state.here + thing), bag = state.bag - thing)
    return Step(next, "You drop the $thing.")
}

val world = World(mapOf(
    "garden" to Room("Garden", mapOf(Direction.NORTH to Exit("tower", needs = "key"))),
    "tower" to Room("Tower", mapOf(Direction.SOUTH to Exit("garden")))
), treasure = "crown")

fun main() {
    var state = State("garden", mapOf("garden" to setOf("key"), "tower" to setOf("crown")))
    for (command in listOf(Look, Go(Direction.NORTH), Take("key"), Go(Direction.NORTH), Take("crown"))) {
        val (next, text) = step(world, state, command)
        println(text)
        state = next
    }
}`,
    tests: kt`
val w = World(mapOf("a" to Room("Garden", mapOf(Direction.NORTH to Exit("b", "key"), Direction.EAST to Exit("c"))), "b" to Room("Tower", mapOf(Direction.SOUTH to Exit("a"))), "c" to Room("Shed", mapOf(Direction.WEST to Exit("a")))), "crown")
val s0 = State("a", mapOf("a" to setOf("lamp", "key"), "b" to setOf("crown"), "c" to setOf("rope", "saw")))
fun play(vararg c: Command): Step = c.fold(Step(s0, "")) { s, command -> step(w, s.state, command) }
test("look") { assertEquals("Garden. You see: key, lamp.", play(Look).text); assertEquals("Garden.", play(Take("key"), Take("lamp"), Look).text) }
test("go") { assertEquals("Shed. You see: rope, saw.", play(Go(Direction.EAST)).text); assertEquals(Step(s0, "You cannot go south."), play(Go(Direction.SOUTH))) }
test("a locked door") { assertEquals(Step(s0, "The way is locked. You need: key."), play(Go(Direction.NORTH))); assertEquals("Tower. You see: crown.", play(Take("key"), Go(Direction.NORTH)).text) }
test("take") { val s = play(Take("key")); assertEquals("You take the key.", s.text); assertEquals(setOf("key"), s.state.bag); assertEquals(setOf("lamp"), s.state.things["a"]); assertEquals(Step(s0, "There is no sword here."), play(Take("sword"))) }
test("a full bag") { assertEquals("Your bag is full.", play(Take("key"), Take("lamp"), Go(Direction.EAST), Take("saw"), Take("rope")).text) }
test("drop, somewhere else") { val s = play(Take("key"), Go(Direction.EAST), Drop("key")); assertEquals("You drop the key.", s.text); assertEquals(setOf("rope", "saw", "key"), s.state.things["c"]); assertEquals("You do not have the key.", step(w, s.state, Drop("key")).text) }
test("bag") { assertEquals("Your bag is empty.", play(Bag).text); assertEquals("You carry: key, lamp.", play(Take("lamp"), Take("key"), Bag).text) }
test("win") { val s = play(Take("key"), Go(Direction.NORTH), Take("crown")); assertEquals("You take the crown. You have won!", s.text); assertTrue(s.state.won); assertEquals("The game is over.", step(w, s.state, Look).text) }
test("unknown") { assertEquals("I do not understand \"dance\".", play(Unknown("dance")).text) }`
  }
});
