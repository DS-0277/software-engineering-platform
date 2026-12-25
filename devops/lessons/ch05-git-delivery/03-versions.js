window.LESSONS.push({
  id: 'versions',
  title: 'Versions, tags and changelogs',
  summary: 'Semantic versioning, commit conventions, and releases that write themselves.',
  sections: [
    {
      heading: 'A name for a state',
      html: `
<p>"The version from Tuesday" is not a name. When something breaks at night, you must be able to say exactly which code is running. A <b>version</b> such as <code>2.4.1</code> names one state forever.</p>
<p><b>Semantic versioning</b> gives the three numbers a meaning:</p>
<div class="tbl"><table><tr><th>Part</th><th>Goes up when</th><th>Example</th></tr><tr><td><b>Major</b> 2</td><td>Something existing no longer works as before</td><td><code>2.4.1</code> to <code>3.0.0</code></td></tr><tr><td><b>Minor</b> 4</td><td>Something new was added, everything old still works</td><td><code>2.4.1</code> to <code>2.5.0</code></td></tr><tr><td><b>Patch</b> 1</td><td>A bug was repaired, nothing else</td><td><code>2.4.1</code> to <code>2.4.2</code></td></tr></table></div>
<p>A higher number sets the lower ones back to zero. A version such as <code>3.0.0-rc.1</code> is a preview that comes <b>before</b> <code>3.0.0</code>.</p>
`
    },
    {
      heading: 'Tags',
      html: `
<p>A <b>tag</b> pins a name to a commit: <code>git tag -a v1.5.0 -m "Release 1.5.0"</code>, then <code>git push origin v1.5.0</code>. Pipelines often start a release when a tag arrives.</p>
<p>One iron rule: <b>never move a published tag</b>. If <code>v1.5.0</code> meant one thing on Monday and another on Tuesday, nobody can trust it any more, and caches everywhere still hold the old one. Release <code>v1.5.1</code> instead.</p>
<p>Websites that deploy many times a day often use the commit id as the version. Semantic versions are for software that <b>others</b> build on: libraries, APIs, charts, modules.</p>
`
    },
    {
      heading: 'Commit messages a machine can read',
      html: `
<p><b>Conventional Commits</b> is a simple agreement about the first line of a commit message:</p>
<div class="tbl"><table><tr><th>Message</th><th>Leads to</th></tr><tr><td><code>fix: round prices to two digits</code></td><td>Patch</td></tr><tr><td><code>feat: add gift cards</code></td><td>Minor</td></tr><tr><td><code>feat!: remove the old /order address</code></td><td>Major</td></tr><tr><td><code>docs: explain the menu file</code></td><td>No release</td></tr></table></div>
<p>With this agreement, a tool can work out the next version, write the changelog and create the release. Well-known ones are release-please and semantic-release. In their simplest form they do what you will do by hand in the exercise.</p>
`,
      tip: 'A changelog is written for the people who use your software. "refactor PriceUtils" says nothing to them. "Prices with three digits are now rounded correctly" does.'
    }
  ],
  exercises: [
    {
      id: 'versions-1',
      title: 'Release 1.5.0',
      instructions: `<p>Since <code>v1.4.0</code>, three changes were merged. Look at them with <code>git log v1.4.0..HEAD --oneline</code>, decide on the version, and release it:</p>
<ol><li>Create an annotated tag with a message.</li><li>Push the tag.</li><li>Create the release on GitHub with generated notes.</li></ol>`,
      kind: 'ops',
      boards: ["git"],
      world: function () { return {cwd: 'cafe', lite: true, git: { user: 'maya', log: [['Start', { 'app.txt': '1\n' }], ['fix: round prices to two digits', { 'app.txt': '2\n' }], ['feat: add gift cards', { 'app.txt': '3\n' }], ['docs: explain the menu file', { 'README.md': 'x\n' }]], tags: { 'v1.4.0': 0 } }, hub: {}}; },
      goals: [
      { t: 'There is an annotated tag v1.5.0 on the newest commit', f: function (w, h) { return (!!w.git.repo.tags['v1.5.0'] && !!w.git.repo.tags['v1.5.0'].msg && w.git.repo.tags['v1.5.0'].id === w.git.repo.refs.main); } },
      { t: 'GitHub has the tag', f: function (w, h) { return (!!w.hub.repo.tags['v1.5.0']); } },
      { t: 'The release exists', f: function (w, h) { return (w.hub.releases.some(function (r) { return r.tag === 'v1.5.0'; })); } }
    ],
      hint: 'A new feature means a minor version. <code>git tag -a v1.5.0 -m "..."</code>, <code>git push origin v1.5.0</code>, <code>gh release create v1.5.0 --generate-notes</code>.',
      solution: { run: `git log v1.4.0..HEAD --oneline
git tag -a v1.5.0 -m "Gift cards, and correct rounding"
git push origin v1.5.0
gh release create v1.5.0 --generate-notes --verify-tag
gh release list` }
    },
    {
      id: 'versions-2',
      title: 'The tag was wrong',
      instructions: `<p>You pushed <code>v2.1.0</code> an hour ago. Now you see that the wrong commit was tagged. Two teams already use it. What do you do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Ask both teams to delete their caches', why: 'You would have to find every cache on every machine, and it still teaches people to distrust tags.' },
      { text: 'Move the tag to the right commit and push it with force', why: 'The two teams have the old content under the same name. From now on, <code>v2.1.0</code> means two things.' },
      { text: 'Delete the tag and say nothing', why: 'Their builds break, and nobody knows why.' },
      { text: 'Release the right commit as v2.1.1, and write in the notes that 2.1.0 should not be used', why: 'Every name keeps its meaning, and everybody can move on when it suits them.' }
    ],
      answer: 3
    }
  ],
  quiz: [
    { q: 'A library adds a new, optional setting. Nothing else changes. Which version follows 3.2.5?', options: ['3.2.6', '3.3.0', '4.0.0', '3.2.5.1'], answer: 1, explain: 'New and compatible is a minor version. The patch number goes back to zero.' },
    { q: 'Which of these requires a major version?', options: ['A faster calculation with the same result', 'A new function', 'A field in the API\'s answer gets a different name', 'A corrected spelling in the documentation'], answer: 2, explain: 'Everybody who reads the old field would break.' },
    { q: 'Why must a published tag never move?', options: ['Git does not allow it', 'Others already have the old content under this name', 'Tags cost money', 'The changelog would be too long'], answer: 1, explain: 'In 2025 and 2026, attackers moved the tags of popular GitHub actions to malicious code. Chapter 24 shows the defence.' }
  ],
  project:
  {
    id: 'versions-p',
    title: 'Your own release script',
    instructions: `<p>Write <code>release.sh</code>. It works out the next version from the commit messages since the last tag, then tags and pushes:</p>
<ul><li>a message with <code>!:</code> or <code>BREAKING CHANGE</code> leads to a new <b>major</b> version,</li><li>otherwise a message that starts with <code>feat</code> leads to a new <b>minor</b> version,</li><li>otherwise a message that starts with <code>fix</code> leads to a new <b>patch</b> version.</li></ul>
<p>The last tag is <code>v1.4.2</code>. Run your script with <code>bash release.sh</code>. A skeleton is there already, only the decision is missing.</p>`,
    kind: 'ops',
    open: ["release.sh"],
    boards: ["git"],
    world: function () { return {cwd: 'cafe', lite: true, git: { user: 'maya', log: [['Start', { 'app.txt': '1\n' }], ['fix: tea price', { 'app.txt': '2\n' }], ['feat: gift cards', { 'app.txt': '3\n' }], ['fix: gift card text', { 'app.txt': '4\n' }]], tags: { 'v1.4.2': 0 } }, hub: {}, files: { 'release.sh': '#!/bin/bash\nset -euo pipefail\nlast=$(git describe --tags --abbrev=0)\nmajor=$(echo "$last" | tr -d v | cut -d. -f1)\nminor=$(echo "$last" | tr -d v | cut -d. -f2)\npatch=$(echo "$last" | tr -d v | cut -d. -f3)\nchanges=$(git log "$last..HEAD" --format=%s)\n\n# decide here: which of the three numbers goes up?\n\nnext="v$major.$minor.$patch"\necho "releasing $next"\ngit tag -a "$next" -m "Release $next"\ngit push origin "$next"\n' }}; },
    goals: [
    { t: 'The script released v1.5.0', f: function (w, h) { return (!!w.hub.repo.tags['v1.5.0']); } },
    { t: 'It only knows the rules, not the number', f: function (w, h) { return (!/1\.5\.0|minor=5/.test(h.file('release.sh')) && /feat/.test(h.file('release.sh')) && /fix/.test(h.file('release.sh'))); } }
  ],
    hint: '<code>if echo "$changes" | grep -q \'!:\'; then major=$((major + 1)); minor=0; patch=0; elif ...</code>. For feat: <code>grep -q \'^feat\'</code>.',
    solution: { files: {
    'release.sh': `#!/bin/bash
set -euo pipefail
last=$(git describe --tags --abbrev=0)
major=$(echo "$last" | tr -d v | cut -d. -f1)
minor=$(echo "$last" | tr -d v | cut -d. -f2)
patch=$(echo "$last" | tr -d v | cut -d. -f3)
changes=$(git log "$last..HEAD" --format=%s)

if echo "$changes" | grep -qE '!:|BREAKING CHANGE'; then
  major=$((major + 1)); minor=0; patch=0
elif echo "$changes" | grep -q '^feat'; then
  minor=$((minor + 1)); patch=0
elif echo "$changes" | grep -q '^fix'; then
  patch=$((patch + 1))
else
  echo "nothing to release"
  exit 0
fi

next="v$major.$minor.$patch"
echo "releasing $next"
git tag -a "$next" -m "Release $next"
git push origin "$next"
`
  }, run: `git log v1.4.2..HEAD --oneline
bash release.sh
git tag` }
  }
});
