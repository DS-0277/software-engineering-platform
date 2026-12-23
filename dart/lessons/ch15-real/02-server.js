window.LESSONS.push({
  id: 'server',
  title: 'A Server with shelf',
  summary: 'A function that turns a request into a response, and layers around it.',
  sections: [
    {
      heading: 'The idea',
      html: `
        <p>A web server is a function: a request goes in, a response comes out. In the package <code>shelf</code>, this function is called a <code>Handler</code>, and nearly all Dart servers are built on this idea.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'package:shelf/shelf.dart';
import 'package:shelf/shelf_io.dart' as io;

Response hello(Request request) => Response.ok('Hello from the station');

void main() async {
  final server = await io.serve(hello, 'localhost', 8080);
  print('http://\${server.address.host}:\${server.port}');
}` },
        { noRun: true, lang: 'bash', code: dt`
dart create -t server-shelf my_server
dart pub add shelf shelf_router` }
      ]
    },
    {
      heading: 'shelf in twenty lines',
      html: `
        <p>A browser cannot be a server. But the idea is so small that we can build it ourselves and look into it. The names are the same as in the real package.</p>`,
      examples: [
        { code: dt`
import 'dart:async';

class Request(final String method, final Uri url);
class Response(final int statusCode, final String body);

typedef Handler = FutureOr<Response> Function(Request request);
typedef Middleware = Handler Function(Handler inner);

Middleware logRequests() => (inner) => (request) async {
  final response = await inner(request);
  print('\${request.method} \${request.url} \${response.statusCode}');
  return response;
};

Response hello(Request r) => Response(200, 'Hello');

void main() async {
  final Handler app = logRequests()(hello);
  final response = await app(Request('GET', Uri.parse('/hi')));
  print(response.body);
}` }
      ]
    },
    {
      heading: 'Middleware',
      html: `
        <p>What every request needs, such as a log, a check of who is there, or a caught error, you do not want to write into every handler. A <b>middleware</b> takes a handler and gives back a new one with something around it. It can do something before, afterwards, or answer by itself.</p>
        <p><code>Pipeline</code> puts them together. The first one added is the outermost.</p>`,
      examples: [
        { noRun: true, code: dt`
final handler = const Pipeline()
    .addMiddleware(logRequests())
    .addMiddleware(onlyWithTicket)
    .addHandler(router.call);

Handler onlyWithTicket(Handler inner) => (request) =>
    request.headers['authorization'] == 'secret'
        ? inner(request)
        : Response.forbidden('No ticket');` }
      ]
    },
    {
      heading: 'Routes',
      html: `
        <p>The package <code>shelf_router</code> picks the right handler for a method and a path. Names in angle brackets become parameters.</p>
        <p>Never trust what comes in. A pattern checks the form and takes the values out at the same time.</p>`,
      examples: [
        { noRun: true, code: dt`
import 'dart:convert';
import 'package:shelf_router/shelf_router.dart';

final router = Router()
  ..get('/trains', (Request r) => json([for (final t in trains) t.toJson()]))
  ..get('/trains/<id>', (Request r, String id) {
    final train = find(int.tryParse(id));
    return train == null ? Response.notFound('No such train') : json(train.toJson());
  })
  ..post('/trains', (Request r) async {
    final data = jsonDecode(await r.readAsString());
    return switch (data) {
      {'to': String to} => json(add(to).toJson(), 201),
      _ => json({'error': 'to is missing'}, 400),
    };
  });

Response json(Object data, [int status = 200]) => Response(status,
    body: jsonEncode(data), headers: {'content-type': 'application/json'});` }
      ]
    },
    {
      heading: 'What to think of',
      html: `
        <ul><li>One isolate serves many requests at the same time, as long as nobody blocks it. Use <code>await</code>, never the <code>Sync</code> versions, and put heavy work into <code>Isolate.run</code>.</li><li>Catch errors in a middleware: details into the log, only <code>500</code> to the outside.</li><li>Read the port and secrets from the environment: <code>Platform.environment['PORT']</code>.</li><li>A handler is a function. So you can test it without a network: call it.</li></ul>`,
      tip: 'Larger frameworks for Dart servers are Serverpod, Dart Frog and Relic. The idea of handlers and middleware is found in all of them.'
    }
  ],
  exercises: [
    {
      id: 'sv-ticket',
      title: 'A layer of your own',
      instructions: `<p>Write the middleware <code>onlyWithTicket</code>. If the address has the parameter <code>ticket=ok</code>, the request goes on. Otherwise the answer is <code>403</code> with the text <code>No ticket</code>, and the inner handler is not even called.</p>`,
      starter: dt`
import 'dart:async';

class Request(final String method, final Uri url);
class Response(final int statusCode, final String body);
typedef Handler = FutureOr<Response> Function(Request request);

Handler onlyWithTicket(Handler inner) => inner;

void main() async {
  final app = onlyWithTicket((r) => Response(200, 'Welcome'));
  print((await app(Request('GET', Uri.parse('/?ticket=ok')))).body);
  print((await app(Request('GET', Uri.parse('/')))).statusCode);
}`,
      hint: '(request) => request.url.queryParameters[\'ticket\'] == \'ok\' ? inner(request) : Response(403, \'No ticket\')',
      solution: dt`
import 'dart:async';

class Request(final String method, final Uri url);
class Response(final int statusCode, final String body);
typedef Handler = FutureOr<Response> Function(Request request);

Handler onlyWithTicket(Handler inner) => (request) =>
    request.url.queryParameters['ticket'] == 'ok'
        ? inner(request)
        : Response(403, 'No ticket');

void main() async {
  final app = onlyWithTicket((r) => Response(200, 'Welcome'));
  print((await app(Request('GET', Uri.parse('/?ticket=ok')))).body);
  print((await app(Request('GET', Uri.parse('/')))).statusCode);
}`,
      tests: dt`
test('lets in and keeps out', () async { var calls = 0; final app = onlyWithTicket((r) { calls++; return Response(200, 'in'); }); expect((await app(Request('GET', Uri.parse('/a?ticket=ok')))).body, 'in'); final no = await app(Request('GET', Uri.parse('/a?ticket=no'))); expect((no.statusCode, no.body, calls), (403, 'No ticket', 1)); });`
    },
    {
      id: 'sv-router',
      title: 'A small router',
      instructions: `<p>Write <code>Response route(Request r)</code> with a <code>switch</code> on the method and <code>r.url.pathSegments</code>: <code>GET /trains</code> answers 200 and <code>Oslo, Bergen</code>; <code>GET /trains/&lt;number&gt;</code> answers with the city of this number, starting at 0; an unknown or wrong number is 404; other methods on <code>/trains</code> are 405; everything else is 404.</p>`,
      starter: dt`
class Request(final String method, final Uri url);
class Response(final int statusCode, final String body);

const cities = ['Oslo', 'Bergen'];

Response route(Request r) => Response(404, 'not found');

void main() {
  print(route(Request('GET', Uri.parse('/trains/1'))).body);
}`,
      hint: 'switch ((r.method, r.url.pathSegments)) { (\'GET\', [\'trains\']) => …, (\'GET\', [\'trains\', final id]) => …, (_, [\'trains\']) => Response(405, …), _ => … }',
      solution: dt`
class Request(final String method, final Uri url);
class Response(final int statusCode, final String body);

const cities = ['Oslo', 'Bergen'];

Response route(Request r) => switch ((r.method, r.url.pathSegments)) {
  ('GET', ['trains']) => Response(200, cities.join(', ')),
  ('GET', ['trains', final id]) => switch (int.tryParse(id)) {
    final int n when n >= 0 && n < cities.length => Response(200, cities[n]),
    _ => Response(404, 'no such train'),
  },
  (_, ['trains']) => Response(405, 'method not allowed'),
  _ => Response(404, 'not found'),
};

void main() {
  print(route(Request('GET', Uri.parse('/trains/1'))).body);
}`,
      tests: dt`
(int, String) ask(String m, String u) { final r = route(Request(m, Uri.parse(u))); return (r.statusCode, r.body); }
test('found', () { expect(ask('GET', '/trains'), (200, 'Oslo, Bergen')); expect(ask('GET', '/trains/0'), (200, 'Oslo')); });
test('not found', () { expect([ask('GET', '/trains/2').$1, ask('GET', '/trains/x').$1, ask('GET', '/trains/-1').$1, ask('GET', '/').$1], [404, 404, 404, 404]); });
test('wrong method', () { expect(ask('DELETE', '/trains').$1, 405); });`
    }
  ],
  quiz: [
    { q: 'What is a <code>Handler</code>?', options: ['A class with many methods', 'A function from a request to a response', 'A thread', 'A port'], answer: 1, explain: 'Everything else is built around it.' },
    { q: 'What does a middleware do?', options: ['It connects two servers', 'It wraps a handler and gives back a new one', 'It stores data', 'It replaces the router'], answer: 1, explain: 'It can act before and after, or answer by itself.' },
    { q: 'Why should you not use <code>readAsStringSync</code> in a handler?', options: ['It is not allowed', 'While it reads, the isolate can serve nobody else', 'It gives wrong text', 'It is async'], answer: 1, explain: 'All requests share one event loop.' },
    { q: 'How do you test a handler?', options: ['Only with a real network', 'Call it like any other function and look at the response', 'Not at all', 'With <code>print</code>'], answer: 1, explain: 'That is the beauty of the idea.' }
  ]
});
