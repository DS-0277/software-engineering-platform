// Chapter 4 · widgets: dependency kinds in six ecosystems, lockfile drift over time, node_modules layout
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // ---- the same project in six ecosystems
  var ECO = {
    npm: { label: 'npm (JavaScript)', file: 'package.json', run: 'npm ci --omit=dev', code: '{\n  "dependencies": {\n    "express": "^4.19.2"\n  },\n  "devDependencies": {\n    "vitest": "^1.6.0"\n  },\n  "peerDependencies": {\n    "react": ">=18"\n  }\n}', rt: 'express', dev: 'vitest', peer: 'react (peer)' },
    py: { label: 'Python (pyproject + uv)', file: 'pyproject.toml', run: 'uv sync --no-dev', code: '[project]\ndependencies = ["fastapi>=0.110"]\n\n[dependency-groups]\ndev = ["pytest>=8", "ruff"]\n\n[project.optional-dependencies]\npostgres = ["psycopg[binary]"]', rt: 'fastapi', dev: 'pytest, ruff', peer: 'extras: pip install "app[postgres]"' },
    gradle: { label: 'Gradle (Kotlin, Android)', file: 'build.gradle.kts', run: 'only implementation/runtimeOnly go into the APK or JAR', code: 'dependencies {\n  implementation("com.squareup.retrofit2:retrofit:2.11.0")\n  runtimeOnly("org.postgresql:postgresql:42.7.3")\n  compileOnly("org.projectlombok:lombok:1.18.32")\n  testImplementation("junit:junit:4.13.2")\n  debugImplementation("com.squareup.leakcanary:leakcanary-android:2.14")\n}', rt: 'retrofit, postgresql', dev: 'junit, leakcanary (debug only), lombok (compile only)', peer: '—' },
    maven: { label: 'Maven (Java)', file: 'pom.xml', run: 'mvn package (test scope never packaged)', code: '<dependency>\n  <groupId>org.springframework.boot</groupId>\n  <artifactId>spring-boot-starter-web</artifactId>\n</dependency>\n<dependency>\n  <groupId>org.junit.jupiter</groupId>\n  <artifactId>junit-jupiter</artifactId>\n  <scope>test</scope>\n</dependency>\n<dependency>\n  <groupId>jakarta.servlet</groupId>\n  <artifactId>jakarta.servlet-api</artifactId>\n  <scope>provided</scope>\n</dependency>', rt: 'spring-boot-starter-web', dev: 'junit-jupiter (test)', peer: 'servlet-api (provided by the server)' },
    swift: { label: 'Swift Package Manager', file: 'Package.swift', run: 'swift build (test targets are separate)', code: 'dependencies: [\n  .package(url: "https://github.com/Alamofire/Alamofire", from: "5.9.0"),\n  .package(url: "https://github.com/pointfreeco/swift-snapshot-testing", from: "1.16.0")\n],\ntargets: [\n  .target(name: "Shop", dependencies: ["Alamofire"]),\n  .testTarget(name: "ShopTests", dependencies: ["Shop",\n    .product(name: "SnapshotTesting", package: "swift-snapshot-testing")])\n]', rt: 'Alamofire', dev: 'SnapshotTesting (test target)', peer: '—' },
    composer: { label: 'Composer (PHP)', file: 'composer.json', run: 'composer install --no-dev', code: '{\n  "require": {\n    "laravel/framework": "^11.0"\n  },\n  "require-dev": {\n    "phpunit/phpunit": "^11.0"\n  }\n}', rt: 'laravel/framework', dev: 'phpunit', peer: '—' }
  };
  add('depkinds', 'fw-depkinds-eco', 'One idea, six ecosystems', 'Worked example', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<div class="row fw-tabs" role="tablist"></div><div class="fw-eco"><pre class="fw-code"></pre><table><tbody></tbody></table></div>';
    var tabs = w.querySelector('.fw-tabs'), pre = w.querySelector('pre'), tb = w.querySelector('tbody'), cur = 'npm';
    Object.keys(ECO).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.textContent = ECO[k].label; b.dataset.k = k; tabs.appendChild(b); });
    function draw() {
      var e = ECO[cur];
      tabs.querySelectorAll('button').forEach(function (b) { b.className = b.dataset.k === cur ? 'primary' : ''; });
      pre.textContent = '// ' + e.file + '\n' + e.code;
      tb.innerHTML = '<tr><th>Runtime (ships)</th><td><span class="pill ok"></span></td></tr><tr><th>Dev / test only</th><td><span class="pill meh"></span></td></tr><tr><th>Peer / provided / extras</th><td><span class="pill"></span></td></tr><tr><th>Production install</th><td><code></code></td></tr>';
      var cells = tb.querySelectorAll('span, code'); cells[0].textContent = e.rt; cells[1].textContent = e.dev; cells[2].textContent = e.peer; cells[3].textContent = e.run;
    }
    tabs.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) { cur = b.dataset.k; draw(); } });
    draw();
  });

  // ---- lockfile drift over time
  var RELEASES = [
    { day: 0, pkg: 'axios', v: '1.6.8' }, { day: 3, pkg: 'follow-redirects', v: '1.15.6' }, { day: 9, pkg: 'axios', v: '1.7.0', note: 'changed default for one option' },
    { day: 14, pkg: 'form-data', v: '4.0.1' }, { day: 20, pkg: 'axios', v: '1.7.2' }, { day: 25, pkg: 'follow-redirects', v: '1.15.9' }
  ];
  function newest(pkg, day, base) { var v = base; RELEASES.forEach(function (r) { if (r.pkg === pkg && r.day <= day) v = r.v; }); return v; }
  add('lockfiles', 'fw-lock-drift', 'Same package.json, different installs', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<p class="muted">package.json says <code>"axios": "^1.6.0"</code>. You tested on day 0. Drag to the day CI or a teammate installs.</p>' +
      '<div class="row"><label>Install on day <b class="d">0</b> <input type="range" min="0" max="30" value="0"></label></div>' +
      '<table><thead><tr><th>Package</th><th>Tested on day 0</th><th>npm install, no lockfile</th><th>npm ci with lockfile</th></tr></thead><tbody></tbody></table><p class="fw-dbg-note"></p>';
    var r = w.querySelector('input'), tb = w.querySelector('tbody'), note = w.querySelector('.fw-dbg-note'), d = w.querySelector('.d');
    var base = { axios: '1.6.8', 'follow-redirects': '1.15.5', 'form-data': '4.0.0' };
    function draw() {
      var day = +r.value, diff = 0; d.textContent = day;
      tb.innerHTML = Object.keys(base).map(function (p) {
        var t = newest(p, 0, base[p]), now = newest(p, day, base[p]), changed = now !== t; if (changed) diff++;
        return '<tr><td><code>' + p + '</code>' + (p !== 'axios' ? ' <small class="muted">(transitive)</small>' : '') + '</td><td>' + t + '</td><td><span class="pill ' + (changed ? 'meh' : 'ok') + '">' + now + '</span></td><td><span class="pill ok">' + t + '</span></td></tr>';
      }).join('');
      var hit = RELEASES.filter(function (x) { return x.note && x.day <= day; })[0];
      note.innerHTML = diff ? '<b>' + diff + ' package' + (diff > 1 ? 's' : '') + ' drifted</b> without anyone touching package.json.' + (hit ? ' axios ' + hit.v + ' ' + esc(hit.note) + ': a test may fail in CI for no visible reason.' : '') + ' The lockfile column never moves.' : 'Nothing has been released yet: both installs match.';
    }
    r.addEventListener('input', draw); draw();
  });

  // ---- node_modules layout
  add('deptree', 'fw-hoist', 'Build node_modules by hand', 'How it works', function (host) {
    var w = document.createElement('div'); w.className = 'fw-w'; host.appendChild(w);
    w.innerHTML = '<p class="muted">Two packages both need <code>debug</code>. Choose the range each one asks for and watch npm\'s layout.</p>' +
      '<div class="row"><label><code>express</code> needs debug <select data-p="express"><option>2.6.9</option><option>4.3.4</option></select></label>' +
      '<label><code>vitest</code> needs debug <select data-p="vitest"><option>2.6.9</option><option selected>4.3.4</option></select></label></div>' +
      '<div class="fw-hoist"><pre class="fw-code"></pre><div class="fw-hoist-side"></div></div>';
    var pre = w.querySelector('pre'), side = w.querySelector('.fw-hoist-side');
    function draw() {
      var e = w.querySelector('[data-p=express]').value, v = w.querySelector('[data-p=vitest]').value, same = e === v;
      pre.textContent = 'node_modules/\n├─ debug/            ' + e + (same ? '   ← shared by both' : '   ← hoisted (placed first)') + '\n├─ express/\n' + (same ? '└─ vitest/\n' : '└─ vitest/\n   └─ node_modules/\n      └─ debug/      ' + v + '   ← nested copy');
      side.innerHTML = same ? '<span class="pill ok">1 copy</span><p>Both ranges are satisfied by one version, so npm dedupes it.</p>' :
        '<span class="pill meh">2 copies</span><p>Node looks for <code>debug</code> in <code>vitest/node_modules</code> first, then walks up. That is how both versions coexist.</p><p class="muted">In Python, Java or Swift this would be a <b>resolution conflict</b>: only one version can be loaded.</p>';
    }
    w.addEventListener('change', draw); draw();
  });
})();
