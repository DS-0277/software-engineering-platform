window.LESSONS.push({
  id: 'capstone-adventure',
  title: 'Capstone 4: A Text Adventure Engine',
  summary: 'Build a data-driven game engine: a world described as plain data (and loaded from JSON), a command parser, a game state class, locked doors and items, saving and loading, and tests that play the game by script.',
  sections: [
    {
      heading: 'Engine and data, kept apart',
      html: `
        <p>A text adventure is a perfect big program: rooms, items, a player, commands. The key design idea is to separate the <b>engine</b> (the rules, written once in Python) from the <b>world</b> (rooms and items, written as data). Then a new game is just a new data file, and the engine can be tested on a tiny world.</p>
        <p>You will build it in four steps: the world as data, a command parser, the game state with its rules, and saving and loading. Walk around the sample world in 3D below.</p>`,
      examples: []
    },
    {
      heading: 'Step 1: The world as data',
      html: `
        <p>Each room has a description, exits (direction to room name) and the items lying in it. A locked exit names the item that opens it. Because it is only dicts, lists and strings, the same world can live in a JSON file.</p>`,
      examples: [
        {
          code: py`import json

WORLD = {
    "start": "hall",
    "rooms": {
        "hall":    {"text": "A dusty hall.", "exits": {"north": "library", "east": "kitchen"}, "items": ["lamp"]},
        "kitchen": {"text": "Smells of old soup.", "exits": {"west": "hall"}, "items": ["key"]},
        "library": {"text": "Shelves to the ceiling.", "exits": {"south": "hall", "up": "tower"},
                    "items": ["book"], "locked": {"up": "key"}},
        "tower":   {"text": "Wind howls. You see the whole valley.", "exits": {"down": "library"}, "items": ["crown"]},
    },
    "goal": {"room": "hall", "item": "crown"},
}

with open("world.json", "w", encoding="utf-8") as f:
    json.dump(WORLD, f, indent=2)
with open("world.json", encoding="utf-8") as f:
    world = json.load(f)
for name, room in world["rooms"].items():
    print(f"{name:8} exits: {', '.join(room['exits'])}")`
        }
      ]
    },
    {
      heading: 'Step 2: Parse commands',
      html: `
        <p>Players type all sorts of things: <code>"Go North"</code>, <code>"n"</code>, <code>"take the lamp"</code>, <code>"  pick up key "</code>. The parser's job is to turn that into a clean <code>(verb, noun)</code> pair, using a table of <b>synonyms</b> and a set of filler words to ignore. Keeping parsing separate means the game rules never deal with messy text.</p>`,
      examples: [
        {
          code: py`VERBS = {"go": "go", "walk": "go", "take": "take", "get": "take", "grab": "take", "pick": "take",
         "drop": "drop", "look": "look", "l": "look", "inventory": "inventory", "i": "inventory"}
DIRECTIONS = {"n": "north", "s": "south", "e": "east", "w": "west", "u": "up", "d": "down"}
FILLER = {"the", "a", "an", "up", "to", "at"}

def parse(text):
    words = text.lower().split()
    if not words:
        return None, None
    first, rest = words[0], words[1:]
    if first in DIRECTIONS or first in DIRECTIONS.values():
        return "go", DIRECTIONS.get(first, first)
    verb = VERBS.get(first)
    if verb == "go" and rest:
        return "go", DIRECTIONS.get(rest[0], rest[0])
    noun = " ".join(w for w in rest if w not in FILLER) or None
    return verb, noun

for cmd in ["Go North", "n", "take the lamp", "  pick up key ", "i", "dance", ""]:
    print(f"{cmd!r:18} -> {parse(cmd)}")`
        }
      ]
    },
    {
      heading: 'Step 3: Game state and rules',
      html: `
        <p>A <code>Game</code> class holds everything that changes: the current room, the inventory, which doors are open, and the items in each room (copied from the world, so the original data is never modified). Each verb is a small method that returns the text to show. A dispatch dict maps verbs to methods: no long <code>if/elif</code> chain.</p>`,
      examples: [
        {
          code: py`import copy

class Game:
    def __init__(self, world):
        self.rooms = copy.deepcopy(world["rooms"])
        self.here = world["start"]
        self.inventory = []
        self.actions = {"look": self.look, "go": self.go, "take": self.take}

    def look(self, _=None):
        room = self.rooms[self.here]
        items = f" You see: {', '.join(room['items'])}." if room["items"] else ""
        return f"{room['text']}{items} Exits: {', '.join(room['exits'])}."

    def go(self, direction):
        exits = self.rooms[self.here]["exits"]
        if direction not in exits:
            return "You can't go that way."
        self.here = exits[direction]
        return self.look()

    def take(self, item):
        room = self.rooms[self.here]
        if item not in room["items"]:
            return f"There is no {item} here."
        room["items"].remove(item)
        self.inventory.append(item)
        return f"Taken: {item}."

    def do(self, verb, noun):
        action = self.actions.get(verb)
        return action(noun) if action else "I don't understand."

rooms = {"start": "a", "rooms": {"a": {"text": "Room A.", "exits": {"east": "b"}, "items": ["coin"]},
                                 "b": {"text": "Room B.", "exits": {"west": "a"}, "items": []}}}
g = Game(rooms)
for verb, noun in [("look", None), ("take", "coin"), ("take", "coin"), ("go", "north"), ("go", "east"), ("dance", None)]:
    print(">", verb, noun or "", "\n ", g.do(verb, noun))
print(rooms["rooms"]["a"]["items"], "(the world data is unchanged)")`
        }
      ]
    },
    {
      heading: 'Step 4: Save, load and test by script',
      html: `
        <p>Saving a game means writing the <b>state</b>, not the engine: the room, the inventory, the items left in each room and which doors are unlocked. <code>json.dump</code> handles it, as long as the state is plain data (store a <code>set</code> as a sorted list).</p>
        <p>To test a game, feed it a <b>script</b> of commands and check the final state or the transcript. This is how the project below is checked, and it is how real game studios test too.</p>`,
      examples: [
        {
          code: py`import json

state = {"here": "library", "inventory": ["lamp", "key"], "unlocked": sorted({"library:up"}),
         "items": {"hall": [], "kitchen": [], "library": ["book"], "tower": ["crown"]}}
with open("save.json", "w", encoding="utf-8") as f:
    json.dump(state, f)
with open("save.json", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded == state, set(loaded["unlocked"]))`
        }
      ]
    }
  ],
  mistakes: [
    'Hard-coding rooms in <code>if</code> statements instead of describing the world as data.',
    'Changing the world dict directly, so starting a new game starts from a half-played world. Deep-copy it.',
    'Mixing text parsing into the game rules, so every rule has to handle typos and capital letters.',
    'Saving objects that JSON cannot store (sets, class instances) without converting them.'
  ],
  recap: [
    'Engine (rules in code) and world (data, JSON) are separate.',
    'A parser turns messy input into a clean (verb, noun) pair with synonym tables.',
    'A Game class owns all changing state; a dispatch dict maps verbs to methods.',
    'Save state as plain data; test by running scripted commands.'
  ],
  exercises: [
    {
      id: 'cap4-parse',
      title: 'The command parser',
      instructions: `<p>Write <code>parse(text)</code> returning <code>(verb, noun)</code>:</p>
        <ul>
          <li>Lower-case and split; empty input gives <code>(None, None)</code>.</li>
          <li>A direction alone (<code>north</code>, or a short form <code>n s e w u d</code>) means <code>("go", direction)</code> with the full name. <code>"go n"</code> also gives <code>("go", "north")</code>.</li>
          <li>Verb synonyms: take/get/grab/pick → <code>take</code>; drop/put → <code>drop</code>; look/l → <code>look</code>; inventory/inv/i → <code>inventory</code>; use → <code>use</code>; go/walk → <code>go</code>. Unknown verbs give <code>(None, None)</code>.</li>
          <li>The noun is the remaining words without <code>the a an up to at on</code>, joined by spaces, or <code>None</code> if nothing is left.</li>
        </ul>`,
      starter: py`DIRECTIONS = {"n": "north", "s": "south", "e": "east", "w": "west", "u": "up", "d": "down"}

def parse(text):
    return None, None`,
      hint: 'Build VERBS = {"take": "take", "get": "take", ...}. Check for a direction first (first word in DIRECTIONS or in DIRECTIONS.values()).',
      solution: py`DIRECTIONS = {"n": "north", "s": "south", "e": "east", "w": "west", "u": "up", "d": "down"}
VERBS = {"take": "take", "get": "take", "grab": "take", "pick": "take",
         "drop": "drop", "put": "drop", "look": "look", "l": "look",
         "inventory": "inventory", "inv": "inventory", "i": "inventory",
         "use": "use", "go": "go", "walk": "go"}
FILLER = {"the", "a", "an", "up", "to", "at", "on"}

def full_direction(word):
    return DIRECTIONS.get(word, word)

def parse(text):
    words = text.lower().split()
    if not words:
        return None, None
    first, rest = words[0], words[1:]
    if first in DIRECTIONS or first in DIRECTIONS.values():
        return "go", full_direction(first)
    verb = VERBS.get(first)
    if verb is None:
        return None, None
    if verb == "go":
        return "go", full_direction(rest[0]) if rest else None
    noun = " ".join(w for w in rest if w not in FILLER) or None
    return verb, noun`,
      tests: py`
test('directions', lambda: assert_equal([parse(t) for t in ["n", "North", "go s", "walk up", "D"]],
    [("go", "north"), ("go", "north"), ("go", "south"), ("go", "up"), ("go", "down")]))
test('take synonyms', lambda: assert_equal([parse(t) for t in ["take lamp", "GET the Lamp", "pick up the lamp", "grab a lamp"]], [("take", "lamp")] * 4))
test('multi-word noun', lambda: assert_equal(parse("drop the old brass key"), ("drop", "old brass key")))
test('no noun', lambda: assert_equal((parse("look"), parse("i")), (("look", None), ("inventory", None))))
test('use on', lambda: assert_equal(parse("use key on door"), ("use", "key door")))
test('unknown and empty', lambda: assert_equal((parse("dance wildly"), parse("   ")), ((None, None), (None, None))))
`
    },
    {
      id: 'cap4-map',
      title: 'Check the world map',
      instructions: `<p>Mistakes in world data make games unwinnable. Write <code>check_world(world)</code> that returns a sorted list of problem strings:</p>
        <ul>
          <li><code>"start room X does not exist"</code></li>
          <li><code>"ROOM: exit DIR leads to missing room X"</code></li>
          <li><code>"ROOM: unreachable"</code> for every room you cannot reach from the start by following exits (use a breadth-first search with a <code>deque</code>; ignore locks).</li>
        </ul>`,
      starter: py`from collections import deque

def check_world(world):
    return []`,
      hint: 'Collect missing-exit problems first. Then BFS from the start: seen = {start}; queue = deque([start]); for each exit target that exists and is not seen, add it. Rooms not in seen are unreachable.',
      solution: py`from collections import deque

def check_world(world):
    rooms, start = world["rooms"], world["start"]
    problems = []
    for name, room in rooms.items():
        for d, target in room["exits"].items():
            if target not in rooms:
                problems.append(f"{name}: exit {d} leads to missing room {target}")
    if start not in rooms:
        problems.append(f"start room {start} does not exist")
        return sorted(problems)
    seen, queue = {start}, deque([start])
    while queue:
        for target in rooms[queue.popleft()]["exits"].values():
            if target in rooms and target not in seen:
                seen.add(target)
                queue.append(target)
    problems += [f"{name}: unreachable" for name in rooms if name not in seen]
    return sorted(problems)`,
      tests: py`
W = {"start": "hall", "rooms": {
    "hall": {"exits": {"north": "library", "east": "kichen"}},
    "library": {"exits": {"south": "hall"}},
    "kitchen": {"exits": {"west": "hall"}},
    "cellar": {"exits": {"up": "kitchen"}}}}
test('problems', lambda: assert_equal(check_world(W), ["cellar: unreachable", "hall: exit east leads to missing room kichen", "kitchen: unreachable"]))
test('good world', lambda: assert_equal(check_world({"start": "a", "rooms": {"a": {"exits": {"e": "b"}}, "b": {"exits": {}}}}), []))
test('bad start', lambda: assert_equal(check_world({"start": "x", "rooms": {"a": {"exits": {}}}}), ["start room x does not exist"]))
`
    }
  ],
  quiz: [
    { q: 'Why describe rooms as data instead of code?', options: ['Data runs faster', 'A new game is a new data file; the engine stays the same and is easy to test', 'Python cannot store rooms in classes', 'JSON is required for games'], answer: 1, explain: 'Separating engine and data is the core design idea.' },
    { q: 'Why deep-copy the world in <code>Game.__init__</code>?', options: ['To save memory', 'So playing never changes the original world data', 'Because JSON needs it', 'To make it faster'], answer: 1, explain: 'A new game must start from the untouched world.' },
    { q: 'What does the parser return for <code>"pick up the lamp"</code>?', options: ['("pick", "up the lamp")', '("take", "lamp")', '("take", "up lamp")', '(None, None)'], answer: 1, explain: 'Synonyms map pick to take; filler words are dropped.' },
    { q: 'How do you save a set of unlocked doors to JSON?', options: ['json.dump(the set)', 'Convert it to a sorted list first', 'Use pickle only', 'Sets cannot be saved'], answer: 1, explain: 'JSON has lists, not sets.' }
  ],
  project: {
    id: 'cap4-full',
    title: 'Project: The complete engine',
    instructions: `<p>Write <code>class Game(world)</code> with <code>play(command)</code> (returns the reply text), <code>save(path)</code>, <code>classmethod load(world, path)</code>, <code>won</code> (a property) and <code>moves</code> (commands understood). Use the given <code>parse</code>. World format as in the lesson: rooms with <code>text</code>, <code>exits</code>, <code>items</code>, optional <code>locked</code> (direction → item needed), plus <code>start</code> and <code>goal</code> (<code>{"room", "item"}</code>). Replies must be exactly:</p>
      <ul>
        <li><code>look</code>: <code>TEXT</code>, then <code>" You see: a, b."</code> if there are items, then <code>" Exits: north, east."</code> (exits in the world's order).</li>
        <li><code>go DIR</code>: <code>"You can't go that way."</code>; if locked and you lack the item: <code>"The way DIR is locked."</code>; if locked and you have it, it unlocks for good and you move. Moving replies with <code>look</code>.</li>
        <li><code>take X</code>: <code>"Taken: X."</code> or <code>"There is no X here."</code>. <code>drop X</code>: <code>"Dropped: X."</code> (into the room) or <code>"You don't have X."</code>.</li>
        <li><code>inventory</code>: <code>"You carry: a, b."</code> in the order taken, or <code>"You carry nothing."</code></li>
        <li>Anything else (or a verb with no noun where one is needed): <code>"I don't understand."</code> and it does not count as a move.</li>
        <li>After any move, if you are in the goal room carrying the goal item, add <code>" You win!"</code> to the reply.</li>
      </ul>`,
    starter: py`import json, copy

DIRECTIONS = {"n": "north", "s": "south", "e": "east", "w": "west", "u": "up", "d": "down"}
VERBS = {"take": "take", "get": "take", "grab": "take", "pick": "take", "drop": "drop", "put": "drop",
         "look": "look", "l": "look", "inventory": "inventory", "inv": "inventory", "i": "inventory",
         "go": "go", "walk": "go"}
FILLER = {"the", "a", "an", "up", "to", "at", "on"}

def parse(text):
    words = text.lower().split()
    if not words:
        return None, None
    first, rest = words[0], words[1:]
    if first in DIRECTIONS or first in DIRECTIONS.values():
        return "go", DIRECTIONS.get(first, first)
    verb = VERBS.get(first)
    if verb == "go":
        return "go", DIRECTIONS.get(rest[0], rest[0]) if rest else None
    return verb, " ".join(w for w in rest if w not in FILLER) or None

class Game:
    pass`,
    hint: 'State: here, inventory (list), unlocked (set of "room:dir"), items per room (deep copy), moves. play: verb, noun = parse(...); look up a handler; handlers that need a noun return "I don\'t understand." when it is None. save writes {"here", "inventory", "unlocked": sorted list, "items", "moves"}; load creates Game(world) then overwrites those fields.',
    solution: py`import json, copy

DIRECTIONS = {"n": "north", "s": "south", "e": "east", "w": "west", "u": "up", "d": "down"}
VERBS = {"take": "take", "get": "take", "grab": "take", "pick": "take", "drop": "drop", "put": "drop",
         "look": "look", "l": "look", "inventory": "inventory", "inv": "inventory", "i": "inventory",
         "go": "go", "walk": "go"}
FILLER = {"the", "a", "an", "up", "to", "at", "on"}

def parse(text):
    words = text.lower().split()
    if not words:
        return None, None
    first, rest = words[0], words[1:]
    if first in DIRECTIONS or first in DIRECTIONS.values():
        return "go", DIRECTIONS.get(first, first)
    verb = VERBS.get(first)
    if verb == "go":
        return "go", DIRECTIONS.get(rest[0], rest[0]) if rest else None
    return verb, " ".join(w for w in rest if w not in FILLER) or None

UNKNOWN = "I don't understand."

class Game:
    def __init__(self, world):
        self.world = world
        self.here = world["start"]
        self.inventory = []
        self.unlocked = set()
        self.items = {name: list(room["items"]) for name, room in world["rooms"].items()}
        self.moves = 0
        self.handlers = {"look": (self.look, False), "go": (self.go, True), "take": (self.take, True),
                         "drop": (self.drop, True), "inventory": (self.show_inventory, False)}

    @property
    def won(self):
        goal = self.world["goal"]
        return self.here == goal["room"] and goal["item"] in self.inventory

    def play(self, command):
        verb, noun = parse(command)
        if verb not in self.handlers:
            return UNKNOWN
        handler, needs_noun = self.handlers[verb]
        if needs_noun and noun is None:
            return UNKNOWN
        self.moves += 1
        reply = handler(noun)
        return reply + " You win!" if self.won else reply

    def look(self, _=None):
        room = self.world["rooms"][self.here]
        items = self.items[self.here]
        seen = f" You see: {', '.join(items)}." if items else ""
        return f"{room['text']}{seen} Exits: {', '.join(room['exits'])}."

    def go(self, direction):
        room = self.world["rooms"][self.here]
        if direction not in room["exits"]:
            return "You can't go that way."
        key = room.get("locked", {}).get(direction)
        door = f"{self.here}:{direction}"
        if key and door not in self.unlocked:
            if key not in self.inventory:
                return f"The way {direction} is locked."
            self.unlocked.add(door)
        self.here = room["exits"][direction]
        return self.look()

    def take(self, item):
        if item not in self.items[self.here]:
            return f"There is no {item} here."
        self.items[self.here].remove(item)
        self.inventory.append(item)
        return f"Taken: {item}."

    def drop(self, item):
        if item not in self.inventory:
            return f"You don't have {item}."
        self.inventory.remove(item)
        self.items[self.here].append(item)
        return f"Dropped: {item}."

    def show_inventory(self, _=None):
        return f"You carry: {', '.join(self.inventory)}." if self.inventory else "You carry nothing."

    def save(self, path):
        state = {"here": self.here, "inventory": self.inventory, "unlocked": sorted(self.unlocked),
                 "items": self.items, "moves": self.moves}
        with open(path, "w", encoding="utf-8") as f:
            json.dump(state, f)

    @classmethod
    def load(cls, world, path):
        with open(path, encoding="utf-8") as f:
            state = json.load(f)
        game = cls(world)
        game.here, game.inventory, game.moves = state["here"], state["inventory"], state["moves"]
        game.unlocked, game.items = set(state["unlocked"]), state["items"]
        return game`,
    tests: py`
def world():
    return {"start": "hall", "goal": {"room": "hall", "item": "crown"}, "rooms": {
        "hall":    {"text": "A dusty hall.", "exits": {"north": "library", "east": "kitchen"}, "items": ["lamp"]},
        "kitchen": {"text": "Smells of old soup.", "exits": {"west": "hall"}, "items": ["key"]},
        "library": {"text": "Shelves to the ceiling.", "exits": {"south": "hall", "up": "tower"}, "items": ["book"], "locked": {"up": "key"}},
        "tower":   {"text": "Wind howls.", "exits": {"down": "library"}, "items": ["crown"]}}}
def walkthrough():
    g = Game(world())
    assert_equal(g.play("look"), "A dusty hall. You see: lamp. Exits: north, east.")
    assert_equal(g.play("n"), "Shelves to the ceiling. You see: book. Exits: south, up.")
    assert_equal(g.play("go up"), "The way up is locked.")
    assert_equal(g.play("s"), "A dusty hall. You see: lamp. Exits: north, east.")
    assert_equal(g.play("east"), "Smells of old soup. You see: key. Exits: west.")
    assert_equal(g.play("grab the key"), "Taken: key.")
    assert_equal(g.play("take key"), "There is no key here.")
    assert_equal(g.play("w"), "A dusty hall. You see: lamp. Exits: north, east.")
    g.play("north")
    assert_equal(g.play("u"), "Wind howls. You see: crown. Exits: down.")
    g.play("take crown")
    assert_equal(g.play("inventory"), "You carry: key, crown.")
    g.play("d")
    assert_equal(g.play("s"), "A dusty hall. You see: lamp. Exits: north, east. You win!")
    assert_true(g.won, "won should be True")
test('a full walkthrough', walkthrough)
def other_replies():
    g = Game(world())
    assert_equal(g.play("west"), "You can't go that way.")
    assert_equal(g.play("drop lamp"), "You don't have lamp.")
    assert_equal(g.play("i"), "You carry nothing.")
    g.play("take lamp")
    assert_equal(g.play("drop the lamp"), "Dropped: lamp.")
    assert_equal(g.play("look"), "A dusty hall. You see: lamp. Exits: north, east.")
    assert_equal([g.play("dance"), g.play("take"), g.play("")], ["I don't understand."] * 3)
    assert_equal(g.moves, 6)
test('other replies and move count', other_replies)
def stays_unlocked():
    g = Game(world())
    for c in ["e", "take key", "w", "n", "u", "d", "drop key", "u"]:
        last = g.play(c)
    assert_equal(last, "Wind howls. You see: crown. Exits: down.")
test('a door stays unlocked', stays_unlocked)
def save_load():
    g = Game(world())
    for c in ["e", "take key", "w", "n", "u"]:
        g.play(c)
    g.save("save.json")
    h = Game.load(world(), "save.json")
    assert_equal((h.here, h.inventory, h.moves), ("tower", ["key"], 5))
    assert_equal(h.play("take crown"), "Taken: crown.")
    assert_equal(h.play("d"), "Shelves to the ceiling. You see: book. Exits: south, up.")
test('save and load', save_load)
def fresh_world():
    w = world()
    g = Game(w); g.play("take lamp")
    assert_equal(w["rooms"]["hall"]["items"], ["lamp"])
test('world data is never changed', fresh_world)
`
  }
});
