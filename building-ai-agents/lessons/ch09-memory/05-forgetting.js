window.LESSONS.push({
  id: 'forgetting',
  title: 'Forgetting',
  summary: 'Expiry, deletion, and showing what is stored.',
  sections: [
    {
      heading: 'Forgetting is a feature',
      html: `
<p>Three reasons to delete:</p>
<ul><li><b>It's no longer true.</b> "Away until 2 January"</li><li><b>Nobody needs it.</b> Not used once in two years</li><li><b>Somebody wants it gone.</b> Then it's not a matter of taste, but often of law: in the EU, people can ask to see and to delete what's stored about them</li></ul>
<p>An agent that remembers everything becomes slower, more expensive, and a little creepy.</p>
`
    },
    {
      heading: '"Delete" means everywhere',
      html: `
<p>This is where it gets uncomfortable. "Please forget my address." Where is it?</p>
<ol><li>In the memory. Easy</li><li>In the <b>search index</b> built from the memory</li><li>In the <b>records</b> of old runs</li><li>In <b>summaries</b> that contain it</li><li>In <b>backups</b></li><li>Perhaps with your <b>provider</b>, for a few weeks</li></ol>
<p>You need a list of these places <b>before</b> the first person asks. For records, a common way is: delete them after a fixed time anyway, for example after 90 days. Then nobody has to search.</p>
<p>The check at the end is the most important part. Without it, you'd have told Noor in all honesty that everything's gone.</p>
`,
      examples: [
        { caption: 'Delete, and check that it\'s gone', code: `STORES = {
    "memory": [{"about": "C-1", "text": "Lives at 12 Mill Lane."}, {"about": "C-2", "text": "Races on Sundays."}],
    "index": {"mill lane": "C-1", "races": "C-2"},
    "summaries": [{"about": "C-1", "text": "Noor asked for a delivery to 12 Mill Lane."}],
}

def forget(who):
    STORES["memory"] = [m for m in STORES["memory"] if m["about"] != who]
    STORES["index"] = {k: v for k, v in STORES["index"].items() if v != who}
    # the summaries were forgotten here

def left_over(*words):
    return [name for name, content in STORES.items() if any(w.lower() in str(content).lower() for w in words)]

forget("C-1")
print("still found in:", left_over("Mill Lane", "C-1") or "nowhere")` }
      ],
      tip: 'Show people what\'s stored, in plain words, with a button to delete each line. That creates more trust than any page of legal text, and people correct wrong facts for you, free of charge.'
    }
  ],
  exercises: [
    {
      id: 'forgetting-1',
      title: 'Tidy up every night',
      instructions: `<p>Write <code>sweep(memory, today, unused_days=365)</code>. Every entry has <code>until</code> (or <code>None</code>), <code>used</code> (date it was last used) and <code>pinned</code> (<code>True</code>: the person has asked for it to be kept). Give back <code>(kept, removed)</code>, two lists. Remove an entry if</p>
<ul><li><code>until</code> is before <code>today</code>, <b>even if</b> it's pinned</li><li>or it hasn't been used for more than <code>unused_days</code> days and isn't pinned</li></ul>`,
      starter: `from datetime import date

def sweep(memory, today, unused_days=365):
    return memory, []

print(sweep([{"fact": "Away", "until": "2027-01-02", "used": "2026-12-30", "pinned": False}], "2027-01-04"))
`,
      hint: 'Write a small function <code>old(entry)</code> that gives <code>True</code> or <code>False</code>, and then sort the entries into two lists.',
      solution: `from datetime import date

def sweep(memory, today, unused_days=365):
    def old(e):
        if e["until"] and e["until"] < today:
            return True
        idle = (date.fromisoformat(today) - date.fromisoformat(e["used"])).days
        return idle > unused_days and not e["pinned"]

    return [e for e in memory if not old(e)], [e for e in memory if old(e)]

print(sweep([{"fact": "Away", "until": "2027-01-02", "used": "2026-12-30", "pinned": False}], "2027-01-04"))
`,
      tests: `E = lambda **k: {**{"fact": "x", "until": None, "used": "2026-12-30", "pinned": False}, **k}
G = lambda e: len(sweep([e], "2027-01-04")[0])
test("In use: stays", lambda: assert_equal(G(E()), 1))
test("Expired: goes, even if pinned", lambda: assert_equal((G(E(until="2027-01-02")), G(E(until="2027-01-02", pinned=True))), (0, 0)))
test("It's still valid today", lambda: assert_equal(G(E(until="2027-01-04")), 1))
test("Unused for two years", lambda: assert_equal((G(E(used="2025-01-01")), G(E(used="2025-01-01", pinned=True))), (0, 1)))
test("What's removed is given back", lambda: assert_equal(len(sweep([E(), E(until="2020-01-01")], "2027-01-04")[1]), 1))
`
    }
  ],
  quiz: [
    { q: '"Please forget my address." Where do you have to look?', options: ['Only in the memory', 'In the memory, index, summaries, records, backups, and at the provider', 'Nowhere, the model forgets by itself'], answer: 1, explain: 'Make the list before somebody asks.' },
    { q: 'Why delete records after a fixed time?', options: ['Then most of it disappears by itself, and nobody has to search', 'Because the database gets too slow if records from several years are in it', 'So that nobody finds mistakes'], answer: 0, explain: '90 days is enough for most faults.' },
    { q: 'What\'s good about showing people what\'s stored?', options: ['It looks modern, and most of the other firms have a page like that by now', 'It saves tokens', 'It creates trust, and wrong facts get corrected'], answer: 2, explain: 'The person knows best.' }
  ],
  project:
  {
    id: 'forgetting-p',
    title: 'Your list of places',
    instructions: `<p>A few words for each question are enough.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Where could a person\'s data be in your agent? List all the places', placeholder: '...', rows: 4 }, { label: '2. How do you delete in each of them?', placeholder: '...', rows: 4 }, { label: '3. After how long does what disappear by itself?', placeholder: '...', rows: 4 }, { label: '4. The page "What do you know about me?": what\'s on it?', placeholder: '...', rows: 4 }],
    checklist: ['Records and backups are on the list', 'I have a check for whether it\'s really gone'],
    model: `<p><b>1:</b> memory, records of the runs, the mail inbox, the weekly backup, the provider.</p>
<p><b>2:</b> memory: a button. Records: search by plot. Mail: by hand. Backup: is overwritten after five weeks. Provider: 30 days, says the contract.</p>
<p><b>3:</b> records after 90 days.</p>
<p><b>4:</b> plot, greenhouse, "wants mail instead of calls", each with a date and a cross to delete it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
