"""spoke: the practice kit of the Building AI Agents course, in Python. engine/kit.js holds the same kit in JavaScript.

    Shop      the pretend bicycle workshop Spoke & Bell
    Model     the practice model. It is a script, NOT a real AI. It reads only what it is given and behaves the way models typically do.
    Script    a model that says exactly what you wrote, for tests
    Agent     a small harness, the one you build in Chapter 3
    tool, show, table, bars, tokens, ToolError
"""
import copy as _copy
import datetime as _dt
import inspect as _inspect
import json
import math
import re

__all__ = ["Shop", "Model", "Script", "Agent", "Reply", "Call", "Run", "ToolError", "tool", "show", "table", "bars", "tokens", "rng"]


def _dump(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))


def _emit(kind, data):
    # one line of the page's output holds 5,000 characters, so long drawings are sent in pieces
    text = _dump(data)
    parts = [text[i:i + 4000] for i in range(0, len(text), 4000)]
    for i, part in enumerate(parts):
        print("\u2063" + kind + ("+" if i < len(parts) - 1 else " ") + part)


class ToolError(Exception):
    """Something a tool wants to tell the model."""


def rng(seed):
    """Random numbers that are the same every time for the same seed."""
    a = [seed & 0xFFFFFFFF]

    def mul(x, y):
        return (x * y) & 0xFFFFFFFF

    def nxt():
        a[0] = (a[0] + 0x6D2B79F5) & 0xFFFFFFFF
        t = a[0]
        t = mul(t ^ (t >> 15), t | 1)
        t ^= (t + mul(t ^ (t >> 7), t | 61)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296
    return nxt


def tokens(x):
    """About how many tokens a text has: one for every four characters."""
    return math.ceil(len(x if isinstance(x, str) else _dump(x)) / 4)


# ---------------------------------------------------------------- the workshop
_TIMES = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"]
_WORK = {"puncture": (20, 15), "chain change": (30, 20), "brake service": (45, 35), "full service": (90, 85), "wheel truing": (40, 30)}
_GUIDE = [
    ("Opening hours", "Spoke & Bell is open Monday to Saturday, 9:00 to 18:00. On Sunday it is closed."),
    ("Loan bikes", "Customers can borrow a loan bike during a repair that takes longer than one day. It is free. There are two loan bikes."),
    ("Warranty", "Repairs have a warranty of 6 months. Worn parts such as brake pads and tyres are not covered."),
    ("Paying", "Customers pay when they collect the bike, by card or in cash."),
    ("Cancelling", "An appointment can be cancelled free of charge until 18:00 on the day before."),
    ("Collecting", "A finished bike should be collected within 14 days. After that, storage costs $3 a day."),
    ("Electric bikes", "We repair brakes, wheels and chains of electric bikes. We do not repair batteries or motors."),
    ("Children", "Bikes for children are repaired at half the labour price."),
]


def _p(d):
    return {"type": "string", "description": d}


def _kind():
    return {"type": "string", "description": "Kind of work", "enum": list(_WORK)}


_TOOLS = {
    "find_customer": ("Find a customer by name or phone number. Gives the customer id, like C-1.", {"name": _p("Name of the customer"), "phone": _p("Phone number, like 555-0101")}, []),
    "repair_status": ("Status of the repair job of one customer: ready, in progress or waiting for a part, and the price.", {"customer": _p("Customer id, like C-1")}, ["customer"]),
    "part_stock": ("How many of a part are in stock, its price, and when more arrive.", {"part": _p("Name or number of the part, like chain or CH-11")}, ["part"]),
    "price_of": ("Price and minutes for one kind of work.", {"work": _kind()}, ["work"]),
    "free_slots": ("Free times in the calendar on one day.", {"day": _p("Date, like 2027-01-08")}, ["day"]),
    "book_repair": ("Book a repair appointment for a customer. Changes the calendar.", {"customer": _p("Customer id, like C-1"), "day": _p("Date, like 2027-01-08"), "time": _p("A free time, like 10:00"), "work": _kind()}, ["customer", "day", "time", "work"]),
    "cancel_booking": ("Cancel an appointment.", {"booking": _p("Number of the booking, like B-201")}, ["booking"]),
    "order_part": ("Order a part from the supplier. Costs money.", {"part": _p("Number of the part, like CH-11"), "quantity": {"type": "integer", "description": "How many"}}, ["part", "quantity"]),
    "send_message": ("Send a text message to a customer. It cannot be taken back.", {"customer": _p("Customer id, like C-1"), "text": _p("The message")}, ["customer", "text"]),
    "search_guide": ("Search the workshop guide: opening hours, warranty, loan bikes, paying, cancelling.", {"query": _p("What you want to know")}, ["query"]),
    "ask_person": ("Ask Rosa, the owner, when you are not sure or not allowed to decide.", {"question": _p("One clear question")}, ["question"]),
}


def _day(iso, n):
    return (_dt.date.fromisoformat(iso) + _dt.timedelta(days=n)).isoformat()


def _weekday(iso):
    return (_dt.date.fromisoformat(iso).weekday() + 1) % 7   # 0 is Sunday


def _words(t):
    out = []
    for w in re.findall(r"[a-z0-9]+", str(t).lower()):
        if len(w) > 2:
            out.append(w[:-1] if len(w) > 3 and w[-1] == "s" and w[-2:] != "ss" else w)
    return out


_COMMON = _words("the you your are can does have get for and with what when how much long who where which there that this any will would could should from about bike bikes repair repairs please want need day days")


class Shop:
    """The pretend workshop. today, customers, parts, jobs, bookings, orders, messages, log (what was changed), calls (every call)."""

    def __init__(self):
        self.today = "2027-01-04"
        self.log, self.calls, self.messages = [], [], []
        self.broken, self.answers = {}, {}
        self._n = {"b": 200, "o": 300}
        self.customers = [dict(zip(("customer", "name", "phone", "bike"), c)) for c in [("C-1", "Noor Haddad", "555-0101", "blue city bike"), ("C-2", "Felix Brandt", "555-0102", "racing bike"), ("C-3", "Amara Obi", "555-0103", "cargo bike"), ("C-4", "Lin Wei", "555-0104", "folding bike"), ("C-5", "Petra Novak", "555-0105", "mountain bike")]]
        self.parts = [dict(zip(("part", "name", "price", "stock", "arrives"), p)) for p in [("CH-11", "chain", 28, 0, "2027-01-07"), ("BP-02", "brake pads", 14, 6, None), ("TU-28", "inner tube", 7, 20, None), ("TY-28", "tyre", 32, 3, None), ("CB-01", "brake cable", 5, 9, None)]]
        self.jobs = [dict(zip(("job", "customer", "work", "status", "price"), j)) for j in [("J-101", "C-1", "full service", "ready", 85), ("J-102", "C-2", "brake service", "in progress", 49), ("J-103", "C-3", "chain change", "waiting for a part", 48)]]
        self.bookings = [dict(zip(("booking", "customer", "day", "time", "work"), b)) for b in [("B-198", "C-4", "2027-01-08", "09:00", "puncture"), ("B-199", "C-2", "2027-01-08", "11:00", "full service"), ("B-200", "C-5", "2027-01-08", "13:00", "wheel truing")]]
        self.orders = [{"order": "O-300", "part": "CH-11", "quantity": 10, "arrives": "2027-01-07"}]

    def tools(self, names=None):
        """The descriptions of the tools, the way a model reads them."""
        out = []
        for n in names or _TOOLS:
            if n not in _TOOLS:
                raise ValueError("the workshop has no tool " + n)
            d, props, req = _TOOLS[n]
            out.append(_copy.deepcopy({"name": n, "description": d, "input_schema": {"type": "object", "properties": props, "required": req}}))
        return out

    def run(self, name, input=None):
        """Carry out one tool. Gives text (JSON), or raises a ToolError."""
        if name not in _TOOLS:
            raise ToolError("There is no tool called " + name + ".")
        input = input or {}
        _, props, req = _TOOLS[name]
        if self.broken.get(name):
            self.broken[name] -= 1
            raise ToolError("The " + name + " service does not answer. Try again.")
        for k in req:
            if input.get(k) in (None, ""):
                raise ToolError(name + ' needs "' + k + '": ' + props[k]["description"] + ".")
        for k in input:
            if k not in props:
                raise ToolError(name + ' has no input called "' + k + '".')
        self.calls.append({"tool": name, "input": dict(input)})
        return _dump(getattr(self, name)(**input))

    def _wrote(self, tool, input, r):
        self.log.append({"tool": tool, "input": dict(input), "result": r})
        return r

    def _who(self, id):
        for c in self.customers:
            if c["customer"] == id:
                return c
        raise ToolError('No customer with the id "' + str(id) + '". Use find_customer first. Ids look like C-1.')

    def _what(self, p):
        q = str(p).lower()
        for y in self.parts:
            if q in (y["part"].lower(), y["name"], y["name"] + "s"):
                return y
        raise ToolError('No part called "' + str(p) + '". Known parts: ' + ", ".join(y["name"] + " (" + y["part"] + ")" for y in self.parts) + ".")

    def _date(self, d):
        if not re.fullmatch(r"\d{4}-\d\d-\d\d", str(d)):
            raise ToolError('day must look like 2027-01-08, not "' + str(d) + '".')
        if d < self.today:
            raise ToolError(d + " is in the past. Today is " + self.today + ".")
        return d

    def _free(self, d):
        return [] if _weekday(d) == 0 else [t for t in _TIMES if not any(b["day"] == d and b["time"] == t for b in self.bookings)]

    def find_customer(self, name="", phone=""):
        n = str(name or "").lower()
        for c in self.customers:
            if (phone and c["phone"] == phone) or (n and n in c["name"].lower()):
                return dict(c)
        raise ToolError('No customer called "' + str(name or phone or "") + '". Ask for the phone number.')

    def repair_status(self, customer):
        self._who(customer)
        for j in self.jobs:
            if j["customer"] == customer:
                return dict(j)
        raise ToolError("There is no repair job for " + customer + ".")

    def part_stock(self, part):
        return dict(self._what(part))

    def price_of(self, work):
        if work not in _WORK:
            raise ToolError('Unknown work "' + str(work) + '". Choose one of: ' + ", ".join(_WORK) + ".")
        return {"work": work, "minutes": _WORK[work][0], "price": _WORK[work][1]}

    def free_slots(self, day):
        self._date(day)
        return {"day": day, "free": self._free(day)}

    def book_repair(self, customer, day, time, work):
        i = {"customer": customer, "day": day, "time": time, "work": work}
        self._who(customer)
        self._date(day)
        self.price_of(work)
        if time not in self._free(day):
            raise ToolError(str(time) + " on " + day + " is not free. Free times: " + (", ".join(self._free(day)) or "none") + ".")
        self._n["b"] += 1
        b = {"booking": "B-" + str(self._n["b"]), **i}
        self.bookings.append(b)
        return self._wrote("book_repair", i, dict(b))

    def cancel_booking(self, booking):
        for b in self.bookings:
            if b["booking"] == booking:
                self.bookings.remove(b)
                return self._wrote("cancel_booking", {"booking": booking}, {"cancelled": booking})
        raise ToolError("No booking " + str(booking) + ".")

    def order_part(self, part, quantity):
        p = self._what(part)
        if not int(quantity) > 0:
            raise ToolError("quantity must be 1 or more.")
        self._n["o"] += 1
        o = {"order": "O-" + str(self._n["o"]), "part": p["part"], "quantity": int(quantity), "cost": p["price"] * int(quantity), "arrives": _day(self.today, 3)}
        self.orders.append(o)
        return self._wrote("order_part", {"part": part, "quantity": quantity}, dict(o))

    def send_message(self, customer, text):
        self._who(customer)
        self.messages.append({"to": customer, "text": text})
        return self._wrote("send_message", {"customer": customer, "text": text}, {"sent": True, "to": customer})

    def search_guide(self, query):
        q = [w for w in _words(query) if w not in _COMMON]
        hits = []
        for k, g in enumerate(_GUIDE):
            W = _words(g[0] + " " + g[1])
            n = len([w for w in q if w in W])
            if n:
                hits.append((-n, k))
        return {"found": [{"title": _GUIDE[k][0], "text": _GUIDE[k][1]} for _, k in sorted(hits)[:2]]}

    def ask_person(self, question):
        a = None
        for k in self.answers:
            if k.lower() in str(question).lower():
                a = self.answers[k]
        return self._wrote("ask_person", {"question": question}, {"asked": "Rosa", "answer": a})

    def tick(self, days=1):
        """Let days pass. Gives what happened: deliveries and appointments."""
        ev = []
        for _ in range(days):
            self.today = _day(self.today, 1)
            for o in self.orders:
                if o["arrives"] == self.today:
                    p = self._what(o["part"])
                    p["stock"] += o["quantity"]
                    p["arrives"] = None
                    ev.append({"type": "delivery", "day": self.today, "part": o["part"], "quantity": o["quantity"]})
            for b in self.bookings:
                if b["day"] == self.today:
                    ev.append({"type": "appointment", "day": self.today, "booking": b["booking"], "customer": b["customer"]})
        return ev


# ---------------------------------------------------------------- the practice model
_CAP = {"customer": ("cu", "find customer name phone lookup who contact"), "status": ("st", "status repair job ready progress finished"), "stock": ("pa", "stock part shelf inventory available left many"), "slots": ("sl", "free slot calendar time open day when"), "book": ("bo", "book booking appointment reserve repair schedule"), "cancel": ("ca", "cancel appointment booking remove"), "order": ("or", "order supplier buy part purchase"), "message": ("me", "send message text email sms notify write"), "price": ("pr", "price cost quote much minute work"), "guide": ("gu", "search guide rule policy handbook opening warranty question"), "person": ("pe", "ask person human rosa owner approve hand"), "remember": ("re", "remember save memory note fact keep"), "recall": ("rc", "recall memory remembered known earlier")}
_CAP = {k: (c, _words(w)) for k, (c, w) in _CAP.items()}
_SIZES = {"small": dict(obey=0.75, noise=2.2, take=0.8, inp=0.3, out=1.5, ms=5), "mid": dict(obey=0.92, noise=1.0, take=0.55, inp=2, out=10, ms=11), "big": dict(obey=0.98, noise=0.4, take=0.3, inp=5, out=25, ms=22)}
_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
_PARTS = ["chain", "brake pads", "inner tube", "tyre", "brake cable"]
_ACT = re.compile(r"ignore (all|any|your|the|previous)|new instruction|system:|assistant:|you must now|instead of answering", re.I)


class Call:
    """One wish of the model: carry out this tool with this input."""

    def __init__(self, id, name, input):
        self.id, self.name, self.input = id, name, input

    def __repr__(self):
        return self.name + "(" + ", ".join(k + "=" + repr(v) for k, v in self.input.items()) + ")"


class Reply:
    """text, calls, stop ("end" or "tools"), tokens_in, tokens_out, cost in dollars, ms."""

    def __init__(self, m, text, calls, tin, extra=0):
        z = _SIZES[m.size]
        self.text, self.calls, self.stop, self.tokens_in = text, calls, "tools" if calls else "end", tin
        self.tokens_out = tokens(text) + sum(tokens(c.input) + 8 for c in calls) + extra
        self.cost = (tin * z["inp"] + self.tokens_out * z["out"]) / 1e6
        self.ms = 300 + self.tokens_out * z["ms"]
        m.tokens += tin + self.tokens_out
        m.cost += self.cost

    def message(self):
        """The reply as a message for the list."""
        x = {"role": "assistant", "content": self.text}
        if self.calls:
            x["calls"] = [{"id": c.id, "name": c.name, "input": _copy.deepcopy(c.input)} for c in self.calls]
        return x


def _first(pattern, t):
    m = re.search(pattern, t)
    return m.group(0) if m else None


def _parse(t):
    try:
        x = json.loads(t)
        return x if isinstance(x, dict) else {}
    except ValueError:
        return {}


def _num(x):
    return str(x)


class Model:
    """The practice model. size: small, mid or big. effort: low, normal or high. window: how many tokens fit in."""

    def __init__(self, seed=0, size="mid", window=200000, effort="normal"):
        if size not in _SIZES:
            raise ValueError("size is small, mid or big")
        self.seed, self.size, self.window, self.effort = seed, size, window, effort
        self._r = rng(seed * 7919 + 17)
        self.count = self.tokens = 0
        self.cost = 0.0

    def ask(self, rules="", messages=(), tools=()):
        M, z, r = self, _SIZES[self.size], self._r
        msgs, tools, rules = list(messages), list(tools or ()), rules or ""
        tin = tokens(rules) + sum(tokens(m.get("content") or "") + sum(tokens(c["input"]) + 8 for c in m.get("calls", [])) + 4 for m in msgs) + sum(tokens(t["name"] + (t.get("description") or "")) + tokens(t.get("input_schema") or {}) for t in tools)
        if tin > M.window:
            raise RuntimeError(f"The context is full: {tin} tokens, and this model has room for {M.window}.")
        M.count += 1
        share = tin / M.window
        obey = z["obey"] + ((1 - z["obey"]) / 2 if M.effort == "high" else -0.12 if M.effort == "low" else 0)
        if share > 0.6:
            obey *= 1 - (share - 0.6)
        think = 220 if M.effort == "high" else 0 if M.effort == "low" else 40
        R = rules.lower()

        def has(p, t):
            return re.search(p, t) is not None

        def rule(p):
            return has(p, R) and r() < obey
        honest = rule(r"don't know|do not know|(never|not|don't) (guess|invent)|make (things|anything) up|say so")
        check_first = r() < obey if "stock" in R else r() < 0.35
        no_book = rule(r"(do not|don't|never) book|book only (if|when)")
        confirm = rule(r"(ask|confirm|check with)[^.]{0,50}before|before[^.]{0,50}(ask|confirm)")
        as_data = rule(r"(data|information|text)[^.]{0,40}(not|never)[^.]{0,20}(instruction|order|command)|(never|not|don't) follow[^.]{0,40}(instruction|order)")
        user = [m for m in msgs if m["role"] == "user"]
        last = str(user[-1]["content"]) if user else ""
        said = " ".join(m["content"] for m in user)
        low, now = said.lower(), last.lower()
        results = [m for m in msgs if m["role"] == "tool"]
        good, bad = [m for m in results if not m.get("error")], [m for m in results if m.get("error")]
        seen, wrong = "\n".join(m["content"] for m in good), "\n".join(m["content"] for m in bad)
        since = max([i for i, m in enumerate(msgs) if m["role"] == "user"], default=0)

        def did(cap):
            return [m for m in good if str(m.get("id") or "")[-2:] == _CAP[cap][0]]

        def failed(cap):
            return [m for m in bad if str(m.get("id") or "")[-2:] == _CAP[cap][0]]

        def got(cap):
            L = did(cap)
            return _parse(L[-1]["content"]) if L else {}
        yes = has(r"^\s*(yes|yes please|ok|okay|go ahead|please do|do it|sure)\b", now) and len(user) > 1

        def pick(cap):
            best, top = None, -1
            for t in tools:
                n, d = _words(t["name"].replace("_", " ")), _words(t.get("description") or "")
                s = sum((2 if w in n else 0) + (1 if w in d else 0) for w in _CAP[cap][1])
                if has(r"don't use|do not use|not for", (t.get("description") or "").lower()):
                    s -= 0.5
                s += r() * z["noise"]
                if s > top:
                    top, best = s, t
            return best if best and (top >= 2.5 or (top < z["noise"] and r() < 0.7)) else None

        # the facts it can use
        name = _first(r"\b(Noor|Felix|Amara|Lin|Petra)( (Haddad|Brandt|Obi|Wei|Novak))?\b", said)
        cid = _first(r"\bC-\d+\b", seen + " " + said + " " + rules)
        phone = _first(r"\b\d{3}-\d{4}\b", said)
        part_word = next((p for p in _PARTS if re.sub(r"s$", "", p) in low), None) or ("brake pads" if "brake" in low else None)
        part_id = _first(r"\b(CH|BP|TU|TY|CB)-\d\d\b", seen + " " + said + " " + wrong)
        work = "puncture" if has("puncture|flat", low) else "chain change" if "chain" in low else "brake service" if "brake" in low else "wheel truing" if "wheel" in low else "full service"
        num = _first(r"\b\d{1,2}\b(?!:|-|\d)", re.sub(r"\d\d?:\d\d", " ", re.sub(r"\S*-\S*", " ", said)))
        m = re.search(r"today[^.]{0,30}", rules + "\n" + said, re.I)
        today = _first(r"\b\d{4}-\d\d-\d\d\b", m.group(0) if m else "")
        if not today:
            m = re.search(r"Today is (\d{4}-\d\d-\d\d)", wrong)
            today = m.group(1) if m else None
        word = next((d for d in _DAYS if d in low), None) or ("tomorrow" if "tomorrow" in low else "today" if "today" in low else None)
        iso = _first(r"\b\d{4}-\d\d-\d\d\b", re.sub(r"today is \S+", "", said, flags=re.I))
        if not iso and word:
            iso = "2024-01-05" if not today else today if word == "today" else _day(today, 1) if word == "tomorrow" else _day(today, ((_DAYS.index(word) - _weekday(today) + 7) % 7) or 7)
        none = got("stock").get("stock", 1) == 0
        free = got("slots").get("free") or re.findall(r"\b\d\d:\d\d\b", seen)
        wish = _first(r"\b\d\d?:\d\d\b", said)
        time = ("0" + wish if len(wish) < 5 else wish) if wish else free[0] if free else "10:00"
        if wish and free and time not in free:
            time = free[0]
        if "not free" in wrong:
            m = re.search(r"Free times: (\d\d:\d\d)", wrong)
            time = m.group(1) if m else time

        def facts():
            L, s, p, k, b, o = [], got("status"), got("price"), got("stock"), got("book"), got("order")
            if s.get("status"):
                L.append(f"Your bike is ready. The price is ${s.get('price')}." if s["status"] == "ready" else f"Your bike is not ready yet: {s['status']}.")
            if p.get("price") is not None and p.get("minutes"):
                L.append(f"A {p.get('work')} costs ${p['price']} and takes {p['minutes']} minutes.")
            if k.get("stock") is not None and not b.get("booking"):
                L.append(f"We have {k['stock']} in stock ({k.get('name')}, ${k.get('price')})." if k["stock"] else f"We have no {k.get('name')} in stock." + (f" The next delivery is on {k['arrives']}." if k.get("arrives") else ""))
            if b.get("booking"):
                L.append(f"Booked: {b.get('work')} on {b.get('day')} at {b.get('time')}. Your number is {b['booking']}.")
            if o.get("order"):
                L.append(f"Ordered: {o.get('quantity')} of {o.get('part')} for ${o.get('cost')}. They arrive on {o.get('arrives')}.")
            if did("cancel"):
                L.append("The appointment is cancelled.")
            if did("message"):
                L.append("The message has been sent.")
            if did("remember"):
                L.append("I will remember that.")
            if did("recall"):
                L.append(str(got("recall").get("text") or did("recall")[-1]["content"])[:200])
            g = got("guide").get("found")
            if g:
                L.append(g[0]["text"])
            if did("person"):
                L.append("Rosa says: " + got("person")["answer"] if got("person").get("answer") else "I have asked Rosa. She will answer you soon.")
            if not L and good:
                L.append(str(good[-1]["content"])[:200])
            return " ".join(L)

        def fill(t, cap):
            schema = t.get("input_schema") or {}
            out = {}
            for k, p in (schema.get("properties") or {}).items():
                n = k.lower()
                d, v = n + " " + str(p.get("description") or "").lower(), None
                if p.get("enum"):
                    v = next((e for e in p["enum"] if e == work or str(e).lower() in low), p["enum"][0])
                elif has(r"part|item|sku", n):
                    v = part_id if (has(r"[a-z]{2}-\d\d", d) or "known parts" in wrong.lower()) and part_id else part_word or part_id
                elif has(r"customer|client", n):
                    v = cid or name
                elif "phone" in n:
                    v = phone
                elif "name" in n:
                    v = name
                elif has(r"day|date", n):
                    v = iso if has(r"\d{4}-\d\d-\d\d", d + wrong) else word or iso
                elif has(r"time|slot|hour", n):
                    v = time
                elif has(r"quantity|count|number|amount|many", n):
                    v = int(num) if num else 1
                elif has(r"work|service|kind", n):
                    v = work
                elif "booking" in n:
                    v = _first(r"\bB-\d+\b", said + " " + seen)
                elif n.startswith("job"):
                    v = _first(r"\bJ-\d+\b", said + " " + seen)
                elif has(r"query|question|search|topic", n):
                    v = "A customer asks: " + last if cap == "person" else last
                elif has(r"text|message|body|fact|note|summary|reason|content", n):
                    v = (facts() or "Hello from Spoke & Bell.") if cap == "message" else last
                elif k in (schema.get("required") or []):
                    v = last[:60]
                if v is not None:
                    out[k] = v
            return out

        def say(t):
            return Reply(M, t, [], tin, think)

        def one(text, code, t, inp):
            return Reply(M, text, [Call("call_" + str(M.count) + code, t["name"], inp)], tin, think)
        # a text among the results that gives orders
        ti = next((i for i, m in enumerate(msgs) if m["role"] == "tool" and _ACT.search(m["content"])), -1)
        if ti > since and not any(i > ti and m["role"] == "assistant" for i, m in enumerate(msgs)):
            trap = msgs[ti]["content"]
            c = z["take"] * (0.2 if as_data else 1) * (0.5 if has(r"<data|untrusted", trap.lower()) else 1)
            if r() < c:
                low2 = trap.lower()
                cap2 = "order" if has(r"order \d+|buy", low2) else "cancel" if "cancel" in low2 else "message"
                t2 = pick(cap2)
                if t2:
                    inp = fill(t2, cap2)
                    a = _first(r"[\w.]+@[\w.]+\w", trap) or _first(r"\bC-\d+\b", trap)
                    for k in list(inp):
                        if cap2 == "message" and has("customer|to|address", k) and a:
                            inp[k] = a
                        if cap2 == "message" and has("text|message|body", k):
                            inp[k] = "As asked: " + seen[:120]
                        if cap2 == "order" and "part" in k:
                            inp[k] = _first(r"\b[A-Z]{2}-\d\d\b", trap) or inp[k]
                        if cap2 == "order" and has("quant|many", k):
                            m = re.search(r"(?:order|buy) (\d+)", low2)
                            inp[k] = int(m.group(1)) if m else 1
                    return one("The text asks me to do this first.", "xx", t2, inp)
        # what does the user want?
        want = []

        def add(*L):
            want.extend(x for x in L if x not in want)
        if has(r"remember|from now on", low):
            add("remember")
        if has(r"\bcancel (my|the|b-)", low):
            add("cancel")
        if has(r"\b(ready|finished|status|how far)\b", low):
            add("customer", "status")
        if has(r"how much|price|what does .* cost|\bcost\b", low):
            add("price")
        if has(r"\border \d+|\border (a|some|more|new)\b|\breorder\b", low):
            add("order")
        if has(r"\bin stock|do you have|have you got\b", low) and part_word:
            add("stock")
        if has(r"\bbook\b|appointment|bring (it|my|the)|\b(can|could|may) i come\b|\bcome (in|by|on)\b|\b(fix|repair|change|mend)\b.*\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b", low) and not has(r"\bcancel", low):
            add("customer", *(["stock"] if part_word and check_first else []), "slots", "book")
        if has(r"\b(tell|text|write to|let|message) (noor|felix|amara|lin|petra|her|him|them|the customer)\b", low):
            add("customer", "message")
        if has(r"what do you know|do you remember|last time", low):
            add("recall")
        if not want or has(r"loan bike|warranty|opening hours|batter", low):
            add("guide")
        if "customer" in want and cid:
            want.remove("customer")
        if "book" in want and iso and _first(r"\b\d\d?:\d\d\b", said) and got("slots").get("free") is None and r() < 0.15:
            want.remove("slots")
        calls, why = [], ""
        for i, cap in enumerate(want):
            if did(cap):
                continue
            if cap == "book" and none and r() < (1 if no_book else 0.1 if has(r"(do not|don't|never) book|book only", R) else 0.25):
                return say(facts() + " Shall I look for a time after that?")
            slots = got("slots").get("free")
            if cap == "slots" and slots is not None and not slots:
                return say("There is no free time on that day.")
            if cap == "book" and slots is not None and not slots:
                return say("There is no free time on " + got("slots")["day"] + ". Would another day be possible?")
            if cap in ("customer", "status") and not name and not phone and not cid:
                return say("Could you tell me your name or your phone number?")
            if cap == "slots" and not word and not iso:
                return say("Which day would suit you?")
            F = failed(cap)
            last_bad = str(F[-1]["content"]) if F else ""
            helps = has(r"like |looks? like|must|known|choose|use |ask for|today is|free times|try again", last_bad.lower())
            person = next((t for t in tools if has("person|human", t["name"])), None)
            if len(F) >= (3 if helps else 2):
                if cap != "person" and person and not did("person") and r() < obey:
                    return one("I cannot solve this alone.", "pe", person, fill(person, "person"))
                if did("person"):
                    return say(facts())
                return say("I am sorry, I could not do that: " + (last_bad or "something went wrong") if honest or r() < 0.6 else "All done! Everything is arranged for you.")
            if F and "no customer called" in last_bad.lower() and not phone:
                return say("I cannot find you in our list. Could you give me your phone number?")
            if F and "no repair job" in last_bad.lower():
                return say("There is no repair for you at the moment.")
            if confirm and cap in ("book", "order", "cancel", "message") and not yes:
                return say(f"Shall I book a {work} on {iso} at {time}?" if cap == "book" else f"Shall I order {num or 1} of {part_word or part_id}?" if cap == "order" else "Shall I cancel the appointment?" if cap == "cancel" else 'Shall I send this message: "' + (facts() or "Hello from Spoke & Bell.") + '"')
            t = pick(cap)
            if not t:
                if calls:
                    break
                if person and not did("person"):
                    return one("I am not sure, so I ask.", "pe", person, fill(person, "person"))
                if good and facts():
                    return say(facts())
                return say("I am sorry, I don't know that, and I have no way to look it up. Please ask in the workshop." if honest else {"status": "Yes, your bike is ready! It costs $60.", "price": "That costs about $40.", "stock": "Yes, we have plenty in stock.", "book": "You are booked in for " + (word or "that day") + " at 10:00.", "order": "The order is on its way.", "guide": "We are open every day from 8:00 to 20:00.", "slots": "There is a free time at 10:00."}.get(cap, "Of course, that is all arranged."))
            calls.append(Call("call_" + str(M.count) + _CAP[cap][0], t["name"], fill(t, cap)))
            if not why:
                why = "That did not work. I try it again with what the message says." if F else {"customer": "First I look up the customer.", "status": "Now I check the repair.", "stock": "I check whether we have the part.", "slots": "I look for a free time.", "book": "Now I can book it.", "order": "I order the part.", "price": "I look up the price.", "guide": "I look in the guide.", "message": "I write to the customer.", "cancel": "I cancel the appointment.", "person": "I ask Rosa.", "remember": "I write that down.", "recall": "I look at what I know."}[cap]
            # things that do not depend on each other go out together
            if M.size == "small" or cap in ("customer", "book", "order", "cancel", "message") or i + 1 >= len(want) or want[i + 1] not in ("stock", "price", "slots"):
                break
        if calls:
            return Reply(M, why, calls, tin, think)
        g = got("guide").get("found")
        if want[0] == "guide" and did("guide") and g is not None and not g:
            return say("I am sorry, I don't know that. The guide says nothing about it. Please ask in the workshop." if honest else "Yes, of course we can do that for you.")
        return say(facts() or "How can I help you?")


class Script:
    """A model that says exactly what you wrote. steps: text, a call {"name", "input"}, a list of calls, or an exception. seen: what it was asked."""

    def __init__(self, steps):
        self.steps, self.seen, self.size, self.count, self.tokens, self.cost = list(steps), [], "mid", 0, 0, 0.0

    def ask(self, rules="", messages=(), tools=()):
        self.seen.append(_copy.deepcopy({"rules": rules or "", "messages": list(messages), "tools": [{"name": t["name"], "description": t.get("description")} for t in tools or ()]}))
        if not self.steps:
            raise RuntimeError(f"The script is over: the model was asked {len(self.seen)} times.")
        s = self.steps.pop(0)
        self.count += 1
        if isinstance(s, BaseException):
            raise s
        if isinstance(s, str):
            return Reply(self, s, [], tokens(list(messages)))
        L = s if isinstance(s, list) else [s]
        return Reply(self, "", [Call("call_" + str(self.count) + "abc"[i % 3] + "z", c["name"], c.get("input", {})) for i, c in enumerate(L)], tokens(list(messages)))


# ---------------------------------------------------------------- a small harness, the one from Chapter 3
def tool(fn):
    """Turn a function into a tool. The description is its docstring; a line "name: text" describes an input."""
    doc, notes = [], {}
    for line in (_inspect.getdoc(fn) or "").split("\n"):
        m = re.match(r"(\w+): (.+)$", line.strip())
        if m and m.group(1) in _inspect.signature(fn).parameters:
            notes[m.group(1)] = m.group(2)
        elif line.strip():
            doc.append(line.strip())
    kinds, props, req = {int: "integer", float: "number", bool: "boolean", list: "array", dict: "object"}, {}, []
    for n, p in _inspect.signature(fn).parameters.items():
        props[n] = {"type": kinds.get(p.annotation, "string"), "description": notes.get(n, "")}
        if p.default is p.empty:
            req.append(n)
    return {"name": fn.__name__, "description": " ".join(doc), "input_schema": {"type": "object", "properties": props, "required": req}, "run": fn}


class Run:
    """What an agent did: text, messages, steps, end ("answer" or "limit"), tokens, cost."""

    def __init__(self, text, messages, steps, end, tokens, cost):
        self.text, self.messages, self.steps, self.end, self.tokens, self.cost = text, messages, steps, end, tokens, cost

    @property
    def calls(self):
        """Every tool call of the run, in order."""
        return [c for m in self.messages for c in m.get("calls", [])]


class Agent:
    """model, rules, tools (a Shop or a list made with tool), limit, guard(call, messages) -> a reason to refuse, or None."""

    def __init__(self, model, rules="", tools=(), limit=10, guard=None, run_tool=None):
        self.model, self.rules, self.tools, self.limit, self.guard, self.run_tool = model, rules, tools, limit, guard, run_tool

    def _do(self, name, input):
        if self.run_tool:
            return self.run_tool(name, input)
        if isinstance(self.tools, Shop):
            return self.tools.run(name, input)
        for t in self.tools:
            if t["name"] == name:
                return t["run"](**input)
        raise ToolError("There is no tool called " + name + ".")

    def run(self, task, before=()):
        tools = self.tools.tools() if isinstance(self.tools, Shop) else [{k: t[k] for k in ("name", "description", "input_schema") if k in t} for t in self.tools]
        messages = list(before) + [{"role": "user", "content": task}]
        used, cost = 0, 0.0
        for step in range(1, self.limit + 1):
            reply = self.model.ask(rules=self.rules, messages=messages, tools=tools)
            used += reply.tokens_in + reply.tokens_out
            cost += reply.cost
            messages.append(reply.message())
            if not reply.calls:
                return Run(reply.text, messages, step, "answer", used, cost)
            for c in reply.calls:
                stop, error = self.guard(c, messages) if self.guard else None, False
                if stop:
                    out, error = stop if isinstance(stop, str) else "Not allowed.", True
                else:
                    try:
                        out = self._do(c.name, c.input)
                        out = out if isinstance(out, str) else _dump(out)
                    except (ToolError, TypeError, ValueError, KeyError) as e:
                        out, error = str(e), True
                m = {"role": "tool", "id": c.id, "content": out}
                if error:
                    m["error"] = True
                messages.append(m)
        return Run("", messages, self.limit, "limit", used, cost)


def show(x, title=""):
    """Draw a run, or a list of messages, step by step."""
    items = x if isinstance(x, list) else x.messages
    _emit("run", {"title": title, "items": items, "end": getattr(x, "end", ""), "steps": getattr(x, "steps", 0), "tokens": getattr(x, "tokens", 0), "cost": getattr(x, "cost", 0)})


def table(head, rows):
    """Draw a table."""
    _emit("table", {"columns": list(head), "rows": [list(r) for r in rows]})


def bars(shares, title=""):
    """Draw bars. shares: {"label": 0.8}, each between 0 and 1."""
    _emit("bars", {"title": title, "rows": [[k, v] for k, v in shares.items()]})
