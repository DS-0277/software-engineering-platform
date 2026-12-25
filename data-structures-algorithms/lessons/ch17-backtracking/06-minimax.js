window.LESSONS.push({
  id: 'minimax',
  title: 'Minimax: Playing Against Somebody',
  summary: 'In a maze the walls stand still. In a game, somebody works against you.',
  sections: [
    {
      heading: 'Two players',
      html: `
        <p>In noughts and crosses you want to win. But after your move, the other one moves, and wants <b>you</b> to lose. So a move is only as good as the <b>best answer</b> of the other player.</p>
        <p>Give every final position a number from your view: <b>+1</b> you win, <b>0</b> a draw, <b>−1</b> you lose.</p>
        <ul><li>When it is <b>your</b> turn, you take the move with the <b>biggest</b> number.</li><li>When it is the <b>other</b> player's turn, they take the one with the <b>smallest</b> number.</li></ul>
        <p>This is the <b>min-max</b> or <b>minimax</b> algorithm. It assumes that the other player never makes a mistake.</p>
        <p>The fields are numbered 0 to 8, row by row. Only fields with a +1 win for sure. From the empty board, <code>score</code> gives 0: if both play perfectly, it is always a draw.</p>`,
      examples: [
        { code: py`
LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]

def winner(board):
    for a, b, c in LINES:
        if board[a] != "." and board[a] == board[b] == board[c]:
            return board[a]
    return None

def score(board, turn):                       # from the view of X
    won = winner(board)
    if won:
        return 1 if won == "X" else -1
    if "." not in board:
        return 0                              # a draw
    results = []
    for i, field in enumerate(board):
        if field == ".":
            after = board[:i] + turn + board[i + 1:]
            results.append(score(after, "O" if turn == "X" else "X"))
    return max(results) if turn == "X" else min(results)

board = "XO..O.X.."                           # X to move, and O threatens the middle column
for i in range(9):
    if board[i] == ".":
        print(i, "->", score(board[:i] + "X" + board[i + 1:], "O"))
` }
      ]
    },
    {
      heading: 'Big games: stop at a depth',
      html: `
        <p>Noughts and crosses has 5478 possible positions. Chess has more than there are atoms on Earth. There you cannot go to the end. So stop after some moves and <b>estimate</b> the position with a formula. For chess: a queen is worth 9 points, a rook 5, and so on. The deeper you look, the better it plays.</p>`
    },
    {
      heading: 'Alpha-beta: cut what nobody will play',
      html: `
        <p>You found a move that is worth 5 for you. Now you look at another move, and the other player has an answer that makes it worth 3. You can stop looking at this move. Whether its other answers are 2 or −10 does not matter: it is already worse than 5.</p>
        <p><code>alpha</code> is the best that <b>you</b> are sure of, <code>beta</code> the best that the <b>other</b> one is sure of. When <code>alpha &gt;= beta</code>, cut. The result is exactly the same as without cutting.</p>
        <p>With a good order of moves (the best first), alpha-beta can look about <b>twice as deep</b> in the same time.</p>`,
      examples: [
        { code: py`
def alpha_beta(node, my_turn, alpha=float("-inf"), beta=float("inf")):
    global looked_at
    if isinstance(node, int):                  # a leaf: its value
        looked_at += 1
        return node
    best = float("-inf") if my_turn else float("inf")
    for child in node:
        value = alpha_beta(child, not my_turn, alpha, beta)
        if my_turn:
            best = max(best, value)
            alpha = max(alpha, best)
        else:
            best = min(best, value)
            beta = min(beta, best)
        if alpha >= beta:
            break                              # nobody will come here
    return best

looked_at = 0
tree = [[5, 6, 7], [3, 9, 8], [4, 2, 9]]       # my three moves, and three answers to each
print("worth:", alpha_beta(tree, True), " leaves looked at:", looked_at, "of 9")
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>Minimax <code>O(b^d)</code></li><li>Alpha-beta in the best case about <code>O(b^(d/2))</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><p>O(d)</p></div><div style="--cc:#48691f"><b>Use it when</b><p>games for two with open cards: chess, draughts, four in a row</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>luck or hidden cards: other methods are needed</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'minimax-1',
      title: 'A tree of numbers',
      instructions: `<p>Write <code>minimax(node, my_turn)</code>: <code>node</code> is a number (a leaf) or a list of nodes. You take the biggest, the other one the smallest.</p>`,
      starter: py`
def minimax(node, my_turn):
    pass

print(minimax([[3, 5], [2, 9]], True))
`,
      hint: 'If it is a number, return it. Otherwise compute the values of all children with the other turn, and take max or min.',
      solution: py`
def minimax(node, my_turn):
    if not isinstance(node, list):
        return node
    values = [minimax(child, not my_turn) for child in node]
    return max(values) if my_turn else min(values)

print(minimax([[3, 5], [2, 9]], True))
`,
      tests: py`
test('minimax([[3, 5], [2, 9]], True) gives 3', lambda: assert_equal(minimax([[3, 5], [2, 9]], True), 3))
test('minimax([[3, 5], [2, 9]], False) gives 5', lambda: assert_equal(minimax([[3, 5], [2, 9]], False), 5))
test('minimax(7, True) gives 7', lambda: assert_equal(minimax(7, True), 7))
test('minimax([[[1, 8], [4]], [[6], [0, 2]]], True) gives 4', lambda: assert_equal(minimax([[[1, 8], [4]], [[6], [0, 2]]], True), 4))
`
    },
    {
      id: 'minimax-2',
      title: 'The game of sticks',
      instructions: `<p>There are <code>n</code> sticks. Two players take turns and take 1, 2 or 3 sticks. Whoever takes the <b>last</b> one wins. Write <code>can_win(n)</code>: can the player who moves now win for sure? Then look at the pattern in the results: it must also be quick for a million.</p>`,
      starter: py`
def can_win(n):
    pass

print([can_win(n) for n in range(1, 13)])
`,
      hint: 'You win if there is a move after which the other one cannot win. Write the results for 1 to 12 down: which numbers lose?',
      solution: py`
def can_win(n):
    return n % 4 != 0          # leave a multiple of 4, whatever the other one does

print([can_win(n) for n in range(1, 13)])
`,
      tests: py`
test('can_win(3) gives True', lambda: assert_equal(can_win(3), True))
test('can_win(4) gives False', lambda: assert_equal(can_win(4), False))
test('can_win(7) gives True', lambda: assert_equal(can_win(7), True))
test('can_win(8) gives False', lambda: assert_equal(can_win(8), False))
test('can_win(1000000) gives False', lambda: assert_equal(can_win(1000000), False))
test('can_win(1000001) gives True', lambda: assert_equal(can_win(1000001), True))
`
    }
  ],
  quiz: [
    { q: 'It is the other player\'s turn. Which number does minimax take?', options: ['The biggest', 'The smallest', 'The average'], answer: 1, explain: 'The other one wants the worst for you.' },
    { q: 'What does alpha-beta change?', options: ['It finds better moves than minimax', 'It plays with luck', 'It gives the same result with less looking'], answer: 2, explain: 'It only leaves out branches that a good player would never enter.' },
    { q: 'Chess is too big to look to the end. What does a program do?', options: ['It stops at some depth and estimates the position', 'It plays at random', 'It stores all games'], answer: 0, explain: 'The estimate can be a formula, or today a neural network.' }
  ],
  project: {
    id: 'minimax-p',
    title: 'A player that never loses',
    instructions: `<p>Write <code>best_move(board, me)</code> for noughts and crosses: <code>board</code> is a text with 9 letters (<code>X</code>, <code>O</code>, <code>.</code>), <code>me</code> is <code>"X"</code> or <code>"O"</code>, and it is your turn. Return the number of the field. The rule: a field with the best value. If several have it, prefer the one that <b>wins soonest</b>. If there is still a tie, take the smallest number.</p>
      <p>A trick for "soonest": count a win as <code>10 − moves</code> and a loss as <code>moves − 10</code>. The test plays all possible games against you. So store results of positions that you know already.</p>`,
    starter: py`
from functools import cache

def best_move(board, me):
    pass
`,
    hint: 'value(board, turn, me, moves) with @cache. best_move takes the max over the free fields with key (value, −i).',
    solution: py`
from functools import cache

LINES = ((0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6))

@cache
def value(board, turn, me, moves):
    for a, b, c in LINES:
        if board[a] != "." and board[a] == board[b] == board[c]:
            return 10 - moves if board[a] == me else moves - 10
    if "." not in board:
        return 0
    other = "O" if turn == "X" else "X"
    results = [value(board[:i] + turn + board[i + 1:], other, me, moves + 1) for i in range(9) if board[i] == "."]
    return max(results) if turn == me else min(results)

def best_move(board, me):
    other = "O" if me == "X" else "X"
    free = [i for i in range(9) if board[i] == "."]
    return max(free, key=lambda i: (value(board[:i] + me + board[i + 1:], other, me, 1), -i))
`,
    tests: py`
L = ((0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6))
def won(b): return next((b[x] for x, y, z in L if b[x] != "." and b[x] == b[y] == b[z]), None)
@test("Win when you can")
def _(): assert_equal([best_move("XX.OO....", "X"), best_move("XX.OO....", "O")], [2, 5])
@test("Block when you must")
def _(): assert_equal(best_move("X...O.X..", "O"), 3)
@test("Never loses as X")
def _():
    def play(b):
        i = best_move(b, "X"); assert_equal(b[i], ".", "This field is taken."); b = b[:i] + "X" + b[i + 1:]
        if won(b) or "." not in b: return
        for j in range(9):
            if b[j] == ".":
                c = b[:j] + "O" + b[j + 1:]
                assert_true(won(c) != "O", f"You lost: {c}")
                if "." in c: play(c)
    play("." * 9)
@test("Never loses as O")
def _():
    seen = set()
    def play(b):
        for j in range(9):
            if b[j] == ".":
                c = b[:j] + "X" + b[j + 1:]
                if c in seen: continue
                seen.add(c)
                assert_true(won(c) != "X", f"You lost: {c}")
                if "." in c:
                    i = best_move(c, "O"); d = c[:i] + "O" + c[i + 1:]
                    if not won(d): play(d)
    play("." * 9)
`
  }
});
