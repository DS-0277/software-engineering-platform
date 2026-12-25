window.LESSONS.push({
  id: 'primes-and-divisors',
  title: 'Divisors and Primes',
  summary: 'Cross out all multiples, and only the primes are left.',
  sections: [
    {
      heading: 'What divides a number?',
      html: `
        <p>Divisors come in pairs: 36 = 2 · 18 = 3 · 12 = 4 · 9 = 6 · 6. In each pair one number is <b>not bigger than the root</b>. So you only need to look up to <code>√n</code>. For a million that is 1000 looks instead of a million.</p>
        <p>A <b>prime</b> has exactly two divisors: 1 and itself. 1 is not a prime.</p>`,
      examples: [
        { code: py`
def divisors(n):
    small, big, d = [], [], 1
    while d * d <= n:
        if n % d == 0:
            small.append(d)
            if d != n // d:
                big.append(n // d)
        d += 1
    return small + big[::-1]

def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))

print(divisors(36), is_prime(97), is_prime(91))
` }
      ]
    },
    {
      heading: 'All primes at once',
      html: `
        <p>Do you need <b>all</b> primes up to <code>n</code>? Then do not test one after the other. More than 2000 years ago Eratosthenes had a better idea, the <b>sieve</b>:</p>
        <ol><li>Write down all numbers from 2.</li><li>The first number that is not crossed out is a prime. Cross out all its multiples.</li><li>Go on with the next one.</li></ol>
        <p>The sieve needs <code>O(n log log n)</code>. That is nearly the same as <code>O(n)</code>.</p>`,
      examples: [
        { code: py`
def primes_up_to(n):
    prime = [False, False] + [True] * (n - 1)
    p = 2
    while p * p <= n:                            # the root is enough
        if prime[p]:
            for m in range(p * p, n + 1, p):     # smaller multiples are already gone
                prime[m] = False
        p += 1
    return [i for i, yes in enumerate(prime) if yes]

print(primes_up_to(30), len(primes_up_to(200_000)))
` }
      ]
    },
    {
      heading: 'The greatest common divisor',
      html: `
        <p>Two ropes of 48 m and 36 m shall be cut into equal pieces, as long as possible. That is the <b>greatest common divisor</b>, short gcd. Euclid's rule is one of the oldest algorithms: replace the bigger number by the <b>remainder</b>, until one is 0.</p>
        <p><code>gcd(48, 36) → gcd(36, 12) → gcd(12, 0) = 12</code></p>
        <p>It takes only <code>O(log n)</code> steps. In Python it is <code>math.gcd</code>.</p>`,
      examples: [
        { code: py`
import math

def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

print(gcd(48, 36), math.gcd(48, 36), "least common multiple:", 48 * 36 // gcd(48, 36))
` }
      ]
    },
    {
      heading: 'Cost card',
      html: `
        <div class="cost-card"><div style="--cc:#146b66"><b>Time</b><ul><li>One test <code>O(√n)</code></li><li>Sieve <code>O(n log log n)</code></li><li>gcd <code>O(log n)</code></li></ul></div><div style="--cc:#5c3559"><b>Memory</b><ul><li>sieve <code>O(n)</code></li></ul></div><div style="--cc:#48691f"><b>Use it when</b><p>many questions about primes up to a few million</p></div><div style="--cc:#a83422"><b>Look elsewhere when</b><p>one very big number: there are special tests</p></div></div>`
    }
  ],
  exercises: [
    {
      id: 'primes-and-divisors-1',
      title: 'Prime parts',
      instructions: `<p>Write <code>prime_parts(n)</code>: the prime numbers that give <code>n</code> when multiplied, from small to big. <code>prime_parts(60)</code> is <code>[2, 2, 3, 5]</code>. It must be quick for <code>n</code> up to about 10¹².</p>`,
      starter: py`
def prime_parts(n):
    pass

print(prime_parts(60))
`,
      hint: 'Divide by 2 as often as you can, then by 3, and so on, while d * d <= n. What is left above 1 is a prime too.',
      solution: py`
def prime_parts(n):
    parts, d = [], 2
    while d * d <= n:
        while n % d == 0:
            parts.append(d)
            n //= d
        d += 1
    if n > 1:
        parts.append(n)
    return parts

print(prime_parts(60))
`,
      tests: py`
test('prime_parts(60) gives [2, 2, 3, 5]', lambda: assert_equal(prime_parts(60), [2, 2, 3, 5]))
test('prime_parts(97) gives [97]', lambda: assert_equal(prime_parts(97), [97]))
test('prime_parts(1) gives []', lambda: assert_equal(prime_parts(1), []))
test('prime_parts(2 ** 40) gives [2] * 40', lambda: assert_equal(prime_parts(2 ** 40), [2] * 40))
test('prime_parts(999983 * 3) gives [3, 999983]', lambda: assert_equal(prime_parts(999983 * 3), [3, 999983]))
`
    },
    {
      id: 'primes-and-divisors-2',
      title: 'Simplify a fraction',
      instructions: `<p>Write <code>simplify(top, bottom)</code>: the fraction in its shortest form, as a pair. <code>bottom</code> is never 0. The bottom of the answer is always positive.</p>`,
      starter: py`
def simplify(top, bottom):
    pass

print(simplify(36, 48))
`,
      hint: 'Divide both by the gcd. If the bottom is negative, turn both signs round.',
      solution: py`
import math

def simplify(top, bottom):
    g = math.gcd(top, bottom)
    if bottom < 0:
        g = -g
    return top // g, bottom // g

print(simplify(36, 48))
`,
      tests: py`
test('simplify(36, 48) gives (3, 4)', lambda: assert_equal(simplify(36, 48), (3, 4)))
test('simplify(5, -10) gives (-1, 2)', lambda: assert_equal(simplify(5, -10), (-1, 2)))
test('simplify(0, 7) gives (0, 1)', lambda: assert_equal(simplify(0, 7), (0, 1)))
test('simplify(-3, -9) gives (1, 3)', lambda: assert_equal(simplify(-3, -9), (1, 3)))
`
    }
  ],
  quiz: [
    { q: 'How far do you look to see if 10,007 is a prime?', options: ['Up to 10,006', 'Up to 5,003', 'Up to 100'], answer: 2, explain: '101 · 101 is already bigger than 10,007.' },
    { q: 'In the sieve, why does 5 start at 25?', options: ['10, 15 and 20 were already crossed out by 2 and 3', '5 is the third prime', 'It is a rule without a reason'], answer: 0, explain: 'Each smaller multiple has a smaller prime in it.' },
    { q: 'What is <code>gcd(20, 15)</code>?', options: ['60', '5', '1'], answer: 1, explain: '20 % 15 = 5, then 15 % 5 = 0.' }
  ],
  project: {
    id: 'primes-and-divisors-p',
    title: 'Number of divisors for everybody',
    instructions: `<p>Write <code>most_divisors(n)</code>: which number from 1 to <code>n</code> has the most divisors? If several have the same number, take the smallest. <code>n</code> can be 100,000, so do not test every number alone. Turn the sieve idea round: for each <code>d</code>, add 1 to all its multiples.</p>`,
    starter: py`
def most_divisors(n):
    pass

print(most_divisors(12))
`,
    hint: 'count = [0] * (n + 1). For d from 1 to n: for m in range(d, n + 1, d): count[m] += 1. That is n/1 + n/2 + n/3 + … steps, about n · log n.',
    solution: py`
def most_divisors(n):
    count = [0] * (n + 1)
    for d in range(1, n + 1):
        for m in range(d, n + 1, d):
            count[m] += 1
    return count.index(max(count))

print(most_divisors(12))
`,
    tests: py`
test('most_divisors(12) gives 12', lambda: assert_equal(most_divisors(12), 12))
test('most_divisors(1) gives 1', lambda: assert_equal(most_divisors(1), 1))
test('most_divisors(59) gives 48', lambda: assert_equal(most_divisors(59), 48))
test('most_divisors(1000) gives 840', lambda: assert_equal(most_divisors(1000), 840))
test('most_divisors(100000) gives 83160', lambda: assert_equal(most_divisors(100000), 83160))
`
  }
});
