window.LESSONS.push({
  id: 'capstone-library',
  title: 'Capstone 1: Library Management System',
  summary: 'Design and build a complete library system: dataclasses for the data, a service class for the rules, custom exceptions, JSON persistence, and tests for every feature.',
  sections: [
    {
      heading: 'Welcome to the capstones',
      html: `
        <p>You have learned Python piece by piece. Now you will <b>build complete programs</b>, like a working developer. There are six capstones, each bigger than a normal project:</p>
        <ol>
          <li><b>Library Management System</b> (this one): classes, dataclasses, exceptions, JSON files.</li>
          <li><b>Sales Data Report</b>: reading CSV, cleaning data, statistics and a formatted report.</li>
          <li><b>Expression Calculator</b>: a tokenizer, a recursive parser and an evaluator: a tiny programming language.</li>
          <li><b>Text Adventure Engine</b>: a world described as data, a command parser, game state, saving and loading.</li>
          <li><b>Job Scheduler</b>: heapq, a virtual clock, repeating jobs, cancellation and retries.</li>
          <li><b>Mini Search Engine</b>: an inverted index, TF-IDF ranking, phrase queries and snippets.</li>
        </ol>
        <p>There is little new theory. Instead you practise the <b>habits</b> that make bigger programs manageable: plan the data first, build small pieces, test each one, then combine them.</p>`,
      examples: []
    },
    {
      heading: 'Step 1: Plan the data',
      html: `
        <p>Before writing logic, decide what things exist and what each one holds. Our library has <b>books</b>, <b>members</b> and <b>loans</b>. Dataclasses describe them in a few lines:</p>`,
      examples: [
        {
          code: py`from dataclasses import dataclass, field, asdict

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

@dataclass
class Member:
    member_id: str
    name: str
    max_loans: int = 3

@dataclass
class Loan:
    isbn: str
    member_id: str
    due: str            # ISO date "2026-12-24" sorts correctly as text

b = Book("978-0441013593", "Dune", "Frank Herbert", copies=2)
print(b)
print(asdict(Loan(b.isbn, "M1", "2026-12-24")))`
        }
      ]
    },
    {
      heading: 'Step 2: Name the things that can go wrong',
      html: `
        <p>Good systems fail <b>clearly</b>. List the error cases up front and give each one an exception type under a shared base class, so callers can catch one specific problem or any library problem.</p>`,
      examples: [
        {
          code: py`class LibraryError(Exception):
    """Base class for every library problem."""

class NotFound(LibraryError):
    pass

class NotAvailable(LibraryError):
    pass

class LimitReached(LibraryError):
    pass

for err in [NotFound("no book 123"), NotAvailable("all copies out"), LimitReached("3 loans max")]:
    try:
        raise err
    except LibraryError as e:
        print(f"{type(e).__name__}: {e}")`
        }
      ]
    },
    {
      heading: 'Step 3: Put the rules in one class',
      html: `
        <p>A <b>service</b> class owns the data and enforces the rules. Each method does one job and either succeeds or raises one of our exceptions. Keeping all rules in one place means the rest of the program (a menu, a web page) never has to know them.</p>`,
      examples: [
        {
          code: py`from dataclasses import dataclass

@dataclass
class Book:
    isbn: str
    title: str
    copies: int = 1

class NotFound(Exception): pass
class NotAvailable(Exception): pass

class MiniLibrary:
    def __init__(self):
        self.books = {}          # isbn -> Book
        self.loans = []          # list of (isbn, member)

    def add_book(self, book):
        self.books[book.isbn] = book

    def available(self, isbn):
        if isbn not in self.books:
            raise NotFound(isbn)
        out = sum(1 for i, _ in self.loans if i == isbn)
        return self.books[isbn].copies - out

    def borrow(self, isbn, member):
        if self.available(isbn) < 1:
            raise NotAvailable(self.books[isbn].title)
        self.loans.append((isbn, member))

lib = MiniLibrary()
lib.add_book(Book("1", "Dune"))
lib.borrow("1", "ada")
print("left:", lib.available("1"))
try:
    lib.borrow("1", "bo")
except NotAvailable as e:
    print("Sorry, not available:", e)`
        }
      ]
    },
    {
      heading: 'Step 4: Save and load with JSON',
      html: `
        <p>To remember data between runs, turn everything into plain dicts and lists (<code>asdict</code>), write JSON, and rebuild the objects when loading (<code>Book(**d)</code>). Keep this in two small methods so the format is defined in one place.</p>`,
      examples: [
        {
          code: py`import json
from dataclasses import dataclass, asdict

@dataclass
class Book:
    isbn: str
    title: str
    copies: int = 1

books = {"1": Book("1", "Dune", 2), "2": Book("2", "Emma")}

with open("library.json", "w", encoding="utf-8") as f:
    json.dump({"books": [asdict(b) for b in books.values()]}, f, indent=2)

with open("library.json", encoding="utf-8") as f:
    data = json.load(f)
loaded = {d["isbn"]: Book(**d) for d in data["books"]}
print(loaded == books, loaded["1"])`
        }
      ],
      tip: 'Test as you go: after each method, write two or three checks for it, including an error case. The exercises below build the system in exactly this order.'
    }
  ],
  mistakes: [
    'Starting to code before deciding what the data looks like.',
    'Scattering rules (limits, availability) across many places instead of one service class.',
    'Returning error codes or None instead of raising clear exceptions.',
    'Saving objects directly to JSON: convert them to dicts first.',
    'Testing only at the end, when a bug could be anywhere.'
  ],
  recap: [
    'Plan the data with dataclasses before writing logic.',
    'Give every failure its own exception under a common base class.',
    'One service class owns the data and enforces every rule.',
    'Persist with <code>asdict</code> + JSON, and rebuild with <code>Cls(**d)</code>.',
    'Build and test in small steps.'
  ],
  exercises: [
    {
      id: 'cap1-models',
      title: 'Part 1: Models and errors',
      instructions: `<p>Create the dataclasses <code>Book(isbn, title, author, copies=1)</code> and <code>Member(member_id, name, max_loans=3)</code>, and the exceptions <code>LibraryError</code> (base), <code>NotFound</code>, <code>NotAvailable</code> and <code>LimitReached</code>. <code>Book</code> must raise <code>ValueError</code> in <code>__post_init__</code> if <code>copies</code> is less than 1.</p>`,
      starter: py`from dataclasses import dataclass
`,
      hint: 'class NotFound(LibraryError): pass ... and def __post_init__(self): if self.copies < 1: raise ValueError(...)',
      solution: py`from dataclasses import dataclass

class LibraryError(Exception):
    pass

class NotFound(LibraryError):
    pass

class NotAvailable(LibraryError):
    pass

class LimitReached(LibraryError):
    pass

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

    def __post_init__(self):
        if self.copies < 1:
            raise ValueError("a book needs at least one copy")

@dataclass
class Member:
    member_id: str
    name: str
    max_loans: int = 3`,
      tests: py`
test('Book', lambda: assert_equal(Book("1", "Dune", "Herbert").copies, 1))
test('Member', lambda: assert_equal(Member("M1", "Ada").max_loans, 3))
test('bad copies', lambda: assert_raises(ValueError, Book, "1", "x", "y", 0))
test('exception family', lambda: assert_true(all(issubclass(e, LibraryError) for e in (NotFound, NotAvailable, LimitReached)) and issubclass(LibraryError, Exception)))
`
    },
    {
      id: 'cap1-borrow',
      title: 'Part 2: Borrowing rules',
      instructions: `<p>Write <code>Library</code> with <code>add_book(book)</code>, <code>add_member(member)</code>, <code>available(isbn)</code>, <code>borrow(isbn, member_id, due)</code> and <code>return_book(isbn, member_id)</code>. Rules:</p>
        <ul>
          <li>Unknown ISBN or member: <code>NotFound</code>.</li>
          <li>No copies left: <code>NotAvailable</code>.</li>
          <li>Member already has <code>max_loans</code> books: <code>LimitReached</code>.</li>
          <li>Returning a book the member does not have: <code>NotFound</code>.</li>
        </ul>
        <p>Store loans as a list of dicts <code>{"isbn", "member_id", "due"}</code>. The models from Part 1 are included.</p>`,
      starter: py`from dataclasses import dataclass

class LibraryError(Exception): pass
class NotFound(LibraryError): pass
class NotAvailable(LibraryError): pass
class LimitReached(LibraryError): pass

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

@dataclass
class Member:
    member_id: str
    name: str
    max_loans: int = 3

class Library:
    def __init__(self):
        self.books = {}
        self.members = {}
        self.loans = []`,
      hint: 'Write small helpers: _book(isbn) and _member(mid) that raise NotFound, and loans_of(mid). Check the rules in order: exists, available, limit.',
      solution: py`from dataclasses import dataclass

class LibraryError(Exception): pass
class NotFound(LibraryError): pass
class NotAvailable(LibraryError): pass
class LimitReached(LibraryError): pass

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

@dataclass
class Member:
    member_id: str
    name: str
    max_loans: int = 3

class Library:
    def __init__(self):
        self.books = {}
        self.members = {}
        self.loans = []

    def add_book(self, book):
        self.books[book.isbn] = book

    def add_member(self, member):
        self.members[member.member_id] = member

    def _book(self, isbn):
        if isbn not in self.books:
            raise NotFound(f"no book {isbn}")
        return self.books[isbn]

    def _member(self, member_id):
        if member_id not in self.members:
            raise NotFound(f"no member {member_id}")
        return self.members[member_id]

    def loans_of(self, member_id):
        return [l for l in self.loans if l["member_id"] == member_id]

    def available(self, isbn):
        book = self._book(isbn)
        return book.copies - sum(1 for l in self.loans if l["isbn"] == isbn)

    def borrow(self, isbn, member_id, due):
        member = self._member(member_id)
        if self.available(isbn) < 1:
            raise NotAvailable(self.books[isbn].title)
        if len(self.loans_of(member_id)) >= member.max_loans:
            raise LimitReached(member.name)
        self.loans.append({"isbn": isbn, "member_id": member_id, "due": due})

    def return_book(self, isbn, member_id):
        for loan in self.loans:
            if loan["isbn"] == isbn and loan["member_id"] == member_id:
                self.loans.remove(loan)
                return
        raise NotFound(f"{member_id} does not have {isbn}")`,
      tests: py`
def setup():
    lib = Library()
    lib.add_book(Book("1", "Dune", "Herbert", 2))
    lib.add_book(Book("2", "Emma", "Austen"))
    lib.add_member(Member("A", "Ada", max_loans=2))
    lib.add_member(Member("B", "Bo"))
    return lib
def flow():
    lib = setup()
    lib.borrow("1", "A", "2026-12-24")
    assert_equal(lib.available("1"), 1)
    lib.borrow("1", "B", "2026-12-24")
    assert_raises(NotAvailable, lib.borrow, "1", "A", "x")
    lib.return_book("1", "B")
    assert_equal(lib.available("1"), 1)
test('borrow and return', flow)
def limit():
    lib = setup()
    lib.borrow("1", "A", "d"); lib.borrow("2", "A", "d")
    lib.add_book(Book("3", "Ulysses", "Joyce"))
    assert_raises(LimitReached, lib.borrow, "3", "A", "d")
test('loan limit', limit)
test('unknown book', lambda: assert_raises(NotFound, setup().borrow, "99", "A", "d"))
test('unknown member', lambda: assert_raises(NotFound, setup().borrow, "1", "Z", "d"))
test('return not borrowed', lambda: assert_raises(NotFound, setup().return_book, "1", "A"))
`
    },
    {
      id: 'cap1-search',
      title: 'Part 3: Search and overdue',
      instructions: `<p>Write two functions that work on plain data:</p>
        <ul>
          <li><code>search(books, text)</code>: books (a list of <code>Book</code>) whose title or author contains <code>text</code>, ignoring case, sorted by title.</li>
          <li><code>overdue(loans, today)</code>: the loans whose <code>"due"</code> date is before <code>today</code> (ISO strings compare correctly), sorted by due date, as a list of <code>(member_id, isbn, days_late)</code>. Use <code>datetime.date.fromisoformat</code> to count the days.</li>
        </ul>`,
      starter: py`from dataclasses import dataclass
from datetime import date

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

def search(books, text):
    pass

def overdue(loans, today):
    pass`,
      hint: 'days_late = (date.fromisoformat(today) - date.fromisoformat(l["due"])).days',
      solution: py`from dataclasses import dataclass
from datetime import date

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

def search(books, text):
    t = text.lower()
    return sorted((b for b in books if t in b.title.lower() or t in b.author.lower()), key=lambda b: b.title)

def overdue(loans, today):
    late = sorted((l for l in loans if l["due"] < today), key=lambda l: l["due"])
    now = date.fromisoformat(today)
    return [(l["member_id"], l["isbn"], (now - date.fromisoformat(l["due"])).days) for l in late]`,
      tests: py`
books = [Book("1", "Dune", "Frank Herbert"), Book("2", "Emma", "Jane Austen"), Book("3", "Dune Messiah", "Frank Herbert"), Book("4", "Persuasion", "Jane Austen")]
test('search title', lambda: assert_equal([b.isbn for b in search(books, "dune")], ["1", "3"]))
test('search author', lambda: assert_equal([b.title for b in search(books, "AUSTEN")], ["Emma", "Persuasion"]))
loans = [{"isbn": "1", "member_id": "A", "due": "2026-12-01"}, {"isbn": "2", "member_id": "B", "due": "2026-12-20"}, {"isbn": "3", "member_id": "C", "due": "2026-11-28"}]
test('overdue', lambda: assert_equal(overdue(loans, "2026-12-10"), [("C", "3", 12), ("A", "1", 9)]))
test('none overdue', lambda: assert_equal(overdue(loans, "2026-11-01"), []))
`
    }
  ],
  quiz: [
    { q: 'What should you do first when building a larger program?', options: ['Write the menu', 'Decide what data exists and its shape', 'Optimise', 'Write the README'], answer: 1, explain: 'The data model shapes everything else.' },
    { q: 'Why give the library its own base exception class?', options: ['It is required', 'Callers can catch any library problem with one except', 'It makes code faster', 'JSON needs it'], answer: 1, explain: 'except LibraryError catches NotFound, NotAvailable and LimitReached.' },
    { q: 'How do you rebuild a Book from a loaded JSON dict <code>d</code>?', options: ['Book(d)', 'Book(**d)', 'json.Book(d)', 'd.to_book()'], answer: 1, explain: '** unpacks the dict into keyword arguments.' },
    { q: 'Why do ISO dates like "2026-12-01" work well as text?', options: ['They are shorter', 'They sort and compare correctly as strings', 'JSON requires them', 'They include time zones'], answer: 1, explain: 'Year-month-day order compares from the biggest unit down.' },
    { q: 'Where should the "max 3 loans" rule live?', options: ['In the menu code', 'In the service class (Library.borrow)', 'In the JSON file', 'Everywhere it is needed'], answer: 1, explain: 'One place for each rule keeps it consistent.' }
  ],
  project: {
    id: 'cap1-full',
    title: 'Capstone: The complete library system',
    instructions: `<p>Combine the parts into one finished system with persistence and a command interface.</p>
      <p><code>Library(path)</code> loads its state from the JSON file at <code>path</code> if it exists (books, members and loans), otherwise starts empty, and <b>saves</b> after every change. Keep all the rules from Part 2. Add:</p>
      <ul>
        <li><code>execute(line)</code>: a tiny command language returning a message string, and <b>never</b> raising for library errors (return <code>"error: MESSAGE"</code> instead, using the exception's text):
          <ul>
            <li><code>book ISBN COPIES TITLE...</code> → <code>"added Dune"</code> (author is <code>"unknown"</code>)</li>
            <li><code>member ID NAME...</code> → <code>"welcome Ada Lovelace"</code></li>
            <li><code>borrow ISBN ID DUE</code> → <code>"Ada Lovelace borrowed Dune"</code></li>
            <li><code>return ISBN ID</code> → <code>"returned Dune"</code></li>
            <li><code>status ISBN</code> → <code>"Dune: 1 of 2 available"</code></li>
            <li>anything else → <code>"error: unknown command"</code></li>
          </ul></li>
      </ul>
      <p>Error messages: <code>NotFound</code> → <code>"no book ISBN"</code> / <code>"no member ID"</code> / <code>"ID does not have ISBN"</code>; <code>NotAvailable</code> → the title; <code>LimitReached</code> → the member's name.</p>`,
    starter: py`import json, os
from dataclasses import dataclass, asdict

class LibraryError(Exception): pass
class NotFound(LibraryError): pass
class NotAvailable(LibraryError): pass
class LimitReached(LibraryError): pass

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

@dataclass
class Member:
    member_id: str
    name: str
    max_loans: int = 3

class Library:
    def __init__(self, path):
        self.path = path`,
    hint: 'Write _load() and _save() first. In execute, split the line: cmd, *args = line.split(). For "book", the title is " ".join(args[2:]). Wrap the dispatch in try/except LibraryError as e: return f"error: {e}".',
    solution: py`import json, os
from dataclasses import dataclass, asdict

class LibraryError(Exception): pass
class NotFound(LibraryError): pass
class NotAvailable(LibraryError): pass
class LimitReached(LibraryError): pass

@dataclass
class Book:
    isbn: str
    title: str
    author: str
    copies: int = 1

@dataclass
class Member:
    member_id: str
    name: str
    max_loans: int = 3

class Library:
    def __init__(self, path):
        self.path = path
        self.books, self.members, self.loans = {}, {}, []
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                data = json.load(f)
            self.books = {d["isbn"]: Book(**d) for d in data["books"]}
            self.members = {d["member_id"]: Member(**d) for d in data["members"]}
            self.loans = data["loans"]

    def _save(self):
        data = {"books": [asdict(b) for b in self.books.values()],
                "members": [asdict(m) for m in self.members.values()],
                "loans": self.loans}
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2)

    def add_book(self, book):
        self.books[book.isbn] = book
        self._save()

    def add_member(self, member):
        self.members[member.member_id] = member
        self._save()

    def _book(self, isbn):
        if isbn not in self.books:
            raise NotFound(f"no book {isbn}")
        return self.books[isbn]

    def _member(self, member_id):
        if member_id not in self.members:
            raise NotFound(f"no member {member_id}")
        return self.members[member_id]

    def available(self, isbn):
        book = self._book(isbn)
        return book.copies - sum(1 for l in self.loans if l["isbn"] == isbn)

    def borrow(self, isbn, member_id, due):
        member = self._member(member_id)
        if self.available(isbn) < 1:
            raise NotAvailable(self.books[isbn].title)
        if sum(1 for l in self.loans if l["member_id"] == member_id) >= member.max_loans:
            raise LimitReached(member.name)
        self.loans.append({"isbn": isbn, "member_id": member_id, "due": due})
        self._save()

    def return_book(self, isbn, member_id):
        for loan in self.loans:
            if loan["isbn"] == isbn and loan["member_id"] == member_id:
                self.loans.remove(loan)
                self._save()
                return
        raise NotFound(f"{member_id} does not have {isbn}")

    def execute(self, line):
        cmd, *args = line.split()
        try:
            if cmd == "book":
                book = Book(args[0], " ".join(args[2:]), "unknown", int(args[1]))
                self.add_book(book)
                return f"added {book.title}"
            if cmd == "member":
                m = Member(args[0], " ".join(args[1:]))
                self.add_member(m)
                return f"welcome {m.name}"
            if cmd == "borrow":
                isbn, mid, due = args
                self.borrow(isbn, mid, due)
                return f"{self.members[mid].name} borrowed {self.books[isbn].title}"
            if cmd == "return":
                isbn, mid = args
                self.return_book(isbn, mid)
                return f"returned {self.books[isbn].title}"
            if cmd == "status":
                book = self._book(args[0])
                return f"{book.title}: {self.available(book.isbn)} of {book.copies} available"
            return "error: unknown command"
        except LibraryError as e:
            return f"error: {e}"`,
    tests: py`
def session():
    lib = Library("lib.json")
    out = [lib.execute(c) for c in [
        "book 111 2 Dune", "book 222 1 Pride and Prejudice", "member A Ada Lovelace", "member B Bo",
        "borrow 111 A 2026-12-24", "status 111", "borrow 222 B 2026-12-20", "borrow 222 A 2026-12-20",
        "return 222 A", "borrow 999 A 2026-12-01", "dance", "return 111 A", "status 111"]]
    assert_equal(out, ["added Dune", "added Pride and Prejudice", "welcome Ada Lovelace", "welcome Bo",
        "Ada Lovelace borrowed Dune", "Dune: 1 of 2 available", "Bo borrowed Pride and Prejudice",
        "error: Pride and Prejudice", "error: A does not have 222", "error: no book 999",
        "error: unknown command", "returned Dune", "Dune: 2 of 2 available"])
test('a full session', session)
def persist():
    lib = Library("p.json")
    lib.execute("book 1 1 Emma"); lib.execute("member M Mo"); lib.execute("borrow 1 M 2026-12-31")
    again = Library("p.json")
    assert_equal(again.execute("status 1"), "Emma: 0 of 1 available")
    assert_equal(again.loans, [{"isbn": "1", "member_id": "M", "due": "2026-12-31"}])
test('saved and reloaded', persist)
def limits():
    lib = Library("l.json")
    for i in range(4): lib.execute(f"book {i} 1 Book{i}")
    lib.execute("member Z Zed")
    for i in range(3): lib.execute(f"borrow {i} Z 2026-12-31")
    assert_equal(lib.execute("borrow 3 Z 2026-12-31"), "error: Zed")
    assert_equal(lib.execute("borrow 0 Q 2026-12-31"), "error: no member Q")
test('limit and unknown member', limits)
`,
    stretch: ['Add <code>overdue TODAY</code> and <code>search TEXT</code> commands.', 'Add fines: 0.25 per day late, charged on return.', 'Write a <code>unittest</code> suite for the Library class.']
  }
});
