// Chapter 20 · labs: a Spring Boot request in 3D, a Rails app in the terminal, the ASP.NET Core pipeline and
// Go middleware wrapping as workflows, and two pictures (the layers in every language, Rails conventions)
(function () {
  var C = FW3D.C;

  FWPICS.push({ lesson: 'springboot', file: 'ch20-layers-everywhere.jpg', title: 'The same layers in every backend language',
    alt: 'A warm table infographic titled "SAME LAYERS, EVERY LANGUAGE". Columns: Express, Spring Boot, ASP.NET Core, Rails, Laravel, Go. Rows: Router (express.Router, @GetMapping, MapGet, routes.rb, Route::get, ServeMux), Controller (handler fn, @RestController, Minimal API, OrdersController, OrderController, Handler), Service (plain class, @Service, AddScoped, service object, Service class, struct), Data access (Prisma, JpaRepository, EF Core, Active Record, Eloquent, sqlc) and Errors (error middleware, @ControllerAdvice, UseExceptionHandler, rescue_from, Exception handler, error helper). A takeaway banner: "Learn the layers once. Then learn each framework\'s names for them."',
    caption: 'Every backend framework has a router, controllers, services, data access, middleware and a global error handler. Only the names and how much happens automatically change.' });

  FWPICS.push({ lesson: 'railslaravel', file: 'ch20-conventions.jpg', title: 'Convention over configuration: one name, many files',
    alt: 'A cosy isometric diorama of a small wooden railway station named "orders". A single signpost labelled "resources :orders" points along tracks to labelled buildings: "OrdersController" (a ticket office), "app/views/orders" (a notice board with posters index, show, new, edit), "Order model" (a goods shed), "orders table" (a wooden barrel), "orders_path / order_path" (little route signs) and "db/migrate/…_create_orders.rb" (a stack of timetables). Warm oak, cream, terracotta and moss tones, soft light, no white.',
    caption: 'In Rails (and Laravel), one name decides where everything lives: the routes, the controller class, the view folder, the model class and the database table all follow from "orders".' });

  /* --------------------------------------------------------------- 3D: a Spring Boot request */
  FW3D.labs.push({
    id: 'spring-request-3d', lesson: 'springboot', kicker: '3D lab · one request through Spring Boot', title: 'From Tomcat to the repository and back',
    brief: 'POST /api/orders passes Tomcat, the security filter chain, the DispatcherServlet, a controller with @Valid, a @Transactional service proxy and a Spring Data repository. Then see a validation error handled by @RestControllerAdvice and a self-invocation that skips the transaction.',
    stats: ['Request', 'Now at', 'Status'],
    stations: [
      { id: 'tomcat', name: 'TOMCAT', sub: 'embedded server :8080', color: C.lake, model: 'tower', x: -13, z: 0 },
      { id: 'sec', name: 'SECURITY FILTERS', sub: 'JWT → Authentication', color: C.mustard, model: 'lock', x: -8, z: -4 },
      { id: 'ds', name: 'DISPATCHERSERVLET', sub: 'finds the handler', color: C.plum, model: 'sign', x: -3, z: 2 },
      { id: 'ctl', name: 'ORDERCONTROLLER', sub: '@RestController', color: C.teal, model: 'desk', x: 2, z: -4 },
      { id: 'svc', name: 'ORDERSERVICE PROXY', sub: '@Transactional', color: C.moss, model: 'gears', x: 6.5, z: 2 },
      { id: 'repo', name: 'ORDERREPOSITORY', sub: 'JpaRepository', color: C.rose, model: 'shelf', x: 10, z: -4 },
      { id: 'db', name: 'POSTGRES', sub: 'via HikariCP', color: C.walnut, model: 'drum', x: 13.5, z: 2 },
      { id: 'advice', name: 'APIERRORS', sub: '@RestControllerAdvice', color: C.red, model: 'flag', x: -2, z: 7.5 }
    ],
    tracks: [['tomcat', 'sec'], ['sec', 'ds'], ['ds', 'ctl'], ['ctl', 'svc'], ['svc', 'repo'], ['repo', 'db'], ['ctl', 'advice'], ['advice', 'tomcat']],
    code: [
      { f: 'OrderController.java + OrderService.java' },
      { id: 's1', t: '@PostMapping @ResponseStatus(CREATED)' },
      { id: 's2', t: 'OrderDto create(@Valid @RequestBody CreateOrder req) { return orders.create(req); }' },
      { id: 's3', t: 'record CreateOrder(@NotNull Long productId, @Min(1) int quantity) {}' },
      { id: 's4', t: '@Transactional public OrderDto create(CreateOrder req) { … repo.save(order); stock.reserve(…); }' },
      { id: 's5', t: '@ExceptionHandler(MethodArgumentNotValidException.class) → 400 ProblemDetail' },
      { id: 's6', t: 'public OrderDto checkout(Cart c) { return create(c.toOrder()); }   // same-class call' }
    ],
    scenarios: [
      { key: 'ok', label: 'Valid order', tone: 'ok', item: 'POST /api/orders', steps: [
        { at: 'tomcat', pk: 'req', tag: 'HTTP', result: '…', title: 'Tomcat accepts the request', text: 'An embedded Tomcat created by auto-configuration listens on server.port.' },
        { at: 'sec', pk: 'req', tag: 'Bearer token', result: '…', title: 'The security filter chain', text: 'Spring Security validates the JWT and stores the Authentication for this request.' },
        { at: 'ds', pk: 'req', tag: 'handler?', result: '…', title: 'DispatcherServlet picks the method', text: 'POST /api/orders maps to OrderController.create.', lines: ['s1'] },
        { at: 'ctl', pk: 'req', tag: '@Valid', result: '…', title: 'JSON → CreateOrder, then validated', text: 'Jackson builds the record; Bean Validation checks @NotNull and @Min(1).', lines: ['s2', 's3'] },
        { at: 'svc', pk: 'req', tag: 'BEGIN', result: '…', title: 'Through the transactional proxy', text: 'The injected OrderService is a proxy: it begins a transaction, then calls the real method.', lines: ['s4'] },
        { at: 'repo', pk: 'req', tag: 'save()', result: '…', title: 'Spring Data saves the order', text: 'save() is implemented by Spring for the repository interface.' },
        { at: 'db', pk: 'res', tag: 'INSERT + COMMIT', result: '…', title: 'Committed', text: 'The method returned normally, so the proxy commits.' },
        { at: 'tomcat', pk: 'res', tag: '201', result: '201 Created', title: '201 Created', text: 'The returned OrderDto is written as JSON with status 201.' }
      ] },
      { key: 'invalid', label: 'Quantity 0', tone: 'warn', item: 'POST /api/orders', steps: [
        { at: 'ds', pk: 'req', tag: 'handler', result: '…', title: 'Same route', text: 'The body has "quantity": 0.', lines: ['s1'] },
        { at: 'ctl', pk: 'warn', tag: '@Min(1) fails', result: '…', title: 'Validation fails before your code', text: 'MethodArgumentNotValidException is thrown; create() never runs.', lines: ['s2', 's3'] },
        { at: 'advice', pk: 'warn', tag: 'ProblemDetail', result: '…', title: 'The global error handler', text: '@RestControllerAdvice turns it into a Problem Details body listing the field error.', lines: ['s5'] },
        { at: 'tomcat', pk: 'res', tag: '400', result: '400 Bad Request', title: '400 with a clear message',
          text: '{ "title": "Bad Request", "errors": { "quantity": "must be greater than or equal to 1" } }',
          pop: { kind: 'warn', t: 'Handled on purpose', p: 'Validation and the error mapping live in one place each: annotations on the DTO and one @RestControllerAdvice. The controller stays thin.' } }
      ] },
      { key: 'self', label: 'Self-invocation skips @Transactional', tone: 'bad', item: 'POST /api/checkout', bad: ['s6'], steps: [
        { at: 'ctl', pk: 'req', tag: 'checkout()', result: '…', title: 'The controller calls checkout()', text: 'checkout() is not transactional; it calls create() on this, inside the same class.', lines: ['s6'] },
        { at: 'svc', pk: 'warn', tag: 'this.create()', result: '…', title: 'The proxy is bypassed', text: 'Internal calls go straight to the real object, so no transaction is started for create().', lines: ['s4', 's6'] },
        { at: 'repo', pk: 'req', tag: 'save() commits alone', result: '…', title: 'The order is saved on its own', text: 'Without a surrounding transaction, save() commits immediately.' },
        { at: 'db', pk: 'stuck', tag: 'stock fails', result: '500, half saved',
          title: 'Reserve stock fails: the order stays',
          text: 'stock.reserve throws, but the order row is already committed. The data is now inconsistent.',
          pop: { kind: 'red', t: 'Flow broken: @Transactional bypassed', p: '@Transactional works through a proxy, and calls from inside the same class don\'t pass through it. Put @Transactional on the method the controller calls (checkout), or move create() into another bean.', fix: 'ok', fixStep: 4 } }
      ] }
    ]
  });

  /* --------------------------------------------------------------- terminal: Rails */
  FWTERM.labs.push({
    id: 'rails-term', lesson: 'railslaravel', kicker: 'Terminal lab · bin/rails', title: 'A Rails API in ten commands',
    brief: 'Create an API-only Rails app, scaffold a resource, migrate, list the routes the convention created, and fix an N+1 with includes.',
    window: 'zsh — ~/code', prompt: '~/code $', intro: ['Try: rails new shop --api'],
    init: function () { return { app: false, cd: false, scaffold: false, migrated: false, items: false, routes: false, server: false, nplus: false, fixed: false }; },
    commands: [
      { re: /^rails new shop --api$/, help: 'rails new shop --api', run: function (s) { s.app = true; return '      create  app/controllers/application_controller.rb\n      create  config/routes.rb\n      …\n         run  bundle install\nBundle complete! 14 Gemfile dependencies.'; } },
      { re: /^rails new shop$/, help: 'rails new shop', run: function () { return { out: 'That creates a full app with views and assets. For a JSON API use: rails new shop --api', err: true }; } },
      { re: /^cd shop$/, help: 'cd shop', run: function (s) { if (!s.app) return { out: 'cd: no such file or directory: shop', err: true }; s.cd = true; return ''; } },
      { re: /^bin\/rails (?:g|generate) scaffold Order (.+)$/, help: 'bin/rails generate scaffold Order total:decimal status:string', run: function (s) { if (!s.cd) return { out: 'zsh: no such file or directory: bin/rails', err: true }; s.scaffold = true; return '      invoke  active_record\n      create    db/migrate/20261221_create_orders.rb\n      create    app/models/order.rb\n      invoke  resource_route\n       route    resources :orders\n      invoke  scaffold_controller\n      create    app/controllers/orders_controller.rb\n      create    test/controllers/orders_controller_test.rb'; } },
      { re: /^bin\/rails (?:g|generate) model Item (.+)$/, help: 'bin/rails generate model Item order:references name:string', run: function (s) { if (!s.scaffold) return { out: 'Generate the Order scaffold first.', err: true }; s.items = true; s.migrated = false; return '      create    db/migrate/20261221_create_items.rb\n      create    app/models/item.rb   (belongs_to :order)\n\nEDIT app/models/order.rb\n+  has_many :items'; } },
      { re: /^bin\/rails db:migrate$/, help: 'bin/rails db:migrate', run: function (s) { if (!s.scaffold) return 'Nothing to migrate.'; s.migrated = true; return '== CreateOrders: migrating ===\n-- create_table(:orders)\n== CreateOrders: migrated (0.0021s) ===' + (s.items ? '\n== CreateItems: migrating ===\n-- create_table(:items)\n== CreateItems: migrated (0.0018s) ===' : ''); } },
      { re: /^bin\/rails routes(?: -c orders)?$/, help: 'bin/rails routes -c orders', run: function (s) { if (!s.scaffold) return { out: 'No routes yet.', err: true }; s.routes = true; return ' Prefix Verb   URI Pattern            Controller#Action\n orders GET    /orders(.:format)      orders#index\n        POST   /orders(.:format)      orders#create\n  order GET    /orders/:id(.:format)  orders#show\n        PATCH  /orders/:id(.:format)  orders#update\n        PUT    /orders/:id(.:format)  orders#update\n        DELETE /orders/:id(.:format)  orders#destroy'; } },
      { re: /^bin\/rails (?:s|server)$/, help: 'bin/rails server', run: function (s) {
        if (!s.cd) return { out: 'zsh: no such file or directory: bin/rails', err: true };
        if (s.scaffold && !s.migrated) return { out: 'ActiveRecord::PendingMigrationError\nMigrations are pending. To resolve this issue, run:\n\n        bin/rails db:migrate', err: true };
        s.server = true; return '=> Booting Puma\n=> Rails 8.0 application starting in development\n* Listening on http://127.0.0.1:3000';
      } },
      { re: /^curl localhost:3000\/orders$/, help: 'curl localhost:3000/orders', run: function (s) {
        if (!s.server) return { out: 'curl: (7) Failed to connect to localhost port 3000', err: true };
        if (s.items && !s.fixed) { s.nplus = true; return '[{"id":1,"total":"96.0","items":[…]}, … 25 orders]\n\nlog/development.log:\n  Order Load (0.4ms)  SELECT "orders".* FROM "orders"\n  Item Load (0.2ms)  SELECT "items".* FROM "items" WHERE "items"."order_id" = 1\n  Item Load (0.2ms)  SELECT "items".* FROM "items" WHERE "items"."order_id" = 2\n  … 25 item queries  ← N+1'; }
        return '[{"id":1,"total":"96.0","status":"paid"' + (s.fixed ? ',"items":[…]' : '') + '}, …]' + (s.fixed ? '\n\nlog/development.log:\n  Order Load (0.4ms)  SELECT "orders".* FROM "orders"\n  Item Load (0.3ms)  SELECT "items".* FROM "items" WHERE "items"."order_id" IN (1, 2, … 25)' : '');
      } },
      { re: /^render items$/, help: 'render items   (index renders each order with its items)', run: function (s) { if (!s.items) return { out: 'Generate the Item model first.', err: true }; return 'EDIT app/controllers/orders_controller.rb\n  def index\n    @orders = Order.all\n    render json: @orders, include: :items\n  end'; } },
      { re: /^add includes$/, help: 'add includes   (Order.includes(:items))', run: function (s) { if (!s.items) return { out: 'Generate the Item model first.', err: true }; s.fixed = true; return 'EDIT app/controllers/orders_controller.rb\n-    @orders = Order.all\n+    @orders = Order.includes(:items)'; } }
    ],
    missions: [
      { text: 'Create an API-only app and enter it', done: function (s) { return s.cd; } },
      { text: 'Scaffold Order, migrate and list its routes', done: function (s) { return s.scaffold && s.migrated && s.routes; } },
      { text: 'Add Items and spot the N+1 in the log', done: function (s) { return s.nplus; } },
      { text: 'Fix it with includes', done: function (s) { return s.fixed && s.server; } }
    ],
    solution: ['rails new shop --api', 'cd shop', 'bin/rails generate scaffold Order total:decimal status:string', 'bin/rails db:migrate', 'bin/rails routes -c orders', 'bin/rails generate model Item order:references name:string', 'bin/rails db:migrate', 'render items', 'bin/rails server', 'curl localhost:3000/orders', 'add includes', 'curl localhost:3000/orders'],
    panel: function (s) {
      return '<h5>App</h5><div class="files">' + (s.app ? '<span class="stg">shop/ (api)</span>' : '') + (s.scaffold ? '<span class="stg">Order + OrdersController</span>' : '') + (s.items ? '<span class="stg">Item (belongs_to :order)</span>' : '') + (s.scaffold ? '<span class="' + (s.migrated ? 'stg' : 'bad') + '">migrations ' + (s.migrated ? 'applied' : 'pending') + '</span>' : '') + '</div>' +
        '<h5>Server</h5><div class="files">' + (s.server ? '<span class="stg">Puma :3000</span>' : '<span>stopped</span>') + (s.nplus ? '<span class="' + (s.fixed ? 'stg' : 'bad') + '">' + (s.fixed ? '2 queries' : '26 queries (N+1)') + '</span>' : '') + '</div>';
    }
  });

  /* --------------------------------------------------------------- workflow: ASP.NET Core pipeline */
  FWFLOW.labs.push({
    id: 'aspnet-pipeline-flow', lesson: 'aspnet', kicker: 'Workflow · Program.cs as a pipeline', title: 'GET /api/orders/42 through ASP.NET Core',
    brief: 'Follow a request through Kestrel, the middleware added in Program.cs, endpoint routing, a minimal API handler with DI, and back out.',
    w: 940, h: 340,
    nodes: [
      { id: 'k', x: 20, y: 30, w: 150, h: 64, label: 'Kestrel', sub: 'HTTP server', color: '#3f7fb3' },
      { id: 'ex', x: 210, y: 30, w: 190, h: 64, label: 'UseExceptionHandler', sub: 'wraps everything', color: '#c8372d' },
      { id: 'rt', x: 440, y: 30, w: 170, h: 64, label: 'UseRouting', sub: 'picks the endpoint', color: '#7a4a8c' },
      { id: 'au', x: 650, y: 30, w: 270, h: 64, label: 'UseAuthentication → UseAuthorization', sub: 'who? allowed?', color: '#d99a12' },
      { id: 'scope', x: 650, y: 240, w: 270, h: 64, label: 'DI scope for this request', sub: 'ShopDb, IOrderService', color: '#5f8a2e', shape: 'pill' },
      { id: 'ep', x: 330, y: 240, w: 280, h: 64, label: 'MapGet("/{id:int}", handler)', sub: 'binds id + services', color: '#17807a' },
      { id: 'res', x: 20, y: 240, w: 260, h: 64, label: '200 JSON / 404 / Problem Details', sub: 'back out through the pipeline', color: '#8a7560', shape: 'doc' }
    ],
    edges: [{ from: 'k', to: 'ex' }, { from: 'ex', to: 'rt' }, { from: 'rt', to: 'au' }, { from: 'au', to: 'scope' }, { from: 'scope', to: 'ep' }, { from: 'ep', to: 'res' }],
    steps: [
      { title: 'Kestrel creates an HttpContext', text: 'The request becomes an HttpContext and enters the first middleware.', on: ['k'] },
      { title: 'The exception handler wraps the rest', text: 'It is registered first so it can catch anything thrown later and return Problem Details.', on: ['k', 'ex'], go: [['k', 'ex']] },
      { title: 'Routing picks the endpoint', text: '/api/orders/42 matches the group\'s "/{id:int}". The route constraint rejects "/api/orders/abc" with 404.', on: ['ex', 'rt'], go: [['ex', 'rt']] },
      { title: 'Authenticate, then authorise', text: 'Authentication reads the JWT and sets HttpContext.User; authorisation checks RequireAuthorization() on the chosen endpoint. Swapped order would reject every user.', on: ['rt', 'au'], go: [['rt', 'au']] },
      { title: 'A DI scope for the request', text: 'Scoped services (ShopDb, OrderService) are created for this request only and disposed at the end.', on: ['au', 'scope'], go: [['au', 'scope']] },
      { title: 'The handler runs', text: 'id comes from the route, IOrderService from DI. It returns Results.Ok(order) or Results.NotFound().', on: ['scope', 'ep'], go: [['scope', 'ep']] },
      { title: 'Back out', text: 'The response passes each middleware again in reverse; if the handler had thrown, UseExceptionHandler would answer 500 with Problem Details.', on: ['ep', 'res'], go: [['ep', 'res']] }
    ]
  });

  /* --------------------------------------------------------------- workflow: Go middleware wrapping */
  FWFLOW.labs.push({
    id: 'go-middleware-flow', lesson: 'gorust', kicker: 'Workflow · middleware as wrapping functions', title: 'logging(recoverer(auth(mux))) in Go',
    brief: 'See how nested function calls become a middleware chain, including a request that panics and one without a token.',
    w: 940, h: 340,
    nodes: [
      { id: 'srv', x: 20, y: 140, w: 150, h: 64, label: 'http.Server', sub: 'goroutine per conn', color: '#3f7fb3' },
      { id: 'log', x: 210, y: 30, w: 170, h: 64, label: 'logging', sub: 'outermost', color: '#d9622b' },
      { id: 'rec', x: 420, y: 30, w: 170, h: 64, label: 'recoverer', sub: 'panic → 500', color: '#c8372d' },
      { id: 'auth', x: 630, y: 30, w: 170, h: 64, label: 'auth', sub: 'token → context', color: '#d99a12' },
      { id: 'mux', x: 630, y: 250, w: 170, h: 64, label: 'ServeMux', sub: '"GET /orders/{id}"', color: '#7a4a8c' },
      { id: 'h', x: 380, y: 250, w: 210, h: 64, label: 'h.Get', sub: 'returns errors, writes JSON', color: '#17807a' },
      { id: 'out', x: 160, y: 250, w: 180, h: 64, label: 'Response', sub: 'logged on the way out', color: '#5f8a2e', shape: 'doc' }
    ],
    edges: [{ from: 'srv', to: 'log' }, { from: 'log', to: 'rec' }, { from: 'rec', to: 'auth' }, { from: 'auth', to: 'mux' }, { from: 'mux', to: 'h' }, { from: 'h', to: 'out' }],
    steps: [
      { title: 'Wrapping is just function calls', text: 'Handler: logging(recoverer(auth(mux))). Each wrapper returns a new http.Handler that calls next.ServeHTTP when it is ready.', on: ['srv', 'log', 'rec', 'auth', 'mux'] },
      { title: 'Outermost first', text: 'logging starts a timer and calls next: recoverer, which defers a recover() and calls auth.', on: ['srv', 'log', 'rec'], go: [['srv', 'log'], ['log', 'rec']] },
      { title: 'No token: auth stops here', text: 'auth writes 401 and returns without calling next. The mux and handler never run; logging still records the 401.', on: ['rec', 'auth'], go: [['rec', 'auth']], bad: ['auth'] },
      { title: 'With a token', text: 'auth puts the user in the request context (r.WithContext) and calls the mux, which matches GET /orders/{id}.', on: ['auth', 'mux'], go: [['auth', 'mux']] },
      { title: 'The handler returns errors as values', text: 'ErrNotFound → 404, other errors → 500, otherwise JSON. No exceptions are thrown.', on: ['mux', 'h'], go: [['mux', 'h']] },
      { title: 'A panic is caught by recoverer', text: 'If the handler panics (nil pointer), recoverer\'s deferred recover() turns it into a 500 instead of killing the connection.', on: ['h', 'rec'], bad: ['h'] },
      { title: 'Back out through the wrappers', text: 'Each wrapper resumes after next.ServeHTTP returns; logging prints method, path, status and duration.', on: ['h', 'out', 'log'], go: [['h', 'out']] }
    ]
  });
})();
