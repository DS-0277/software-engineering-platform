window.LESSONS.push({
  id: 'pathlib',
  title: 'pathlib & the File System',
  summary: 'Work with whole folders: build and take apart paths, find files with glob and rglob, walk a tree, move and copy with shutil, and write files safely.',
  sections: [
    {
      heading: 'Paths are objects',
      html: `
        <p>In the files lesson you used <code>Path</code> to open single files. This lesson works with <b>folders full of files</b>, which is what real scripts do: organise downloads, find large files, back up a project.</p>
        <p>A <code>Path</code> is an object with handy parts. The <code>/</code> operator joins paths, so you never glue strings with slashes (which breaks on Windows).</p>`,
      examples: [
        {
          code: py`from pathlib import Path

p = Path("photos") / "2024" / "beach.final.jpg"
print(p)
print("name:  ", p.name)
print("stem:  ", p.stem)
print("suffix:", p.suffix, p.suffixes)
print("parent:", p.parent)
print("parts: ", p.parts)
print(p.with_suffix(".png"), p.with_name("sunset.jpg"))`
        }
      ]
    },
    {
      heading: 'Looking inside folders',
      html: `
        <ul>
          <li><code>folder.iterdir()</code>: everything directly inside.</li>
          <li><code>folder.glob("*.txt")</code>: matching names directly inside.</li>
          <li><code>folder.rglob("*.txt")</code> (or <code>glob("**/*.txt")</code>): matching names at <b>any depth</b>.</li>
          <li><code>p.is_file()</code>, <code>p.is_dir()</code>, <code>p.exists()</code>, <code>p.stat().st_size</code>.</li>
        </ul>
        <p>The order of results is not guaranteed, so wrap them in <code>sorted()</code> when the order matters.</p>`,
      examples: [
        {
          files: { 'project/README.md': '# Demo\n', 'project/src/app.py': 'print("hi")\n', 'project/src/utils.py': 'X = 1\n', 'project/tests/test_app.py': 'def test(): pass\n', 'project/notes.txt': 'todo: everything\n' },
          code: py`from pathlib import Path

root = Path("project")
print("inside:", sorted(p.name for p in root.iterdir()))
print("top-level .txt:", sorted(str(p) for p in root.glob("*.txt")))
print("all .py:", sorted(str(p) for p in root.rglob("*.py")))

for p in sorted(root.rglob("*")):
    kind = "DIR " if p.is_dir() else f"{p.stat().st_size:3} B"
    print(kind, p.relative_to(root))`
        }
      ]
    },
    {
      heading: 'Walking a tree',
      html: `
        <p><code>Path.walk()</code> (Python 3.12+) and the older <code>os.walk()</code> visit every folder once, giving you the folder, its sub-folder names and its file names. It is the classic way to total sizes or print a tree. Recursion over <code>iterdir()</code> works too, and is a nice fit when you want to draw the tree.</p>`,
      examples: [
        {
          files: { 'site/index.html': '<h1>Hi</h1>', 'site/css/main.css': 'body{}', 'site/img/logo.svg': '<svg/>', 'site/img/icons/x.svg': '<svg/>' },
          code: py`from pathlib import Path

def tree(folder, indent=""):
    entries = sorted(folder.iterdir(), key=lambda p: (p.is_file(), p.name))
    for i, p in enumerate(entries):
        last = i == len(entries) - 1
        print(indent + ("└── " if last else "├── ") + p.name + ("/" if p.is_dir() else ""))
        if p.is_dir():
            tree(p, indent + ("    " if last else "│   "))

print("site/")
tree(Path("site"))

for folder, dirs, files in Path("site").walk():
    print(folder, "has", len(files), "files")`
        }
      ]
    },
    {
      heading: 'Creating, moving and deleting',
      html: `
        <table class="tbl">
          <tr><th>Task</th><th>Code</th></tr>
          <tr><td>Make a folder (and parents)</td><td><code>p.mkdir(parents=True, exist_ok=True)</code></td></tr>
          <tr><td>Rename or move</td><td><code>p.rename(new_path)</code> or <code>shutil.move(src, dst)</code></td></tr>
          <tr><td>Copy a file / a folder</td><td><code>shutil.copy2(src, dst)</code> / <code>shutil.copytree(src, dst)</code></td></tr>
          <tr><td>Delete a file / empty folder</td><td><code>p.unlink()</code> / <code>p.rmdir()</code></td></tr>
          <tr><td>Delete a folder and everything in it</td><td><code>shutil.rmtree(p)</code> (careful!)</td></tr>
        </table>`,
      examples: [
        {
          files: { 'downloads/report.pdf': 'pdf', 'downloads/photo.jpg': 'jpg', 'downloads/song.mp3': 'mp3', 'downloads/notes.txt': 'txt', 'downloads/scan.PDF': 'pdf' },
          code: py`from pathlib import Path
import shutil

KINDS = {".pdf": "documents", ".txt": "documents", ".jpg": "images", ".mp3": "music"}
down = Path("downloads")
for f in sorted(down.iterdir()):
    folder = down / KINDS.get(f.suffix.lower(), "other")
    folder.mkdir(exist_ok=True)
    shutil.move(f, folder / f.name)

for p in sorted(down.rglob("*")):
    if p.is_file():
        print(p.relative_to(down))`
        }
      ],
      tip: 'Before a script moves or deletes many files, run it in a "dry run" mode that only prints what it would do.'
    },
    {
      heading: 'Writing files safely',
      html: `
        <p>If a program crashes halfway through writing a file, the file is left half-written and the old content is gone. The safe pattern is: write to a <b>temporary file</b> next to it, then <b>replace</b> the original in one step. <code>Path.replace()</code> is atomic on the same disk: readers see either the old file or the new one, never a broken mix.</p>`,
      examples: [
        {
          code: py`from pathlib import Path
import json

def save_json(path, data):
    path = Path(path)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
    tmp.replace(path)          # atomic swap

save_json("settings.json", {"theme": "dark", "volume": 7})
print(Path("settings.json").read_text())
print(sorted(p.name for p in Path(".").iterdir()))`
        }
      ]
    }
  ],
  mistakes: [
    'Joining paths with <code>+ "/" +</code>. Use <code>/</code> on Path objects.',
    'Assuming glob results come back sorted.',
    'Running <code>shutil.rmtree</code> on a path built from user input without checking it.',
    'Overwriting an important file directly instead of writing a temp file and replacing.'
  ],
  recap: [
    'Path parts: <code>name</code>, <code>stem</code>, <code>suffix</code>, <code>parent</code>, <code>parts</code>.',
    '<code>iterdir</code>, <code>glob</code>, <code>rglob</code> and <code>walk</code> explore folders.',
    '<code>mkdir(parents=True, exist_ok=True)</code>, <code>rename</code>, <code>shutil.move/copy2/copytree/rmtree</code>.',
    'Write to a temp file, then <code>replace()</code>, for crash-safe saves.'
  ],
  exercises: [
    {
      id: 'pl-sizes',
      title: 'Size by extension',
      instructions: `<p>Finish <code>size_by_ext(folder)</code>: walk <code>folder</code> at any depth and return a dict from lower-case extension (like <code>".py"</code>, or <code>""</code> for no extension) to the total size in bytes of those files.</p>`,
      files: { 'proj/a.py': '12345', 'proj/sub/b.PY': '123', 'proj/sub/deep/c.txt': '1234567', 'proj/Makefile': 'ab' },
      starter: py`from pathlib import Path

def size_by_ext(folder):
    return {}

print(size_by_ext("proj"))`,
      hint: 'for p in Path(folder).rglob("*"): if p.is_file(): ext = p.suffix.lower(); totals[ext] = totals.get(ext, 0) + p.stat().st_size',
      solution: py`from pathlib import Path

def size_by_ext(folder):
    totals = {}
    for p in Path(folder).rglob("*"):
        if p.is_file():
            ext = p.suffix.lower()
            totals[ext] = totals.get(ext, 0) + p.stat().st_size
    return totals

print(size_by_ext("proj"))`,
      tests: py`
test('totals', lambda: assert_equal(size_by_ext("proj"), {".py": 8, ".txt": 7, "": 2}))
`
    },
    {
      id: 'pl-find',
      title: 'Find files containing a word',
      instructions: `<p>Finish <code>find(folder, word)</code>: return a sorted list of paths (as strings with forward slashes, relative to <code>folder</code>) of all <code>.txt</code> and <code>.md</code> files, at any depth, whose text contains <code>word</code> (case-insensitive).</p>`,
      files: { 'docs/intro.md': 'Welcome to Python', 'docs/guide/setup.txt': 'Install python first', 'docs/guide/faq.md': 'Questions', 'docs/code.py': 'python = 1', 'docs/old/notes.txt': 'PYTHON 2 is gone' },
      starter: py`from pathlib import Path

def find(folder, word):
    return []

print(find("docs", "python"))`,
      hint: 'Loop over rglob("*"), keep p.suffix in (".txt", ".md"), check word.lower() in p.read_text().lower(), and collect p.relative_to(folder).as_posix().',
      solution: py`from pathlib import Path

def find(folder, word):
    root = Path(folder)
    hits = []
    for p in root.rglob("*"):
        if p.is_file() and p.suffix in (".txt", ".md"):
            if word.lower() in p.read_text(encoding="utf-8").lower():
                hits.append(p.relative_to(root).as_posix())
    return sorted(hits)

print(find("docs", "python"))`,
      tests: py`
test('finds', lambda: assert_equal(find("docs", "python"), ["guide/setup.txt", "intro.md", "old/notes.txt"]))
test('none', lambda: assert_equal(find("docs", "rust"), []))
`
    }
  ],
  quiz: [
    { q: 'What is <code>Path("a/b/report.tar.gz").suffix</code>?', options: ['".tar.gz"', '".gz"', '"gz"', '"report"'], answer: 1, explain: 'suffix is the last extension; suffixes gives both.' },
    { q: 'What is the difference between <code>glob("*.py")</code> and <code>rglob("*.py")</code>?', options: ['None', 'rglob searches all sub-folders too', 'rglob is reversed', 'glob is recursive'], answer: 1, explain: 'r for recursive.' },
    { q: 'Which creates <code>a/b/c</code> even if <code>a</code> does not exist, without failing if it already exists?', options: ['Path("a/b/c").mkdir()', 'Path("a/b/c").mkdir(parents=True, exist_ok=True)', 'os.mkdir("a/b/c")', 'Path("a/b/c").touch()'], answer: 1, explain: 'parents creates missing folders; exist_ok avoids FileExistsError.' },
    { q: 'Why write to a temp file then <code>replace()</code>?', options: ['It is faster', 'A crash never leaves a half-written file', 'It compresses the file', 'It is required on Windows'], answer: 1, explain: 'The swap is atomic.' }
  ],
  project: {
    id: 'pl-project',
    title: 'Project: A backup tool',
    instructions: `<p>Write <code>backup(src, dst)</code> that makes <code>dst</code> an up-to-date copy of <code>src</code> and returns a report dict:</p>
      <ul>
        <li>Files in <code>src</code> missing from <code>dst</code> are copied: list them under <code>"added"</code>.</li>
        <li>Files in both whose <b>contents differ</b> are copied over: <code>"updated"</code>.</li>
        <li>Files in <code>dst</code> that no longer exist in <code>src</code> are deleted: <code>"removed"</code>.</li>
        <li>Identical files are left alone.</li>
      </ul>
      <p>Paths in the report are relative, with forward slashes, sorted. Sub-folders are included at any depth; create folders as needed. Running it twice in a row gives an all-empty second report. Do not call <code>backup</code> yourself: the checker runs it on the example folders.</p>`,
    files: { 'src/a.txt': 'alpha', 'src/docs/b.txt': 'bravo NEW', 'src/docs/deep/c.txt': 'charlie', 'dst/docs/b.txt': 'bravo old', 'dst/a.txt': 'alpha', 'dst/gone.txt': 'old file' },
    starter: py`from pathlib import Path
import shutil

def backup(src, dst):
    return {"added": [], "updated": [], "removed": []}

# The checker calls backup("src", "dst") for you.`,
    hint: 'Build sets of relative paths: {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}. Compare with read_bytes(). Copy with (dst/rel).parent.mkdir(parents=True, exist_ok=True) then shutil.copy2.',
    solution: py`from pathlib import Path
import shutil

def files_in(root):
    return {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()}

def backup(src, dst):
    src, dst = Path(src), Path(dst)
    dst.mkdir(parents=True, exist_ok=True)
    have, want = files_in(dst), files_in(src)
    report = {"added": [], "updated": [], "removed": []}
    for rel in sorted(want):
        s, d = src / rel, dst / rel
        if rel not in have:
            report["added"].append(rel)
        elif s.read_bytes() != d.read_bytes():
            report["updated"].append(rel)
        else:
            continue
        d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(s, d)
    for rel in sorted(have - want):
        (dst / rel).unlink()
        report["removed"].append(rel)
    return report

# The checker calls backup("src", "dst") for you.`,
    tests: py`
from pathlib import Path
r1 = backup("src", "dst")
test('report', lambda: assert_equal(r1, {"added": ["docs/deep/c.txt"], "updated": ["docs/b.txt"], "removed": ["gone.txt"]}))
test('copied content', lambda: assert_equal([Path("dst/docs/b.txt").read_text(), Path("dst/docs/deep/c.txt").read_text()], ["bravo NEW", "charlie"]))
test('removed', lambda: assert_true(not Path("dst/gone.txt").exists(), "gone.txt should be deleted from dst."))
test('second run is empty', lambda: assert_equal(backup("src", "dst"), {"added": [], "updated": [], "removed": []}))
test('new destination', lambda: assert_equal(backup("src", "fresh")["added"], ["a.txt", "docs/b.txt", "docs/deep/c.txt"]))
`
  }
});
