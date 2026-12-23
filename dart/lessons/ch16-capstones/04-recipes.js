window.LESSONS.push({
  id: 'cap-recipes',
  title: 'Recipe Box',
  summary: 'Recipes from a file, scaled for any number of guests, with one shopping list. JSON, files and extension methods.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Your recipes are in a JSON file. The program reads them, finds the right one, scales it for your guests and writes one shopping list for the whole weekend.</p>`,
      examples: [
        { caption: 'recipes.json', noRun: true, lang: 'json', code: dt`
[
  {
    "name": "Waffles", "serves": 4,
    "ingredients": [
      {"item": "flour", "amount": 250, "unit": "g"},
      {"item": "egg", "amount": 2},
      {"item": "milk", "amount": 0.5, "unit": "l"}
    ]
  }
]` },
        { caption: 'Shopping for 6 people', noRun: true, lang: 'text', code: dt`
egg 3
flour 375 g
milk 0.75 l` }
      ]
    },
    {
      heading: 'Never trust a file',
      html: `
        <p>Somebody has edited the file by hand. A comma, a missing name, a text instead of a number: all of that will happen. So the way from JSON to an object is a <b>checkpoint</b>. Behind it, the rest of the program can rely on everything.</p>`,
      examples: [
        { code: dt`
import 'dart:convert';

String check(Object? json) => switch (json) {
  {'name': String name, 'serves': int serves} when serves > 0 => '$name for $serves',
  {'name': String name} => '$name: for how many?',
  _ => 'not a recipe',
};

void main() {
  for (final text in ['{"name":"Waffles","serves":4}', '{"name":"Soup"}', '[1]']) {
    print(check(jsonDecode(text)));
  }
}` }
      ]
    },
    {
      heading: 'Amounts and units',
      html: `
        <p>An ingredient may have a unit or not: <code>String? unit</code>. When adding up, only equal things may meet: <code>flour</code> in <code>g</code> and <code>flour</code> in <code>cups</code> are two lines. The key of the map is therefore a <b>record</b> of item and unit. Records compare by value, so this simply works.</p>`,
      examples: [
        { code: dt`
void main() {
  final sums = <(String, String?), num>{};
  void add(String item, String? unit, num amount) {
    final key = (item, unit);
    sums[key] = (sums[key] ?? 0) + amount;
  }

  add('flour', 'g', 250);
  add('flour', 'g', 100);
  add('flour', 'cups', 1);
  add('egg', null, 2);
  print(sums);
}` }
      ]
    },
    {
      heading: 'Write safely',
      html: `
        <p>If the computer stops in the middle of writing, half a file is left, and all recipes are gone. So write into a <b>new</b> file first, and when that has worked, rename it to the old name. Renaming either works completely or not at all.</p>`,
      examples: [
        { code: dt`
import 'dart:io';

Future<void> main() async {
  final file = File('recipes.json');
  await file.writeAsString('[]');

  final next = File('\${file.path}.new');
  await next.writeAsString('[{"name": "Waffles"}]');
  await next.rename(file.path);

  print(await file.readAsString());
  print(await next.exists());
}` }
      ],
      tip: '<code>num</code> accepts both <code>2</code> and <code>0.5</code> from JSON. If you wrote <code>double</code>, the <code>2</code> would be refused outside of the browser.'
    }
  ],
  exercises: [
    {
      id: 'rb-from',
      title: 'Milestone 1: the checkpoint',
      instructions: `<p>Write the class <code>Ingredient(item, amount, unit)</code> and the class <code>Recipe(name, serves, ingredients)</code>, with <code>Recipe.fromJson(Object? json)</code> and <code>Map&lt;String, dynamic&gt; toJson()</code>. <code>amount</code> is a <code>num</code>, <code>unit</code> a <code>String?</code>; without a unit, the key is missing in the JSON. If something is wrong, throw a <code>FormatException</code>: <code>not a recipe</code> if the name is missing or is not a text, otherwise <code>Waffles: bad serves</code> or <code>Waffles: bad ingredient 2</code> (counted from 1).</p>`,
      starter: dt`
class Ingredient(final String item, final num amount, final String? unit);

void main() {
}`,
      hint: 'First take out the name with if (json case {\'name\': String name}). Then look at \'serves\' and go through the ingredients with .indexed. A unit that is there but is no String is wrong too: check with a pattern {\'item\': String item, \'amount\': num amount} and then the unit separately.',
      solution: dt`
class Ingredient(final String item, final num amount, final String? unit) {
  Map<String, dynamic> toJson() => {'item': item, 'amount': amount, 'unit': ?unit};
}

class Recipe(final String name, final int serves, final List<Ingredient> ingredients) {
  factory Recipe.fromJson(Object? json) {
    if (json is! Map || json['name'] is! String) throw FormatException('not a recipe');
    final name = json['name'] as String;
    final serves = json['serves'];
    if (serves is! int || serves < 1) throw FormatException('$name: bad serves');
    final list = json['ingredients'];
    if (list is! List) throw FormatException('$name: no ingredients');
    return Recipe(name, serves, [
      for (final (i, entry) in list.indexed)
        switch (entry) {
          {'item': String item, 'amount': num amount} when amount > 0 && (entry['unit'] is String?) =>
            Ingredient(item, amount, entry['unit'] as String?),
          _ => throw FormatException('$name: bad ingredient \${i + 1}'),
        },
    ]);
  }

  Map<String, dynamic> toJson() => {
    'name': name,
    'serves': serves,
    'ingredients': [for (final i in ingredients) i.toJson()],
  };
}

void main() {
  final r = Recipe.fromJson({'name': 'Waffles', 'serves': 4, 'ingredients': [{'item': 'egg', 'amount': 2}]});
  print(r.toJson());
}`,
      tests: dt`
final good = {'name': 'Waffles', 'serves': 4, 'ingredients': [{'item': 'flour', 'amount': 250, 'unit': 'g'}, {'item': 'egg', 'amount': 2}, {'item': 'milk', 'amount': 0.5, 'unit': 'l'}]};
String msg(Object? j) { try { Recipe.fromJson(j); } on FormatException catch (e) { return e.message; } return 'fine'; }
test('there', () { final r = Recipe.fromJson(good); expect((r.name, r.serves, r.ingredients.length), ('Waffles', 4, 3)); expect((r.ingredients[0].item, r.ingredients[0].amount, r.ingredients[0].unit), ('flour', 250, 'g')); expect(r.ingredients[1].unit, null); });
test('and back', () { expect(Recipe.fromJson(good).toJson(), good); });
test('complaints', () { expect(msg([1]), 'not a recipe'); expect(msg({'name': 5}), 'not a recipe'); expect(msg({'name': 'Soup'}), 'Soup: bad serves'); expect(msg({'name': 'Soup', 'serves': 0, 'ingredients': []}), 'Soup: bad serves'); expect(msg({'name': 'Soup', 'serves': 2, 'ingredients': [{'item': 'a', 'amount': 1}, {'item': 'b', 'amount': 'x'}]}), 'Soup: bad ingredient 2'); });`
    },
    {
      id: 'rb-shop',
      title: 'Milestone 2: the shopping list',
      instructions: `<p>Write <code>List&lt;String&gt; shopping(List&lt;Line&gt; lines)</code> for lines of the form <code>(item, amount, unit)</code>. Add up what has the same item <b>and</b> the same unit. Sort by item, then by unit (without a unit first). Write amounts with at most two decimals and without zeros at the end: <code>egg 3</code>, <code>flour 375 g</code>, <code>milk 0.75 l</code>. The formatting should be an extension getter <code>pretty</code> on <code>num</code>.</p>`,
      starter: dt`
typedef Line = (String item, num amount, String? unit);

List<String> shopping(List<Line> lines) => [];

void main() {
  shopping([('milk', 0.5, 'l'), ('egg', 2, null), ('milk', 0.25, 'l')]).forEach(print);
}`,
      hint: 'toStringAsFixed(2) always gives you two decimals, and replaceFirst(RegExp(r\'\\.?0+$\'), \'\') takes away zeros at the end, together with the dot. For sorting without a unit, compare (a.$2 ?? \'\') with (b.$2 ?? \'\').',
      solution: dt`
typedef Line = (String item, num amount, String? unit);

extension on num {
  String get pretty => toStringAsFixed(2).replaceFirst(RegExp(r'\.?0+$'), '');
}

List<String> shopping(List<Line> lines) {
  final sums = <(String, String?), num>{};
  for (final (item, amount, unit) in lines) {
    sums[(item, unit)] = (sums[(item, unit)] ?? 0) + amount;
  }
  final keys = sums.keys.toList()
    ..sort((a, b) {
      final c = a.$1.compareTo(b.$1);
      return c != 0 ? c : (a.$2 ?? '').compareTo(b.$2 ?? '');
    });
  return [
    for (final (item, unit) in keys)
      '$item \${sums[(item, unit)]!.pretty}\${unit == null ? '' : ' $unit'}',
  ];
}

void main() {
  shopping([('milk', 0.5, 'l'), ('egg', 2, null), ('milk', 0.25, 'l')]).forEach(print);
}`,
      tests: dt`
test('adds up', () { expect(shopping([('milk', 0.5, 'l'), ('egg', 2, null), ('milk', 0.25, 'l')]), ['egg 2', 'milk 0.75 l']); });
test('units stay apart', () { expect(shopping([('flour', 100, 'g'), ('flour', 1, null), ('flour', 2, 'cups')]), ['flour 1', 'flour 2 cups', 'flour 100 g']); });
test('pretty numbers', () { expect(shopping([('a', 100, 'g'), ('b', 1 / 3, 'l'), ('c', 1.5, null), ('d', 0.1 + 0.2, 'l')]), ['a 100 g', 'b 0.33 l', 'c 1.5', 'd 0.3 l']); });
test('empty', () { expect(shopping([]), []); });`
    }
  ],
  quiz: [
    { q: 'Why is a record a good key for the shopping list?', options: ['It is short', 'Two records with equal contents are equal, so they find the same entry', 'Lists are not allowed as keys', 'It is sorted by itself'], answer: 1, explain: 'Item and unit together decide.' },
    { q: 'Why write into a new file first and then rename it?', options: ['It is faster', 'If something goes wrong while writing, the old file is still complete', 'Because Dart cannot overwrite', 'For the search'], answer: 1, explain: 'Renaming works completely or not at all.' },
    { q: 'What should happen to one bad recipe in the file?', options: ['Stop the program', 'Report it, and take in the others', 'Ignore it silently', 'Delete the file'], answer: 1, explain: 'The user should know about it, but still be able to cook.' },
    { q: 'Why is <code>amount</code> a <code>num</code> and not an <code>int</code>?', options: ['It is faster', 'JSON contains both 2 and 0.5', '<code>int</code> does not exist in JSON', 'For sorting'], answer: 1, explain: '<code>num</code> is the common type of <code>int</code> and <code>double</code>.' }
  ],
  project: {
    id: 'rb-project',
    title: 'Capstone: The recipe box',
    instructions: `<p>Write a class <code>RecipeBox(String path)</code>.</p>
      <ol><li><code>Future&lt;List&lt;String&gt;&gt; load()</code> reads the file. Good recipes are taken in, for bad ones the messages from milestone 1 are returned. One bad recipe must not spoil the others. If the file does not exist, the box is empty. If it is not JSON or not a list, the only message is <code>not a recipe file</code>.</li><li><code>Future&lt;void&gt; add(Map&lt;String, dynamic&gt; json)</code> checks the recipe, replaces one with the same name (upper and lower case do not matter) or puts it at the end, and saves everything <b>safely</b>, through the file <code>path.new</code>.</li><li><code>List&lt;String&gt; search(String text)</code> returns the names of all recipes whose name or one of whose ingredients contains the text, no matter if upper or lower case, sorted.</li><li><code>List&lt;String&gt; shopping(Map&lt;String, int&gt; guests)</code> returns the list as in milestone 2, scaled for these guests: <code>{'Waffles': 6}</code>. For an unknown name, throw an <code>ArgumentError</code> with the message <code>no recipe for Pizza</code>.</li></ol>`,
    starter: dt`
class RecipeBox(final String path);

void main() {
}`,
    hint: 'Reading: try { … } on FileSystemException { return []; } and on FormatException { return [\'not a recipe file\']; } around jsonDecode. Scaling: amount * guests / serves.',
    solution: dt`
import 'dart:convert';
import 'dart:io';

class Ingredient(final String item, final num amount, final String? unit) {
  Map<String, dynamic> toJson() => {'item': item, 'amount': amount, 'unit': ?unit};
}

class Recipe(final String name, final int serves, final List<Ingredient> ingredients) {
  factory Recipe.fromJson(Object? json) {
    if (json is! Map || json['name'] is! String) throw FormatException('not a recipe');
    final name = json['name'] as String;
    final serves = json['serves'];
    if (serves is! int || serves < 1) throw FormatException('$name: bad serves');
    final list = json['ingredients'];
    if (list is! List) throw FormatException('$name: no ingredients');
    return Recipe(name, serves, [
      for (final (i, entry) in list.indexed)
        switch (entry) {
          {'item': String item, 'amount': num amount} when amount > 0 && (entry['unit'] is String?) =>
            Ingredient(item, amount, entry['unit'] as String?),
          _ => throw FormatException('$name: bad ingredient \${i + 1}'),
        },
    ]);
  }

  Map<String, dynamic> toJson() => {
    'name': name,
    'serves': serves,
    'ingredients': [for (final i in ingredients) i.toJson()],
  };

  bool matches(String text) =>
      name.toLowerCase().contains(text) ||
      ingredients.any((i) => i.item.toLowerCase().contains(text));
}

extension on num {
  String get pretty => toStringAsFixed(2).replaceFirst(RegExp(r'\.?0+$'), '');
}

class RecipeBox(final String path) {
  final _recipes = <Recipe>[];

  int _find(String name) =>
      _recipes.indexWhere((r) => r.name.toLowerCase() == name.toLowerCase());

  Future<List<String>> load() async {
    _recipes.clear();
    final Object? data;
    try {
      data = jsonDecode(await File(path).readAsString());
    } on FileSystemException {
      return [];
    } on FormatException {
      return ['not a recipe file'];
    }
    if (data is! List) return ['not a recipe file'];
    final problems = <String>[];
    for (final json in data) {
      try {
        _recipes.add(Recipe.fromJson(json));
      } on FormatException catch (e) {
        problems.add(e.message);
      }
    }
    return problems;
  }

  Future<void> add(Map<String, dynamic> json) async {
    final recipe = Recipe.fromJson(json);
    final at = _find(recipe.name);
    at < 0 ? _recipes.add(recipe) : _recipes[at] = recipe;
    final next = File('$path.new');
    await next.writeAsString(jsonEncode([for (final r in _recipes) r.toJson()]));
    await next.rename(path);
  }

  List<String> search(String text) =>
      [for (final r in _recipes) if (r.matches(text.toLowerCase())) r.name]..sort();

  List<String> shopping(Map<String, int> guests) {
    final sums = <(String, String?), num>{};
    for (final MapEntry(key: name, value: count) in guests.entries) {
      final at = _find(name);
      if (at < 0) throw ArgumentError('no recipe for $name');
      final recipe = _recipes[at];
      for (final i in recipe.ingredients) {
        final key = (i.item, i.unit);
        sums[key] = (sums[key] ?? 0) + i.amount * count / recipe.serves;
      }
    }
    final keys = sums.keys.toList()
      ..sort((a, b) {
        final c = a.$1.compareTo(b.$1);
        return c != 0 ? c : (a.$2 ?? '').compareTo(b.$2 ?? '');
      });
    return [
      for (final key in keys)
        '\${key.$1} \${sums[key]!.pretty}\${key.$2 == null ? '' : ' \${key.$2}'}',
    ];
  }
}

Future<void> main() async {
  final box = RecipeBox('recipes.json');
  await box.add({
    'name': 'Waffles',
    'serves': 4,
    'ingredients': [
      {'item': 'flour', 'amount': 250, 'unit': 'g'},
      {'item': 'egg', 'amount': 2},
      {'item': 'milk', 'amount': 0.5, 'unit': 'l'},
    ],
  });
  print(box.search('EGG'));
  box.shopping({'Waffles': 6}).forEach(print);
}`,
    tests: dt`
import 'dart:convert';
import 'dart:io';
Map<String, dynamic> recipe(String name, int serves, List<(String, num, String?)> all) => {'name': name, 'serves': serves, 'ingredients': [for (final (i, a, u) in all) {'item': i, 'amount': a, 'unit': ?u}]};
final waffles = recipe('Waffles', 4, [('flour', 250, 'g'), ('egg', 2, null), ('milk', 0.5, 'l')]), pancakes = recipe('Pancakes', 2, [('flour', 100, 'g'), ('egg', 1, null)]);
test('load: good and bad ones', () async { await File('t1.json').writeAsString(jsonEncode([waffles, {'name': 'Soup'}, 5, pancakes])); final box = RecipeBox('t1.json'); expect(await box.load(), ['Soup: bad serves', 'not a recipe']); expect(box.search(''), ['Pancakes', 'Waffles']); });
test('load: no file, no JSON', () async { expect(await RecipeBox('missing.json').load(), []); await File('t2.json').writeAsString('{oh'); expect(await RecipeBox('t2.json').load(), ['not a recipe file']); await File('t2.json').writeAsString('{}'); expect(await RecipeBox('t2.json').load(), ['not a recipe file']); });
test('add saves and replaces', () async { final box = RecipeBox('t3.json'); await box.add(waffles); await box.add(pancakes); await box.add(recipe('WAFFLES', 1, [('love', 1, null)])); final again = RecipeBox('t3.json'); expect(await again.load(), []); expect(again.search(''), ['Pancakes', 'WAFFLES']); expect(await File('t3.json.new').exists(), false); });
test('search', () async { final box = RecipeBox('t4.json'); await box.add(waffles); await box.add(pancakes); expect(box.search('MILK'), ['Waffles']); expect(box.search('flour'), ['Pancakes', 'Waffles']); expect(box.search('pan'), ['Pancakes']); });
test('shopping', () async { final box = RecipeBox('t5.json'); await box.add(waffles); await box.add(pancakes); expect(box.shopping({'Waffles': 6}), ['egg 3', 'flour 375 g', 'milk 0.75 l']); expect(box.shopping({'Waffles': 2, 'Pancakes': 4}), ['egg 3', 'flour 325 g', 'milk 0.25 l']); String msg = ''; try { box.shopping({'Pizza': 2}); } on ArgumentError catch (e) { msg = '\${e.message}'; } expect(msg, 'no recipe for Pizza'); });`
  }
});
