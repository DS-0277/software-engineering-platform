// Chapter 18 · labs: a Django request in 3D, a Django project in the terminal, a FastAPI venv + uvicorn terminal,
// FastAPI request and WSGI-vs-ASGI workflows, and two pictures (Python frameworks compared, Django's batteries)
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'flask', file: 'ch18-python-frameworks.jpg', title: 'Flask, Django and FastAPI compared',
    alt: 'A warm infographic titled "PYTHON WEB FRAMEWORKS". Three side-by-side cards: Flask (green header, toolbox icon, "micro"), Django (teal header, cabinet icon, "batteries included") and FastAPI (mustard header, lightning icon, "type hints first"). Each card lists Interface (WSGI / WSGI or ASGI / ASGI), Validation (add a library / forms + DRF / Pydantic built in), Database (your choice / Django ORM + migrations / your choice), Admin (none / built in / none), Docs (add-on / drf-spectacular / automatic /docs) and Best for (small services / full products / typed JSON APIs). A takeaway banner: "Same layers, different amounts of built-in help."',
    caption: 'The three Python frameworks you will meet most. Flask gives you a small core and lets you choose; Django gives you almost everything (ORM, admin, auth, migrations) with strong conventions; FastAPI builds validation and docs from type hints and runs on ASGI.' });

  FWPICS.push({ lesson: 'django', file: 'ch18-django-batteries.jpg', title: 'Django\'s batteries, drawer by drawer',
    alt: 'A cosy isometric wooden apothecary cabinet labelled "DJANGO", with labelled drawers and shelves: "URLconf" (a little signpost), "Views" (a reception desk), "Models + ORM" (jars connected to a barrel labelled "database"), "Migrations" (a stack of numbered cards 0001, 0002, 0003), "Templates" (picture frames), "Admin" (a small control panel with a staff figure), "Auth" (a key ring), "Forms" (paper forms with ticks), "Middleware" (a row of nested wooden rings, onion-like), "Settings" (a ledger book). Outside, a courier hands a parcel labelled "request" to the cabinet and receives one labelled "response". Warm oak, cream and terracotta tones.',
    caption: 'Django\'s "batteries included" means the parts most web products need come in one box and are designed to work together: URL routing, views, models with migrations, templates, a staff admin, authentication, forms and a middleware stack, all configured from one settings file.' });

  /* --------------------------------------------------------------- 3D: a Django request */
  FW3D.labs.push({
    id: 'django-request-3d', lesson: 'django', kicker: '3D lab · one request through Django', title: 'From Gunicorn to the template and back',
    brief: 'GET /orders/ travels through the WSGI server, the middleware onion, the URL resolver, a view, the ORM and a template. Then watch the N+1 problem appear in the template, and a missing login.',
    stats: ['Request', 'Now at', 'Queries'],
    stations: [
      { id: 'gun', name: 'GUNICORN', sub: 'WSGI server', color: C.lake, model: 'tower', x: -13, z: 0 },
      { id: 'mw', name: 'MIDDLEWARE', sub: 'security · session · csrf · auth', color: C.mustard, model: 'gate', x: -8, z: -3 },
      { id: 'urls', name: 'URLCONF', sub: 'shop/urls.py → orders/urls.py', color: C.plum, model: 'sign', x: -3, z: 2.5 },
      { id: 'view', name: 'VIEW', sub: 'order_list', color: C.teal, model: 'desk', x: 2, z: -3 },
      { id: 'orm', name: 'ORM', sub: 'QuerySet', color: C.moss, model: 'gears', x: 7, z: 2.5 },
      { id: 'db', name: 'POSTGRES', sub: 'orders, products', color: C.walnut, model: 'drum', x: 12.5, z: -1 },
      { id: 'tpl', name: 'TEMPLATE', sub: 'orders/list.html', color: C.rose, model: 'book', x: 3, z: 7 }
    ],
    tracks: [['gun', 'mw'], ['mw', 'urls'], ['urls', 'view'], ['view', 'orm'], ['orm', 'db'], ['view', 'tpl'], ['tpl', 'orm'], ['tpl', 'mw']],
    code: [
      { f: 'orders/views.py + list.html' },
      { id: 'd1', t: "MIDDLEWARE = [Security…, Session…, Csrf…, Authentication…]" },
      { id: 'd2', t: "path('orders/', include('orders.urls'))  →  path('', views.order_list)" },
      { id: 'd3', t: "@login_required\ndef order_list(request):" },
      { id: 'd4', t: "    orders = request.user.orders.select_related('product')" },
      { id: 'd5', t: "    return render(request, 'orders/list.html', {'orders': orders})" },
      { id: 'd6', t: "{% for o in orders %} {{ o.product.name }} × {{ o.quantity }} {% endfor %}" },
      { id: 'd7', t: "    orders = request.user.orders.all()      # no select_related" }
    ],
    scenarios: [
      { key: 'ok', label: 'Logged in, select_related', tone: 'ok', item: 'GET /orders/', steps: [
        { at: 'gun', pk: 'req', tag: 'environ', result: '0', title: 'Gunicorn calls Django', text: 'A worker turns the HTTP request into environ and calls the WSGI application from shop/wsgi.py.' },
        { at: 'mw', pk: 'req', tag: 'request.user', result: '0', title: 'Through the middleware onion', text: 'Security headers, the session from the cookie, CSRF, and request.user = ana.', lines: ['d1'] },
        { at: 'urls', pk: 'req', tag: 'resolve', result: '0', title: 'The URL resolver', text: 'shop/urls.py includes orders/urls.py; the empty path matches order_list.', lines: ['d2'] },
        { at: 'view', pk: 'req', tag: 'view', result: '0', title: 'The view runs', text: '@login_required passes. The QuerySet is built but not run yet: QuerySets are lazy.', lines: ['d3', 'd4'] },
        { at: 'tpl', pk: 'req', tag: 'render', result: '0', title: 'Rendering starts', text: 'The template loops over orders, which finally evaluates the QuerySet.', lines: ['d5', 'd6'] },
        { at: 'orm', pk: 'req', tag: 'JOIN', result: '1', title: 'One SQL query with a JOIN', text: 'select_related(\'product\') fetched each product with its order.', lines: ['d4'] },
        { at: 'db', pk: 'res', tag: '25 rows', result: '1', title: 'Rows come back', text: 'The ORM builds Order objects with their products attached.' },
        { at: 'mw', pk: 'res', tag: 'outward', result: '1', title: 'Back out through the onion', text: 'On the way out, middleware adds the session cookie and security headers in reverse order.' },
        { at: 'gun', pk: 'res', tag: '200', result: '1 query', title: '200 OK', text: 'HTML for 25 orders in one database round trip.' }
      ] },
      { key: 'nplus1', label: 'N+1 in the template', tone: 'bad', item: 'GET /orders/', bad: ['d7'], steps: [
        { at: 'view', pk: 'req', tag: '.all()', result: '0', title: 'No select_related', text: 'The view passes request.user.orders.all().', lines: ['d7'] },
        { at: 'orm', pk: 'req', tag: 'orders', result: '1', title: 'One query for the orders', text: 'The template\'s loop loads 25 orders.', lines: ['d6'] },
        { at: 'tpl', pk: 'warn', tag: 'o.product', result: '2…26', title: 'Each {{ o.product.name }} queries again', text: 'Touching a foreign key that wasn\'t loaded runs a query per order.', lines: ['d6'] },
        { at: 'db', pk: 'stuck', tag: '26 queries', result: '26 queries',
          title: '26 round trips for one page',
          text: 'With 100 orders it would be 101. django-debug-toolbar shows the duplicates.',
          pop: { kind: 'red', t: 'Flow broken: N+1 queries', p: 'The template touched a related object for every row, so the ORM ran one query per order. Load relations up front: select_related for foreign keys (JOIN), prefetch_related for many-to-many and reverse relations.', fix: 'ok', fixStep: 3 } }
      ] },
      { key: 'anon', label: 'Not logged in', tone: 'warn', item: 'GET /orders/ (anonymous)', steps: [
        { at: 'mw', pk: 'req', tag: 'AnonymousUser', result: '0', title: 'No session', text: 'AuthenticationMiddleware sets request.user to AnonymousUser.', lines: ['d1'] },
        { at: 'urls', pk: 'req', tag: 'resolve', result: '0', title: 'Resolved as before', text: 'The URL still matches order_list.', lines: ['d2'] },
        { at: 'view', pk: 'warn', tag: '302', result: '0', title: '@login_required redirects', text: 'The decorator returns a redirect to /accounts/login/?next=/orders/ before the view body runs.', lines: ['d3'] },
        { at: 'gun', pk: 'res', tag: '302 Found', result: '0 queries', title: 'Redirected to log in',
          text: 'No database work happened.',
          pop: { kind: 'warn', t: 'Protected on purpose', p: 'login_required (or LoginRequiredMixin for class-based views) is Django\'s per-view auth check. After login, the next parameter sends the user back to /orders/.' } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: Django project */
  FWTERM.labs.push({
    id: 'django-term', lesson: 'django', kicker: 'Terminal lab · manage.py', title: 'Create a Django project, a model and the admin',
    brief: 'Set up a virtual environment, start a project and an app, write a model, make and apply migrations, create an admin user and run the server.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: python -m venv .venv'],
    init: function () { return { venv: false, active: false, django: false, project: false, app: false, model: false, mig: false, applied: false, su: false, run: false, appRegistered: false }; },
    commands: [
      { re: /^python3? -m venv \.venv$/, help: 'python -m venv .venv', run: function (s) { s.venv = true; return ''; } },
      { re: /^source \.venv\/bin\/activate$/, help: 'source .venv/bin/activate', run: function (s) { if (!s.venv) return { out: 'no such file: .venv/bin/activate', err: true }; s.active = true; return '(.venv) is now active'; } },
      { re: /^pip install django$/, help: 'pip install django', run: function (s) { if (!s.active) return { out: 'error: externally-managed-environment\n  Create and activate a virtual environment first.', err: true }; s.django = true; return 'Collecting django\nInstalling collected packages: sqlparse, asgiref, django\nSuccessfully installed asgiref-3.9 django-5.2 sqlparse-0.5'; } },
      { re: /^django-admin startproject library \.$/, help: 'django-admin startproject library .', run: function (s) { if (!s.django) return { out: 'zsh: command not found: django-admin', err: true }; s.project = true; return ''; } },
      { re: /^python3? manage\.py startapp catalog$/, help: 'python manage.py startapp catalog', run: function (s) { if (!s.project) return { out: "can't open file 'manage.py'", err: true }; s.app = true; return ''; } },
      { re: /^ls( catalog)?$/, help: 'ls catalog', run: function (s, m) { if (m[1]) return s.app ? '__init__.py  admin.py  apps.py  migrations/  models.py  tests.py  views.py' : { out: 'ls: catalog: No such file or directory', err: true }; return (s.project ? 'library/  manage.py' : '') + (s.app ? '  catalog/' : '') + (s.applied ? '  db.sqlite3' : ''); } },
      { re: /^add model$/, help: 'add model   (writes Book in catalog/models.py and registers it in admin.py)', run: function (s) { if (!s.app) return { out: 'No catalog app yet.', err: true }; s.model = true; return "EDIT catalog/models.py\nclass Book(models.Model):\n    title = models.CharField(max_length=200)\n    author = models.CharField(max_length=120)\n    published = models.DateField(null=True, blank=True)\n\nEDIT catalog/admin.py\nadmin.site.register(Book)"; } },
      { re: /^python3? manage\.py makemigrations( catalog)?$/, help: 'python manage.py makemigrations', run: function (s) {
        if (!s.model) return 'No changes detected';
        if (!s.appRegistered) return { out: "No changes detected\n\n(catalog is not in INSTALLED_APPS, so Django doesn't see its models)", err: true };
        s.mig = true; return "Migrations for 'catalog':\n  catalog/migrations/0001_initial.py\n    + Create model Book";
      } },
      { re: /^add catalog to INSTALLED_APPS$|^register app$/, help: 'register app   (adds "catalog" to INSTALLED_APPS in library/settings.py)', run: function (s) { if (!s.project) return { out: 'No project yet.', err: true }; s.appRegistered = true; return "EDIT library/settings.py\nINSTALLED_APPS = [\n    'django.contrib.admin', 'django.contrib.auth', …,\n+   'catalog',\n]"; } },
      { re: /^python3? manage\.py migrate$/, help: 'python manage.py migrate', run: function (s) { if (!s.project) return { out: "can't open file 'manage.py'", err: true }; s.applied = true; return 'Operations to perform:\n  Apply all migrations: admin, auth, contenttypes, sessions' + (s.mig ? ', catalog' : '') + '\nRunning migrations:\n  Applying contenttypes.0001_initial... OK\n  Applying auth.0001_initial... OK\n  …\n' + (s.mig ? '  Applying catalog.0001_initial... OK\n' : '') + '  Applying sessions.0001_initial... OK'; } },
      { re: /^python3? manage\.py createsuperuser$/, help: 'python manage.py createsuperuser', run: function (s) { if (!s.applied) return { out: 'django.db.utils.OperationalError: no such table: auth_user\n(run migrate first)', err: true }; s.su = true; return 'Username: dara\nEmail address: \nPassword: ••••••••\nPassword (again): ••••••••\nSuperuser created successfully.'; } },
      { re: /^python3? manage\.py runserver$/, help: 'python manage.py runserver', run: function (s) { if (!s.project) return { out: "can't open file 'manage.py'", err: true }; s.run = true; var warn = s.applied ? '' : '\nYou have 18 unapplied migration(s). Run \'python manage.py migrate\' to apply them.'; return 'Watching for file changes with StatReloader\nSystem check identified no issues (0 silenced).' + warn + '\nDjango version 5.2, using settings \'library.settings\'\nStarting development server at http://127.0.0.1:8000/\nQuit the server with CONTROL-C.' + (s.su && s.mig && s.applied ? '\n[21/Dec/2026 23:10:02] "GET /admin/catalog/book/ HTTP/1.1" 200 4120   ← Books appear in the admin' : ''); } }
    ],
    missions: [
      { text: 'Create and activate a virtual environment, install Django', done: function (s) { return s.django; } },
      { text: 'Start the project and the catalog app', done: function (s) { return s.project && s.app; } },
      { text: 'Add the Book model and create its migration', done: function (s) { return s.mig; } },
      { text: 'Migrate, create a superuser and see Books in the admin', done: function (s) { return s.su && s.run && s.mig && s.applied; } }
    ],
    solution: ['python -m venv .venv', 'source .venv/bin/activate', 'pip install django', 'django-admin startproject library .', 'python manage.py startapp catalog', 'add model', 'register app', 'python manage.py makemigrations', 'python manage.py migrate', 'python manage.py createsuperuser', 'python manage.py runserver'],
    panel: function (s) {
      return '<h5>Environment</h5><div class="files"><span class="' + (s.active ? 'stg' : '') + '">.venv ' + (s.active ? 'active' : s.venv ? 'created' : '–') + '</span>' + (s.django ? '<span class="stg">django 5.2</span>' : '') + '</div>' +
        '<h5>Project</h5><div class="files">' + (s.project ? '<span class="stg">library/</span>' : '') + (s.app ? '<span class="' + (s.appRegistered ? 'stg' : s.model ? 'bad' : '') + '">catalog ' + (s.appRegistered ? '(installed)' : '(not in INSTALLED_APPS)') + '</span>' : '') + (s.mig ? '<span class="stg">0001_initial</span>' : '') + (s.applied ? '<span class="stg">db.sqlite3</span>' : '') + (s.su ? '<span class="stg">superuser dara</span>' : '') + '</div>';
    }
  });

  /* --------------------------------------------------------------- workflow: FastAPI request */
  FWFLOW.labs.push({
    id: 'fastapi-request-flow', lesson: 'fastapi', kicker: 'Workflow · what FastAPI does around your function', title: 'POST /api/orders in FastAPI',
    brief: 'Follow one request through Uvicorn, routing, dependency resolution, Pydantic validation, your function, the response model and the dependency cleanup.',
    w: 940, h: 340,
    nodes: [
      { id: 'uv', x: 20, y: 30, w: 160, h: 64, label: 'Uvicorn', sub: 'ASGI server', color: '#3f7fb3' },
      { id: 'route', x: 220, y: 30, w: 170, h: 64, label: 'Router', sub: 'POST /api/orders/', color: '#7a4a8c' },
      { id: 'deps', x: 430, y: 30, w: 220, h: 64, label: 'Dependencies', sub: 'get_db → get_current_user', color: '#d99a12' },
      { id: 'val', x: 690, y: 30, w: 230, h: 64, label: 'Pydantic: OrderIn', sub: '422 on bad input', color: '#c4677a' },
      { id: 'fn', x: 690, y: 230, w: 230, h: 64, label: 'create_order(…)', sub: 'your async function', color: '#5f8a2e' },
      { id: 'out', x: 400, y: 230, w: 240, h: 64, label: 'response_model OrderOut', sub: 'filter + serialise', color: '#17807a' },
      { id: 'clean', x: 20, y: 230, w: 330, h: 64, label: 'Cleanup', sub: 'code after yield: db.close()', color: '#8a7560', shape: 'pill' }
    ],
    edges: [{ from: 'uv', to: 'route' }, { from: 'route', to: 'deps' }, { from: 'deps', to: 'val' }, { from: 'val', to: 'fn' }, { from: 'fn', to: 'out' }, { from: 'out', to: 'clean' }],
    steps: [
      { title: 'Uvicorn receives the request', text: 'It builds the ASGI scope and calls the FastAPI app (a Starlette app underneath).', on: ['uv'] },
      { title: 'Routing', text: 'POST /api/orders/ matches create_order on the orders APIRouter.', on: ['uv', 'route'], go: [['uv', 'route']] },
      { title: 'Solve dependencies', text: 'get_db yields a session; get_current_user needs the token and the session. get_db is used twice but runs once (cached per request). A missing token raises HTTPException(401) here.', on: ['route', 'deps'], go: [['route', 'deps']] },
      { title: 'Validate the body', text: 'The JSON body becomes an OrderIn. quantity 0 fails Field(ge=1): 422 with loc ["body", "quantity"]. Your function never runs.', on: ['deps', 'val'], go: [['deps', 'val']] },
      { title: 'Your function', text: 'create_order receives typed, validated values and awaits the service.', on: ['val', 'fn'], go: [['val', 'fn']] },
      { title: 'Shape the response', text: 'The returned object is validated against OrderOut: cost_price is not in OrderOut, so it is dropped. Status 201 from the decorator.', on: ['fn', 'out'], go: [['fn', 'out']] },
      { title: 'Cleanup', text: 'After the response, code after each yield runs in reverse order: the DB session closes even if the function raised.', on: ['out', 'clean'], go: [['out', 'clean']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: WSGI vs ASGI */
  FWFLOW.labs.push({
    id: 'wsgi-asgi-flow', lesson: 'wsgiasgi', kicker: 'Workflow · two ways to wait', title: 'Three slow requests on WSGI and on ASGI',
    brief: 'Three requests each wait 300 ms for a partner API. See how a sync WSGI worker and an async ASGI worker spend that time.',
    w: 940, h: 340,
    nodes: [
      { id: 'reqs', x: 20, y: 140, w: 150, h: 64, label: '3 requests', sub: 'each waits 300 ms', color: '#d9622b', shape: 'pill' },
      { id: 'gun', x: 230, y: 30, w: 190, h: 64, label: 'Gunicorn', sub: '1 sync worker', color: '#3f7fb3' },
      { id: 'w1', x: 480, y: 30, w: 200, h: 64, label: 'Worker busy', sub: 'one request at a time', color: '#c8372d' },
      { id: 'wt', x: 740, y: 30, w: 180, h: 64, label: '≈ 900 ms', sub: 'last one finishes', color: '#8a7560', shape: 'doc' },
      { id: 'uv', x: 230, y: 250, w: 190, h: 64, label: 'Uvicorn', sub: '1 async worker', color: '#17807a' },
      { id: 'loop', x: 480, y: 250, w: 200, h: 64, label: 'Event loop', sub: 'awaits all three', color: '#5f8a2e' },
      { id: 'at', x: 740, y: 250, w: 180, h: 64, label: '≈ 300 ms', sub: 'all finish together', color: '#d99a12', shape: 'doc' }
    ],
    edges: [{ from: 'reqs', to: 'gun' }, { from: 'gun', to: 'w1' }, { from: 'w1', to: 'wt' }, { from: 'reqs', to: 'uv' }, { from: 'uv', to: 'loop' }, { from: 'loop', to: 'at' }],
    steps: [
      { title: 'Three requests arrive together', text: 'Each handler calls a partner API that answers after 300 ms.', on: ['reqs'] },
      { title: 'WSGI: the worker is held while it waits', text: 'app(environ, start_response) must return the whole response; while the HTTP call waits, that worker can do nothing else.', on: ['reqs', 'gun', 'w1'], go: [['reqs', 'gun'], ['gun', 'w1']], bad: ['w1'] },
      { title: 'Requests queue up', text: 'Request 2 starts at 300 ms, request 3 at 600 ms and finishes at about 900 ms. More workers or threads help, but each costs memory.', on: ['w1', 'wt'], go: [['w1', 'wt']] },
      { title: 'ASGI: await gives the worker back', text: 'With an async HTTP client, await partner.get(...) suspends the handler and the event loop starts the next request.', on: ['reqs', 'uv', 'loop'], go: [['reqs', 'uv'], ['uv', 'loop']] },
      { title: 'All three wait at the same time', text: 'The three waits overlap and all respond after about 300 ms, from one worker. This only works if every call in the path is async: one blocking call stalls the loop.', on: ['loop', 'at'], go: [['loop', 'at']] }
    ]
  });
})();
