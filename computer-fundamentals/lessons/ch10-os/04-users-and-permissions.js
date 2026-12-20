(function () {
  window.LESSONS.push({
    id: 'users-and-permissions',
    title: 'Files, Users and Permissions',
    summary: 'How the OS organises files and keeps users apart: the folder tree, absolute and relative paths on Windows, macOS and Linux, home folders, user accounts and groups, administrators and root, Unix permissions (rwx and numbers like 755), Windows access control lists, sudo and UAC, and app sandboxing on phones and Macs.',
    sections: [
      {
        heading: 'The folder tree and paths',
        html: `
          <p>The file system (Chapter 7) is shown as a <b>tree</b>: folders (directories) contain files and other folders. A <b>path</b> is the route from the top to a file:</p>
          <table class="tbl">
            <tr><th>System</th><th>Top of the tree</th><th>Separator</th><th>Example</th></tr>
            <tr><td>Windows</td><td>A drive letter, <code>C:\\</code></td><td><code>\\</code></td><td><code>C:\\Users\\ada\\Documents\\cv.docx</code></td></tr>
            <tr><td>macOS</td><td><code>/</code></td><td><code>/</code></td><td><code>/Users/ada/Documents/cv.docx</code></td></tr>
            <tr><td>Linux</td><td><code>/</code></td><td><code>/</code></td><td><code>/home/ada/Documents/cv.docx</code></td></tr>
          </table>
          <p>An <b>absolute path</b> starts from the top. A <b>relative path</b> starts from the current folder: <code>.</code> means "here", <code>..</code> means "the folder above", and <code>~</code> means your home folder on macOS and Linux. So from <code>/Users/ada/Documents</code>, the path <code>../Pictures/cat.jpg</code> means <code>/Users/ada/Pictures/cat.jpg</code>.</p>
          <p>Each user has a <b>home folder</b> for their own files. System files live elsewhere (<code>C:\\Windows</code>, <code>/System</code>, <code>/usr</code>, <code>/etc</code>), protected from ordinary users.</p>`,
        examples: [
          {
            code: `// resolve a relative path against the current folder
function resolve(cwd, rel) {
  const parts = rel.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
  for (const p of rel.split('/')) {
    if (!p || p === '.') continue;
    if (p === '..') parts.pop(); else parts.push(p);
  }
  return '/' + parts.join('/');
}
console.log(resolve('/Users/ada/Documents', '../Pictures/cat.jpg'));
console.log(resolve('/Users/ada/Documents', './cv.docx'));
console.log(resolve('/Users/ada', '/etc/hosts'));`
          }
        ]
      },
      {
        heading: 'Users, groups and administrators',
        html: `
          <p>Every process runs <b>as a user</b> (lesson 2), and every file has an <b>owner</b>. Users can be put in <b>groups</b> (for example <code>staff</code>, <code>developers</code>) to share access.</p>
          <ul>
            <li><b>Standard users</b> can use apps and change their own files and settings.</li>
            <li><b>Administrators</b> can install software and change system settings, after confirming.</li>
            <li><b>root</b> on Unix-like systems (and SYSTEM on Windows) can do absolutely anything, including deleting the OS.</li>
          </ul>
          <p>Background services often run as their own limited users, so if a web server is hacked the attacker gets only that user\'s rights. Running everything as an administrator all the time throws that protection away.</p>`
      },
      {
        heading: 'Unix permissions',
        html: `
          <p>On Linux and macOS, every file has three sets of permissions: for its <b>owner</b> (u), its <b>group</b> (g) and <b>others</b> (o). Each set has three bits:</p>
          <ul>
            <li><b>r</b> (read, 4): read the file, or list a folder;</li>
            <li><b>w</b> (write, 2): change the file, or add and delete files in a folder;</li>
            <li><b>x</b> (execute, 1): run the file as a program, or enter a folder.</li>
          </ul>
          <p><code>ls -l</code> shows them as a string such as <code>-rwxr-xr--</code>: a file (<code>-</code>, or <code>d</code> for a directory), then owner <code>rwx</code>, group <code>r-x</code>, others <code>r--</code>. Adding the numbers gives the familiar octal form: rwx = 7, r-x = 5, r-- = 4, so <code>754</code>.</p>
          <p>Common values: <b>644</b> for normal files (owner writes, everyone reads), <b>755</b> for programs and folders, <b>600</b> for private files such as SSH keys. Change them with <code>chmod 755 script.sh</code> and change the owner with <code>chown</code>.</p>`
      },
      {
        heading: 'Windows ACLs, sudo and UAC',
        html: `
          <p>Windows (and macOS too, on top of Unix bits) uses <b>access control lists</b> (ACLs): each file lists which users and groups may do what, with finer rights such as "modify", "read and execute" or "full control". You can see them in a file\'s Properties → Security tab.</p>
          <p>Admin rights are only used when needed:</p>
          <ul>
            <li><b>sudo</b> on macOS and Linux runs one command as root after asking for your password: <code>sudo apt install git</code>.</li>
            <li><b>UAC</b> (User Account Control) on Windows dims the screen and asks "Do you want to allow this app to make changes?" before an app gets admin rights.</li>
          </ul>
          <p>That prompt is a security check, not an annoyance: if it appears when you did not just try to install or change something, say no.</p>`
      },
      {
        heading: 'Sandboxing apps',
        html: `
          <p>Classic permissions protect users from each other, but every app you run still has <b>all</b> your rights: a bad app could read all your documents. Phones, and increasingly desktops, add a <b>sandbox</b>: each app runs in its own container and can only see its own files unless you grant more.</p>
          <ul>
            <li><b>iOS and Android</b>: every app is sandboxed; photos, contacts, location, camera and microphone each need permission (Chapter 9).</li>
            <li><b>macOS</b>: App Store apps are sandboxed, and any app must ask before reading Desktop, Documents, Downloads or recording the screen.</li>
            <li><b>Browsers</b> sandbox each website, which is why a web page cannot read your files (Chapter 14).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Using chmod 777 to "fix" a permission problem: it lets every user change the file.',
      'Running everyday tasks as root or administrator.',
      'Clicking Yes on a UAC or password prompt you did not expect.',
      'Mixing up \\ and / in paths, or forgetting that Linux paths are case-sensitive (cv.docx ≠ CV.docx).'
    ],
    recap: [
      'Files form a tree; absolute paths start at the top, relative ones from the current folder (., .., ~).',
      'Processes run as users; files have owners and groups; root and administrators can do anything.',
      'Unix permissions: rwx for owner, group, others; r = 4, w = 2, x = 1 (644, 755, 600).',
      'Windows uses ACLs; sudo and UAC grant admin rights for one action.',
      'Sandboxes limit each app to its own files unless you grant more.'
    ],
    exercises: [
      {
        id: 'perm-est',
        kind: 'estimate',
        title: 'Read a permission string',
        instructions: '<p>What is <code>-rw-r-----</code> as an octal number?</p>',
        answer: 640,
        range: [640, 640],
        unit: '',
        steps: 'Owner rw- = 4 + 2 = 6; group r-- = 4; others --- = 0: <b>640</b>. The owner can read and write, the group can read, and nobody else can do anything.',
        hint: 'Add 4 for r, 2 for w and 1 for x in each group of three.'
      },
      {
        id: 'perm-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which permissions?',
        instructions: '<p>Pick the right permissions for each file.</p>',
        buckets: ['600', '644', '755'],
        items: [
          { text: 'Your private SSH key', bucket: '600', why: 'Only you may read or write it; SSH refuses keys others can read.' },
          { text: 'A web page that everyone should be able to read', bucket: '644', why: 'Owner writes, all read.' },
          { text: 'A shell script everyone should be able to run', bucket: '755', why: 'Execute for everyone.' },
          { text: 'A folder of shared documents others may browse but not change', bucket: '755', why: 'Folders need x to be entered.' },
          { text: 'A password file for your own scripts', bucket: '600', why: 'Private.' }
        ],
        hint: '6 = rw, 4 = r, 5 = rx, 7 = rwx, 0 = nothing.'
      },
      {
        id: 'perm-code',
        title: 'Permission checker',
        instructions: `<p>Write <code>toOctal(str)</code> converting a 9-character string such as <code>'rwxr-xr--'</code> into a number such as <code>754</code>, and <code>canAccess(file, user, action)</code>. <code>file</code> is <code>{ owner, group, mode }</code> (mode as a string like <code>'rw-r-----'</code>), <code>user</code> is <code>{ name, groups }</code>, action is <code>'r'</code>, <code>'w'</code> or <code>'x'</code>. Use the owner bits if the user owns the file, otherwise the group bits if the user is in the file's group, otherwise the others bits. The user <code>'root'</code> may always read and write, and may execute if anyone may.</p>`,
        starter: `function toOctal(str) {
}

function canAccess(file, user, action) {
}

const f = { owner: 'ada', group: 'staff', mode: 'rw-r-----' };
console.log(toOctal('rwxr-xr--'), canAccess(f, { name: 'bob', groups: ['staff'] }, 'r'), canAccess(f, { name: 'eve', groups: [] }, 'r'));`,
        solution: `function toOctal(str) {
  let out = '';
  for (let i = 0; i < 9; i += 3) {
    const s = str.slice(i, i + 3);
    out += (s[0] === 'r' ? 4 : 0) + (s[1] === 'w' ? 2 : 0) + (s[2] === 'x' ? 1 : 0);
  }
  return Number(out);
}

function canAccess(file, user, action) {
  const pos = { r: 0, w: 1, x: 2 }[action];
  if (user.name === 'root') return action !== 'x' || [2, 5, 8].some((i) => file.mode[i] === 'x');
  const set = user.name === file.owner ? 0 : user.groups.includes(file.group) ? 3 : 6;
  return file.mode[set + pos] === action;
}

const f = { owner: 'ada', group: 'staff', mode: 'rw-r-----' };
console.log(toOctal('rwxr-xr--'), canAccess(f, { name: 'bob', groups: ['staff'] }, 'r'), canAccess(f, { name: 'eve', groups: [] }, 'r'));`,
        tests: `
          const f = { owner: 'ada', group: 'staff', mode: 'rw-r-----' };
          test('octal', () => { assertEqual(toOctal('rwxr-xr--'), 754); assertEqual(toOctal('rw-r--r--'), 644); assertEqual(toOctal('rw-------'), 600); });
          test('owner writes', () => assertEqual(canAccess(f, { name: 'ada', groups: [] }, 'w'), true));
          test('group reads, cannot write', () => { assertEqual(canAccess(f, { name: 'bob', groups: ['staff'] }, 'r'), true); assertEqual(canAccess(f, { name: 'bob', groups: ['staff'] }, 'w'), false); });
          test('others blocked', () => assertEqual(canAccess(f, { name: 'eve', groups: [] }, 'r'), false));
          test('root', () => { assertEqual(canAccess(f, { name: 'root', groups: [] }, 'w'), true); assertEqual(canAccess(f, { name: 'root', groups: [] }, 'x'), false); });
        `,
        hint: 'Pick which group of three applies (offset 0, 3 or 6), then look at position 0, 1 or 2 inside it.'
      }
    ],
    quiz: [
      { q: 'In the path ../Pictures, ".." means…', options: ['The home folder', 'The folder above the current one', 'The root of the drive', 'A hidden file'], answer: 1, explain: '"." is the current folder.' },
      { q: 'In -rwxr-x---, what can the group do?', options: ['Read, write and run', 'Read and run', 'Nothing', 'Only write'], answer: 1, explain: 'The middle three: r-x.' },
      { q: 'chmod 644 gives…', options: ['Owner read and write; everyone else read', 'Everyone everything', 'Owner only', 'Execute for all'], answer: 0, explain: '6 = rw, 4 = r.' },
      { q: 'What does sudo do?', options: ['Deletes files', 'Runs one command with root rights after a password', 'Opens a folder', 'Shuts down'], answer: 1, explain: '"Superuser do".' },
      { q: 'A UAC prompt appears when you did not try to install or change anything. You should…', options: ['Click Yes', 'Say No', 'Restart the router', 'Turn off UAC'], answer: 1, explain: 'Something may be trying to get admin rights.' },
      { q: 'Why are phone apps sandboxed?', options: ['To save battery', 'So each app sees only its own data unless you grant access', 'To make them faster', 'Because phones have no users'], answer: 1, explain: 'Every app has its own container.' }
    ],
    project: {
      id: 'perm-project',
      title: 'A mini shell for paths',
      instructions: `<p>Write <code>makeFS()</code> that keeps a current folder (starting at <code>/home/ada</code>) and a set of folders (start with <code>/</code>, <code>/home</code>, <code>/home/ada</code>, <code>/home/ada/docs</code>, <code>/etc</code>). Methods:</p>
        <ul>
          <li><code>pwd()</code>: the current folder.</li>
          <li><code>cd(path)</code>: change folder; supports absolute paths, relative paths, <code>.</code>, <code>..</code> and <code>~</code> (home, <code>/home/ada</code>). Going above <code>/</code> stays at <code>/</code>. Throw an error if the folder does not exist.</li>
          <li><code>mkdir(path)</code>: create a folder (parent must exist, else throw).</li>
          <li><code>ls()</code>: the names of folders directly inside the current one, sorted.</li>
        </ul>`,
      starter: `function makeFS() {
}

const fs = makeFS();
fs.cd('docs'); fs.mkdir('notes'); fs.cd('../..');
console.log(fs.pwd(), fs.ls());`,
      solution: `function makeFS() {
  const dirs = new Set(['/', '/home', '/home/ada', '/home/ada/docs', '/etc']);
  const HOME = '/home/ada';
  let cwd = HOME;
  function resolve(path) {
    if (path === '~' || path.startsWith('~/')) path = HOME + path.slice(1);
    const parts = path.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
    for (const p of path.split('/')) {
      if (!p || p === '.') continue;
      if (p === '..') parts.pop(); else parts.push(p);
    }
    return '/' + parts.join('/');
  }
  function parent(p) { const i = p.lastIndexOf('/'); return i <= 0 ? '/' : p.slice(0, i); }
  return {
    pwd() { return cwd; },
    cd(path) { const p = resolve(path); if (!dirs.has(p)) throw new Error('no such folder: ' + p); cwd = p; },
    mkdir(path) { const p = resolve(path); if (!dirs.has(parent(p))) throw new Error('no parent'); dirs.add(p); },
    ls() {
      const prefix = cwd === '/' ? '/' : cwd + '/';
      return [...dirs].filter((d) => d !== cwd && d.startsWith(prefix) && !d.slice(prefix.length).includes('/')).map((d) => d.slice(prefix.length)).sort();
    }
  };
}

const fs = makeFS();
fs.cd('docs'); fs.mkdir('notes'); fs.cd('../..');
console.log(fs.pwd(), fs.ls());`,
      tests: `
        test('start at home', () => assertEqual(makeFS().pwd(), '/home/ada'));
        test('relative and ..', () => { const fs = makeFS(); fs.cd('docs'); assertEqual(fs.pwd(), '/home/ada/docs'); fs.cd('../..'); assertEqual(fs.pwd(), '/home'); });
        test('absolute and ~', () => { const fs = makeFS(); fs.cd('/etc'); assertEqual(fs.pwd(), '/etc'); fs.cd('~'); assertEqual(fs.pwd(), '/home/ada'); });
        test('cannot go above root', () => { const fs = makeFS(); fs.cd('../../../..'); assertEqual(fs.pwd(), '/'); });
        test('mkdir and ls', () => { const fs = makeFS(); fs.mkdir('music'); assertEqual(fs.ls().join(), 'docs,music'); fs.cd('/'); assertEqual(fs.ls().join(), 'etc,home'); });
        test('errors', () => { const fs = makeFS(); assertThrows(() => fs.cd('nope')); assertThrows(() => fs.mkdir('a/b')); });
      `,
      hint: 'Write one resolve(path) that turns any path into an absolute one; cd and mkdir both use it.'
    }
  });
})();
