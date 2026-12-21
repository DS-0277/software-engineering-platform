// Frameworks, Libraries & Tools · Chapter 20 · Backend frameworks in other languages

var LANG_NOTE = '<p class="muted">Java, C#, Ruby, PHP, Go and Rust can\'t run inside this page, so their code is shown to read. Each one is mapped onto the layers from Chapter 16 (router, controller, service, data access, middleware, error handler), and the exercises rebuild the framework\'s key mechanism in JavaScript so you can see how it works.</p>';

window.LESSONS.push({
  id: 'springboot',
  title: 'Spring Boot (Java and Kotlin): annotations, dependency injection and auto-configuration',
  summary: 'The most used backend framework in enterprise Java and Kotlin: starters, auto-configuration, the application context and dependency injection, @RestController, @Service and Spring Data repositories, validation, @ControllerAdvice error handling, filters, Spring Security and Actuator, all mapped onto the familiar layers.',
  sections: [
    { heading: 'The problem', html: `<p>Banks, insurers, airlines, retailers and governments run huge numbers of Java and Kotlin services, and most of them use Spring Boot. If you join such a team, or read their code to integrate with it, you meet annotations everywhere (<code>@RestController</code>, <code>@Autowired</code>, <code>@Transactional</code>) and a lot happens "by magic". The magic is dependency injection and auto-configuration, and the layers are the same ones you already know.</p>${LANG_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Starters</b>: add <code>spring-boot-starter-web</code>, <code>-data-jpa</code>, <code>-security</code>, <code>-actuator</code> to Maven or Gradle; each brings libraries plus defaults.</li><li><b>Auto-configuration</b>: at startup Spring looks at the classpath and properties (<code>application.yml</code>) and creates beans for you: an embedded Tomcat, a DataSource from <code>spring.datasource.url</code>, a JSON mapper (Jackson).</li><li><b>Application context + DI</b>: classes marked <code>@Component</code>, <code>@Service</code>, <code>@Repository</code>, <code>@RestController</code> are scanned and created once (singletons); their constructor parameters are injected.</li><li><b>Layers</b>: <code>@RestController</code> with <code>@GetMapping("/orders/{id}")</code> = router + controller; <code>@Service</code> = service, often with <code>@Transactional</code>; <code>JpaRepository&lt;Order, Long&gt;</code> = data access generated from an interface; <code>@ControllerAdvice</code> = global error handler; servlet filters and <code>HandlerInterceptor</code>s = middleware; Spring Security = a filter chain for auth.</li><li><b>Validation</b>: <code>@Valid @RequestBody OrderRequest</code> with Bean Validation annotations (<code>@NotBlank</code>, <code>@Min(1)</code>) → 400 automatically.</li></ul><p>Toggle starters in the widget to see what auto-configuration creates; follow one request through Spring in the 3D lab.</p>` },
    { heading: 'Under the hood', html: `<p>On startup, <code>SpringApplication.run</code> builds the application context: it scans packages for annotated classes, reads auto-configuration classes guarded by conditions (<code>@ConditionalOnClass</code>, <code>@ConditionalOnMissingBean</code>, so your own beans win), works out the dependency graph and creates beans in order. Annotations like <code>@Transactional</code> work through <b>proxies</b>: Spring wraps your bean in a generated class that starts a transaction before calling your method and commits or rolls back after (which is why calling a <code>@Transactional</code> method from inside the same class skips it). Requests enter through the servlet container (Tomcat), pass the filter chain, reach the <code>DispatcherServlet</code> which finds the handler method, converts arguments, calls it and writes the return value as JSON. Spring WebFlux is the non-blocking alternative; Java 21 virtual threads let classic Spring MVC handle many waiting requests cheaply.</p>` },
    { heading: 'Worked example', html: `<pre><code>// OrderController.java  (router + controller)
@RestController
@RequestMapping("/api/orders")
class OrderController {
  private final OrderService orders;
  OrderController(OrderService orders) { this.orders = orders; }          // constructor injection

  @GetMapping("/{id}")
  OrderDto get(@PathVariable long id) { return orders.get(id); }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  OrderDto create(@Valid @RequestBody CreateOrder req) { return orders.create(req); }
}

// OrderService.java  (service)
@Service
class OrderService {
  private final OrderRepository repo;
  OrderService(OrderRepository repo) { this.repo = repo; }
  @Transactional
  OrderDto create(CreateOrder req) { … repo.save(order) … }
  OrderDto get(long id) { return repo.findById(id).map(OrderDto::from).orElseThrow(() -&gt; new NotFound("Order " + id)); }
}

// OrderRepository.java  (data access: Spring Data writes the implementation)
interface OrderRepository extends JpaRepository&lt;Order, Long&gt; {
  List&lt;Order&gt; findByUserIdAndStatusOrderByCreatedAtDesc(long userId, String status);
}

// ApiErrors.java  (global error handler)
@RestControllerAdvice
class ApiErrors {
  @ExceptionHandler(NotFound.class) @ResponseStatus(HttpStatus.NOT_FOUND)
  ProblemDetail notFound(NotFound e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
}

# application.yml  (config)
spring.datasource.url: jdbc:postgresql://localhost:5432/shop
server.port: 8080</code></pre>` },
    { heading: 'In real tools', html: `<p>Spring Initializr (start.spring.io) generates projects; IntelliJ IDEA is the usual IDE; build with Maven or Gradle; tests with JUnit 5, MockMvc, Testcontainers. Related: Spring Data, Spring Security (OAuth2 resource server, JWT), Spring Cloud, Actuator (<code>/actuator/health</code>, metrics). Alternatives in the JVM world: Quarkus, Micronaut (DI at compile time, fast startup), Ktor (Kotlin), Jakarta EE, Vert.x.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Field injection with <code>@Autowired</code> on private fields (prefer constructors).</li><li>Calling a <code>@Transactional</code> method from the same class and expecting a transaction.</li><li>Returning JPA entities directly (lazy-loading errors, leaking columns): use DTOs.</li><li>Circular dependencies between services.</li><li>Fighting auto-configuration instead of overriding a bean or property.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Constructor injection; final fields; small services.</li><li>DTOs at the controller boundary; validation with <code>@Valid</code>.</li><li>One <code>@RestControllerAdvice</code> returning Problem Details (RFC 9457).</li><li>Configuration in <code>application.yml</code> + environment variables; profiles for environments.</li><li>Actuator health and metrics on from day one.</li></ol>` }
  ],
  recap: [
    'Starters + auto-configuration create sensible beans from the classpath and properties.',
    'The application context scans annotated classes and injects constructor dependencies.',
    '@RestController / @Service / JpaRepository / @ControllerAdvice = controller / service / data access / error handler.',
    '@Transactional and friends work through proxies.',
    'Quarkus, Micronaut and Ktor are JVM alternatives.'
  ],
  exercises: [
    {
      id: 'sb-context', title: 'A tiny application context',
      instructions: '<p>Write <code>createContext(definitions)</code>. Each definition is <code>{ name, deps: [names], create: (...deps) =&gt; instance, primary? }</code>, like Spring beans with constructor injection. Return <code>{ get(name), names() }</code>:</p><ul><li><code>get(name)</code> creates the bean on first use, after creating its dependencies (in the order listed), passing them to <code>create</code>. Beans are singletons: later <code>get</code>s return the same instance.</li><li>Unknown bean: throw <code>Error(\'No bean named \\\'&lt;name&gt;\\\'\')</code> (the message is <code>No bean named \'x\'</code>).</li><li>A cycle throws <code>Error(\'Circular dependency: a -&gt; b -&gt; a\')</code>, listing the path from the first bean of the cycle back to itself.</li><li>A dependency may name a <b>type</b> instead of a bean, written <code>\'type:Repo\'</code>: it matches beans whose definition has <code>type: \'Repo\'</code>. If exactly one matches, inject it; if several match, inject the one with <code>primary: true</code>; otherwise throw <code>Error(\'Expected one bean of type Repo but found 2: a, b\')</code> (names in definition order).</li><li><code>names()</code> lists the beans created so far, in creation order.</li></ul>',
      starter: `function createContext(definitions) {
  return {
    get(name) { const d = definitions.find(x => x.name === name); return d.create(); },
    names() { return []; }
  };
}`,
      solution: `function createContext(definitions) {
  const singletons = new Map();
  const creating = [];
  function resolve(dep) {
    if (!dep.startsWith('type:')) return get(dep);
    const type = dep.slice(5);
    const matches = definitions.filter(d => d.type === type);
    if (matches.length === 1) return get(matches[0].name);
    const primary = matches.filter(d => d.primary);
    if (matches.length > 1 && primary.length === 1) return get(primary[0].name);
    throw new Error('Expected one bean of type ' + type + ' but found ' + matches.length + (matches.length ? ': ' + matches.map(d => d.name).join(', ') : ''));
  }
  function get(name) {
    if (singletons.has(name)) return singletons.get(name);
    const def = definitions.find(d => d.name === name);
    if (!def) throw new Error("No bean named '" + name + "'");
    const at = creating.indexOf(name);
    if (at >= 0) throw new Error('Circular dependency: ' + creating.slice(at).concat(name).join(' -> '));
    creating.push(name);
    try {
      const deps = (def.deps || []).map(resolve);
      const bean = def.create(...deps);
      singletons.set(name, bean);
      return bean;
    } finally { creating.pop(); }
  }
  return { get, names: () => [...singletons.keys()] };
}`,
      tests: `
        const defs = () => [
          { name: 'orderController', deps: ['orderService'], create: s => ({ kind: 'controller', s }) },
          { name: 'orderService', deps: ['type:Repo', 'clock'], create: (r, c) => ({ kind: 'service', r, c }) },
          { name: 'jpaOrderRepo', type: 'Repo', deps: ['dataSource'], create: ds => ({ kind: 'repo', ds }) },
          { name: 'dataSource', deps: [], create: () => ({ url: 'jdbc:postgresql://db/shop' }) },
          { name: 'clock', deps: [], create: () => ({ now: () => 0 }) }
        ];
        test('builds the graph', () => { const c = createContext(defs()); const ctl = c.get('orderController'); assertEqual([ctl.s.kind, ctl.s.r.kind, ctl.s.r.ds.url], ['service', 'repo', 'jdbc:postgresql://db/shop']); });
        test('creation order', () => { const c = createContext(defs()); c.get('orderController'); assertEqual(c.names(), ['dataSource', 'jpaOrderRepo', 'clock', 'orderService', 'orderController']); });
        test('singletons', () => { const c = createContext(defs()); assert(c.get('orderService') === c.get('orderController').s); assert(c.get('dataSource') === c.get('jpaOrderRepo').ds); });
        test('lazy', () => { const c = createContext(defs()); c.get('clock'); assertEqual(c.names(), ['clock']); });
        test('unknown bean', () => assertThrows(() => createContext(defs()).get('mailer'), "No bean named 'mailer'"));
        test('cycle', () => assertThrows(() => createContext([{ name: 'a', deps: ['b'], create: () => 1 }, { name: 'b', deps: ['c'], create: () => 1 }, { name: 'c', deps: ['b'], create: () => 1 }]).get('a'), 'Circular dependency: b -> c -> b'));
        test('ambiguous type', () => assertThrows(() => createContext(defs().concat([{ name: 'memRepo', type: 'Repo', deps: [], create: () => ({ kind: 'mem' }) }])).get('orderService'), 'Expected one bean of type Repo but found 2: jpaOrderRepo, memRepo'));
        test('primary wins', () => { const c = createContext(defs().concat([{ name: 'memRepo', type: 'Repo', primary: true, deps: [], create: () => ({ kind: 'mem' }) }])); assertEqual(c.get('orderService').r.kind, 'mem'); });
      `,
      hint: 'Keep a stack of beans being created to detect cycles; cache finished beans in a Map.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'sb-layer', title: 'Which layer is it?',
      instructions: '<p>Put each Spring piece in the Chapter 16 layer it plays.</p>',
      buckets: ['Router + controller', 'Service', 'Data access', 'Middleware / error handling', 'Config / startup'],
      items: [
        { text: '@RestController with @GetMapping("/{id}")', bucket: 'Router + controller', why: 'Maps a URL to a method.' },
        { text: '@Service class with @Transactional methods', bucket: 'Service', why: 'Business rules.' },
        { text: 'interface OrderRepository extends JpaRepository<Order, Long>', bucket: 'Data access', why: 'Spring Data repository.' },
        { text: '@RestControllerAdvice with @ExceptionHandler', bucket: 'Middleware / error handling', why: 'Global error handler.' },
        { text: 'A OncePerRequestFilter that logs each request', bucket: 'Middleware / error handling', why: 'Servlet filter.' },
        { text: 'application.yml with spring.datasource.url', bucket: 'Config / startup', why: 'Configuration.' },
        { text: '@SpringBootApplication main class', bucket: 'Config / startup', why: 'Starts the context and server.' }
      ],
      hint: 'Ask what the piece would be in Express.'
    }
  ],
  quiz: [
    { q: 'What does Spring Boot auto-configuration do?', options: ['Creates beans based on the classpath and properties, unless you define your own', 'Writes your controllers', 'Deploys to the cloud'], answer: 0, explain: '@ConditionalOnMissingBean lets yours win.' },
    { q: 'The preferred way to inject dependencies in Spring is:', options: ['Constructor injection', 'Static fields', 'new inside every method'], answer: 0, explain: 'Explicit and testable.' },
    { q: 'Spring Data JPA repositories are usually:', options: ['Interfaces whose implementation Spring generates', 'Hand-written SQL classes only', 'Controllers'], answer: 0, explain: 'Derived queries from method names.' },
    { q: 'Why might @Transactional not apply when a method calls another method of the same class?', options: ['It works through a proxy, and internal calls bypass the proxy', 'Java forbids it', 'Transactions are always off'], answer: 0, explain: 'Self-invocation.' },
    { q: 'Which is a JVM alternative to Spring Boot?', options: ['Quarkus', 'Laravel', 'Flask'], answer: 0, explain: 'Also Micronaut, Ktor.' }
  ],
  project: {
    id: 'sb-project', title: 'Read a Spring service as an Express developer',
    kind: 'decision',
    instructions: '<p>You must add a "cancel order" endpoint to a team\'s Spring Boot service, coming from Express. Describe where each part goes and what you would look for in the existing code.</p>',
    prompts: [{ label: 'Files and layers to change.', rows: 5 }, { label: 'Things to check before you start.', rows: 4 }],
    checklist: ['@PostMapping("/{id}/cancel") in the controller, thin.', 'OrderService.cancel with @Transactional and the rules.', 'Repository method if a new query is needed.', 'New exception mapped in @RestControllerAdvice (409).', 'Tests: MockMvc for the controller, service unit test, Testcontainers.'],
    model: '<p>Controller: <code>@PostMapping("/{id}/cancel")</code> calling <code>orders.cancel(id, user)</code>. Service: <code>@Transactional cancel</code> loads the order, checks it is not shipped (throw <code>OrderNotCancellable</code>), updates status and publishes an event. Repository: probably unchanged (<code>findById</code>). Errors: map <code>OrderNotCancellable</code> to 409 in the existing advice. Before starting: read <code>application.yml</code> and profiles, how security identifies the user (<code>@AuthenticationPrincipal</code>), existing DTO and exception patterns, and the test setup (MockMvc, Testcontainers).</p>',
    hint: 'Same layers, different annotations.'
  }
});

window.LESSONS.push({
  id: 'aspnet',
  title: 'ASP.NET Core (C#): minimal APIs, controllers, middleware and DI lifetimes',
  summary: 'Microsoft\'s cross-platform web framework: Program.cs with WebApplication, the middleware pipeline, minimal APIs and MVC controllers, built-in dependency injection with singleton, scoped and transient lifetimes, configuration and options, Entity Framework Core, and exception handling with Problem Details.',
  sections: [
    { heading: 'The problem', html: `<p>C# and .NET power a large share of business backends, game services and Azure workloads. ASP.NET Core is fast, cross-platform and opinionated in a way that looks a lot like Express plus NestJS: a middleware pipeline you build in order, routes, and built-in DI. Reading one <code>Program.cs</code> tells you most of how an app works.</p>${LANG_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Program.cs</b>: <code>var builder = WebApplication.CreateBuilder(args);</code> registers services (<code>builder.Services.Add…</code>), then <code>var app = builder.Build();</code> adds middleware (<code>app.Use…</code>) and endpoints (<code>app.MapGet</code>), then <code>app.Run()</code>.</li><li><b>Middleware pipeline</b>: each middleware can act before and after <code>await next(context)</code>, in registration order: exception handler, HTTPS redirection, static files, routing, CORS, authentication, authorisation, endpoints.</li><li><b>Endpoints</b>: <b>minimal APIs</b> (<code>app.MapGet("/orders/{id:int}", (int id, IOrderService s) =&gt; …)</code>) or <b>controllers</b> (<code>[ApiController]</code> classes with <code>[HttpGet("{id}")]</code>). Parameters bind from route, query, body and DI automatically.</li><li><b>DI lifetimes</b>: <code>AddSingleton</code> (one for the app), <code>AddScoped</code> (one per request, e.g. a DbContext), <code>AddTransient</code> (new every time).</li><li><b>Data</b>: Entity Framework Core (<code>DbContext</code>, LINQ queries, migrations) or Dapper for SQL.</li><li><b>Errors</b>: <code>app.UseExceptionHandler()</code> + <code>AddProblemDetails()</code>, or <code>IExceptionHandler</code>.</li></ul><p>See two requests share or not share instances in the lifetimes widget; walk the pipeline in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>Kestrel is the built-in, cross-platform HTTP server; in production it often sits behind a reverse proxy or runs alone in a container. Each request gets an <code>HttpContext</code> and a new DI <b>scope</b>, so scoped services live exactly as long as the request. A singleton that holds on to a scoped service ("captive dependency") would keep one request's DbContext for ever, so the container refuses it in development. Endpoint routing matches the route early (<code>UseRouting</code>) so later middleware such as authorisation can read the chosen endpoint's metadata (<code>[Authorize]</code>, <code>RequireAuthorization()</code>). Since .NET 8 you can compile ahead of time (Native AOT) for fast-starting minimal APIs.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Program.cs
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext&lt;ShopDb&gt;(o =&gt; o.UseNpgsql(builder.Configuration.GetConnectionString("Shop")));  // scoped
builder.Services.AddScoped&lt;IOrderService, OrderService&gt;();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddProblemDetails();
builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorization();

var app = builder.Build();
app.UseExceptionHandler();          // global error handler → Problem Details
app.UseAuthentication();
app.UseAuthorization();

var orders = app.MapGroup("/api/orders").RequireAuthorization();
orders.MapGet("/{id:int}", async (int id, IOrderService svc) =&gt;
    await svc.Get(id) is { } o ? Results.Ok(o) : Results.NotFound());
orders.MapPost("/", async (CreateOrder req, IOrderService svc) =&gt; {
    var o = await svc.Create(req);
    return Results.Created($"/api/orders/{o.Id}", o);
});
app.Run();

// OrderService.cs  (service + EF Core data access)
public class OrderService(ShopDb db, TimeProvider clock) : IOrderService {
    public Task&lt;OrderDto?&gt; Get(int id) =&gt;
        db.Orders.Where(o =&gt; o.Id == id).Select(o =&gt; new OrderDto(o.Id, o.Status, o.Total)).FirstOrDefaultAsync();
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Visual Studio, Rider or VS Code with C# Dev Kit; the <code>dotnet</code> CLI (<code>dotnet new webapi</code>, <code>dotnet run</code>, <code>dotnet ef migrations add</code>); NuGet packages; xUnit and <code>WebApplicationFactory</code> for integration tests; Swashbuckle or the built-in OpenAPI support; Serilog for logging; MediatR, FluentValidation and Carter are common add-ons. Hosting: containers, Azure App Service, IIS on Windows.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Middleware in the wrong order (authorisation before authentication, exception handler last).</li><li>Injecting a scoped DbContext into a singleton.</li><li>Blocking on async code with <code>.Result</code> or <code>.Wait()</code>.</li><li>Returning EF entities with navigation properties (cycles, over-fetching).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Read Program.cs top to bottom: services, then pipeline, then endpoints.</li><li>Scoped for per-request state, singleton only for thread-safe shared things.</li><li><code>async</code> all the way down.</li><li>Problem Details for errors; typed options (<code>IOptions&lt;T&gt;</code>) for config.</li></ol>` }
  ],
  recap: [
    'Program.cs: register services, build, add middleware in order, map endpoints, run.',
    'Minimal APIs or [ApiController] controllers; parameters bind automatically.',
    'Lifetimes: singleton, scoped (per request), transient.',
    'Kestrel serves; EF Core or Dapper for data.',
    'UseExceptionHandler + Problem Details for global errors.'
  ],
  exercises: [
    {
      id: 'net-lifetimes', title: 'Singleton, scoped and transient',
      instructions: '<p>Write <code>createServices()</code> returning <code>{ addSingleton(name, factory), addScoped(name, factory), addTransient(name, factory), createScope() }</code>. A factory receives a <code>get</code> function to resolve its own dependencies: <code>factory(get)</code>. <code>createScope()</code> returns <code>{ get(name) }</code>:</p><ul><li>Singleton: created once for all scopes.</li><li>Scoped: created once per scope.</li><li>Transient: created on every <code>get</code>.</li><li>Unknown service: throw <code>Error(\'No service for type \\\'&lt;name&gt;\\\' has been registered.\')</code>.</li><li><b>Captive dependency check</b>: while a singleton\'s factory runs, resolving a scoped service throws <code>Error(\'Cannot consume scoped service \\\'&lt;scoped&gt;\\\' from singleton \\\'&lt;singleton&gt;\\\'.\')</code>. (Transients resolved from a singleton are allowed.)</li></ul>',
      starter: `function createServices() {
  const regs = new Map();
  return {
    addSingleton(n, f) { regs.set(n, f); }, addScoped(n, f) { regs.set(n, f); }, addTransient(n, f) { regs.set(n, f); },
    createScope() { return { get: n => regs.get(n)() }; }
  };
}`,
      solution: `function createServices() {
  const regs = new Map();
  const singletons = new Map();
  const reg = life => (name, factory) => { regs.set(name, { life, factory }); };
  return {
    addSingleton: reg('singleton'), addScoped: reg('scoped'), addTransient: reg('transient'),
    createScope() {
      const scoped = new Map();
      function resolve(name, owner) {
        const r = regs.get(name);
        if (!r) throw new Error("No service for type '" + name + "' has been registered.");
        if (r.life === 'scoped' && owner) throw new Error("Cannot consume scoped service '" + name + "' from singleton '" + owner + "'.");
        if (r.life === 'singleton') {
          if (!singletons.has(name)) singletons.set(name, r.factory(n => resolve(n, name)));
          return singletons.get(name);
        }
        const inner = n => resolve(n, owner);
        if (r.life === 'scoped') { if (!scoped.has(name)) scoped.set(name, r.factory(inner)); return scoped.get(name); }
        return r.factory(inner);
      }
      return { get: name => resolve(name, null) };
    }
  };
}`,
      tests: `
        function app() {
          let n = 0; const s = createServices();
          s.addSingleton('clock', () => ({ id: 'clock' + (++n) }));
          s.addScoped('db', get => ({ id: 'db' + (++n), clock: get('clock') }));
          s.addTransient('validator', () => ({ id: 'v' + (++n) }));
          s.addScoped('orders', get => ({ id: 'orders' + (++n), db: get('db'), v: get('validator') }));
          return s;
        }
        test('scoped: same within a request', () => { const r = app().createScope(); assert(r.get('db') === r.get('orders').db); });
        test('scoped: different between requests', () => { const s = app(); assert(s.createScope().get('db') !== s.createScope().get('db')); });
        test('singleton shared across scopes', () => { const s = app(); assert(s.createScope().get('clock') === s.createScope().get('db').clock); });
        test('transient always new', () => { const r = app().createScope(); assert(r.get('validator') !== r.get('validator')); });
        test('unknown', () => assertThrows(() => app().createScope().get('mailer'), "No service for type 'mailer' has been registered."));
        test('captive dependency', () => { const s = app(); s.addSingleton('cache', get => ({ db: get('db') })); assertThrows(() => s.createScope().get('cache'), "Cannot consume scoped service 'db' from singleton 'cache'."); });
        test('captive through a transient', () => { const s = app(); s.addTransient('helper', get => ({ db: get('db') })); s.addSingleton('reporter', get => ({ h: get('helper') })); assertThrows(() => s.createScope().get('reporter'), "Cannot consume scoped service 'db' from singleton 'reporter'."); });
        test('transient from singleton is fine', () => { const s = app(); s.addSingleton('audit', get => ({ v: get('validator') })); assert(s.createScope().get('audit').v.id.startsWith('v')); });
      `,
      hint: 'Resolve with an "owner" argument: the singleton currently being built (null otherwise). Pass it down through transients.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'net-order', title: 'A pipeline in the wrong order',
      instructions: '<p>A team\'s Program.cs has <code>app.UseAuthorization(); app.UseAuthentication(); app.MapControllers(); app.UseExceptionHandler();</code>. Users with valid tokens get 401 on [Authorize] endpoints, and unhandled exceptions return raw 500 pages. What is the fix?</p>',
      options: [
        { text: 'UseExceptionHandler first, then UseAuthentication, then UseAuthorization, then the endpoints', why: 'Middleware runs in registration order: the error handler must wrap everything, and authentication must set the user before authorisation checks it.' },
        { text: 'Add more [Authorize] attributes', why: 'The user is never authenticated before the check.' },
        { text: 'Switch to minimal APIs', why: 'Same pipeline.' },
        { text: 'Catch exceptions in every controller', why: 'That is what the global handler is for.' }
      ],
      answer: 0,
      hint: 'Middleware runs in the order you add it.'
    }
  ],
  quiz: [
    { q: 'A scoped service in ASP.NET Core lives:', options: ['For one HTTP request', 'For the whole app', 'For one method call'], answer: 0, explain: 'One DI scope per request.' },
    { q: 'Where does ASP.NET Core\'s middleware order come from?', options: ['The order of app.Use… calls in Program.cs', 'Alphabetical order', 'Attributes on controllers'], answer: 0, explain: 'Same idea as Express.' },
    { q: 'Kestrel is:', options: ['ASP.NET Core\'s built-in HTTP server', 'An ORM', 'A test runner'], answer: 0, explain: 'Cross-platform.' },
    { q: 'EF Core\'s DbContext is usually registered as:', options: ['Scoped', 'Singleton', 'Static'], answer: 0, explain: 'Per request unit of work.' },
    { q: 'Minimal APIs map routes with:', options: ['app.MapGet / MapPost', 'XML files', '@GetMapping'], answer: 0, explain: '@GetMapping is Spring.' }
  ],
  project: {
    id: 'net-project', title: 'Map an Express app to ASP.NET Core',
    kind: 'decision',
    instructions: '<p>Your Express service has: helmet, cors, express.json, a request logger, JWT auth middleware, routers for /orders and /users, a global error handler, and a Postgres pool. Write the equivalent Program.cs plan for ASP.NET Core.</p>',
    prompts: [{ label: 'Services to register.', rows: 4 }, { label: 'Pipeline and endpoints in order.', rows: 5 }],
    checklist: ['AddDbContext / Npgsql, AddScoped services, AddProblemDetails, AddAuthentication().AddJwtBearer(), AddCors.', 'UseExceptionHandler, (UseHsts/security headers), UseHttpLogging or Serilog, UseCors, UseAuthentication, UseAuthorization.', 'MapGroup("/orders"), MapGroup("/users") with RequireAuthorization.', 'JSON body binding is built in (no express.json).', 'Lifetimes chosen correctly.'],
    model: '<p>Services: <code>AddDbContext&lt;ShopDb&gt;</code> (scoped, Npgsql), <code>AddScoped&lt;IOrderService, OrderService&gt;</code>, <code>AddProblemDetails</code>, <code>AddCors</code> with a named policy, <code>AddAuthentication().AddJwtBearer()</code>, <code>AddAuthorization</code>, Serilog. Pipeline: <code>UseExceptionHandler</code> (replaces the Express error handler), security headers middleware (helmet), <code>UseSerilogRequestLogging</code>, <code>UseCors</code>, <code>UseAuthentication</code>, <code>UseAuthorization</code>. Endpoints: <code>MapGroup("/orders")</code> and <code>MapGroup("/users")</code> with <code>RequireAuthorization()</code>. JSON parsing is built into parameter binding, so there is no express.json equivalent.</p>',
    hint: 'Services first, then the pipeline in the same order as your Express app.'
  }
});

window.LESSONS.push({
  id: 'railslaravel',
  title: 'Ruby on Rails and Laravel: convention over configuration',
  summary: 'Two "batteries included" frameworks built for small teams shipping fast: Rails (Ruby) and Laravel (PHP). Resourceful routes, controllers, Active Record and Eloquent models, migrations, generators, background jobs and the conventions that make a few lines do a lot.',
  sections: [
    { heading: 'The problem', html: `<p>Shopify, GitHub, Basecamp and many startups run on Rails; a huge part of the web runs PHP, and Laravel is its most popular modern framework. Both bet on <b>convention over configuration</b>: if you name things the expected way, the framework wires them together with almost no code. That is fast to build with and confusing to read until you know the conventions.</p>${LANG_NOTE}` },
    { heading: 'How it works', html: `<ul><li><b>Routes</b>: <code>resources :orders</code> (Rails) or <code>Route::resource(\'orders\', OrderController::class)</code> (Laravel) creates the seven standard routes: index, new/create, show, edit/update, destroy (APIs skip new and edit).</li><li><b>Controllers</b>: <code>OrdersController#show</code> / <code>OrderController@show</code>; conventions pick the view <code>orders/show</code> automatically.</li><li><b>Models</b>: Active Record (<code>Order.where(status: "paid").includes(:items)</code>) and Eloquent (<code>Order::where(\'status\', \'paid\')->with(\'items\')->get()</code>): the class <code>Order</code> maps to table <code>orders</code>; relationships via <code>has_many</code>/<code>belongsTo</code>.</li><li><b>Migrations and generators</b>: <code>rails generate scaffold Order total:decimal</code>, <code>php artisan make:model Order -mcr</code>.</li><li><b>Middleware</b>: Rack middleware and <code>before_action</code> filters (Rails); HTTP middleware and route middleware like <code>auth:sanctum</code> (Laravel).</li><li><b>Batteries</b>: background jobs (Active Job + Sidekiq/Solid Queue; Laravel Queues + Horizon), mail, caching, auth (Devise, Rails 8 auth generator; Laravel Breeze, Sanctum), real-time (Action Cable, Reverb).</li></ul><p>Generate resource routes in the widget; build a Rails app in the terminal lab.</p>` },
    { heading: 'Under the hood', html: `<p>Conventions are just code that derives names: the router turns <code>:orders</code> into paths and controller names; the model turns <code>Order</code> into the table <code>orders</code> (inflection: <code>Person</code> → <code>people</code>); the controller renders a template named after the action. Ruby\'s and PHP\'s dynamic features (method_missing, magic methods, facades) make the short code possible. Rails runs on Rack (Ruby\'s WSGI), served by Puma; Laravel runs per request under PHP-FPM, or long-lived with Octane (Swoole, RoadRunner, FrankenPHP). Both put validation on models (Rails) or form requests (Laravel), and both default to server-rendered HTML with Hotwire/Turbo (Rails) or Livewire/Inertia (Laravel), and can be pure JSON APIs too.</p>` },
    { heading: 'Worked example', html: `<pre><code># Rails — config/routes.rb
Rails.application.routes.draw do
  namespace :api do
    resources :orders, only: [:index, :show, :create] do
      member { post :cancel }                 # POST /api/orders/:id/cancel
    end
  end
end

# app/controllers/api/orders_controller.rb
class Api::OrdersController &lt; ApplicationController
  before_action :authenticate_user!
  def show
    render json: current_user.orders.includes(:items).find(params[:id])   # 404 via RecordNotFound
  end
  def create
    order = current_user.orders.create!(order_params)                     # 422 if invalid
    render json: order, status: :created
  end
  private def order_params = params.require(:order).permit(:product_id, :quantity)
end

# app/models/order.rb
class Order &lt; ApplicationRecord
  belongs_to :user
  has_many :items
  validates :quantity, numericality: { greater_than: 0 }
end

// Laravel — routes/api.php
Route::middleware('auth:sanctum')-&gt;group(function () {
    Route::apiResource('orders', OrderController::class)-&gt;only(['index', 'show', 'store']);
});

// app/Http/Controllers/OrderController.php
public function show(Request $request, Order $order) {     // route model binding: 404 if missing
    $this-&gt;authorize('view', $order);
    return new OrderResource($order-&gt;load('items'));
}</code></pre>` },
    { heading: 'In real tools', html: `<p>Rails: <code>rails</code> CLI, Bundler (Gemfile), RSpec or Minitest, Sidekiq, Devise, Pundit, Hotwire, Kamal for deployment. Laravel: <code>artisan</code>, Composer, Pest or PHPUnit, Horizon, Sanctum, Livewire, Inertia, Forge/Vapor/Cloud for hosting. Other PHP: Symfony (components Laravel builds on). Other Ruby: Sinatra, Hanami.</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Fat controllers and fat models: business logic everywhere (use service objects / actions).</li><li>N+1 queries: forgetting <code>includes</code> / <code>with</code> (Bullet and Laravel\'s <code>preventLazyLoading</code> catch it).</li><li>Mass assignment: not using strong parameters / <code>$fillable</code>.</li><li>Fighting conventions with custom names everywhere.</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Learn the naming conventions first; read <code>routes</code> to find everything.</li><li>Use generators, then trim what you don\'t need.</li><li>Move complex rules into service objects, form objects or actions.</li><li>Eager load relations; turn on lazy-loading warnings in development.</li></ol>` }
  ],
  recap: [
    'Convention over configuration: names decide wiring.',
    'resources / Route::resource create the standard REST routes.',
    'Active Record and Eloquent map classes to plural tables.',
    'Generators, migrations, jobs, mail and auth come built in.',
    'Same layers: routes, controllers, models, middleware/filters.'
  ],
  exercises: [
    {
      id: 'rails-resources', title: 'Generate resourceful routes',
      instructions: '<p>Write <code>resources(name, { only, except, api } = {})</code> returning the routes Rails would draw for <code>resources :name</code>, as objects <code>{ verb, path, action, helper }</code> in this order:</p><table><tr><td>GET</td><td>/orders</td><td>index</td><td>orders</td></tr><tr><td>GET</td><td>/orders/new</td><td>new</td><td>new_order</td></tr><tr><td>POST</td><td>/orders</td><td>create</td><td>orders</td></tr><tr><td>GET</td><td>/orders/:id</td><td>show</td><td>order</td></tr><tr><td>GET</td><td>/orders/:id/edit</td><td>edit</td><td>edit_order</td></tr><tr><td>PATCH</td><td>/orders/:id</td><td>update</td><td>order</td></tr><tr><td>PUT</td><td>/orders/:id</td><td>update</td><td>order</td></tr><tr><td>DELETE</td><td>/orders/:id</td><td>destroy</td><td>order</td></tr></table><ul><li>The singular for helpers: use <code>singularize(name)</code>, already written in the starter.</li><li><code>only</code> keeps just those actions; <code>except</code> removes them; <code>api: true</code> drops <code>new</code> and <code>edit</code>.</li><li>Also write <code>controllerFor(name)</code>: <code>\'orders\'</code> → <code>\'OrdersController\'</code>, <code>\'line_items\'</code> → <code>\'LineItemsController\'</code>.</li></ul>',
      starter: `function singularize(w) {
  if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w === 'people') return 'person';
  if (/(ses|xes|ches|shes)$/.test(w)) return w.slice(0, -2);
  return w.endsWith('s') ? w.slice(0, -1) : w;
}
function resources(name, opts = {}) {
  return [{ verb: 'GET', path: '/' + name, action: 'index', helper: name }];
}
function controllerFor(name) { return name + 'Controller'; }`,
      solution: `function singularize(w) {
  if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w === 'people') return 'person';
  if (/(ses|xes|ches|shes)$/.test(w)) return w.slice(0, -2);
  return w.endsWith('s') ? w.slice(0, -1) : w;
}
function resources(name, { only, except, api } = {}) {
  const one = singularize(name), base = '/' + name, member = base + '/:id';
  const all = [
    ['GET', base, 'index', name], ['GET', base + '/new', 'new', 'new_' + one], ['POST', base, 'create', name],
    ['GET', member, 'show', one], ['GET', member + '/edit', 'edit', 'edit_' + one],
    ['PATCH', member, 'update', one], ['PUT', member, 'update', one], ['DELETE', member, 'destroy', one]
  ];
  return all.filter(([, , a]) => (!only || only.includes(a)) && (!except || !except.includes(a)) && !(api && (a === 'new' || a === 'edit')))
    .map(([verb, path, action, helper]) => ({ verb, path, action, helper }));
}
function controllerFor(name) { return name.split('_').map(p => p[0].toUpperCase() + p.slice(1)).join('') + 'Controller'; }`,
      tests: `
        const row = r => [r.verb, r.path, r.action, r.helper].join(' ');
        test('all eight', () => assertEqual(resources('orders').map(row), ['GET /orders index orders', 'GET /orders/new new new_order', 'POST /orders create orders', 'GET /orders/:id show order', 'GET /orders/:id/edit edit edit_order', 'PATCH /orders/:id update order', 'PUT /orders/:id update order', 'DELETE /orders/:id destroy order']));
        test('only', () => assertEqual(resources('orders', { only: ['index', 'show'] }).map(row), ['GET /orders index orders', 'GET /orders/:id show order']));
        test('except', () => assertEqual(resources('orders', { except: ['destroy', 'update'] }).map(r => r.action), ['index', 'new', 'create', 'show', 'edit']));
        test('api', () => assertEqual(resources('orders', { api: true }).map(r => r.action), ['index', 'create', 'show', 'update', 'update', 'destroy']));
        test('singular helpers', () => { assertEqual(resources('categories', { only: ['show'] })[0].helper, 'category'); assertEqual(resources('people', { only: ['edit'] })[0].helper, 'edit_person'); assertEqual(resources('addresses', { only: ['new'] })[0].helper, 'new_address'); });
        test('controllers', () => assertEqual([controllerFor('orders'), controllerFor('line_items')], ['OrdersController', 'LineItemsController']));
      `,
      hint: 'Write the eight routes as a table, then filter it.'
    },
    {
      kind: 'scenario', type: 'sort', id: 'rails-map', title: 'Rails, Laravel or both?',
      instructions: '<p>Sort each piece by the framework it belongs to.</p>',
      buckets: ['Rails (Ruby)', 'Laravel (PHP)'],
      items: [
        { text: 'php artisan make:controller OrderController --api', bucket: 'Laravel (PHP)', why: 'Artisan is Laravel\'s CLI.' },
        { text: 'before_action :authenticate_user!', bucket: 'Rails (Ruby)', why: 'Controller filter.' },
        { text: 'Order::with(\'items\')->find($id)', bucket: 'Laravel (PHP)', why: 'Eloquent.' },
        { text: 'has_many :items', bucket: 'Rails (Ruby)', why: 'Active Record association.' },
        { text: 'Route::middleware(\'auth:sanctum\')', bucket: 'Laravel (PHP)', why: 'Route middleware.' },
        { text: 'bin/rails db:migrate', bucket: 'Rails (Ruby)', why: 'Rails CLI.' }
      ],
      hint: 'Arrows (->) and $ variables mean PHP; symbols like :items mean Ruby.'
    }
  ],
  quiz: [
    { q: '"Convention over configuration" means:', options: ['Following naming conventions lets the framework wire things without setup code', 'You must configure every route in XML', 'There are no defaults'], answer: 0, explain: 'Names decide wiring.' },
    { q: 'resources :orders in Rails creates routes for:', options: ['index, new, create, show, edit, update, destroy', 'Only GET /orders', 'Only the database'], answer: 0, explain: 'Seven actions.' },
    { q: 'In Rails and Laravel, a model named Order maps by default to the table:', options: ['orders', 'Order', 'tbl_order'], answer: 0, explain: 'Plural, snake_case.' },
    { q: 'Laravel\'s command-line tool is:', options: ['artisan', 'rake only', 'manage.py'], answer: 0, explain: 'manage.py is Django.' },
    { q: 'How do Rails and Laravel avoid N+1 when loading relations?', options: ['includes(...) / with(...) eager loading', 'They can\'t', 'By caching HTML'], answer: 0, explain: 'Eager load.' }
  ],
  project: {
    id: 'rails-project', title: 'Find your way in an unfamiliar Rails app',
    kind: 'decision',
    instructions: '<p>Support asks why "cancel order" sometimes fails with a 500 in a Rails app you have never seen. Describe how you would find the code path using Rails conventions, and what you would check.</p>',
    prompts: [{ label: 'How you find the code.', rows: 5 }, { label: 'What you check and fix.', rows: 4 }],
    checklist: ['bin/rails routes | grep cancel → controller#action.', 'Open app/controllers/…_controller.rb, the action and before_actions.', 'Model callbacks and validations in app/models/order.rb.', 'Logs: log/production.log or error tracker with the exception class.', 'Map the exception to a 4xx with rescue_from; add a request spec.'],
    model: '<p><code>bin/rails routes -g cancel</code> shows <code>POST /orders/:id/cancel orders#cancel</code>, so the code is <code>OrdersController#cancel</code> in <code>app/controllers/orders_controller.rb</code>; check its <code>before_action</code>s. The action probably calls <code>order.cancel!</code> in <code>app/models/order.rb</code>: read the callbacks and validations there. The error tracker shows <code>ActiveRecord::RecordInvalid</code> when the order is already shipped. Fix: a clear rule in the model or a service object, <code>rescue_from</code> in ApplicationController mapping it to 422/409, and a request spec covering shipped orders.</p>',
    hint: 'Routes tell you the controller and action; names tell you the files.'
  }
});

window.LESSONS.push({
  id: 'gorust',
  title: 'Go and Rust backends: net/http, Gin and Echo, Axum and Actix',
  summary: 'Two compiled languages popular for fast, lean services: Go with its standard net/http (and Go 1.22 routing patterns), Gin, Echo and Chi; Rust with Axum and Actix Web on Tokio. Handlers, middleware as wrapping functions, explicit errors, context and deadlines, all mapped onto the familiar layers.',
  sections: [
    { heading: 'The problem', html: `<p>Infrastructure tools (Docker, Kubernetes, Terraform) are written in Go, and many companies use Go or Rust for services that must be fast, cheap to run and simple to deploy (a single binary). Their frameworks are deliberately small: Go teams often use only the standard library. Without decorators or DI containers, the layers are visible as plain functions and structs.</p>${LANG_NOTE}` },
    { heading: 'How it works', html: `<p><b>Go</b></p><ul><li>A handler is <code>func(w http.ResponseWriter, r *http.Request)</code>. Since Go 1.22 the standard <code>http.ServeMux</code> understands methods and wildcards: <code>mux.HandleFunc("GET /orders/{id}", getOrder)</code>, <code>r.PathValue("id")</code>; the most specific pattern wins.</li><li><b>Middleware</b> is a function that wraps a handler: <code>func(next http.Handler) http.Handler</code>.</li><li>Errors are returned values (<code>if err != nil { … }</code>); there are no exceptions, so error handling is explicit in each handler or in a small helper.</li><li><code>context.Context</code> carries deadlines and cancellation through every call.</li><li>Routers/frameworks: Chi (std-compatible), Gin and Echo (context object, binding, validation), Fiber. Data: database/sql, sqlc, pgx, GORM.</li></ul><p><b>Rust</b></p><ul><li><b>Axum</b> (on Tokio and Tower): handlers are async functions whose parameters are <b>extractors</b> (<code>Path&lt;u64&gt;</code>, <code>Json&lt;CreateOrder&gt;</code>, <code>State&lt;AppState&gt;</code>); return types implement <code>IntoResponse</code>, including <code>Result&lt;T, AppError&gt;</code>.</li><li>Middleware are Tower layers (timeouts, tracing, CORS). <b>Actix Web</b> is the other big framework. Data: SQLx (compile-time checked SQL), Diesel, SeaORM.</li></ul><p>Translate any layer across seven frameworks in the widget; follow Go middleware wrapping in the workflow.</p>` },
    { heading: 'Under the hood', html: `<p>Go\'s server starts a goroutine per connection; goroutines are cheap, so blocking code is fine and there is no async/await. Middleware chains are just nested function calls: <code>logging(auth(mux))</code> means logging runs first. Rust\'s Tokio runs async tasks on a thread pool; Axum\'s extractors are traits implemented for types, so the compiler checks at build time that a handler\'s parameters can be extracted, and a <code>Result</code> error type converts to an HTTP response in one place, acting as the global error handler. Both produce a single static binary, ideal for small container images.</p>` },
    { heading: 'Worked example', html: `<pre><code>// Go 1.22+ — main.go
func main() {
    store := orders.NewStore(db)                       // data access
    svc := orders.NewService(store)                    // service
    h := &amp;orders.Handler{Svc: svc}                     // controller

    mux := http.NewServeMux()                          // router
    mux.HandleFunc("GET /api/orders/{id}", h.Get)
    mux.HandleFunc("POST /api/orders", h.Create)

    srv := &amp;http.Server{Addr: ":8080", Handler: logging(auth(mux)), ReadTimeout: 5 * time.Second}
    log.Fatal(srv.ListenAndServe())
}

func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
    id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
    if err != nil { http.Error(w, "bad id", http.StatusBadRequest); return }
    o, err := h.Svc.Get(r.Context(), id)
    if errors.Is(err, orders.ErrNotFound) { http.Error(w, "not found", http.StatusNotFound); return }
    if err != nil { http.Error(w, "internal error", 500); return }
    json.NewEncoder(w).Encode(o)
}

func logging(next http.Handler) http.Handler {          // middleware = wrapper
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        start := time.Now()
        next.ServeHTTP(w, r)
        slog.Info("request", "method", r.Method, "path", r.URL.Path, "ms", time.Since(start).Milliseconds())
    })
}

// Rust + Axum
async fn get_order(State(app): State&lt;AppState&gt;, Path(id): Path&lt;i64&gt;) -&gt; Result&lt;Json&lt;Order&gt;, AppError&gt; {
    let order = app.orders.get(id).await?;               // ? turns errors into AppError
    Ok(Json(order))
}
let app = Router::new()
    .route("/api/orders/{id}", get(get_order))
    .layer(TraceLayer::new_for_http())
    .with_state(state);
impl IntoResponse for AppError { fn into_response(self) -&gt; Response { /* map to 404 / 500 */ } }</code></pre>` },
    { heading: 'In real tools', html: `<p>Go: net/http, Chi, Gin, Echo, Fiber; sqlc, pgx, GORM; slog for logging; <code>go test</code> with <code>httptest</code>; air for live reload. Rust: Axum, Actix Web, Rocket, Poem; Tokio, Tower, tracing; SQLx, Diesel, SeaORM; cargo for builds, tests and dependencies. gRPC: grpc-go, tonic (Rust).</p>` },
    { heading: 'Common mistakes', html: `<ul><li>Go: ignoring returned errors; writing a header after the body; forgetting <code>r.Context()</code> so cancelled requests keep working.</li><li>Go: no server timeouts (<code>ReadTimeout</code>, <code>WriteTimeout</code>).</li><li>Rust: blocking calls inside async handlers (use <code>spawn_blocking</code>).</li><li>Rust: <code>unwrap()</code> in handlers (panics instead of 500s).</li></ul>` },
    { heading: 'Best practices', html: `<ol><li>Keep the same layers as packages/modules: handler, service, store.</li><li>Wire dependencies by hand in <code>main</code>; pass interfaces/traits for testing.</li><li>Map errors to HTTP in one helper (Go) or one <code>IntoResponse</code> impl (Rust).</li><li>Propagate context/deadlines; set server timeouts.</li></ol>` }
  ],
  recap: [
    'Go: handlers + ServeMux patterns ("GET /orders/{id}"); middleware wraps handlers.',
    'Errors are values; context carries deadlines.',
    'Gin, Echo, Chi add convenience; many teams use the standard library.',
    'Rust/Axum: extractors, IntoResponse, Tower layers, Tokio.',
    'Dependencies are wired by hand in main.'
  ],
  exercises: [
    {
      id: 'go-mux', title: 'Go 1.22 ServeMux matching',
      instructions: '<p>Write <code>newServeMux()</code> returning <code>{ handleFunc(pattern, handler), serve(method, path) }</code> modelled on Go\'s router:</p><ul><li>A pattern is <code>"[METHOD ]/path"</code>. Segments can be literal, <code>{name}</code> (one segment) or a final <code>{name...}</code> (the rest of the path, possibly empty). A pattern ending in <code>/</code> (like <code>/static/</code>) matches that path and anything under it.</li><li><code>serve</code> finds all matching patterns. The <b>most specific</b> wins: more literal segments first, then patterns with a method beat patterns without one. (A <code>GET</code> pattern also matches <code>HEAD</code>.)</li><li>Return <code>{ status: 200, body: handler(params) }</code> where <code>params</code> maps wildcard names to values (decoded segments; <code>{rest...}</code> gives the joined remainder).</li><li>If a path matches some pattern but none allows the method, return <code>{ status: 405, allow: [...] }</code> with the allowed methods sorted. If nothing matches the path: <code>{ status: 404 }</code>.</li><li>Registering two patterns that are exactly the same (same method and path) throws <code>Error(\'pattern "GET /a" conflicts with pattern "GET /a"\')</code>.</li></ul>',
      starter: `function newServeMux() {
  const routes = [];
  return {
    handleFunc(pattern, handler) { routes.push({ pattern, handler }); },
    serve(method, path) { const r = routes.find(r => r.pattern.endsWith(path)); return r ? { status: 200, body: r.handler({}) } : { status: 404 }; }
  };
}`,
      solution: `function newServeMux() {
  const routes = [];
  function parse(pattern) {
    const sp = pattern.indexOf(' ');
    const method = sp > 0 ? pattern.slice(0, sp) : null;
    const path = sp > 0 ? pattern.slice(sp + 1) : pattern;
    const prefix = path.length > 1 && path.endsWith('/');
    const segs = path.split('/').filter(Boolean).map(s => {
      const m = /^\\{(\\w+)(\\.\\.\\.)?\\}$/.exec(s);
      return m ? { name: m[1], rest: !!m[2] } : { lit: s };
    });
    return { method, path, prefix, segs, literals: segs.filter(s => s.lit !== undefined).length };
  }
  function match(r, parts) {
    const params = {};
    for (let i = 0; i < r.segs.length; i++) {
      const s = r.segs[i];
      if (s.rest) { params[s.name] = parts.slice(i).join('/'); return params; }
      if (i >= parts.length) return null;
      if (s.lit !== undefined) { if (s.lit !== parts[i]) return null; }
      else params[s.name] = decodeURIComponent(parts[i]);
    }
    if (parts.length === r.segs.length) return params;
    return r.prefix && parts.length > r.segs.length ? params : null;
  }
  return {
    handleFunc(pattern, handler) {
      const p = parse(pattern);
      const clash = routes.find(r => r.method === p.method && r.path === p.path);
      if (clash) throw new Error('pattern "' + pattern + '" conflicts with pattern "' + clash.pattern + '"');
      routes.push({ ...p, pattern, handler });
    },
    serve(method, path) {
      const parts = path.split('/').filter(Boolean);
      const hits = routes.map(r => ({ r, params: match(r, parts) })).filter(h => h.params);
      if (!hits.length) return { status: 404 };
      const ok = hits.filter(h => !h.r.method || h.r.method === method || (method === 'HEAD' && h.r.method === 'GET'));
      if (!ok.length) return { status: 405, allow: [...new Set(hits.map(h => h.r.method))].sort() };
      ok.sort((a, b) => b.r.literals - a.r.literals || (b.r.method ? 1 : 0) - (a.r.method ? 1 : 0));
      return { status: 200, body: ok[0].r.handler(ok[0].params) };
    }
  };
}`,
      tests: `
        function mux() {
          const m = newServeMux();
          m.handleFunc('GET /orders/{id}', p => 'get ' + p.id);
          m.handleFunc('DELETE /orders/{id}', p => 'delete ' + p.id);
          m.handleFunc('GET /orders/latest', () => 'latest');
          m.handleFunc('POST /orders', () => 'create');
          m.handleFunc('/files/{path...}', p => 'file ' + p.path);
          m.handleFunc('/static/', () => 'static');
          m.handleFunc('/health', () => 'any method');
          return m;
        }
        test('wildcard', () => assertEqual(mux().serve('GET', '/orders/42'), { status: 200, body: 'get 42' }));
        test('most specific literal wins', () => assertEqual(mux().serve('GET', '/orders/latest').body, 'latest'));
        test('method picks the handler', () => assertEqual(mux().serve('DELETE', '/orders/7').body, 'delete 7'));
        test('405 with Allow', () => assertEqual(mux().serve('PUT', '/orders/7'), { status: 405, allow: ['DELETE', 'GET'] }));
        test('HEAD uses GET', () => assertEqual(mux().serve('HEAD', '/orders/7').body, 'get 7'));
        test('rest wildcard', () => assertEqual(mux().serve('GET', '/files/img/2026/oak.png').body, 'file img/2026/oak.png'));
        test('rest can be empty', () => assertEqual(mux().serve('GET', '/files/').body, 'file '));
        test('trailing slash prefix', () => assertEqual([mux().serve('GET', '/static/app.css').body, mux().serve('GET', '/static/').body], ['static', 'static']));
        test('method-less pattern', () => assertEqual(mux().serve('POST', '/health').body, 'any method'));
        test('404', () => assertEqual(mux().serve('GET', '/users'), { status: 404 }));
        test('decodes segments', () => assertEqual(mux().serve('GET', '/orders/a%20b').body, 'get a b'));
        test('conflict', () => assertThrows(() => { const m = mux(); m.handleFunc('POST /orders', () => 1); }, 'pattern "POST /orders" conflicts with pattern "POST /orders"'));
      `,
      hint: 'Parse each pattern into method + segments once. Match all, split by method, then sort by literal count and whether a method is set.'
    },
    {
      kind: 'scenario', type: 'choice', id: 'go-order', title: 'Which middleware runs first?',
      instructions: '<p>In Go, <code>srv.Handler = logging(auth(recoverer(mux)))</code>. A request without a token arrives. What happens?</p>',
      options: [
        { text: 'logging starts, auth rejects with 401 without calling recoverer or the mux, then logging records the 401', why: 'The outermost wrapper runs first and finishes last.' },
        { text: 'The mux runs first, then auth', why: 'Wrapping order is outside-in.' },
        { text: 'recoverer runs first', why: 'It is the innermost.' },
        { text: 'Go runs middleware in parallel', why: 'They are nested calls.' }
      ],
      answer: 0,
      hint: 'Read the nesting from the outside in.'
    }
  ],
  quiz: [
    { q: 'In Go 1.22+, which registers a GET route with a path parameter on the standard library?', options: ['mux.HandleFunc("GET /orders/{id}", h)', 'app.get("/orders/:id", h)', '@GetMapping("/{id}")'], answer: 0, explain: 'Read it with r.PathValue("id").' },
    { q: 'Go middleware is usually written as:', options: ['func(next http.Handler) http.Handler', 'A class with decorators', 'An XML file'], answer: 0, explain: 'A wrapper.' },
    { q: 'How do Go handlers deal with failure?', options: ['Errors are returned values checked with if err != nil', 'try/catch everywhere', 'Errors are ignored'], answer: 0, explain: 'Explicit.' },
    { q: 'In Axum, Path<u64> and Json<T> parameters are called:', options: ['Extractors', 'Controllers', 'Migrations'], answer: 0, explain: 'Compile-time checked.' },
    { q: 'Rust\'s async runtime used by Axum is:', options: ['Tokio', 'Node', 'Gunicorn'], answer: 0, explain: 'Tower for middleware.' }
  ],
  project: {
    id: 'go-project', title: 'Choose a stack for a new high-traffic service',
    kind: 'decision',
    instructions: '<p>Your company (mostly Node and Java) needs a new image-thumbnail API serving 20,000 requests per second with low memory. Compare Node (Fastify), Spring Boot, Go (net/http or Chi) and Rust (Axum) and recommend one, considering the team.</p>',
    prompts: [{ label: 'Comparison.', rows: 5 }, { label: 'Recommendation and why.', rows: 4 }],
    checklist: ['Performance and memory per instance.', 'Team skills and hiring.', 'Libraries (image processing, gRPC, observability).', 'Operational fit: containers, startup time, single binary.', 'A clear recommendation with risks.'],
    model: '<p>Fastify is fast to build for a Node team but image work is CPU-bound (needs sharp/libvips and worker threads). Spring Boot fits the Java team but uses more memory per instance (Native image/virtual threads help). Go gives small static binaries, good concurrency and simple code that Node/Java developers learn in weeks, with libvips bindings available. Rust/Axum is the fastest and leanest but has the steepest learning curve. Recommendation: Go with net/http + Chi, sqlc if needed, slog and OpenTelemetry, built as a small container; revisit Rust only if Go misses the latency budget.</p>',
    hint: 'Weigh speed against the team\'s ability to maintain it.'
  }
});

(window.FW_FINAL = window.FW_FINAL || []).push(
  { q: 'In Spring Boot, @RestController, @Service and JpaRepository correspond to:', options: ['Controller, service and data-access layers', 'Three kinds of tests', 'Three build tools'], answer: 0, explain: 'Same layers.' },
  { q: 'An ASP.NET Core scoped service is created:', options: ['Once per request', 'Once per app', 'On every injection'], answer: 0, explain: 'Transient is every time.' },
  { q: 'Rails\' resources :orders and Laravel\'s Route::resource generate:', options: ['The standard RESTful routes for a resource', 'A database', 'A frontend'], answer: 0, explain: 'Convention over configuration.' },
  { q: 'In Go, logging(auth(mux)) means:', options: ['logging runs first and wraps auth, which wraps the mux', 'The mux runs first', 'Only auth runs'], answer: 0, explain: 'Outside in.' },
  { q: 'Axum handlers return Result<T, AppError> where AppError implements IntoResponse. This acts as:', options: ['A global error-to-HTTP mapping', 'A database migration', 'A router'], answer: 0, explain: 'One place for errors.' }
);
