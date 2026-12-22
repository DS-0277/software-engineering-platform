// Chapter 20 · widgets: Spring Boot auto-configuration, ASP.NET Core DI lifetimes, Rails/Laravel resource routes,
// and one layer translated across seven backend frameworks
(function () {
  function add(lesson, name, title, after, fn) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title }); VIS.widgets[name] = fn; }
  function box(host, html) { var w = document.createElement('div'); w.className = 'fw-w'; w.innerHTML = html; host.appendChild(w); return w; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pill(cls, t) { return '<span class="pill ' + cls + '">' + esc(t) + '</span>'; }

  // ---- 20.1 Spring Boot starters → auto-configured beans
  var STARTERS = [
    { k: 'web', label: 'starter-web', beans: [['TomcatServletWebServerFactory', 'embedded Tomcat on server.port'], ['DispatcherServlet', 'routes requests to @RestController methods'], ['ObjectMapper (Jackson)', 'JSON in and out']] },
    { k: 'jpa', label: 'starter-data-jpa', beans: [['DataSource (HikariCP)', 'connection pool from spring.datasource.url'], ['EntityManagerFactory (Hibernate)', 'maps @Entity classes'], ['JpaRepository implementations', 'generated for your interfaces'], ['TransactionManager', 'makes @Transactional work']] },
    { k: 'validation', label: 'starter-validation', beans: [['Validator (Hibernate Validator)', '@Valid → 400 with field errors']] },
    { k: 'security', label: 'starter-security', beans: [['SecurityFilterChain', 'every endpoint needs login by default'], ['PasswordEncoder', 'only if you define one; a generated password is logged otherwise']] },
    { k: 'actuator', label: 'starter-actuator', beans: [['/actuator/health', 'liveness + readiness, DB check'], ['Micrometer MeterRegistry', 'metrics for Prometheus']] }
  ];
  add('springboot', 'fw-spring-autoconfig', 'Add starters, watch auto-configuration create beans', 'How it works', function (host) {
    var w = box(host, '<div class="row">' + STARTERS.map(function (s, i) { return '<button type="button" class="be-chip' + (i < 2 ? ' on' : '') + '" data-s="' + s.k + '">spring-boot-' + esc(s.label) + '</button>'; }).join('') + '</div>' +
      '<div class="row"><label><input type="checkbox" class="be-url" checked> spring.datasource.url set</label><label><input type="checkbox" class="be-own"> I define my own ObjectMapper bean</label></div><ol class="be-steps"></ol><p class="be-sum"></p>');
    var on = { web: true, jpa: true };
    function run() {
      var url = w.querySelector('.be-url').checked, own = w.querySelector('.be-own').checked, s = [], fail = null;
      s.push(['ok', '@SpringBootApplication', 'component scan finds OrderController, OrderService, OrderRepository']);
      STARTERS.forEach(function (st) {
        if (!on[st.k]) return;
        st.beans.forEach(function (b) {
          if (st.k === 'jpa' && b[0].indexOf('DataSource') === 0 && !url) { fail = 'Failed to configure a DataSource: \'url\' attribute is not specified and no embedded datasource could be configured.'; s.push(['no', b[0], 'no URL and no embedded database (H2) on the classpath']); return; }
          if (fail && st.k === 'jpa') return;
          if (b[0].indexOf('ObjectMapper') === 0 && own) { s.push(['meh', b[0], '@ConditionalOnMissingBean: skipped, yours is used']); return; }
          s.push(['ok', b[0], b[1]]);
        });
      });
      if (!on.web) s.push(['meh', 'No web server', 'without starter-web the app starts and exits: nothing listens on a port']);
      if (on.jpa && !fail && on.web) s.push(['ok', 'Ready', 'Started ShopApplication in 2.1 seconds · Tomcat started on port 8080']);
      w.querySelector('.be-steps').innerHTML = s.map(function (x) { return '<li>' + pill(x[0], x[0] === 'ok' ? '✓' : x[0] === 'meh' ? '~' : '✗') + ' <b>' + esc(x[1]) + '</b>: ' + esc(x[2]) + '</li>'; }).join('');
      w.querySelector('.be-sum').textContent = fail ? 'APPLICATION FAILED TO START. ' + fail + ' Set the URL (or add H2 for tests).' : on.security ? 'Security is on: every endpoint now returns 401 until you configure a SecurityFilterChain. Starters change behaviour, not just add libraries.' : 'Each starter brought libraries, and auto-configuration created beans for them. Your own beans always win.';
    }
    w.querySelectorAll('[data-s]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-s'); on[k] = !on[k]; b.classList.toggle('on', on[k]); run(); }); });
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 20.2 DI lifetimes
  add('aspnet', 'fw-di-lifetimes', 'Two requests, three lifetimes: which instances are shared?', 'How it works', function (host) {
    var w = box(host, '<div class="row"><label>TimeProvider <select data-n="clock"><option selected>Singleton</option><option>Scoped</option><option>Transient</option></select></label><label>ShopDb (DbContext) <select data-n="db"><option>Singleton</option><option selected>Scoped</option><option>Transient</option></select></label><label>OrderService <select data-n="svc"><option>Singleton</option><option selected>Scoped</option><option>Transient</option></select></label><label>PriceCache <select data-n="cache"><option selected>Singleton</option><option>Scoped</option><option>Transient</option></select></label></div>' +
      '<div class="row"><label><input type="checkbox" class="be-cap"> PriceCache depends on ShopDb</label></div><table class="be-rt"><thead><tr><th>Service</th><th>Request 1</th><th>Request 2</th><th>Meaning</th></tr></thead><tbody></tbody></table><p class="be-sum"></p>');
    var NAMES = { clock: 'TimeProvider', db: 'ShopDb', svc: 'OrderService', cache: 'PriceCache' };
    function run() {
      var life = {}; w.querySelectorAll('[data-n]').forEach(function (s) { life[s.getAttribute('data-n')] = s.value; });
      var cap = w.querySelector('.be-cap').checked, n = 0, single = {}, rows = [];
      var problem = cap && life.cache === 'Singleton' && life.db === 'Scoped';
      function inst(k, scope, scopeMap) { if (life[k] === 'Singleton') return single[k] || (single[k] = '#' + (++n)); if (life[k] === 'Scoped') return scopeMap[k] || (scopeMap[k] = '#' + (++n)); return '#' + (++n) + ', #' + (++n); }
      var r1 = {}, r2 = {}, a = {}, b = {};
      Object.keys(NAMES).forEach(function (k) { a[k] = inst(k, 1, r1); });
      Object.keys(NAMES).forEach(function (k) { b[k] = inst(k, 2, r2); });
      Object.keys(NAMES).forEach(function (k) {
        var mean = life[k] === 'Singleton' ? 'one for the whole app' : life[k] === 'Scoped' ? 'one per request' : 'new each time it is injected (2 uses shown)';
        var cls = (k === 'db' && life.db === 'Singleton') || (k === 'cache' && problem) ? 'be-c0' : '';
        rows.push('<tr><td><b>' + NAMES[k] + '</b> <span class="muted">' + life[k] + '</span></td><td class="' + cls + '">' + a[k] + '</td><td class="' + cls + '">' + b[k] + '</td><td>' + mean + '</td></tr>');
      });
      w.querySelector('tbody').innerHTML = rows.join('');
      var msg = problem ? 'InvalidOperationException: Cannot consume scoped service \'ShopDb\' from singleton \'PriceCache\'. A singleton would keep the first request\'s DbContext for ever (a captive dependency). Make PriceCache depend on IServiceScopeFactory or make it scoped.'
        : life.db === 'Singleton' ? 'A singleton DbContext is shared by every request at once: DbContext is not thread-safe, so concurrent requests corrupt its change tracker. Keep it scoped.'
        : life.db === 'Transient' ? 'Transient DbContext: the service and repository each get their own, so one request\'s changes are split across contexts and SaveChanges misses some. Scoped is the right lifetime.'
        : 'Scoped services are shared inside one request and fresh in the next; singletons are shared by all requests.';
      w.querySelector('.be-sum').textContent = msg;
    }
    w.querySelectorAll('select,input').forEach(function (x) { x.addEventListener('change', run); }); run();
  });

  // ---- 20.3 resource routes, Rails vs Laravel
  function sing(wd) { if (/ies$/.test(wd)) return wd.slice(0, -3) + 'y'; if (wd === 'people') return 'person'; if (/(ses|xes|ches|shes)$/.test(wd)) return wd.slice(0, -2); return /s$/.test(wd) ? wd.slice(0, -1) : wd; }
  function camel(s) { return s.split('_').map(function (p) { return p ? p[0].toUpperCase() + p.slice(1) : ''; }).join(''); }
  add('railslaravel', 'fw-resource-routes', 'One line of routing, seven routes: Rails and Laravel', 'How it works', function (host) {
    var w = box(host, '<div class="row"><button type="button" class="be-chip on" data-fw="rails">Rails</button><button type="button" class="be-chip" data-fw="laravel">Laravel</button><input type="text" class="be-res" value="orders" size="14"><label><input type="checkbox" class="be-api"> API only</label></div>' +
      '<div class="row"><span class="muted">Only:</span>' + ['index', 'create', 'show', 'update', 'destroy'].map(function (a) { return '<label><input type="checkbox" data-a="' + a + '" checked> ' + a + '</label>'; }).join('') + '</div><pre class="fw-code be-line"></pre><table><thead><tr><th>Verb</th><th>Path</th><th>Goes to</th><th>Name</th></tr></thead><tbody></tbody></table><p class="be-sum muted"></p>');
    var fw = 'rails';
    function run() {
      var res = (w.querySelector('.be-res').value.trim().toLowerCase().replace(/[^a-z_]/g, '') || 'orders'), one = sing(res), api = w.querySelector('.be-api').checked;
      var keep = {}; w.querySelectorAll('[data-a]').forEach(function (c) { keep[c.getAttribute('data-a')] = c.checked; }); keep['new'] = keep.create && !api; keep.edit = keep.update && !api;
      var L = fw === 'laravel', b = '/' + res, m = b + (L ? '/{' + one + '}' : '/:id');
      var all = [['GET', b, 'index'], ['GET', b + '/create', 'new'], ['POST', b, 'create'], ['GET', m, 'show'], ['GET', m + '/edit', 'edit'], ['PATCH', m, 'update'], ['PUT', m, 'update'], ['DELETE', m, 'destroy']];
      if (!L) all[1][1] = b + '/new';
      var lv = { index: 'index', 'new': 'create', create: 'store', show: 'show', edit: 'edit', update: 'update', destroy: 'destroy' };
      var rows = all.filter(function (r) { return keep[r[2]]; });
      var only = Object.keys(keep).filter(function (k) { return keep[k] && k !== 'new' && k !== 'edit'; });
      var allOn = only.length === 5;
      w.querySelector('.be-line').textContent = L ? 'Route::' + (api ? 'apiResource' : 'resource') + "('" + res + "', " + camel(one) + 'Controller::class)' + (allOn ? '' : "->only([" + only.map(function (a) { return "'" + lv[a] + "'"; }).join(', ') + '])') + ';'
        : 'resources :' + res + (allOn ? '' : ', only: [' + only.map(function (a) { return ':' + a; }).join(', ') + ']') + (api ? '   # in an API-only app (rails new --api)' : '');
      w.querySelector('tbody').innerHTML = rows.map(function (r) {
        var to = L ? camel(one) + 'Controller@' + lv[r[2]] : camel(res) + 'Controller#' + r[2];
        var name = L ? res + '.' + lv[r[2]] : ({ index: res, create: res, 'new': 'new_' + one, edit: 'edit_' + one })[r[2]] || one;
        return '<tr><td>' + r[0] + '</td><td><code>' + esc(r[1]) + '</code></td><td><code>' + esc(to) + '</code></td><td><code>' + esc(name + (L ? '' : '_path')) + '</code></td></tr>';
      }).join('');
      w.querySelector('.be-sum').textContent = L ? 'Laravel names the parameter after the model ({' + one + '}) so route model binding can load ' + camel(one) + ' automatically, returning 404 if it does not exist.' : 'Rails derived the controller (' + camel(res) + 'Controller), the singular helper (' + one + '_path) and the view folder (app/views/' + res + ') from one word.';
    }
    w.querySelectorAll('[data-fw]').forEach(function (b) { b.addEventListener('click', function () { fw = b.getAttribute('data-fw'); w.querySelectorAll('[data-fw]').forEach(function (x) { x.classList.toggle('on', x === b); }); run(); }); });
    w.querySelectorAll('input').forEach(function (x) { x.addEventListener('input', run); x.addEventListener('change', run); }); run();
  });

  // ---- 20.4 one layer across seven frameworks
  var LAYERS = {
    route: { label: 'Route a GET with an id', code: {
      'Express': "router.get('/orders/:id', ctl.get);",
      'Spring Boot': '@GetMapping("/orders/{id}")\nOrderDto get(@PathVariable long id) { … }',
      'ASP.NET Core': 'app.MapGet("/orders/{id:int}", (int id, IOrderService s) => s.Get(id));',
      'Rails': 'get "/orders/:id", to: "orders#show"   # or resources :orders',
      'Laravel': "Route::get('/orders/{order}', [OrderController::class, 'show']);",
      'Go': 'mux.HandleFunc("GET /orders/{id}", h.Get)   // r.PathValue("id")',
      'Rust (Axum)': 'Router::new().route("/orders/{id}", get(get_order))' } },
    validate: { label: 'Validate the body', code: {
      'Express': "const body = CreateOrder.parse(req.body);   // Zod",
      'Spring Boot': 'OrderDto create(@Valid @RequestBody CreateOrder req)\nrecord CreateOrder(@NotNull Long productId, @Min(1) int quantity) {}',
      'ASP.NET Core': 'public record CreateOrder([Required] int ProductId, [Range(1, 99)] int Quantity);\n// [ApiController] returns 400 automatically',
      'Rails': 'validates :quantity, numericality: { greater_than: 0 }   # in the model\nparams.require(:order).permit(:product_id, :quantity)',
      'Laravel': "$data = $request->validate(['product_id' => 'required|integer', 'quantity' => 'required|integer|min:1']);",
      'Go': 'if err := json.NewDecoder(r.Body).Decode(&req); err != nil { http.Error(w, "bad json", 400); return }\nif req.Quantity < 1 { … }   // or go-playground/validator',
      'Rust (Axum)': 'async fn create(Json(req): Json<CreateOrder>)   // serde rejects bad shapes\n// garde / validator crates for rules' } },
    di: { label: 'Get the service', code: {
      'Express': 'const ctl = makeOrderController(makeOrderService(repo));   // wired by hand',
      'Spring Boot': 'OrderController(OrderService orders) { this.orders = orders; }   // injected',
      'ASP.NET Core': 'builder.Services.AddScoped<IOrderService, OrderService>();\n(int id, IOrderService s) => …   // injected per request',
      'Rails': 'Order.find(params[:id])   # models are global; service objects called directly',
      'Laravel': 'public function __construct(private OrderService $orders) {}   // container autowires',
      'Go': 'h := &orders.Handler{Svc: orders.NewService(store)}   // wired in main',
      'Rust (Axum)': 'State(app): State<AppState>   // app.orders set up in main' } },
    error: { label: 'Map "not found" to 404 globally', code: {
      'Express': 'app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));',
      'Spring Boot': '@RestControllerAdvice class ApiErrors {\n  @ExceptionHandler(NotFound.class) @ResponseStatus(NOT_FOUND) ProblemDetail nf(NotFound e) { … } }',
      'ASP.NET Core': 'app.UseExceptionHandler();  builder.Services.AddProblemDetails();\n// or an IExceptionHandler that maps NotFoundException → 404',
      'Rails': 'rescue_from ActiveRecord::RecordNotFound, with: -> { head :not_found }   # (default in production)',
      'Laravel': "->withExceptions(fn ($e) => $e->render(fn (NotFound $x) => response()->json(['error' => $x->getMessage()], 404)))",
      'Go': 'func writeErr(w http.ResponseWriter, err error) {\n  if errors.Is(err, ErrNotFound) { http.Error(w, "not found", 404); return }\n  http.Error(w, "internal error", 500) }',
      'Rust (Axum)': 'impl IntoResponse for AppError {\n  fn into_response(self) -> Response { match self { AppError::NotFound => StatusCode::NOT_FOUND.into_response(), … } } }' } },
    mw: { label: 'Log every request', code: {
      'Express': 'app.use((req, res, next) => { const t = Date.now(); res.on("finish", () => log(req.method, req.url, Date.now() - t)); next(); });',
      'Spring Boot': 'class Timing extends OncePerRequestFilter { doFilterInternal(req, res, chain) { … chain.doFilter(req, res); … } }',
      'ASP.NET Core': 'app.Use(async (ctx, next) => { var t = Stopwatch.StartNew(); await next(ctx); log(ctx.Request.Path, t.ElapsedMilliseconds); });',
      'Rails': 'around_action :time_request   # or a Rack middleware: config.middleware.use Timing',
      'Laravel': "public function handle($request, Closure $next) { $t = microtime(true); $res = $next($request); Log::info(…); return $res; }",
      'Go': 'func logging(next http.Handler) http.Handler { return http.HandlerFunc(func(w, r) { t := time.Now(); next.ServeHTTP(w, r); slog.Info(…) }) }',
      'Rust (Axum)': '.layer(TraceLayer::new_for_http())   // a Tower layer' } },
    data: { label: 'Load an order with its items', code: {
      'Express': "prisma.order.findUnique({ where: { id }, include: { items: true } })",
      'Spring Boot': '@EntityGraph(attributePaths = "items") Optional<Order> findWithItemsById(long id);',
      'ASP.NET Core': 'db.Orders.Include(o => o.Items).FirstOrDefaultAsync(o => o.Id == id)',
      'Rails': 'Order.includes(:items).find(id)',
      'Laravel': "Order::with('items')->findOrFail($id)",
      'Go': 'q.GetOrderWithItems(ctx, id)   // sqlc-generated from a SQL query',
      'Rust (Axum)': 'sqlx::query_as!(Order, "SELECT … FROM orders WHERE id = $1", id).fetch_one(&pool).await?' } }
  };
  add('gorust', 'fw-layer-translator', 'One layer, seven frameworks: the same idea in different clothes', 'How it works', function (host) {
    var w = box(host, '<div class="row">' + Object.keys(LAYERS).map(function (k, i) { return '<button type="button" class="be-chip' + (i === 0 ? ' on' : '') + '" data-l="' + k + '">' + esc(LAYERS[k].label) + '</button>'; }).join('') + '</div><table class="be-lt"><tbody></tbody></table><p class="be-sum muted">Pick a layer. Every framework has the same job to do; only the syntax and how much is automatic change.</p>');
    function show(k) { var c = LAYERS[k].code; w.querySelector('tbody').innerHTML = Object.keys(c).map(function (f) { return '<tr><td><b>' + esc(f) + '</b></td><td><pre class="fw-code">' + esc(c[f]) + '</pre></td></tr>'; }).join(''); }
    w.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { w.querySelectorAll('[data-l]').forEach(function (x) { x.classList.toggle('on', x === b); }); show(b.getAttribute('data-l')); }); });
    show('route');
  });
})();
