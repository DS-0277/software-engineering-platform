window.LESSONS.push({
  id: 'cap-calculator',
  title: 'Expression Calculator',
  summary: 'From the text "2 + 3 * 4" to a tree and to the number 14. Sealed classes and recursion.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>A calculator that understands whole lines: brackets, powers, variables. This is a tiny programming language, and it is built the way the Dart compiler is built.</p>`,
      examples: [
        { caption: 'Input and output', noRun: true, lang: 'text', code: dt`
> 2 + 3 * 4
14
> x = (2 + 3) * 4
20
> -x ^ 2 / 8
-50
> 3 + * 4
unexpected * at 4` }
      ]
    },
    {
      heading: 'Three stations',
      html: `
        <ol><li>The <b>tokenizer</b> cuts the text into pieces: <code>2</code>, <code>+</code>, <code>3</code>, <code>*</code>, <code>4</code>.</li><li>The <b>parser</b> makes a tree out of them. The tree knows that <code>*</code> comes before <code>+</code>.</li><li>The <b>evaluator</b> walks through the tree and calculates.</li></ol>
        <p>Each station is small and can be tested alone.</p>`
    },
    {
      heading: 'The tree',
      html: `
        <p>A formula is a number, a variable, a minus in front of something, or two formulas with a sign in between. "One of these, and nothing else": that is a <code>sealed class</code>.</p>`,
      examples: [
        { code: dt`
sealed class Expr {}
class Num(final double value) extends Expr;
class Op(final String sign, final Expr left, final Expr right) extends Expr;

String show(Expr e) => switch (e) {
  Num(:final value) => '$value',
  Op(:final sign, :final left, :final right) => '(\${show(left)} $sign \${show(right)})',
};

void main() {
  final tree = Op('+', Num(2.5), Op('*', Num(3.5), Num(4.5)));
  print(show(tree));
}` }
      ]
    },
    {
      heading: 'Precedence with functions',
      html: `
        <p>How does the parser know that <code>*</code> binds more tightly than <code>+</code>? By having one function for each level. <code>sum</code> asks <code>product</code> for its parts, and <code>product</code> asks for its own. Whoever is asked later binds more tightly. This way of writing a parser is called <b>recursive descent</b>.</p>`,
      examples: [
        { code: dt`
// Only + and *, only single digits, and it calculates directly
class Tiny(final String text) {
  var pos = 0;
  bool take(String c) {
    final found = pos < text.length && text[pos] == c;
    if (found) pos++;
    return found;
  }

  int sum() {
    var value = product();
    while (take('+')) value += product();
    return value;
  }

  int product() {
    var value = digit();
    while (take('*')) value *= digit();
    return value;
  }

  int digit() => int.parse(text[pos++]);
}

void main() {
  print(Tiny('2+3*4').sum());
  print(Tiny('2*3+4').sum());
}` }
      ]
    },
    {
      heading: 'Left or right?',
      html: `
        <p><code>10 - 4 - 3</code> is 3: calculated from the <b>left</b>. That is why there is a loop. But <code>2 ^ 3 ^ 2</code> is 2 to the power of 9, so 512: from the <b>right</b>. There, the function calls itself for the right side.</p>
        <p>And the minus sign in front: in mathematics, <code>-3 ^ 2</code> is −9, because the power binds more tightly.</p>`,
      tip: 'First write down the levels, from loose to tight: <code>+ -</code>, then <code>* /</code>, then the minus in front, then <code>^</code>, and at the bottom numbers, names and brackets. Each line becomes one method.'
    }
  ],
  exercises: [
    {
      id: 'cc-tokens',
      title: 'Milestone 1: cut the text into pieces',
      instructions: `<p>Write <code>List&lt;(String text, int at)&gt; tokenize(String line)</code>. Pieces are numbers (<code>12</code>, <code>3.5</code>), names (letters, then letters or digits) and the signs <code>+ - * / ^ ( ) =</code>. <code>at</code> is the position in the line, starting at 0. Spaces are skipped. For anything else, throw a <code>FormatException</code> with the message <code>unexpected ? at 4</code>.</p>`,
      starter: dt`
List<(String text, int at)> tokenize(String line) => [];

void main() {
  print(tokenize('x1 = 3.5*(2 + y)'));
}`,
      hint: 'RegExp(r\'\\s*(?:(\\d+(?:\\.\\d+)?|[a-zA-Z][a-zA-Z0-9]*|[-+*/^()=])|(\\S))\') finds piece after piece with allMatches. Group 1 is a good piece, group 2 a character that does not belong there. The position: match.end - text.length.',
      solution: dt`
List<(String text, int at)> tokenize(String line) {
  final piece = RegExp(r'\s*(?:(\d+(?:\.\d+)?|[a-zA-Z][a-zA-Z0-9]*|[-+*/^()=])|(\S))');
  return [
    for (final m in piece.allMatches(line))
      if (m[1] case final text?)
        (text, m.end - text.length)
      else
        throw FormatException('unexpected \${m[2]} at \${m.end - 1}'),
  ];
}

void main() {
  print(tokenize('x1 = 3.5*(2 + y)'));
}`,
      tests: dt`
List<String> texts(String l) => [for (final (t, _) in tokenize(l)) t];
test('pieces', () { expect(texts('x1 = 3.5*(2 + y)'), ['x1', '=', '3.5', '*', '(', '2', '+', 'y', ')']); expect(texts('-2^3/4'), ['-', '2', '^', '3', '/', '4']); expect(texts('   '), []); });
test('positions', () { expect(tokenize(' 12 +a'), [('12', 1), ('+', 4), ('a', 5)]); });
test('foreign signs', () { String msg(String l) { try { tokenize(l); } on FormatException catch (e) { return e.message; } return '-'; } expect(msg('2 + ? 3'), 'unexpected ? at 4'); expect(msg('€'), 'unexpected € at 0'); });`
    },
    {
      id: 'cc-eval',
      title: 'Milestone 2: calculate the tree',
      instructions: `<p>The tree is given. Write <code>double eval(Expr e, Map&lt;String, double&gt; vars)</code>. The signs are <code>+ - * / ^</code>. For an unknown variable, throw a <code>StateError</code> with the message <code>unknown name: y</code>, and when dividing by 0, one with <code>division by zero</code>.</p>`,
      starter: dt`
sealed class Expr {}
class Num(final double value) extends Expr;
class Var(final String name) extends Expr;
class Neg(final Expr inner) extends Expr;
class Op(final String sign, final Expr left, final Expr right) extends Expr;

double eval(Expr e, Map<String, double> vars) => 0;

void main() {
  print(eval(Op('+', Num(2), Op('*', Num(3), Var('x'))), {'x': 4}));
}`,
      hint: 'A switch over the tree. For Op, first calculate both sides, then a second switch over the sign. For the power: import \'dart:math\' and pow(a, b).toDouble().',
      solution: dt`
import 'dart:math';

sealed class Expr {}
class Num(final double value) extends Expr;
class Var(final String name) extends Expr;
class Neg(final Expr inner) extends Expr;
class Op(final String sign, final Expr left, final Expr right) extends Expr;

double eval(Expr e, Map<String, double> vars) => switch (e) {
  Num(:final value) => value,
  Var(:final name) => vars[name] ?? (throw StateError('unknown name: $name')),
  Neg(:final inner) => -eval(inner, vars),
  Op(:final sign, :final left, :final right) =>
    calculate(sign, eval(left, vars), eval(right, vars)),
};

double calculate(String sign, double a, double b) => switch (sign) {
  '+' => a + b,
  '-' => a - b,
  '*' => a * b,
  '/' when b == 0 => throw StateError('division by zero'),
  '/' => a / b,
  '^' => pow(a, b).toDouble(),
  _ => throw ArgumentError(sign),
};

void main() {
  print(eval(Op('+', Num(2), Op('*', Num(3), Var('x'))), {'x': 4}));
}`,
      tests: dt`
test('calculates', () { expect(eval(Op('+', Num(2), Op('*', Num(3), Var('x'))), {'x': 4}), 14); expect(eval(Neg(Op('^', Num(3), Num(2))), {}), -9); expect(eval(Op('-', Num(10), Op('/', Num(9), Num(2))), {}), 5.5); });
test('errors', () { String msg(Expr e) { try { eval(e, {}); } on StateError catch (x) { return x.message; } return '-'; } expect(msg(Var('y')), 'unknown name: y'); expect(msg(Op('/', Num(1), Num(0))), 'division by zero'); });`
    }
  ],
  quiz: [
    { q: 'What does the parser make out of the pieces?', options: ['A number', 'A tree that contains the order of calculation', 'A list of numbers', 'A text'], answer: 1, explain: 'The brackets are no longer needed in it.' },
    { q: 'Why is <code>sealed</code> right for <code>Expr</code>?', options: ['It is faster', '<code>switch</code> then has to handle every kind of formula, and the compiler checks it', 'So nobody can read the class', 'For <code>toString</code>'], answer: 1, explain: 'Add a new kind, and the compiler shows you every place to extend.' },
    { q: 'Why does <code>sum</code> call <code>product</code> and not the other way round?', options: ['By chance', 'What is called deeper down binds more tightly', 'Because <code>+</code> is shorter', 'For speed'], answer: 1, explain: 'So <code>2 + 3 * 4</code> becomes <code>2 + (3 * 4)</code>.' },
    { q: 'Why does <code>run</code> return errors as text?', options: ['Exceptions are forbidden', 'Typing mistakes are part of everyday life here, and the calculator should go on', 'Because of the tests', 'Because <code>String</code> is shorter'], answer: 1, explain: 'Inside, exceptions are handy. At the edge, they become a message.' }
  ],
  project: {
    id: 'cc-project',
    title: 'Capstone: The expression calculator',
    instructions: `<p>Write a class <code>Calculator</code> with the method <code>String run(String line)</code>. It never throws: errors come back as text.</p>
      <ol><li>Precedence, from loose to tight: <code>+ -</code>, then <code>* /</code>, then the minus in front (also several: <code>--2</code>), then <code>^</code>. <code>+ - * /</code> calculate from the left, <code>^</code> from the right. After <code>^</code> there may be a minus: <code>2 ^ -1</code>.</li><li><code>name = formula</code> stores the result. The variable <code>ans</code> always holds the last result. At the beginning there is no <code>ans</code>.</li><li>The result as text: whole numbers without <code>.0</code>, everything else rounded to at most 6 decimals, without zeros at the end: <code>0.333333</code>, <code>2.5</code>.</li><li>Errors: <code>unexpected * at 4</code> for a piece in the wrong place, <code>unexpected end</code> when the line stops too early, and <code>unknown name: y</code> and <code>division by zero</code>. After an error, all variables are as they were before.</li><li>An empty line gives an empty text.</li></ol>`,
    starter: dt`
class Calculator {
  String run(String line) => '';
}

void main() {
  final calc = Calculator();
  for (final line in ['2 + 3 * 4', 'x = (2 + 3) * 4', '-x ^ 2 / 8', '3 + * 4']) {
    print('> $line');
    print(calc.run(line));
  }
}`,
    hint: 'class Parser(final List<(String, int)> tokens) with sum(), product(), minus(), power() and atom(). power(): final base = atom(); if (take(\'^\')) return Op(\'^\', base, minus()); return base;   When the formula is finished but there are still pieces: unexpected … at …. An assignment is there if the second piece is \'=\' and the first one a name.',
    solution: dt`
import 'dart:math';

sealed class Expr {}
class Num(final double value) extends Expr;
class Var(final String name) extends Expr;
class Neg(final Expr inner) extends Expr;
class Op(final String sign, final Expr left, final Expr right) extends Expr;

typedef Token = (String text, int at);

List<Token> tokenize(String line) {
  final piece = RegExp(r'\s*(?:(\d+(?:\.\d+)?|[a-zA-Z][a-zA-Z0-9]*|[-+*/^()=])|(\S))');
  return [
    for (final m in piece.allMatches(line))
      if (m[1] case final text?)
        (text, m.end - text.length)
      else
        throw FormatException('unexpected \${m[2]} at \${m.end - 1}'),
  ];
}

final _name = RegExp(r'^[a-zA-Z]');

class Parser {
  final List<Token> tokens;
  int _pos = 0;
  Parser(this.tokens);

  String? get _next => _pos < tokens.length ? tokens[_pos].$1 : null;

  Never _unexpected() {
    if (_next == null) throw FormatException('unexpected end');
    final (text, at) = tokens[_pos];
    throw FormatException('unexpected $text at $at');
  }

  bool _take(String text) {
    if (_next != text) return false;
    _pos++;
    return true;
  }

  Expr parse() {
    final e = _sum();
    return _next == null ? e : _unexpected();
  }

  Expr _chain(List<String> signs, Expr Function() part) {
    var left = part();
    while (signs.contains(_next)) {
      final sign = tokens[_pos++].$1;
      left = Op(sign, left, part());
    }
    return left;
  }

  Expr _sum() => _chain(['+', '-'], _product);
  Expr _product() => _chain(['*', '/'], _minus);
  Expr _minus() => _take('-') ? Neg(_minus()) : _power();

  Expr _power() {
    final base = _atom();
    return _take('^') ? Op('^', base, _minus()) : base;
  }

  Expr _atom() {
    if (_take('(')) {
      final inner = _sum();
      if (!_take(')')) _unexpected();
      return inner;
    }
    final text = _next;
    if (text == null) _unexpected();
    if (double.tryParse(text) case final value?) {
      _pos++;
      return Num(value);
    }
    if (!_name.hasMatch(text)) _unexpected();
    _pos++;
    return Var(text);
  }
}

double eval(Expr e, Map<String, double> vars) => switch (e) {
  Num(:final value) => value,
  Var(:final name) => vars[name] ?? (throw StateError('unknown name: $name')),
  Neg(:final inner) => -eval(inner, vars),
  Op(:final sign, :final left, :final right) =>
    calculate(sign, eval(left, vars), eval(right, vars)),
};

double calculate(String sign, double a, double b) => switch (sign) {
  '+' => a + b,
  '-' => a - b,
  '*' => a * b,
  '/' when b == 0 => throw StateError('division by zero'),
  '/' => a / b,
  _ => pow(a, b).toDouble(),
};

String show(double value) {
  final text = value.toStringAsFixed(6);
  final short = text.replaceFirst(RegExp(r'\.?0+$'), '');
  return short == '-0' ? '0' : short;
}

class Calculator {
  final _vars = <String, double>{};

  String run(String line) {
    if (line.trim().isEmpty) return '';
    try {
      final tokens = tokenize(line);
      String? target;
      var formula = tokens;
      if (tokens case [(final name, _), ('=', _), ...final rest] when _name.hasMatch(name)) {
        target = name;
        formula = rest;
      }
      final value = eval(Parser(formula).parse(), _vars);
      if (target != null) _vars[target] = value;
      _vars['ans'] = value;
      return show(value);
    } on FormatException catch (e) {
      return e.message;
    } on StateError catch (e) {
      return e.message;
    }
  }
}

void main() {
  final calc = Calculator();
  for (final line in ['2 + 3 * 4', 'x = (2 + 3) * 4', '-x ^ 2 / 8', '3 + * 4']) {
    print('> $line');
    print(calc.run(line));
  }
}`,
    tests: dt`
String one(String l) => Calculator().run(l);
test('precedence', () { expect([one('2 + 3 * 4'), one('(2 + 3) * 4'), one('10 - 4 - 3'), one('2 ^ 3 ^ 2'), one('-3 ^ 2'), one('--2'), one('2 ^ -1'), one('20 / 2 / 5'), one('2 * -3')], ['14', '20', '3', '512', '-9', '2', '0.5', '2', '-6']); });
test('variables', () { final c = Calculator(); expect([c.run('x = 5'), c.run('x * 2'), c.run('ans + 1'), c.run('x = x + 1'), c.run('x')], ['5', '10', '11', '6', '6']); });
test('as text', () { expect([one('1 / 3'), one('5 / 2'), one('100'), one('0.1 + 0.2'), one('2 / 3'), one('')], ['0.333333', '2.5', '100', '0.3', '0.666667', '']); });
test('errors', () { expect([one('3 + * 4'), one('3 +'), one('(1 + 2'), one('1 2'), one('y'), one('1 / 0'), one('2 ? 3'), one('ans'), one('3 = 4'), one('x =')], ['unexpected * at 4', 'unexpected end', 'unexpected end', 'unexpected 2 at 2', 'unknown name: y', 'division by zero', 'unexpected ? at 2', 'unknown name: ans', 'unexpected = at 2', 'unexpected end']); });
test('an error changes nothing', () { final c = Calculator()..run('x = 5')..run('x = 1 / 0'); expect([c.run('x'), c.run('ans')], ['5', '5']); });`
  }
});
