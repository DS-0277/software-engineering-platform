window.LESSONS.push({
  id: 'cap-cards',
  title: 'Card Game',
  summary: 'Two players, one deck, and an eight that changes everything. Enums, classes and patterns.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>The game is called Crazy Eights. You put a card on the pile if it has the same suit or the same rank as the top one. Eights always fit, and whoever plays one may wish for a suit. If nothing fits, you draw a card. Whoever gets rid of all their cards first has won.</p>
        <p>Your program does not play against a person. It plays a whole game by itself and tells what happens. Because the order of the deck is the only chance in it, the same deck always gives the same game. So it can be tested.</p>`,
      examples: [
        { caption: 'A game', noRun: true, lang: 'text', code: dt`
top 5H
Ada plays 5C
Ben plays 8D and wishes S
Ada draws
Ben plays QS
...
Ben wins` }
      ]
    },
    {
      heading: 'Cards that you can compare',
      html: `
        <p>A suit is a perfect <b>enum</b>: four values, for ever. Each has a letter. A card is a class with a <code>const</code> constructor and proper equality, because we want to ask <code>hand.contains(card)</code>.</p>`,
      examples: [
        { code: dt`
enum Suit {
  hearts('H'), diamonds('D'), clubs('C'), spades('S');
  const Suit(this.letter);
  final String letter;
}

void main() {
  print(Suit.values.map((s) => s.letter).join());
  print(Suit.values.firstWhere((s) => s.letter == 'C').name);
}` }
      ]
    },
    {
      heading: 'The state of a game',
      html: `
        <p>What does the program need to know in the middle of a game? The two hands, the draw pile, the top card, a wish if there is one, and whose turn it is. Everything else follows from that. If you put these in one class, every rule becomes a small method.</p>`
    },
    {
      heading: 'One turn, four cases',
      html: `
        <p>The rules of a turn are a list with a clear order. That is a <code>switch</code>, or a chain of <code>if</code> that leaves early:</p>
        <ol><li>A card that is not an eight fits: play the <b>first</b> such card in your hand.</li><li>You have an eight: play the first one, and wish.</li><li>The draw pile has cards: draw one. Your turn is over, even if it would fit.</li><li>Otherwise: pass.</li></ol>`,
      examples: [
        { code: dt`
String turn({String? fitting, String? eight, required int pile}) => switch ((fitting, eight, pile)) {
  (final card?, _, _) => 'plays $card',
  (null, final card?, _) => 'plays $card and wishes',
  (null, null, > 0) => 'draws',
  _ => 'passes',
};

void main() {
  print(turn(fitting: '5C', eight: '8D', pile: 3));
  print(turn(eight: '8D', pile: 3));
  print(turn(pile: 0));
}` }
      ]
    },
    {
      heading: 'Will it ever end?',
      html: `
        <p>A program that plays by itself needs an end for sure. When the draw pile is empty and <b>both</b> players pass, one after the other, nothing will ever change again. Then nobody wins.</p>`,
      tip: 'Test with tiny, carefully arranged decks instead of 52 cards. With eleven cards, you can play a whole game on paper.'
    }
  ],
  exercises: [
    {
      id: 'cg-card',
      title: 'Milestone 1: the cards',
      instructions: `<p>Write the enum <code>Suit</code> (as above, in the order H, D, C, S) and the class <code>Card</code> with <code>rank</code> (a <code>String</code>: <code>2</code> to <code>10</code>, <code>J</code>, <code>Q</code>, <code>K</code>, <code>A</code>), <code>suit</code>, the factory <code>Card.parse('10H')</code>, <code>toString</code>, <code>==</code> and <code>hashCode</code>. <code>parse</code> throws a <code>FormatException</code> for nonsense. <code>List&lt;Card&gt; fullDeck()</code> gives all 52 cards, first all hearts from 2 to A, then diamonds and so on.</p>`,
      starter: dt`
enum Suit { hearts }

void main() {
}`,
      hint: 'const ranks = [\'2\', \'3\', …, \'A\']. In parse: the last letter is the suit, the rest is the rank. Check with ranks.contains(rank). For hashCode: Object.hash(rank, suit).',
      solution: dt`
enum Suit {
  hearts('H'), diamonds('D'), clubs('C'), spades('S');
  const Suit(this.letter);
  final String letter;
}

const ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

class Card {
  final String rank;
  final Suit suit;
  const Card(this.rank, this.suit);

  factory Card.parse(String text) {
    for (final suit in Suit.values) {
      if (!text.endsWith(suit.letter)) continue;
      final rank = text.substring(0, text.length - 1);
      if (ranks.contains(rank)) return Card(rank, suit);
    }
    throw FormatException('not a card: $text');
  }

  @override
  bool operator ==(Object other) => other is Card && other.rank == rank && other.suit == suit;
  @override
  int get hashCode => Object.hash(rank, suit);
  @override
  String toString() => '$rank\${suit.letter}';
}

List<Card> fullDeck() => [
  for (final suit in Suit.values)
    for (final rank in ranks) Card(rank, suit),
];

void main() {
  print(fullDeck().take(3));
  print(Card.parse('10H') == Card('10', Suit.hearts));
}`,
      tests: dt`
test('there and back', () { for (final t in ['2H', '10D', 'AS', 'QC']) expect('\${Card.parse(t)}', t); });
test('equality', () { expect(Card.parse('10H') == Card.parse('10H'), true); expect({Card.parse('8S'), Card.parse('8S')}.length, 1); expect(Card.parse('8S') == Card.parse('8C'), false); });
test('nonsense', () { for (final t in ['', 'H', '1H', '11H', '5X', '10h']) expectThrows<FormatException>(() => Card.parse(t)); });
test('the deck', () { final d = fullDeck(); expect((d.length, d.toSet().length, '\${d.first}', '\${d[13]}', '\${d.last}'), (52, 52, '2H', '2D', 'AS')); });`
    },
    {
      id: 'cg-choose',
      title: 'Milestone 2: which card?',
      instructions: `<p>Cards are written as text here, such as <code>10H</code>. Write <code>bool fits(String card, String top, String? wish)</code>: an eight always fits; if there is a wish, only the suit of the wish; otherwise the same suit or the same rank. Then <code>String? choose(List&lt;String&gt; hand, String top, String? wish)</code>: the first fitting card that is not an eight, otherwise the first eight, otherwise <code>null</code>. And <code>String wishFor(List&lt;String&gt; hand)</code>: the most frequent suit among the cards that are not eights; if several are equal, the first in the order H, D, C, S. Without such cards: <code>H</code>.</p>`,
      starter: dt`
bool fits(String card, String top, String? wish) => false;

String? choose(List<String> hand, String top, String? wish) => null;

String wishFor(List<String> hand) => 'H';

void main() {
  print(choose(['3C', '8D', '5S'], '5H', null));
}`,
      hint: 'Helpers: String rank(String c) => c.substring(0, c.length - 1); and suit(c) => c[c.length - 1]. For wishFor, start with best = \'H\' and replace it only if another suit is really more frequent.',
      solution: dt`
String rank(String card) => card.substring(0, card.length - 1);
String suit(String card) => card[card.length - 1];
bool isEight(String card) => rank(card) == '8';

bool fits(String card, String top, String? wish) =>
    isEight(card) ||
    (wish != null ? suit(card) == wish : suit(card) == suit(top) || rank(card) == rank(top));

String? choose(List<String> hand, String top, String? wish) =>
    hand.where((c) => !isEight(c) && fits(c, top, wish)).firstOrNull ??
    hand.where(isEight).firstOrNull;

String wishFor(List<String> hand) {
  int count(String s) => hand.where((c) => !isEight(c) && suit(c) == s).length;
  var best = 'H';
  for (final s in ['D', 'C', 'S']) {
    if (count(s) > count(best)) best = s;
  }
  return best;
}

void main() {
  print(choose(['3C', '8D', '5S'], '5H', null));
}`,
      tests: dt`
test('fits', () { expect([fits('5C', '5H', null), fits('9H', '5H', null), fits('9C', '5H', null), fits('8C', '5H', null), fits('5C', '8H', 'C'), fits('5H', '8H', 'C'), fits('8S', '8H', 'C')], [true, true, false, true, true, false, true]); });
test('choose', () { expect(choose(['3C', '8D', '5S'], '5H', null), '5S'); expect(choose(['8D', '8S', '3C'], '5H', null), '8D'); expect(choose(['3C'], '5H', null), null); });
test('wish', () { expect(wishFor(['3C', '4C', '5S', '8S', '9S']), 'C'); expect(wishFor(['5S', '4D']), 'D'); expect(wishFor([]), 'H'); expect(wishFor(['8S']), 'H'); });`
    }
  ],
  quiz: [
    { q: 'Why is a suit an enum?', options: ['Because it is a text', 'There are exactly four fixed values, and the compiler knows them', 'Enums are faster', 'So that you can add suits later'], answer: 1, explain: 'Typing mistakes such as "heart" are then impossible.' },
    { q: 'What must fit together if you write <code>==</code> yourself?', options: ['<code>toString</code>', '<code>hashCode</code>', '<code>compareTo</code>', '<code>parse</code>'], answer: 1, explain: 'Equal objects need equal hash codes, otherwise sets and maps do not find them.' },
    { q: 'Why does the program take the deck as a parameter instead of shuffling it itself?', options: ['Dart cannot shuffle', 'The same deck gives the same game, so it can be tested', 'To save time', 'Because of null safety'], answer: 1, explain: 'Chance comes in from outside, like the clock in lesson 14.2.' },
    { q: 'How does the program make sure that every game ends?', options: ['With a time limit', 'It notices when both have passed and nothing can change any more', 'With <code>break</code> after 100 turns', 'It does not'], answer: 1, explain: 'A loop without a certain end is a mistake waiting to happen.' }
  ],
  project: {
    id: 'cg-project',
    title: 'Capstone: Crazy Eights',
    instructions: `<p>Write <code>List&lt;String&gt; play(List&lt;String&gt; deck)</code>. It plays a whole game and returns the story, line by line.</p>
      <ol><li>The first five cards of the deck go to Ada, the next five to Ben (keep the order). The eleventh is the top card: <code>top 5H</code>. The rest is the draw pile, drawn from the front. If the deck has fewer than 11 cards, throw an <code>ArgumentError</code>.</li><li>Ada begins, then they take turns, following the four cases from above. A card that is drawn goes to the <b>end</b> of the hand.</li><li>Lines: <code>Ada plays 5C</code>, <code>Ada plays 8D and wishes S</code>, <code>Ada draws</code>, <code>Ada passes</code>. The wish is chosen after the eight has left the hand. It counts until another card has been played on it.</li><li>Whoever has no cards left wins: <code>Ada wins</code>. If both have passed one directly after the other: <code>nobody wins</code>.</li><li>If the top card at the beginning is an eight, it is an ordinary card without a wish.</li></ol>`,
    starter: dt`
List<String> play(List<String> deck) => [];

void main() {
  play('2H 3H 4H 9S KC 5D 6D 7D 8S JC 5H QH QD AH AC'.split(' ')).forEach(print);
}`,
    hint: 'Keep the hands in a map or a list of records, passes as a counter that goes back to 0 at every play or draw, and write each line into a list. A loop for (var turn = 0; ; turn++) with turn % 2 knows whose turn it is.',
    solution: dt`
String rank(String card) => card.substring(0, card.length - 1);
String suit(String card) => card[card.length - 1];
bool isEight(String card) => rank(card) == '8';

bool fits(String card, String top, String? wish) =>
    isEight(card) ||
    (wish != null ? suit(card) == wish : suit(card) == suit(top) || rank(card) == rank(top));

String? choose(List<String> hand, String top, String? wish) =>
    hand.where((c) => !isEight(c) && fits(c, top, wish)).firstOrNull ??
    hand.where(isEight).firstOrNull;

String wishFor(List<String> hand) {
  int count(String s) => hand.where((c) => !isEight(c) && suit(c) == s).length;
  var best = 'H';
  for (final s in ['D', 'C', 'S']) {
    if (count(s) > count(best)) best = s;
  }
  return best;
}

List<String> play(List<String> deck) {
  if (deck.length < 11) throw ArgumentError('at least 11 cards, please');
  final players = [
    (name: 'Ada', hand: deck.sublist(0, 5)),
    (name: 'Ben', hand: deck.sublist(5, 10)),
  ];
  var top = deck[10];
  final pile = deck.sublist(11);
  final story = ['top $top'];
  String? wish;
  var passes = 0;

  for (var turn = 0; ; turn++) {
    final (:name, :hand) = players[turn % 2];
    final card = choose(hand, top, wish);
    if (card != null) {
      hand.remove(card);
      top = card;
      passes = 0;
      wish = isEight(card) ? wishFor(hand) : null;
      story.add(wish == null ? '$name plays $card' : '$name plays $card and wishes $wish');
      if (hand.isEmpty) return story..add('$name wins');
    } else if (pile.isNotEmpty) {
      hand.add(pile.removeAt(0));
      passes = 0;
      story.add('$name draws');
    } else {
      story.add('$name passes');
      if (++passes == 2) return story..add('nobody wins');
    }
  }
}

void main() {
  play('2H 3H 4H 9S KC 5D 6D 7D 8S JC 5H QH QD AH AC'.split(' ')).forEach(print);
}`,
    tests: dt`
List<String> game(String d) => play(d.split(' '));
test('Ada runs through', () { expect(game('2H 3H 4H 9H KH 5D 6D 7D 9D JD 6H'), ['top 6H', 'Ada plays 2H', 'Ben passes', 'Ada plays 3H', 'Ben passes', 'Ada plays 4H', 'Ben passes', 'Ada plays 9H', 'Ben plays 9D', 'Ada passes', 'Ben plays 5D', 'Ada passes', 'Ben plays 6D', 'Ada passes', 'Ben plays 7D', 'Ada passes', 'Ben plays JD', 'Ben wins']); });
test('eight, wish and drawing', () { final s = game('8D 3S 4S 5S 6C 2D 3D 4D 5D 6D KH 7C 9C'); expect(s.take(4).toList(), ['top KH', 'Ada plays 8D and wishes S', 'Ben draws', 'Ada plays 3S']); });
test('nobody wins', () { expect(game('2H 3H 4H 5H 6H 9D 10D JD QD KD AS'), ['top AS', 'Ada passes', 'Ben passes', 'nobody wins']); });
test('it always ends', () { final suits = 'HDCS'.split(''), ranks = '2 3 4 5 6 7 8 9 10 J Q K A'.split(' '); final deck = [for (final s in suits) for (final r in ranks) '$r$s']; for (var n = 1; n < 30; n++) { final d = [...deck]; var x = n * 7919; for (var i = d.length - 1; i > 0; i--) { x = (x * 1103 + 12345) % 1000003; final j = x % (i + 1); final t = d[i]; d[i] = d[j]; d[j] = t; } final copy = [...d]; expectTrue(play(d).last.endsWith('wins')); expect(d, copy); } });
test('too few cards', () { expectThrows<ArgumentError>(() => play(['2H'])); });`
  }
});
