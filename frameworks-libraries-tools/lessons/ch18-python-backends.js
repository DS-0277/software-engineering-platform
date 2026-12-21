// Frameworks, Libraries & Tools · Chapter 18 · Python backend frameworks
// Python can't run in this page, so the Python code is shown to read, and each exercise rebuilds the framework's key
// mechanism in JavaScript (URL converters, Django's middleware onion, DRF serializers, FastAPI dependencies, ASGI).
var PY_NOTE = '<p class="muted">Python does not run in this page, so the Python code here is for reading. Each exercise rebuilds the framework\'s key mechanism in JavaScript, which is the best way to understand what Flask, Django or FastAPI does for you. On your own computer: <code>python -m venv .venv</code>, <code>pip install flask</code> (or django, fastapi uvicorn), then run the examples as shown.</p>';

window.LESSONS.push({
  id: 'flask',
  title: 'Flask: a micro-framework with routes, blueprints and the app factory',
  summary: 'Flask\'s small core: route decorators with URL converters, request and response objects, the application and request contexts, blueprints for features, the app-factory pattern, extensions, and how Flask maps onto the layers from Chapter 16.',
  sections: [
    { heading: 'The problem', html: `<p>Flask is Python's Express: tiny, flexible and everywhere, from internal tools to large APIs. Its "micro" core means you choose your own structure, ORM and validation, so it helps to know Flask's own conventions (blueprints, the app factory, extensions) and its one unusual idea: the request is available as a global-looking <code>request</code> object.</p>${PY_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Routes</b>: <code>@app.get('/orders/&lt;int:order_id&gt;')</code>. <b>Converters</b> (<code>string</code> default, <code>int</code>, <code>float</code>, <code>path</code>, <code>uuid</code>) match and convert path segments; a non-number for <code>&lt;int:…&gt;</code> is simply a 404.</li><li><b>Request data</b>: <code>request.args</code> (query), <code>request.get_json()</code> (body), <code>request.headers</code>, <code>request.form</code>, <code>request.files</code>.</li><li><b>Responses</b>: return a dict (→ JSON), a string, or a tuple <code>(body, status, headers)</code>; <code>abort(404)</code> raises an HTTP error.</li><li><b>Contexts</b>: <code>request</code>, <code>g</code> (per-request storage) and <code>current_app</code> look global but are bound to the current request via context variables.</li><li><b>Hooks</b>: <code>before_request</code>, <code>after_request</code>, <code>teardown_request</code>, and <code>@app.errorhandler(404)</code> as the global error handler.</li><li><b>Blueprints</b> group routes per feature and are registered with a <code>url_prefix</code>, like Express routers.</li><li><b>App factory</b>: <code>create_app(config)</code> builds and configures the app, so tests can create one with test settings.</li></ul><p>Try URL converters in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>Flask is built on Werkzeug (WSGI toolkit: routing, request/response objects, the dev server) and Jinja2 (templates). Werkzeug's router compiles rules into regular expressions per converter and sorts them by complexity, so static rules win over dynamic ones regardless of order (unlike Express). Flask is a WSGI app (lesson 18.5); since Flask 2 views can be <code>async def</code>, but each request still occupies a worker, so heavy async work fits FastAPI or Quart better. In production Flask runs under Gunicorn or uWSGI, not <code>flask run</code>.</p>` },
    { heading: 'Worked example', html: `<pre><code># app/orders/routes.py
from flask import Blueprint, request, abort, jsonify
from .service import order_service

bp = Blueprint('orders', __name__)

@bp.get('/&lt;int:order_id&gt;')
def get_order(order_id: int):
    order = order_service.get(order_id)
    if order is None:
        abort(404, description='Order not found')
    return order.to_dict()                         # dict → JSON

@bp.post('/')
def create_order():
    data = request.get_json(silent=True) or {}
    if not isinstance(data.get('quantity'), int):
        return {'errors': {'quantity': 'Must be a whole number'}}, 400
    order = order_service.place(data)
    return order.to_dict(), 201, {'Location': f'/api/orders/{order.id}'}

# app/__init__.py: the application factory
def create_app(config='config.Production'):
    app = Flask(__name__)
    app.config.from_object(config)
    db.init_app(app)                               # Flask-SQLAlchemy extension
    app.register_blueprint(bp, url_prefix='/api/orders')

    @app.errorhandler(404)
    def not_found(e):
        return {'error': e.description}, 404
    return app

# run:  flask --app app run --debug        production:  gunicorn 'app:create_app()'</code></pre>` },
    { heading: 'In real tools', html: `<p>Extensions: Flask-SQLAlchemy, Flask-Migrate (Alembic), Flask-Login, Flask-WTF, flask-smorest or APIFlask (OpenAPI + validation with marshmallow), Flask-CORS, Flask-Limiter. Testing: <code>app.test_client()</code> with pytest. Related: Quart (async Flask API), Connexion (spec-first). Many companies run Flask for internal APIs and ML model serving.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Running <code>flask run</code> in production.</li><li>Circular imports when everything imports <code>app</code> (use the factory + <code>current_app</code>).</li><li>Using <code>request</code> outside a request context (background threads).</li><li>Putting all routes in one file.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>App factory + blueprints per feature.</li><li>Services and repositories outside the view functions.</li><li>Validate with marshmallow/pydantic; register JSON error handlers.</li><li>Gunicorn (or uWSGI) behind a reverse proxy in production.</li></ol>` }
  ],
  recap: [
    'Routes with converters: <int:id>, <path:p>, <uuid:id>.',
    'Return dicts, strings or (body, status, headers) tuples.',
    'request, g and current_app are context-bound "globals".',
    'Blueprints group features; create_app() builds configurable apps.',
    'Flask is WSGI on Werkzeug; run it with Gunicorn in production.'
  ],
  exercises: [
    {
      id: 'fl-converters', title: 'Flask URL rules with converters (in JS)',
      instructions: '<p>Write <code>makeUrlMap(rules)</code> where each rule is <code>{ rule, endpoint, methods }</code> with Flask syntax like <code>\'/orders/&lt;int:order_id&gt;\'</code>. Return <code>{ match(method, path) }</code> giving <code>{ endpoint, args }</code> or throwing errors with a <code>code</code> property:</p><ul><li>Converters: <code>&lt;name&gt;</code> or <code>&lt;string:name&gt;</code> (one segment, no <code>/</code>), <code>&lt;int:name&gt;</code> (digits only → number), <code>&lt;float:name&gt;</code> (digits with a dot, like <code>2.5</code> → number), <code>&lt;path:name&gt;</code> (rest including slashes).</li><li>Like Werkzeug, a rule with <b>fewer converters wins</b> regardless of order (static beats dynamic); ties keep registration order.</li><li>No rule matches the path → error code <code>404</code>. Path matches but not the method → code <code>405</code> with <code>validMethods</code> (sorted).</li></ul>',
      starter: `function makeUrlMap(rules) {
  return {
    match(method, path) {
      const r = rules.find(r => r.rule === path && r.methods.includes(method));
      if (!r) { const e = new Error('Not Found'); e.code = 404; throw e; }
      return { endpoint: r.endpoint, args: {} };
    }
  };
}`,
      solution: `function makeUrlMap(rules) {
  const CONV = { string: '([^/]+)', int: '(\\\\d+)', float: '(\\\\d+\\\\.\\\\d+)', path: '(.+)' };
  const compiled = rules.map((r, order) => {
    const names = [], types = [];
    const src = r.rule.replace(/[.*+?^$()|[\\]\\\\]/g, '\\\\$&').replace(/<(?:(\\w+):)?(\\w+)>/g, (_, type = 'string', name) => { names.push(name); types.push(type); return CONV[type]; });
    return { ...r, re: new RegExp('^' + src + '$'), names, types, order };
  }).sort((a, b) => a.names.length - b.names.length || a.order - b.order);
  return {
    match(method, path) {
      const allowed = new Set();
      for (const r of compiled) {
        const m = r.re.exec(path);
        if (!m) continue;
        if (!r.methods.includes(method)) { r.methods.forEach(x => allowed.add(x)); continue; }
        const args = {};
        r.names.forEach((n, i) => { args[n] = r.types[i] === 'int' || r.types[i] === 'float' ? Number(m[i + 1]) : m[i + 1]; });
        return { endpoint: r.endpoint, args };
      }
      const e = new Error(allowed.size ? 'Method Not Allowed' : 'Not Found');
      e.code = allowed.size ? 405 : 404;
      if (allowed.size) e.validMethods = [...allowed].sort();
      throw e;
    }
  };
}`,
      tests: `
        const map = makeUrlMap([
          { rule: '/orders/<int:order_id>', endpoint: 'orders.get', methods: ['GET', 'PATCH'] },
          { rule: '/orders/<name>', endpoint: 'orders.by_name', methods: ['GET'] },
          { rule: '/orders/latest', endpoint: 'orders.latest', methods: ['GET'] },
          { rule: '/files/<path:filename>', endpoint: 'files', methods: ['GET'] },
          { rule: '/price/<float:amount>', endpoint: 'price', methods: ['GET'] }
        ]);
        const err = f => { try { f(); } catch (e) { return [e.code, e.validMethods]; } return 'no error'; };
        test('int converter', () => assertEqual(map.match('GET', '/orders/42'), { endpoint: 'orders.get', args: { order_id: 42 } }));
        test('static beats dynamic regardless of order', () => assertEqual(map.match('GET', '/orders/latest').endpoint, 'orders.latest'));
        test('non-digits fall to string rule', () => assertEqual(map.match('GET', '/orders/oak'), { endpoint: 'orders.by_name', args: { name: 'oak' } }));
        test('path converter', () => assertEqual(map.match('GET', '/files/img/2026/oak.png').args, { filename: 'img/2026/oak.png' }));
        test('float converter', () => assertEqual(map.match('GET', '/price/2.5').args, { amount: 2.5 }));
        test('405', () => assertEqual(err(() => map.match('DELETE', '/orders/42')), [405, ['GET', 'PATCH']]));
        test('404', () => assertEqual(err(() => map.match('GET', '/price/abc')), [404, undefined]));
      `,
      hint: 'Turn each <type:name> into a capture group, sort rules by number of converters, then try them in order and collect methods for 405.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'fl-prod', title: 'Deploying a Flask app',
      instructions: '<p>A Flask API is started in production with <code>flask run --host 0.0.0.0</code>. Under load it answers slowly and the logs say "WARNING: This is a development server". What should change?</p>',
      options: [
        { text: 'Run it with a production WSGI server such as Gunicorn (several workers) behind a reverse proxy', why: 'The dev server is single-process and not hardened.' },
        { text: 'Turn debug mode on', why: 'Dangerous in production (interactive debugger).' },
        { text: 'Rewrite it in Django', why: 'The server, not the framework, is the issue.' },
        { text: 'Add more blueprints', why: 'Blueprints organise code; they don\'t serve traffic.' }
      ],
      answer: 0,
      hint: 'What does the warning recommend?'
    }
  ],
  quiz: [
    { q: 'In Flask, /orders/abc against the rule /orders/<int:order_id> gives:', options: ['404 (the converter doesn\'t match)', 'order_id = "abc"', '500'], answer: 0, explain: 'Converters match and convert.' },
    { q: 'Returning (body, 201, {"Location": url}) from a view:', options: ['Sets body, status and headers', 'Returns a tuple as JSON', 'Is an error'], answer: 0, explain: 'Flask response tuples.' },
    { q: 'A blueprint is closest to:', options: ['An Express Router mounted at a prefix', 'A database model', 'A template'], answer: 0, explain: 'register_blueprint(bp, url_prefix=…).' },
    { q: 'Why use an app factory (create_app)?', options: ['To build apps with different config, e.g. for tests, and avoid circular imports', 'It is faster', 'Flask requires it'], answer: 0, explain: 'Configurable instances.' },
    { q: 'Flask is built on:', options: ['Werkzeug (WSGI) and Jinja2', 'Starlette', 'Express'], answer: 0, explain: 'FastAPI is on Starlette.' }
  ],
  project: {
    id: 'fl-project', title: 'Structure a growing Flask API',
    kind: 'decision',
    instructions: '<p>A Flask app has grown to one 2,000-line <code>app.py</code> with 45 routes, SQL in view functions, and tests that need a real database. Propose a new structure using Flask conventions and the layers from Chapter 16.</p>',
    prompts: [{ label: 'Folder structure.', rows: 8 }, { label: 'Testing setup.', rows: 3 }],
    checklist: ['create_app factory with config classes.', 'Blueprint per feature (orders, users, products).', 'service.py and repository.py per feature.', 'Extensions initialised in extensions.py.', 'Tests: create_app(TestConfig), test_client, SQLite or a test Postgres, fakes for services.'],
    model: '<pre>app/\n  __init__.py      create_app(config)\n  extensions.py    db = SQLAlchemy(); migrate = Migrate()\n  errors.py        JSON error handlers\n  orders/  __init__.py (bp)  routes.py  schemas.py  service.py  repository.py\n  users/ …  products/ …\nconfig.py          Base, Development, Test, Production\nwsgi.py            app = create_app()\ntests/  conftest.py (app fixture, client fixture)  orders/test_routes.py  orders/test_service.py</pre><p>Views parse and validate (marshmallow or pydantic schemas), call services, return dicts. Services hold rules and take repositories as arguments. Tests build <code>create_app(\'config.Test\')</code> with a transactional test database; service tests use fake repositories and need no database.</p>',
    hint: 'Factory, blueprints, layers.'
  }
});

window.LESSONS.push({
  id: 'django',
  title: 'Django: the batteries-included framework (MTV, ORM, admin, migrations)',
  summary: 'Django\'s full stack: projects and apps, URLconf, views (functions and classes), models with the ORM and migrations, templates, the admin, settings, the middleware list, and auth. How Django\'s "MTV" maps to the layers you know.',
  sections: [
    { heading: 'The problem', html: `<p>Some projects need everything at once: database models, migrations, an admin screen for staff, user accounts, forms, security defaults, templates. Building that from micro-libraries takes weeks. Django ships it all, tested together, with strong conventions. The price is learning those conventions and working with them, not against them.</p>${PY_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Project and apps</b>: <code>django-admin startproject shop</code> creates settings and the root URLconf; <code>python manage.py startapp orders</code> creates a feature "app" with <code>models.py</code>, <code>views.py</code>, <code>admin.py</code>, <code>tests.py</code>, <code>migrations/</code>.</li><li><b>MTV</b>: <b>M</b>odel (data and often business methods), <b>T</b>emplate (HTML), <b>V</b>iew (the controller: takes a request, returns a response). Django's "view" is what other frameworks call a controller.</li><li><b>URLconf</b>: <code>urlpatterns = [path('orders/&lt;int:pk&gt;/', views.order_detail, name='order-detail')]</code>, with <code>include()</code> per app.</li><li><b>ORM</b>: <code>Order.objects.filter(customer=user).select_related('product')</code>; migrations generated by <code>makemigrations</code>, applied by <code>migrate</code>.</li><li><b>Admin</b>: register a model and get a full CRUD back-office.</li><li><b>Middleware</b>: a list in <code>settings.MIDDLEWARE</code> (security, sessions, CSRF, auth, messages), wrapped around every view like an onion.</li><li><b>Auth</b>: users, groups, permissions, sessions, login views, password hashing built in.</li></ul><p>Follow one request through Django in the 3D lab; set up a project in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>Each middleware is a factory <code>def mw(get_response): def middleware(request): …; return get_response(request) …</code>: code before calling <code>get_response</code> runs on the way in, code after on the way out, so the list forms an onion (first in the list = outermost). The URL resolver tries patterns in order. The ORM builds SQL lazily: a QuerySet runs its query only when iterated, sliced or evaluated, which is why <code>select_related</code> (JOIN) and <code>prefetch_related</code> (second query) matter for N+1. Django is WSGI by default and supports ASGI (async views, <code>asgi.py</code>) since 3.x.</p>` },
    { heading: 'Worked example', html: `<pre><code># orders/models.py
class Order(models.Model):
    customer = models.ForeignKey(User, on_delete=models.PROTECT, related_name='orders')
    product = models.ForeignKey('catalog.Product', on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    def total(self):
        return self.product.price * self.quantity

# orders/views.py
@login_required
def order_list(request):
    orders = request.user.orders.select_related('product').order_by('-created_at')
    return render(request, 'orders/list.html', {'orders': orders})

class OrderDetail(LoginRequiredMixin, DetailView):          # class-based view
    model = Order
    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user)  # ownership check

# orders/urls.py
urlpatterns = [
    path('', views.order_list, name='order-list'),
    path('&lt;int:pk&gt;/', views.OrderDetail.as_view(), name='order-detail'),
]
# shop/urls.py
urlpatterns = [path('admin/', admin.site.urls), path('orders/', include('orders.urls'))]

# orders/admin.py
@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'customer', 'product', 'quantity', 'created_at')
    list_filter = ('created_at',)</code></pre>` },
    { heading: 'In real tools', html: `<p>Django REST framework (next lesson), django-ninja (FastAPI-style APIs on Django), django-allauth (social login), Celery (background jobs), django-environ (settings from env), django-debug-toolbar, pytest-django. Admin themes and HTMX are popular for server-rendered UIs. Used by Instagram, Mozilla, many newsrooms and governments.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>N+1 queries in templates (<code>{{ order.product.name }}</code> in a loop without <code>select_related</code>).</li><li>Giant views; business rules belong in model methods or a services module.</li><li>Editing applied migrations instead of adding new ones.</li><li><code>DEBUG = True</code> or a committed <code>SECRET_KEY</code> in production.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>One app per domain area; keep apps small.</li><li>Fat models or a services layer, thin views.</li><li>Always check <code>python manage.py check --deploy</code>.</li><li>Use the admin for staff tools instead of building them.</li></ol>` }
  ],
  recap: [
    'Project = settings + root URLconf; apps = features.',
    'MTV: model, template, view (Django\'s view = controller).',
    'ORM QuerySets are lazy; select_related/prefetch_related avoid N+1.',
    'Migrations: makemigrations then migrate.',
    'Middleware is an onion of get_response wrappers.'
  ],
  exercises: [
    {
      id: 'dj-onion', title: 'Django\'s middleware onion (in JS)',
      instructions: '<p>Django middleware is a factory: <code>getResponse =&gt; (request =&gt; response)</code>. Write <code>buildHandler(middlewareList, view)</code> that wraps <code>view</code> so the <b>first</b> middleware in the list is the <b>outermost</b>, exactly like Django\'s <code>settings.MIDDLEWARE</code>. Then write two middleware factories:</p><ul><li><code>timing(clock)</code>: on the way out sets <code>response.headers[\'Server-Timing\'] = \'app;dur=\' + (clock() - start)</code>.</li><li><code>loginRequired(publicPaths)</code>: if <code>request.path</code> is not in <code>publicPaths</code> and <code>request.user</code> is missing, return <code>{ status: 302, headers: { Location: \'/login/?next=\' + request.path } }</code> without calling the next layer.</li></ul><p>Responses are plain objects <code>{ status, headers, body }</code>.</p>',
      starter: `function buildHandler(middlewareList, view) {
  return view;
}
function timing(clock) { return getResponse => request => getResponse(request); }
function loginRequired(publicPaths) { return getResponse => request => getResponse(request); }`,
      solution: `function buildHandler(middlewareList, view) {
  return middlewareList.reduceRight((inner, factory) => factory(inner), view);
}
function timing(clock) {
  return getResponse => request => {
    const start = clock();
    const response = getResponse(request);
    response.headers = response.headers || {};
    response.headers['Server-Timing'] = 'app;dur=' + (clock() - start);
    return response;
  };
}
function loginRequired(publicPaths) {
  return getResponse => request => {
    if (!publicPaths.includes(request.path) && !request.user) return { status: 302, headers: { Location: '/login/?next=' + request.path } };
    return getResponse(request);
  };
}`,
      tests: `
        const trace = [];
        const tag = name => getResponse => request => { trace.push('in ' + name); const r = getResponse(request); trace.push('out ' + name); return r; };
        const view = req => { trace.push('view'); return { status: 200, headers: {}, body: 'orders for ' + req.user }; };
        test('first middleware is outermost', () => { trace.length = 0; buildHandler([tag('Security'), tag('Session'), tag('Auth')], view)({ path: '/orders/', user: 'ana' }); assertEqual(trace, ['in Security', 'in Session', 'in Auth', 'view', 'out Auth', 'out Session', 'out Security']); });
        test('timing header', () => { let t = 100; const clock = () => (t += 7); const r = buildHandler([timing(clock)], view)({ path: '/', user: 'ana' }); assertEqual(r.headers['Server-Timing'], 'app;dur=7'); });
        test('redirects anonymous users', () => { trace.length = 0; const r = buildHandler([loginRequired(['/login/'])], view)({ path: '/orders/' }); assertEqual(r, { status: 302, headers: { Location: '/login/?next=/orders/' } }); assertEqual(trace, []); });
        test('public path passes', () => assertEqual(buildHandler([loginRequired(['/login/'])], r => ({ status: 200, headers: {}, body: 'login form' }))({ path: '/login/' }).body, 'login form'));
        test('timing wraps the redirect too', () => { let t = 0; const r = buildHandler([timing(() => (t += 2)), loginRequired([])], view)({ path: '/x/' }); assertEqual([r.status, r.headers['Server-Timing']], [302, 'app;dur=2']); });
      `,
      hint: 'reduceRight over the list: each factory wraps the handler built so far, so the first one ends up outermost.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'dj-file', title: 'Which Django file?',
      instructions: '<p>Where does each piece of code go in a Django app?</p>',
      buckets: ['models.py', 'views.py', 'urls.py', 'admin.py', 'settings.py'],
      items: [
        { text: 'class Order(models.Model) with fields', bucket: 'models.py', why: 'Data definitions.' },
        { text: "path('<int:pk>/', OrderDetail.as_view())", bucket: 'urls.py', why: 'URLconf.' },
        { text: 'A function that takes request and returns render(...)', bucket: 'views.py', why: 'View (controller).' },
        { text: '@admin.register(Order)', bucket: 'admin.py', why: 'Back-office.' },
        { text: "MIDDLEWARE = ['django.middleware.security.SecurityMiddleware', …]", bucket: 'settings.py', why: 'Project settings.' },
        { text: 'def total(self): return self.product.price * self.quantity', bucket: 'models.py', why: 'Model method: business logic close to data.' }
      ],
      hint: 'Data, request handling, URLs, admin, configuration.'
    }
  ],
  quiz: [
    { q: 'In Django\'s MTV, the "view" is:', options: ['The function or class that handles a request (a controller elsewhere)', 'The HTML template', 'The database table'], answer: 0, explain: 'Templates are the T.' },
    { q: 'python manage.py makemigrations:', options: ['Creates migration files from model changes', 'Applies migrations to the database', 'Deletes the database'], answer: 0, explain: 'migrate applies them.' },
    { q: 'select_related(\'product\') helps by:', options: ['Loading the related product with a JOIN in the same query', 'Caching templates', 'Adding an index'], answer: 0, explain: 'Avoids N+1.' },
    { q: 'The first entry in settings.MIDDLEWARE:', options: ['Is the outermost layer: first in, last out', 'Runs only on errors', 'Runs after the view only'], answer: 0, explain: 'Onion.' },
    { q: 'Django admin gives you:', options: ['A ready CRUD back-office for registered models', 'A public REST API', 'A frontend framework'], answer: 0, explain: 'For staff.' }
  ],
  project: {
    id: 'dj-project', title: 'Plan a Django project for a library',
    kind: 'decision',
    instructions: '<p>A town library wants a website where members browse books and reserve copies, and staff manage books, copies, members and loans. Plan the Django apps, key models, what you get from the admin, and which pages need custom views.</p>',
    prompts: [{ label: 'Apps and models.', rows: 6 }, { label: 'Admin vs custom views.', rows: 4 }],
    checklist: ['Apps: catalog (Book, Author, Copy), members (Member profile on User), loans (Loan, Reservation).', 'Relationships and constraints (one active loan per copy).', 'Admin for staff CRUD with filters/search.', 'Custom views: public catalogue, reserve, my loans.', 'Auth built in; permissions for staff.'],
    model: '<p>Apps: <code>catalog</code> (Author, Book, Copy with barcode and status), <code>members</code> (Member profile one-to-one with User, card number), <code>loans</code> (Loan: copy, member, due, returned_at with a constraint "one open loan per copy"; Reservation). Admin covers staff CRUD with list_filter, search_fields and inlines (copies inside a book). Custom views: public catalogue with search (ListView + select_related), book detail, "reserve" (POST, login_required, service checks), "my loans" page. Built-in auth for login; staff use groups and permissions. Rules (loan limits, overdue checks) live in a <code>loans/services.py</code> used by both views and admin actions.</p>',
    hint: 'Admin for staff, custom views for members.'
  }
});

window.LESSONS.push({
  id: 'drf',
  title: 'Django REST framework: serializers, viewsets and routers',
  summary: 'Building JSON APIs on Django with DRF: serializers for validation and output, APIView and generic views, ViewSets with routers, authentication and permission classes, pagination and filtering, and the browsable API.',
  sections: [
    { heading: 'The problem', html: `<p>Django's views render HTML. For a mobile app or a React frontend you need JSON APIs with validation, pagination, auth tokens, permissions and docs. Django REST framework (DRF) adds those on top of Django's ORM and auth, so a full CRUD API for a model can be a few lines while staying customisable.</p>${PY_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Serializers</b> convert model instances to JSON-ready dicts and validate incoming data: <code>serializer = OrderSerializer(data=request.data)</code>, <code>serializer.is_valid()</code>, <code>serializer.errors</code>, <code>serializer.save()</code>. <code>ModelSerializer</code> builds fields from the model.</li><li><b>Views</b>: <code>APIView</code> (methods <code>get</code>, <code>post</code>…), generic views (<code>ListCreateAPIView</code>), or <b>ViewSets</b> that bundle list/create/retrieve/update/destroy.</li><li><b>Routers</b> generate URL patterns for ViewSets: <code>router.register('orders', OrderViewSet)</code> → <code>/orders/</code> and <code>/orders/{pk}/</code>.</li><li><b>Authentication classes</b> (session, token, JWT via simplejwt) and <b>permission classes</b> (<code>IsAuthenticated</code>, custom <code>IsOwner</code>) per view or globally.</li><li><b>Pagination, filtering, ordering</b> via settings and django-filter.</li><li><b>Browsable API</b>: open an endpoint in a browser to see and try it.</li></ul><p>Validate data with a serializer in the widget.</p>` },
    { heading: 'Under the hood', html: `<p>A serializer's <code>is_valid()</code> runs each field's own validation (type, required, max_length), then <code>validate_&lt;field&gt;</code> methods, then <code>validate(self, attrs)</code> for cross-field rules, collecting errors as <code>{field: [messages]}</code> plus <code>non_field_errors</code>. Request parsing (JSON, form, multipart) and content negotiation pick the parser and renderer from headers. Permission checks run in <code>initial()</code> before the handler, and object permissions when <code>get_object()</code> is called. Exceptions like <code>NotFound</code> and <code>ValidationError</code> become responses via the exception handler.</p>` },
    { heading: 'Worked example', html: `<pre><code># orders/serializers.py
class OrderSerializer(serializers.ModelSerializer):
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True, source='total_amount')
    class Meta:
        model = Order
        fields = ['id', 'product', 'quantity', 'total', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_quantity(self, value):
        if value &gt; 20:
            raise serializers.ValidationError('At most 20 per order.')
        return value

# orders/views.py
class IsOwner(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.customer_id == request.user.id

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]
    def get_queryset(self):
        return Order.objects.filter(customer=self.request.user).select_related('product')
    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

# urls.py
router = DefaultRouter()
router.register('orders', OrderViewSet, basename='order')
urlpatterns = [path('api/', include(router.urls))]

# POST /api/orders/ {"product": 3, "quantity": 50}
# → 400 {"quantity": ["At most 20 per order."]}</code></pre>` },
    { heading: 'In real tools', html: `<p>djangorestframework-simplejwt (JWT), drf-spectacular (OpenAPI docs), django-filter, django-cors-headers, dj-rest-auth. An alternative on Django: django-ninja (type hints + Pydantic, FastAPI-like). Testing: <code>APIClient</code> and <code>APITestCase</code>.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Returning every model field (<code>fields = '__all__'</code>) including internal ones.</li><li>Forgetting <code>get_queryset</code> filtering, so users see others' data.</li><li>N+1 queries from nested serializers without <code>select_related</code>/<code>prefetch_related</code>.</li><li>Business rules scattered across serializers and views.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Explicit <code>fields</code> lists; read-only for server-set fields.</li><li>Scope querysets to the user; add object permissions.</li><li>Global defaults in <code>REST_FRAMEWORK</code> settings (auth, permissions, pagination).</li><li>Generate OpenAPI docs with drf-spectacular.</li></ol>` }
  ],
  recap: [
    'Serializers validate input and shape output.',
    'ViewSets + routers give full CRUD URLs.',
    'Authentication and permission classes run before the handler.',
    'Errors are {field: [messages]}; ValidationError → 400.',
    'Scope querysets to the current user.'
  ],
  exercises: [
    {
      id: 'drf-serializer', title: 'A DRF-style serializer (in JS)',
      instructions: '<p>Write <code>makeSerializer(fields, { validate } = {})</code>. <code>fields</code> maps names to specs: <code>{ type: \'int\'|\'str\', required?: true (default), readOnly?, maxLength?, min?, max?, validators?: [fn] }</code>. It returns a function <code>(data) =&gt; { isValid(), errors, validatedData }</code> with DRF\'s messages:</p><ul><li>Missing required (not readOnly) field → <code>\'This field is required.\'</code></li><li><code>int</code> not an integer → <code>\'A valid integer is required.\'</code>; below <code>min</code> → <code>\'Ensure this value is greater than or equal to N.\'</code>; above <code>max</code> → <code>\'Ensure this value is less than or equal to N.\'</code></li><li><code>str</code> not a string → <code>\'Not a valid string.\'</code>; empty or blank → <code>\'This field may not be blank.\'</code>; too long → <code>\'Ensure this field has no more than N characters.\'</code></li><li>Each custom validator <code>fn(value)</code> returns an error string or nothing.</li><li>readOnly fields and unknown keys are ignored (not in validatedData).</li><li>If all fields pass and <code>validate(attrs)</code> returns a string, it goes to <code>errors.non_field_errors</code>.</li></ul><p>Errors are <code>{ field: [message] }</code> (one message per field: the first problem found).</p>',
      starter: `function makeSerializer(fields, opts = {}) {
  return data => ({
    errors: {}, validatedData: data,
    isValid() { return true; }
  });
}`,
      solution: `function makeSerializer(fields, opts = {}) {
  return data => {
    const s = { errors: {}, validatedData: {} };
    s.isValid = () => {
      s.errors = {}; s.validatedData = {};
      for (const [name, spec] of Object.entries(fields)) {
        if (spec.readOnly) continue;
        const v = data[name];
        const fail = msg => { s.errors[name] = [msg]; };
        if (v === undefined) { if (spec.required !== false) fail('This field is required.'); continue; }
        if (spec.type === 'int') {
          if (!Number.isInteger(v)) { fail('A valid integer is required.'); continue; }
          if (spec.min !== undefined && v < spec.min) { fail('Ensure this value is greater than or equal to ' + spec.min + '.'); continue; }
          if (spec.max !== undefined && v > spec.max) { fail('Ensure this value is less than or equal to ' + spec.max + '.'); continue; }
        }
        if (spec.type === 'str') {
          if (typeof v !== 'string') { fail('Not a valid string.'); continue; }
          if (!v.trim()) { fail('This field may not be blank.'); continue; }
          if (spec.maxLength !== undefined && v.length > spec.maxLength) { fail('Ensure this field has no more than ' + spec.maxLength + ' characters.'); continue; }
        }
        const custom = (spec.validators || []).map(f => f(v)).find(Boolean);
        if (custom) { fail(custom); continue; }
        s.validatedData[name] = v;
      }
      if (!Object.keys(s.errors).length && opts.validate) {
        const msg = opts.validate(s.validatedData);
        if (msg) s.errors.non_field_errors = [msg];
      }
      if (Object.keys(s.errors).length) s.validatedData = {};
      return !Object.keys(s.errors).length;
    };
    return s;
  };
}`,
      tests: `
        const OrderSerializer = makeSerializer({
          id: { type: 'int', readOnly: true },
          product: { type: 'str', maxLength: 10 },
          quantity: { type: 'int', min: 1, validators: [v => v > 20 ? 'At most 20 per order.' : null] },
          note: { type: 'str', required: false }
        }, { validate: a => a.product === 'gift-card' && a.quantity > 1 ? 'Only one gift card per order.' : null });
        test('valid', () => { const s = OrderSerializer({ id: 99, product: 'oak-bowl', quantity: 2, extra: 1 }); assertEqual([s.isValid(), s.validatedData, s.errors], [true, { product: 'oak-bowl', quantity: 2 }, {}]); });
        test('required + integer', () => { const s = OrderSerializer({ quantity: '2' }); s.isValid(); assertEqual(s.errors, { product: ['This field is required.'], quantity: ['A valid integer is required.'] }); });
        test('min and custom validator', () => { const a = OrderSerializer({ product: 'cup', quantity: 0 }); a.isValid(); const b = OrderSerializer({ product: 'cup', quantity: 50 }); b.isValid(); assertEqual([a.errors.quantity, b.errors.quantity], [['Ensure this value is greater than or equal to 1.'], ['At most 20 per order.']]); });
        test('blank and length', () => { const a = OrderSerializer({ product: '  ', quantity: 1 }); a.isValid(); const b = OrderSerializer({ product: 'a-very-long-name', quantity: 1 }); b.isValid(); assertEqual([a.errors.product, b.errors.product], [['This field may not be blank.'], ['Ensure this field has no more than 10 characters.']]); });
        test('object-level validate', () => { const s = OrderSerializer({ product: 'gift-card', quantity: 2 }); assertEqual([s.isValid(), s.errors, s.validatedData], [false, { non_field_errors: ['Only one gift card per order.'] }, {}]); });
      `,
      hint: 'Loop over fields, skip readOnly, stop at the first problem per field; run validate(attrs) only when every field passed.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'drf-leak', title: 'Users can see each other\'s orders',
      instructions: '<p><code>class OrderViewSet(ModelViewSet): queryset = Order.objects.all(); serializer_class = OrderSerializer; permission_classes = [IsAuthenticated]</code>. Any logged-in user can list everyone\'s orders. Best fix?</p>',
      options: [
        { text: 'Override get_queryset to filter by request.user (and add an object permission for safety)', why: 'Scopes list and detail to the owner.' },
        { text: 'Hide the list in the frontend', why: 'The API is still open.' },
        { text: 'Use IsAdminUser for everyone', why: 'Then customers can\'t see their own orders.' },
        { text: 'Remove the serializer\'s id field', why: 'Data still leaks.' }
      ],
      answer: 0,
      hint: 'Which queryset does the list use?'
    }
  ],
  quiz: [
    { q: 'A DRF serializer does:', options: ['Validation of input and conversion of output', 'URL routing', 'HTML rendering only'], answer: 0, explain: 'Both directions.' },
    { q: 'router.register(\'orders\', OrderViewSet) creates:', options: ['List and detail URL patterns for the ViewSet', 'A database table', 'A migration'], answer: 0, explain: '/orders/ and /orders/{pk}/.' },
    { q: 'DRF validation errors look like:', options: ['{"quantity": ["Ensure this value …"]}', '"Error"', '[400]'], answer: 0, explain: 'Field → list of messages.' },
    { q: 'Where do permission classes run?', options: ['Before the handler method, plus object checks in get_object()', 'In the template', 'In migrations'], answer: 0, explain: 'initial().' },
    { q: 'A FastAPI-style alternative on top of Django is:', options: ['django-ninja', 'Flask', 'Express'], answer: 0, explain: 'Pydantic + type hints.' }
  ],
  project: {
    id: 'drf-project', title: 'An API for the library\'s mobile app',
    kind: 'decision',
    instructions: '<p>The library from the Django lesson now wants a mobile app. Design the DRF API: endpoints, serializers, auth, permissions, pagination and docs.</p>',
    prompts: [{ label: 'Endpoints and serializers.', rows: 6 }, { label: 'Auth, permissions, docs.', rows: 4 }],
    checklist: ['ViewSets: books (read-only for members), copies, loans (me), reservations.', 'Serializers with explicit fields, nested read-only author/book info.', 'JWT (simplejwt) for the app.', 'Permissions: IsAuthenticated, IsOwner for loans/reservations; staff-only writes.', 'Pagination + search; drf-spectacular docs.'],
    model: '<p><code>BookViewSet(ReadOnlyModelViewSet)</code> with search and pagination, <code>BookSerializer</code> with nested author names and an available-copies count (annotated queryset, no N+1). <code>ReservationViewSet</code>: create/list/destroy, <code>get_queryset</code> filtered to request.user, <code>perform_create</code> calls the loans service. <code>/api/me/loans/</code> read-only. Auth: simplejwt access + refresh for the app; session auth kept for the browsable API. Permissions: IsAuthenticated globally, IsOwner object permission, staff-only for write actions on books. PageNumberPagination (20), django-filter, drf-spectacular serving <code>/api/schema/</code> and Swagger UI.</p>',
    hint: 'ViewSets, scoped querysets, JWT, docs.'
  }
});

window.LESSONS.push({
  id: 'fastapi',
  title: 'FastAPI: type hints, Pydantic validation, dependencies and automatic docs',
  summary: 'FastAPI turns Python type hints into routing, validation, serialisation and OpenAPI docs: path and query parameters, Pydantic models for bodies and responses, dependency injection with Depends (including yield for cleanup), async endpoints, routers and error handling.',
  sections: [
    { heading: 'The problem', html: `<p>Writing validation, docs and serialisation by hand is repetitive and drifts out of sync with the code. FastAPI reads the function signature you already write (<code>def get_order(order_id: int, include_items: bool = False)</code>) and derives everything from it: what to parse, what to validate, what to document. It became one of the most popular Python frameworks for APIs and ML services.</p>${PY_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Parameters from the signature</b>: names in the path (<code>/orders/{order_id}</code>) are path params; other simple types are query params; a Pydantic model is the JSON body.</li><li><b>Validation</b>: types are converted and checked; errors return <b>422</b> with a list of <code>{loc, msg, type}</code>.</li><li><b>response_model</b> filters and documents the output (like Fastify's response schema).</li><li><b>Dependencies</b>: <code>user: User = Depends(get_current_user)</code>. Dependencies can depend on others; FastAPI resolves the graph per request and <b>caches</b> each dependency once per request. <code>yield</code> dependencies run cleanup after the response (close a DB session).</li><li><b>async def</b> endpoints run on the event loop; plain <code>def</code> endpoints run in a thread pool.</li><li><b>APIRouter</b> groups routes (like blueprints), with prefixes, tags and shared dependencies.</li><li><b>Docs</b>: <code>/docs</code> (Swagger UI) and <code>/redoc</code>, generated from the OpenAPI schema.</li></ul><p>Write a signature in the widget and watch the docs and validation it generates.</p>` },
    { heading: 'Under the hood', html: `<p>FastAPI is built on Starlette (ASGI toolkit: routing, requests, middleware, WebSockets) and Pydantic (validation and serialisation, with a Rust core in v2). At startup it inspects each endpoint's signature with <code>inspect</code> and type hints, builds a dependency tree and a Pydantic model for the inputs, and generates OpenAPI. Per request it solves the dependency tree, validates, calls your function, validates the return value against <code>response_model</code> and serialises it. Run it with an ASGI server: Uvicorn (or Granian, Hypercorn), often several workers.</p>` },
    { heading: 'Worked example', html: `<pre><code>from fastapi import FastAPI, APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

class OrderIn(BaseModel):
    product_id: str
    quantity: int = Field(ge=1, le=20)

class OrderOut(BaseModel):
    id: int
    product_id: str
    quantity: int
    total: float                       # cost_price is not listed → never returned

def get_db():
    db = SessionLocal()
    try:
        yield db                       # runs before the endpoint…
    finally:
        db.close()                     # …and this after the response

def get_current_user(token: str = Depends(oauth2_scheme), db = Depends(get_db)):
    user = users.from_token(db, token)
    if not user:
        raise HTTPException(status_code=401, detail='Not authenticated')
    return user

router = APIRouter(prefix='/api/orders', tags=['orders'])

@router.post('/', response_model=OrderOut, status_code=201)
async def create_order(body: OrderIn, user = Depends(get_current_user), db = Depends(get_db)):
    return await order_service.place(db, user, body)        # get_db runs once, shared

@router.get('/{order_id}', response_model=OrderOut)
def get_order(order_id: int, include_items: bool = Query(False), user = Depends(get_current_user)):
    ...

app = FastAPI(title='Shop API')
app.include_router(router)
# uvicorn app.main:app --reload       docs at http://localhost:8000/docs
# POST {"product_id": "oak", "quantity": 0}
# → 422 {"detail": [{"loc": ["body", "quantity"], "msg": "Input should be greater than or equal to 1", "type": "greater_than_equal"}]}</code></pre>` },
    { heading: 'In real tools', html: `<p>SQLModel or SQLAlchemy 2 (async) for data, Alembic for migrations, pydantic-settings for config, fastapi-users or Authlib for auth, httpx + pytest with <code>TestClient</code> for tests, Celery/ARQ/Dramatiq for jobs, Uvicorn/Gunicorn with uvicorn workers in production. Similar frameworks: Litestar, django-ninja, Starlette itself.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Calling blocking code (requests, sync DB drivers, <code>time.sleep</code>) inside <code>async def</code> endpoints, blocking the event loop.</li><li>Returning ORM objects without <code>response_model</code>, leaking fields.</li><li>Creating a DB session globally instead of per request with a yield dependency.</li><li>Huge single <code>main.py</code>.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Pydantic models for every input and output.</li><li>Dependencies for DB sessions, auth and shared params.</li><li><code>async def</code> only with async libraries; otherwise plain <code>def</code>.</li><li>APIRouters per feature; services and repositories outside endpoints.</li></ol>` }
  ],
  recap: [
    'Type hints define path, query and body parameters.',
    'Pydantic validates input (422 on errors) and shapes output (response_model).',
    'Depends builds a per-request dependency graph, cached once per request; yield adds cleanup.',
    'async def runs on the event loop; def runs in a thread pool.',
    'OpenAPI docs at /docs come for free.'
  ],
  exercises: [
    {
      id: 'fa-depends', title: 'FastAPI\'s dependency resolution (in JS)',
      instructions: '<p>Model FastAPI\'s <code>Depends</code>. A dependency is <code>{ name, deps: [otherDeps], fn }</code>. <code>fn</code> receives the resolved values of its deps (in order) plus the request as the last argument, and returns a value, or a <b>generator</b> (like Python\'s <code>yield</code> dependencies): its first yielded value is the dependency value, and the rest of the generator runs as cleanup after the endpoint.</p><p>Write <code>async solve(endpoint, request, log)</code> where <code>endpoint</code> is also <code>{ deps, fn }</code>:</p><ul><li>Each dependency is resolved <b>once per request</b> (cached by object) even if several others need it.</li><li>Call the endpoint with its resolved deps + request and remember its result.</li><li>Then run cleanups of generator dependencies in <b>reverse order of setup</b> (call <code>gen.next()</code>).</li><li>If any dependency or the endpoint throws, still run cleanups for those already set up, then rethrow.</li><li>Return the endpoint result. <code>fn</code> may be async (await its result if it is a promise).</li></ul>',
      starter: `async function solve(endpoint, request) {
  const args = [];
  for (const d of endpoint.deps) args.push(await d.fn(request));
  return endpoint.fn(...args, request);
}`,
      solution: `async function solve(endpoint, request) {
  const cache = new Map(), cleanups = [];
  async function resolve(dep) {
    if (cache.has(dep)) return cache.get(dep);
    const args = [];
    for (const d of dep.deps || []) args.push(await resolve(d));
    let out = dep.fn(...args, request);
    if (out && typeof out.next === 'function' && typeof out[Symbol.iterator] === 'function') {
      const gen = out;
      out = gen.next().value;
      cleanups.push(gen);
    }
    out = await out;
    cache.set(dep, out);
    return out;
  }
  try {
    const args = [];
    for (const d of endpoint.deps || []) args.push(await resolve(d));
    return await endpoint.fn(...args, request);
  } finally {
    for (const gen of cleanups.reverse()) gen.next();
  }
}`,
      tests: `
        function setup() {
          const log = [];
          const getDb = { name: 'db', deps: [], fn: function* () { log.push('open db'); yield { id: 'db1' }; log.push('close db'); } };
          const getUser = { name: 'user', deps: [getDb], fn: async (db, req) => { log.push('user via ' + db.id); if (!req.token) throw new Error('401 Not authenticated'); return { name: 'Ana' }; } };
          const getSettings = { name: 'settings', deps: [], fn: () => ({ vat: 0.21 }) };
          const audit = { name: 'audit', deps: [getDb], fn: function* (db) { log.push('audit start'); yield 'audit'; log.push('audit end'); } };
          return { log, getDb, getUser, getSettings, audit };
        }
        test('resolves the graph and returns the result', async () => { const s = setup(); const r = await solve({ deps: [s.getUser, s.getDb, s.getSettings], fn: (u, db, st) => u.name + '@' + db.id + ' vat ' + st.vat }, { token: 't' }); assertEqual(r, 'Ana@db1 vat 0.21'); });
        test('db opened once per request', async () => { const s = setup(); await solve({ deps: [s.getUser, s.getDb, s.audit], fn: () => 'ok' }, { token: 't' }); assertEqual(s.log.filter(x => x === 'open db').length, 1); });
        test('cleanup after endpoint, reverse order', async () => { const s = setup(); await solve({ deps: [s.getDb, s.audit], fn: () => { s.log.push('endpoint'); } }, {}); assertEqual(s.log, ['open db', 'audit start', 'endpoint', 'audit end', 'close db']); });
        test('cleanup still runs on error', async () => { const s = setup(); let msg = ''; try { await solve({ deps: [s.getUser], fn: () => 'never' }, {}); } catch (e) { msg = e.message; } assertEqual([msg, s.log], ['401 Not authenticated', ['open db', 'user via db1', 'close db']]); });
        test('new request, new cache', async () => { const s = setup(); await solve({ deps: [s.getDb], fn: () => 1 }, {}); await solve({ deps: [s.getDb], fn: () => 1 }, {}); assertEqual(s.log.filter(x => x === 'open db').length, 2); });
      `,
      hint: 'Recursive resolve with a Map cache; detect generators by their next method; keep them in a list and call next() in reverse inside finally.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'fa-async', title: 'A FastAPI service freezes',
      instructions: '<p>An endpoint is declared <code>async def</code> and calls <code>requests.get(\'https://slow-partner/api\')</code> (a blocking HTTP library). Under load, every endpoint of the service stalls. Why, and what is the fix?</p>',
      options: [
        { text: 'The blocking call runs on the event loop; use an async client (httpx.AsyncClient) with await, or make the endpoint a plain def so it runs in the thread pool', why: 'async def must not block.' },
        { text: 'FastAPI can\'t call external APIs', why: 'It can.' },
        { text: 'Add more routes', why: 'Unrelated.' },
        { text: 'Pydantic is too slow', why: 'Not the cause.' }
      ],
      answer: 0,
      hint: 'Where does an async def endpoint run?'
    }
  ],
  quiz: [
    { q: 'In FastAPI, def get(order_id: int) with path /orders/{order_id}: /orders/abc returns:', options: ['422 with a validation error', '404', 'order_id = "abc"'], answer: 0, explain: 'Type conversion fails → 422.' },
    { q: 'response_model=OrderOut:', options: ['Validates, filters and documents the output', 'Validates the request body', 'Creates a table'], answer: 0, explain: 'Extra fields are dropped.' },
    { q: 'A dependency used by three other dependencies in one request runs:', options: ['Once (cached per request)', 'Three times', 'Once per server start'], answer: 0, explain: 'use_cache=True by default.' },
    { q: 'Code after yield in a dependency runs:', options: ['After the response is produced (cleanup)', 'Before the endpoint', 'Never'], answer: 0, explain: 'Close sessions there.' },
    { q: 'FastAPI is built on:', options: ['Starlette and Pydantic', 'Werkzeug and Jinja2', 'Django'], answer: 0, explain: 'ASGI.' }
  ],
  project: {
    id: 'fa-project', title: 'Serve an ML model with FastAPI',
    kind: 'decision',
    instructions: '<p>A data team has a trained model (<code>predict(features) → score</code>, ~40 ms CPU per call, 600 MB in memory). Design a FastAPI service: endpoints, models, loading the model once, concurrency, validation, monitoring.</p>',
    prompts: [{ label: 'Design.', rows: 6 }, { label: 'Concurrency and deployment.', rows: 4 }],
    checklist: ['Load model once at startup (lifespan), not per request.', 'Pydantic request/response models with ranges.', 'CPU-bound predict: plain def (thread pool) or a process pool; avoid blocking the loop.', 'Several Uvicorn/Gunicorn worker processes; memory × workers.', 'Health/ready endpoints, latency metrics, model version in responses.'],
    model: '<p>A lifespan handler loads the model once into <code>app.state.model</code>. <code>POST /predict</code> takes <code>PredictIn</code> (fields with ranges) and returns <code>PredictOut { score, model_version }</code>. Because prediction is CPU-bound, the endpoint is a plain <code>def</code> (runs in the thread pool; numpy releases the GIL in much of its work) or calls <code>run_in_executor</code> with a process pool. Deploy with Gunicorn + Uvicorn workers sized by CPU and memory (600 MB each), <code>/health</code> and <code>/ready</code> (model loaded), Prometheus metrics for latency and errors, and batch endpoints if clients can send many rows at once.</p>',
    hint: 'Load once, don\'t block the loop, size workers by memory.'
  }
});

window.LESSONS.push({
  id: 'wsgiasgi',
  title: 'WSGI and ASGI: how Python web servers talk to frameworks',
  summary: 'The two Python server interfaces: WSGI (synchronous, one request per worker thread: Flask, Django) and ASGI (async, many connections per worker, WebSockets: FastAPI, Starlette, Django async). Servers (Gunicorn, uWSGI, Uvicorn, Granian, Daphne), workers and how to size them.',
  sections: [
    { heading: 'The problem', html: `<p>In Node the framework and the server are one process with one event loop. Python separates them: a <b>server</b> (Gunicorn, Uvicorn) speaks HTTP and calls your <b>framework</b> through a standard interface. Choosing the wrong combination, or the wrong number of workers, is a common cause of slow or crashing Python APIs.</p>${PY_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>WSGI</b> (PEP 3333): the server calls <code>app(environ, start_response)</code> for each request; the app returns an iterable of bytes. One request occupies a worker (process or thread) until it finishes. Servers: Gunicorn (sync or gthread workers), uWSGI, mod_wsgi, Waitress.</li><li><b>ASGI</b>: <code>async def app(scope, receive, send)</code>. The app <code>await receive()</code>s messages (request body chunks) and <code>await send()</code>s messages (<code>http.response.start</code>, <code>http.response.body</code>). Works for HTTP, WebSockets and lifespan events. One worker can serve many connections while they wait on I/O. Servers: Uvicorn, Hypercorn, Granian, Daphne.</li><li><b>Workers</b>: production runs several processes (Gunicorn managing Uvicorn workers, or <code>uvicorn --workers 4</code>) to use all CPU cores, because the GIL limits one Python process to one core for Python code.</li><li><b>Middleware</b> at this level wraps the app callable (WSGI middleware, ASGI middleware like CORS or GZip in Starlette).</li></ul><p>Compare the concurrency of both models in the widget; trace an ASGI request in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>WSGI's <code>environ</code> is a dict with CGI-style keys (<code>REQUEST_METHOD</code>, <code>PATH_INFO</code>, <code>QUERY_STRING</code>, <code>HTTP_*</code> headers, <code>wsgi.input</code> stream). It has no way to "wait" without holding the worker, so long-polling and WebSockets don't fit. ASGI's <code>scope</code> is a dict with <code>type</code> (<code>http</code>, <code>websocket</code>, <code>lifespan</code>), method, path, headers as byte pairs; <code>receive</code> and <code>send</code> are awaitable message channels. Python 3.13 added an optional free-threaded build without the GIL; it is still experimental for web stacks, so multiple processes remain the norm.</p>` },
    { heading: 'Worked example', html: `<pre><code># The smallest WSGI app
def app(environ, start_response):
    name = environ.get('QUERY_STRING', '').removeprefix('name=') or 'world'
    start_response('200 OK', [('Content-Type', 'text/plain')])
    return [f'Hello, {name}'.encode()]
# gunicorn hello:app --workers 4

# The smallest ASGI app
async def app(scope, receive, send):
    assert scope['type'] == 'http'
    body = b''
    while True:                                  # the body can arrive in chunks
        message = await receive()
        body += message.get('body', b'')
        if not message.get('more_body'):
            break
    await send({'type': 'http.response.start', 'status': 200,
                'headers': [(b'content-type', b'text/plain')]})
    await send({'type': 'http.response.body', 'body': b'got %d bytes' % len(body)})
# uvicorn hello:app --workers 4

# Production
gunicorn shop.wsgi:application -w 4 --threads 4            # Django (WSGI), 16 concurrent requests
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker  # FastAPI (ASGI)</code></pre>` },
    { heading: 'In real tools', html: `<p>Flask → WSGI (Gunicorn). Django → WSGI by default, ASGI for async views and Channels (WebSockets, Daphne/Uvicorn). FastAPI, Starlette, Litestar, Quart → ASGI (Uvicorn, Granian). Rule of thumb for sync workers: <code>2 × cores + 1</code>; for async workers: one per core, more connections each. Platforms (Heroku, Render, Fly, Cloud Run) start your server with a command like the ones above.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>One sync worker in production (one slow request blocks everyone).</li><li>Running an ASGI app under a WSGI server (or the reverse).</li><li>Too many workers for the memory (each loads the whole app).</li><li>Blocking calls inside ASGI apps.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Know which interface your framework speaks.</li><li>Size workers by CPU, memory and I/O wait; load-test.</li><li>Put nginx or a load balancer in front for TLS, slow clients and static files.</li><li>Use ASGI when you need WebSockets or many slow concurrent connections.</li></ol>` }
  ],
  recap: [
    'WSGI: app(environ, start_response), sync, one request per worker.',
    'ASGI: async app(scope, receive, send), many connections per worker, WebSockets.',
    'Servers: Gunicorn/uWSGI (WSGI), Uvicorn/Hypercorn/Granian/Daphne (ASGI).',
    'Use several worker processes to use all cores (the GIL).',
    'Flask and Django are WSGI by default; FastAPI and Starlette are ASGI.'
  ],
  exercises: [
    {
      id: 'wa-asgi', title: 'Write an ASGI app (modelled in JS)',
      instructions: '<p>Write <code>async function app(scope, receive, send)</code> following ASGI\'s message protocol (strings instead of bytes):</p><ul><li>If <code>scope.type</code> is <code>\'lifespan\'</code>: loop on <code>receive()</code>; for <code>\'lifespan.startup\'</code> send <code>{ type: \'lifespan.startup.complete\' }</code>; for <code>\'lifespan.shutdown\'</code> send <code>{ type: \'lifespan.shutdown.complete\' }</code> and return.</li><li>If <code>\'http\'</code>: read the body by calling <code>receive()</code> until a message has <code>more_body</code> false/missing, joining the <code>body</code> parts. Then:<ul><li><code>POST /echo</code> → status 200, body <code>\'got N chars: \' + body</code>.</li><li><code>GET /health</code> → 200, body <code>\'ok\'</code>.</li><li>anything else → 404, body <code>\'Not Found\'</code>.</li></ul>Send <code>{ type: \'http.response.start\', status, headers: [[\'content-type\', \'text/plain\']] }</code> then <code>{ type: \'http.response.body\', body }</code>.</li></ul>',
      starter: `async function app(scope, receive, send) {
  await send({ type: 'http.response.start', status: 200, headers: [] });
  await send({ type: 'http.response.body', body: 'ok' });
}`,
      solution: `async function app(scope, receive, send) {
  if (scope.type === 'lifespan') {
    while (true) {
      const msg = await receive();
      if (msg.type === 'lifespan.startup') await send({ type: 'lifespan.startup.complete' });
      if (msg.type === 'lifespan.shutdown') { await send({ type: 'lifespan.shutdown.complete' }); return; }
    }
  }
  let body = '';
  while (true) {
    const msg = await receive();
    body += msg.body || '';
    if (!msg.more_body) break;
  }
  let status = 404, text = 'Not Found';
  if (scope.method === 'POST' && scope.path === '/echo') { status = 200; text = 'got ' + body.length + ' chars: ' + body; }
  else if (scope.method === 'GET' && scope.path === '/health') { status = 200; text = 'ok'; }
  await send({ type: 'http.response.start', status, headers: [['content-type', 'text/plain']] });
  await send({ type: 'http.response.body', body: text });
}`,
      tests: `
        async function call(scope, incoming) {
          const queue = incoming.slice(), sent = [];
          await app(scope, async () => queue.shift() || { type: 'http.disconnect' }, async m => { sent.push(m); });
          return sent;
        }
        test('chunked body', async () => assertEqual(await call({ type: 'http', method: 'POST', path: '/echo' }, [{ type: 'http.request', body: 'oak ', more_body: true }, { type: 'http.request', body: 'bowl' }]), [{ type: 'http.response.start', status: 200, headers: [['content-type', 'text/plain']] }, { type: 'http.response.body', body: 'got 8 chars: oak bowl' }]));
        test('health', async () => assertEqual((await call({ type: 'http', method: 'GET', path: '/health' }, [{ type: 'http.request' }]))[1].body, 'ok'));
        test('404', async () => assertEqual((await call({ type: 'http', method: 'GET', path: '/x' }, [{ type: 'http.request' }]))[0].status, 404));
        test('lifespan', async () => assertEqual(await call({ type: 'lifespan' }, [{ type: 'lifespan.startup' }, { type: 'lifespan.shutdown' }]), [{ type: 'lifespan.startup.complete' }, { type: 'lifespan.shutdown.complete' }]));
      `,
      hint: 'Loop on await receive() until more_body is falsy; then two send() calls.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'wa-which', title: 'WSGI or ASGI?',
      instructions: '<p>Which interface (and server family) fits each case?</p>',
      buckets: ['WSGI (Gunicorn, uWSGI)', 'ASGI (Uvicorn, Granian, Daphne)'],
      items: [
        { text: 'A classic Flask app with sync SQLAlchemy', bucket: 'WSGI (Gunicorn, uWSGI)', why: 'Flask is WSGI.' },
        { text: 'A FastAPI service', bucket: 'ASGI (Uvicorn, Granian, Daphne)', why: 'FastAPI is ASGI.' },
        { text: 'A Django chat feature with WebSockets (Channels)', bucket: 'ASGI (Uvicorn, Granian, Daphne)', why: 'WebSockets need ASGI.' },
        { text: 'A Django admin-heavy site with sync views', bucket: 'WSGI (Gunicorn, uWSGI)', why: 'Default Django deployment.' },
        { text: 'An API holding 5,000 long-poll connections waiting on events', bucket: 'ASGI (Uvicorn, Granian, Daphne)', why: 'Async workers hold many idle connections.' }
      ],
      hint: 'Sync frameworks → WSGI; async or WebSockets → ASGI.'
    }
  ],
  quiz: [
    { q: 'A WSGI app is called as:', options: ['app(environ, start_response)', 'async app(scope, receive, send)', 'app.fetch(request)'], answer: 0, explain: 'PEP 3333.' },
    { q: 'Why can ASGI serve WebSockets and WSGI cannot (natively)?', options: ['ASGI apps exchange async messages over a long-lived connection', 'WSGI is older than HTTP', 'WebSockets need Java'], answer: 0, explain: 'receive/send channels.' },
    { q: 'Why run several worker processes?', options: ['To use multiple CPU cores despite the GIL, and isolate failures', 'Python requires exactly four', 'To save memory'], answer: 0, explain: 'Each process has its own GIL.' },
    { q: 'Uvicorn is:', options: ['An ASGI server', 'A WSGI framework', 'A database'], answer: 0, explain: 'For FastAPI, Starlette, Django ASGI.' },
    { q: 'Which is a WSGI framework by default?', options: ['Flask', 'FastAPI', 'Starlette'], answer: 0, explain: 'Django too.' }
  ],
  project: {
    id: 'wa-project', title: 'Size a Python deployment',
    kind: 'decision',
    instructions: '<p>A Django (WSGI) shop on a 4-core, 8 GB server: each worker uses 300 MB; typical requests take 80 ms, 60% of that waiting on Postgres; peak 150 req/s. A FastAPI search service on another 4-core machine makes 3 parallel calls to Elasticsearch per request. Propose server commands and worker counts, and explain.</p>',
    prompts: [{ label: 'Django deployment.', rows: 4 }, { label: 'FastAPI deployment.', rows: 3 }],
    checklist: ['Django: Gunicorn, ~9 workers (2×4+1) or 4 workers × 4 threads (gthread) for I/O wait.', 'Memory check: workers × 300 MB < RAM.', 'Capacity: 1 worker ≈ 12 req/s at 80 ms; need ≥ 13 concurrent slots at 150 req/s plus headroom.', 'FastAPI: Uvicorn workers = cores (4), async ES client, gather the 3 calls.', 'nginx in front; load-test.'],
    model: '<p>Django: at 80 ms per request, one slot serves ~12 req/s, so 150 req/s needs ~13 concurrent slots plus headroom. <code>gunicorn shop.wsgi -w 5 -k gthread --threads 4</code> gives 20 slots in 1.5 GB (threads help because 60% is DB wait). FastAPI: <code>gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker</code> (one per core); use <code>AsyncElasticsearch</code> and <code>asyncio.gather</code> for the 3 calls so each request takes the slowest call, not the sum. nginx in front; confirm with a load test and watch p99 latency and memory.</p>',
    hint: 'Concurrency = throughput × latency.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In Django, the "view" in MTV corresponds to:', options: ['The controller that handles a request', 'The HTML template', 'The database model'], answer: 0, explain: 'Templates are the T.' },
  { q: 'FastAPI derives validation, parameters and OpenAPI docs from:', options: ['Python type hints and Pydantic models', 'XML config files', 'Comments'], answer: 0, explain: 'The function signature.' },
  { q: 'A DRF ViewSet registered with a router gives you:', options: ['List and detail CRUD endpoints', 'A React app', 'A migration'], answer: 0, explain: '/orders/ and /orders/{pk}/.' },
  { q: 'Which interface lets one Python worker hold thousands of WebSocket connections?', options: ['ASGI', 'WSGI', 'CGI'], answer: 0, explain: 'Async messages.' },
  { q: 'A Flask blueprint is most like:', options: ['An Express Router mounted with a prefix', 'A Django model', 'A Pydantic model'], answer: 0, explain: 'register_blueprint(bp, url_prefix=…).' }
);
