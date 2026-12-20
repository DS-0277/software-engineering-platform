(function () {
  window.LESSONS.push({
    id: 'linux-tour',
    title: 'Linux',
    summary: 'A guided tour of Linux: kernel versus distribution, popular distributions and release styles, desktop environments, the Filesystem Hierarchy Standard (/etc, /home, /usr, /var), package managers and dependencies, systemd and services, and where Linux runs, from servers and containers to Raspberry Pi and the Steam Deck.',
    sections: [
      {
        heading: 'Kernel and distributions',
        html: `
          <p>Strictly, <b>Linux</b> is just the kernel. A usable system also needs a shell, libraries, tools, a package manager, maybe a desktop and apps. A <b>distribution</b> (distro) bundles all of that into something you can install.</p>
          <table class="tbl">
            <tr><th>Distro</th><th>Known for</th><th>Package tool</th></tr>
            <tr><td>Ubuntu</td><td>Popular, beginner-friendly, common on servers and in the cloud</td><td>apt (.deb)</td></tr>
            <tr><td>Debian</td><td>Very stable; Ubuntu is built on it</td><td>apt (.deb)</td></tr>
            <tr><td>Linux Mint</td><td>Friendly desktop for people leaving Windows</td><td>apt (.deb)</td></tr>
            <tr><td>Fedora</td><td>Up-to-date, sponsored by Red Hat</td><td>dnf (.rpm)</td></tr>
            <tr><td>Red Hat Enterprise Linux, Rocky, Alma</td><td>Company servers with long support</td><td>dnf (.rpm)</td></tr>
            <tr><td>Arch Linux</td><td>Build-it-yourself, always the latest software</td><td>pacman</td></tr>
            <tr><td>Alpine</td><td>Tiny; popular for containers</td><td>apk</td></tr>
          </table>
          <p>Release styles differ: <b>fixed releases</b> (Ubuntu every six months, with <b>LTS</b> long-term support versions every two years, supported for five years or more) versus <b>rolling releases</b> (Arch: no versions, just constant updates).</p>`
      },
      {
        heading: 'Desktops',
        html: `
          <p>On Linux, the desktop is a separate, swappable part called a <b>desktop environment</b>:</p>
          <ul>
            <li><b>GNOME</b>: clean and simple; the default on Ubuntu and Fedora.</li>
            <li><b>KDE Plasma</b>: very customisable, feels familiar to Windows users; used on the Steam Deck\'s desktop mode.</li>
            <li><b>Cinnamon</b>, <b>Xfce</b>, <b>LXQt</b>: lighter options for older or slower computers.</li>
          </ul>
          <p>Under the desktop, a <b>display server</b> draws windows: the older <b>X11</b> or the modern <b>Wayland</b>. Many servers run with no desktop at all and are used only through a terminal, often remotely over <b>SSH</b>.</p>`
      },
      {
        heading: 'The Linux folder tree',
        html: `
          <p>Linux follows the <b>Filesystem Hierarchy Standard</b>. Everything starts at <code>/</code>; other drives are <b>mounted</b> into a folder such as <code>/mnt/usb</code> or <code>/media/ada/USB</code>. Names are <b>case-sensitive</b>: <code>Notes.txt</code> and <code>notes.txt</code> are different files.</p>
          <table class="tbl">
            <tr><th>Folder</th><th>Holds</th></tr>
            <tr><td><code>/home/ada</code></td><td>Ada\'s files and hidden settings (dotfiles like <code>.bashrc</code>)</td></tr>
            <tr><td><code>/root</code></td><td>The root user\'s home</td></tr>
            <tr><td><code>/etc</code></td><td>System-wide settings, as plain text files</td></tr>
            <tr><td><code>/usr/bin</code>, <code>/usr/lib</code></td><td>Installed programs and libraries</td></tr>
            <tr><td><code>/var</code></td><td>Data that changes: logs (<code>/var/log</code>), caches, databases</td></tr>
            <tr><td><code>/tmp</code></td><td>Temporary files, often cleared at reboot</td></tr>
            <tr><td><code>/dev</code>, <code>/proc</code>, <code>/sys</code></td><td>Devices and kernel information shown as files</td></tr>
          </table>
          <p>"Everything is a file" is a Unix idea: a disk is <code>/dev/sda</code>, and <code>cat /proc/cpuinfo</code> prints details about the CPU.</p>`
      },
      {
        heading: 'Package managers and dependencies',
        html: `
          <p>On Linux you rarely download installers from websites. A <b>package manager</b> installs software from the distro\'s trusted <b>repositories</b>, checks signatures, and keeps everything updated in one go:</p>
          <pre><code>sudo apt update          # refresh the list of available packages
sudo apt install vlc     # install VLC and anything it needs
sudo apt upgrade         # update every installed package
sudo apt remove vlc      # uninstall</code></pre>
          <p>Packages share libraries, so installing one may pull in <b>dependencies</b>: other packages it needs. The package manager works out the whole list and the order to install them in, and refuses or warns when two packages conflict.</p>
          <p>Newer formats such as <b>Flatpak</b> and <b>Snap</b> bundle an app with its own libraries and sandbox it. They use more disk space but work across many distros.</p>`
      },
      {
        heading: 'Services and where Linux runs',
        html: `
          <p>Most distros start and manage background services with <b>systemd</b>:</p>
          <pre><code>systemctl status ssh       # is the SSH server running?
sudo systemctl restart nginx
journalctl -u nginx        # read that service\'s logs</code></pre>
          <p>Linux is everywhere you do not look:</p>
          <ul>
            <li><b>Servers and the cloud</b>: most websites, and almost every container (Chapter 13).</li>
            <li><b>Supercomputers</b>: every one of the world\'s top 500 runs Linux.</li>
            <li><b>Small boards</b>: Raspberry Pi runs Raspberry Pi OS, a Debian relative.</li>
            <li><b>Gaming</b>: the Steam Deck runs SteamOS (based on Arch) and runs Windows games through the <b>Proton</b> compatibility layer.</li>
            <li><b>Phones, TVs, cars, routers</b>: Android and many embedded systems use the Linux kernel.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Calling every Linux "the same": distros differ in package tools, release styles and defaults.',
      'Downloading random .deb files or install scripts from websites instead of using the package manager.',
      'Running everything as root instead of using sudo for single commands.',
      'Forgetting Linux names are case-sensitive.',
      'Choosing a rolling-release distro for a server that must stay stable.'
    ],
    recap: [
      'Linux is the kernel; a distribution adds tools, packages and a desktop.',
      'Ubuntu, Debian, Mint, Fedora, RHEL family, Arch and Alpine; fixed (LTS) versus rolling releases.',
      'Desktop environments (GNOME, KDE Plasma...) are swappable; servers often have none.',
      'One tree from /: /home, /etc, /usr, /var, /tmp, /dev; case-sensitive names.',
      'Package managers (apt, dnf, pacman) install from signed repositories and resolve dependencies; systemd runs services.'
    ],
    exercises: [
      {
        id: 'lnx-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Which folder?',
        instructions: '<p>Where on a Linux system would you expect to find each thing?</p>',
        buckets: ['/etc', '/var/log', '/home/ada', '/usr/bin'],
        items: [
          { text: 'The web server\'s configuration file', bucket: '/etc', why: 'System-wide settings.' },
          { text: 'Yesterday\'s error messages from the web server', bucket: '/var/log', why: 'Logs change constantly.' },
          { text: 'Ada\'s holiday photos', bucket: '/home/ada', why: 'User files.' },
          { text: 'The python3 program', bucket: '/usr/bin', why: 'Installed programs.' },
          { text: 'Ada\'s shell settings file .bashrc', bucket: '/home/ada', why: 'Per-user dotfiles live in the home folder.' },
          { text: 'The list of user accounts (passwd)', bucket: '/etc', why: '/etc/passwd.' }
        ],
        hint: 'Settings, logs, people, programs.'
      },
      {
        id: 'lnx-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Pick a distro',
        instructions: '<p>A small company needs a Linux server for its website that should run for years with security updates and as few surprises as possible. Which is the best choice?</p>',
        options: [
          { text: 'Ubuntu LTS or Debian stable', why: 'Long support periods, security updates, and huge communities.' },
          { text: 'Arch Linux', why: 'Rolling releases bring constant change: great for enthusiasts, risky for a set-and-forget server.' },
          { text: 'The newest non-LTS Ubuntu', why: 'Supported for only about nine months.' },
          { text: 'A distro with a very small community', why: 'Harder to find help and updates.' }
        ],
        answer: 0,
        hint: 'Stability and long support matter most here.'
      },
      {
        id: 'lnx-code',
        title: 'Resolve dependencies',
        instructions: `<p>A repository is an object mapping each package to the packages it depends on. Write <code>installOrder(repo, pkg, installed)</code> returning the list of packages to install, in an order where every package comes after its dependencies, skipping any already in the <code>installed</code> list and never listing a package twice. Throw an error if a package is missing from the repository.</p>`,
        starter: `function installOrder(repo, pkg, installed = []) {
}

const repo = { vlc: ['libvlc', 'qt'], libvlc: ['ffmpeg', 'libc'], qt: ['libc'], ffmpeg: ['libc'], libc: [] };
console.log(installOrder(repo, 'vlc'), installOrder(repo, 'vlc', ['libc', 'qt']));`,
        solution: `function installOrder(repo, pkg, installed = []) {
  const out = [];
  const seen = new Set(installed);
  function visit(p) {
    if (seen.has(p)) return;
    if (!(p in repo)) throw new Error('unknown package ' + p);
    seen.add(p);
    for (const d of repo[p]) visit(d);
    out.push(p);
  }
  visit(pkg);
  return out;
}

const repo = { vlc: ['libvlc', 'qt'], libvlc: ['ffmpeg', 'libc'], qt: ['libc'], ffmpeg: ['libc'], libc: [] };
console.log(installOrder(repo, 'vlc'), installOrder(repo, 'vlc', ['libc', 'qt']));`,
        tests: `
          const repo = { vlc: ['libvlc', 'qt'], libvlc: ['ffmpeg', 'libc'], qt: ['libc'], ffmpeg: ['libc'], libc: [] };
          test('full order', () => assertEqual(installOrder(repo, 'vlc').join(), 'libc,ffmpeg,libvlc,qt,vlc'));
          test('skip installed', () => assertEqual(installOrder(repo, 'vlc', ['libc', 'qt']).join(), 'ffmpeg,libvlc,vlc'));
          test('no duplicates', () => assertEqual(installOrder(repo, 'vlc').filter((p) => p === 'libc').length, 1));
          test('already there', () => assertEqual(installOrder(repo, 'libc', ['libc']).length, 0));
          test('unknown', () => assertThrows(() => installOrder({ a: ['b'] }, 'a')));
        `,
        hint: 'Visit dependencies first (depth-first), then add the package itself. A Set stops you listing anything twice.'
      }
    ],
    quiz: [
      { q: 'Strictly speaking, "Linux" is…', options: ['A company', 'The kernel', 'A desktop', 'A package manager'], answer: 1, explain: 'A distribution adds the rest.' },
      { q: 'Which command installs a package on Ubuntu?', options: ['sudo apt install name', 'brew install name', 'winget install name', 'dnf erase name'], answer: 0, explain: 'Fedora uses dnf; macOS users often use brew.' },
      { q: 'System-wide settings on Linux usually live in…', options: ['/home', '/etc', '/tmp', '/dev'], answer: 1, explain: 'As plain text files.' },
      { q: 'LTS means…', options: ['Long-term support: years of security updates', 'Latest test software', 'Linux Terminal Shell', 'Low-power mode'], answer: 0, explain: 'Good for servers.' },
      { q: 'Are Linux file names case-sensitive?', options: ['Yes', 'No', 'Only in /home', 'Only for programs'], answer: 0, explain: 'Notes.txt and notes.txt are different files.' },
      { q: 'GNOME and KDE Plasma are…', options: ['Kernels', 'Desktop environments', 'File systems', 'Package formats'], answer: 1, explain: 'Linux lets you swap the desktop.' }
    ],
    project: {
      id: 'lnx-project',
      kind: 'decision',
      title: 'Give an old laptop a second life',
      instructions: `<p>A ten-year-old laptop with 4 GB of RAM and a slow hard drive is too slow for its old Windows. Its owner wants to use it for web browsing, email, writing documents and watching videos.</p>`,
      prompts: [
        { label: 'Which distro and desktop would you choose, and why?', rows: 3 },
        { label: 'One hardware change that would help most, and why', rows: 2 },
        { label: 'How will the owner install apps and keep it updated?', rows: 3 }
      ],
      checklist: [
        'A friendly, well-supported distro with a light desktop (e.g. Linux Mint Xfce, Xubuntu, Lubuntu)',
        'Swap the hard drive for an SSD (Chapter 7): the biggest speed boost',
        'Install apps from the Software Manager / apt or Flatpak, not random downloads',
        'Turn on automatic security updates; an LTS base for long support',
        'Try it first from a live USB before installing; back up old files'
      ],
      model: `<p><b>Distro</b>: Linux Mint with the Xfce desktop (or Xubuntu or Lubuntu). Mint feels familiar to Windows users, is built on Ubuntu LTS so it gets years of updates, and Xfce needs far less RAM than GNOME or KDE. Try it first from a live USB stick to check Wi-Fi and sound work, and back up the old files before installing.</p>
        <p><b>Hardware</b>: replace the hard drive with a cheap SATA SSD. Random reads go from about 100 per second to tens of thousands (Chapter 7), so start-up and app launches become several times faster.</p>
        <p><b>Apps and updates</b>: Firefox, Thunderbird, LibreOffice and VLC all come from the Software Manager (apt or Flatpak underneath). Turn on automatic security updates in the Update Manager. Never install from random websites.</p>`,
      hint: 'Light desktop, long support, and the biggest bottleneck in an old laptop.'
    }
  });
})();
