window.LESSONS.push({
  id: 'web-services',
  title: 'Talking to Web Services',
  summary: 'Ask a server, check the answer, and expect trouble.',
  sections: [
    {
      heading: 'A question and an answer',
      html: `
        <p>Most programs get their data from a server, by <b>HTTP</b>. The package <code>http</code> makes this short. The address is a <code>Uri</code>. The answer has a status code, headers and a body.</p>
        <p>(<code>station.example</code> exists only in this course. It answers inside your browser, even without a network.)</p>`,
      examples: [
        { code: dt`
import 'dart:convert';
import 'package:http/http.dart' as http;

void main() async {
  final answer = await http.get(Uri.parse('https://station.example/trains'));
  print(answer.statusCode);
  final trains = jsonDecode(answer.body) as List;
  print(trains.length);
  print(trains.first);
}` }
      ]
    },
    {
      heading: 'Build the address',
      html: `
        <p>Never glue user input into an address. <code>Uri.https</code> takes care of special characters.</p>`,
      examples: [
        { code: dt`
void main() {
  final u = Uri.https('station.example', '/trains', {'to': 'Malmö & Lund'});
  print(u);
  print(u.queryParameters['to']);
}` }
      ]
    },
    {
      heading: 'Look at the status code',
      html: `
        <p><code>http</code> throws no exception for 404 or 500. The answer arrived, after all, it just says no. So you have to look yourself: 2xx is good, 4xx means your request was wrong, 5xx means the server has a problem.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<String> destination(int id) async {
  final r = await http.get(Uri.https('station.example', '/trains/$id'));
  return switch (r.statusCode) {
    200 => (jsonDecode(r.body) as Map)['to'] as String,
    404 => 'no such train',
    final code => throw http.ClientException('status $code'),
  };
}

void main() async {
  print(await destination(2));
  print(await destination(99));
}` }
      ]
    },
    {
      heading: 'Send something',
      html: `
        <p><code>post</code> sends data. Say in the header that it is JSON.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';
import 'package:http/http.dart' as http;

void main() async {
  final r = await http.post(
    Uri.https('station.example', '/trains'),
    headers: {'content-type': 'application/json'},
    body: jsonEncode({'to': 'Voss', 'platform': 4}),
  );
  print('\${r.statusCode} \${r.body}');
}` }
      ]
    },
    {
      heading: 'Expect trouble',
      html: `
        <p>No network, a slow server, a server with a cold: three different kinds of trouble. Set a <code>timeout</code>, catch <code>ClientException</code>, and try again only if it makes sense (5xx, not 4xx).</p>`,
      examples: [
        { code: dt`
import 'dart:async';
import 'package:http/http.dart' as http;

Future<String> ask(String path) async {
  try {
    final r = await http.get(Uri.https('station.example', path)).timeout(Duration(seconds: 5));
    return 'status \${r.statusCode}';
  } on TimeoutException {
    return 'too slow';
  } on http.ClientException {
    return 'no connection';
  }
}

void main() async {
  print(await ask('/trains'));
  print(await ask('/slow'));
}` }
      ]
    },
    {
      heading: 'A class of its own',
      html: `
        <p>Put everything about the server into one class, and hand it the <code>Client</code> from outside. The rest of the program sees only typed objects, and in a test you hand over a stand-in (lesson 14.3). A <code>Client</code> also keeps the connection open, which is faster for many requests. Close it at the end.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';
import 'package:http/http.dart' as http;

class Train(final int id, final String to);

class StationApi(final http.Client client) {
  Future<List<Train>> trains({String? to}) async {
    final r = await client.get(Uri.https('station.example', '/trains', {'to': ?to}));
    if (r.statusCode != 200) throw http.ClientException('status \${r.statusCode}');
    return [
      for (final j in jsonDecode(r.body) as List)
        if (j case {'id': int id, 'to': String to}) Train(id, to),
    ];
  }
}

void main() async {
  final client = http.Client();
  try {
    final trains = await StationApi(client).trains(to: 'Bergen');
    print(trains.map((t) => '\${t.id} \${t.to}').toList());
  } finally {
    client.close();
  }
}` }
      ],
      tip: 'Never put passwords or keys into the source code. On a server they come from <code>Platform.environment</code>. An app cannot keep a secret at all: whoever has the app can read it.'
    }
  ],
  exercises: [
    {
      id: 'ws-late',
      title: 'Who is late?',
      instructions: `<p>The answer of <code>/trains</code> has the fields <code>to</code> and <code>late</code> (minutes). Complete <code>lateTrains(http.Client client)</code>: a list such as <code>Bergen +12</code> for all with <code>late</code> over 0. If the status is not 200, return <code>[]</code>.</p>`,
      starter: dt`
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<List<String>> lateTrains(http.Client client) async {
  return [];
}

void main() async {
  print(await lateTrains(http.Client()));
}`,
      hint: '[for (final j in jsonDecode(r.body) as List) if (j case {\'to\': String to, \'late\': int late} when late > 0) \'$to +$late\']',
      solution: dt`
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<List<String>> lateTrains(http.Client client) async {
  final r = await client.get(Uri.https('station.example', '/trains'));
  if (r.statusCode != 200) return [];
  return [
    for (final j in jsonDecode(r.body) as List)
      if (j case {'to': String to, 'late': int late} when late > 0) '$to +$late',
  ];
}

void main() async {
  print(await lateTrains(http.Client()));
}`,
      tests: dt`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
test('the real answer', () async { expect(await lateTrains(http.Client()), ['Bergen +12', 'Malmö +5']); });
test('another server', () async { expect(await lateTrains(MockClient((r) async => http.Response('[{"to":"Voss","late":1},{"to":"Oslo","late":0}]', 200))), ['Voss +1']); expect(await lateTrains(MockClient((r) async => http.Response('oops', 503))), []); });`
    },
    {
      id: 'ws-retry',
      title: 'A server with a cold',
      instructions: `<p><code>/flaky</code> often answers with 503. Write <code>getWithRetry(http.Client client, Uri uri, {int times = 3})</code>. For a status of 500 or more, it waits a second and tries again, <code>times</code> attempts at most. It returns the last answer. Do not repeat for other codes.</p>`,
      starter: dt`
import 'package:http/http.dart' as http;

void main() async {
  // final r = await getWithRetry(http.Client(), Uri.https('station.example', '/flaky'));
}`,
      hint: 'for (var i = 1; ; i++) { final r = await client.get(uri); if (r.statusCode < 500 || i == times) return r; await Future.delayed(Duration(seconds: 1)); }',
      solution: dt`
import 'package:http/http.dart' as http;

Future<http.Response> getWithRetry(http.Client client, Uri uri, {int times = 3}) async {
  for (var i = 1; ; i++) {
    final r = await client.get(uri);
    if (r.statusCode < 500 || i == times) return r;
    await Future.delayed(Duration(seconds: 1));
  }
}

void main() async {
  final r = await getWithRetry(http.Client(), Uri.https('station.example', '/flaky'));
  print(r.statusCode);
}`,
      tests: dt`
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
test('gets there', () async { var n = 0; final c = MockClient((r) async => http.Response('', ++n < 3 ? 503 : 200)); expect((await getWithRetry(c, Uri.https('a.example', '/'))).statusCode, 200); expect(n, 3); });
test('gives up', () async { var n = 0; final c = MockClient((r) async { n++; return http.Response('', 500); }); expect((await getWithRetry(c, Uri.https('a.example', '/'), times: 2)).statusCode, 500); expect(n, 2); });
test('not for 404', () async { var n = 0; final c = MockClient((r) async { n++; return http.Response('', 404); }); await getWithRetry(c, Uri.https('a.example', '/')); expect(n, 1); });`
    }
  ],
  quiz: [
    { q: 'What does <code>http.get</code> do with an answer of 404?', options: ['It throws an exception', 'It returns the answer, and you must look at <code>statusCode</code>', 'It returns null', 'It tries again'], answer: 1, explain: 'Only a failed connection throws.' },
    { q: 'Which status makes a second attempt sensible?', options: ['404', '400', '503', '200'], answer: 2, explain: 'With 4xx your request is wrong, and it will be again.' },
    { q: 'Why hand the <code>Client</code> to the class from outside?', options: ['It is faster', 'So that a test can hand over a stand-in', 'Because it is private', '<code>http</code> demands it'], answer: 1, explain: 'And many requests share one connection.' },
    { q: 'Where does a secret key for a server program belong?', options: ['Into the source code', 'Into <code>pubspec.yaml</code>', 'Into the environment, outside of the code', 'Into a comment'], answer: 2, explain: 'Whatever is in Git once stays there.' }
  ]
});
