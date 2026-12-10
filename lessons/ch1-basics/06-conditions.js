window.LESSONS.push({
  id: 'conditions',
  title: 'Conditions',
  summary: 'Teach your code to make decisions with if, else, and comparisons.',
  sections: [
    {
      heading: 'Making decisions with if',
      html: `
        <p>A <b>condition</b> is a question with a yes/no answer (<code>true</code> or <code>false</code>). With <code>if</code>, your code runs a block <b>only when the answer is true</b>.</p>
        <p>JavaScript checks from the top, and runs the <b>first</b> block whose condition is true. If none are true, the <code>else</code> block runs.</p>`,
      examples: [
        {
          caption: 'Change the temperature and run it again:',
          code: `const temperature = 28;

if (temperature > 30) {
  console.log("It's hot!");
} else if (temperature > 20) {
  console.log("Nice weather.");
} else {
  console.log("Bring a jacket.");
}`
        }
      ]
    },
    {
      heading: 'Comparing values',
      html: `
        <ul>
          <li><code>===</code> equal to</li>
          <li><code>!==</code> not equal to</li>
          <li><code>&gt;</code> bigger than, <code>&lt;</code> smaller than</li>
          <li><code>&gt;=</code> bigger or equal, <code>&lt;=</code> smaller or equal</li>
        </ul>
        <p>One equals sign <code>=</code> <b>stores</b> a value. Three equals signs <code>===</code> <b>compare</b> two values. Always use three.</p>`,
      examples: [
        {
          code: `console.log(5 === 5);     // true
console.log(5 === "5");   // false (a number is not the same as text)
console.log(10 >= 7);     // true
console.log("a" !== "b"); // true`
        }
      ],
      tip: 'Avoid the two-equals version (==). It quietly converts types and gives surprising answers.'
    },
    {
      heading: 'Combining conditions: and, or, not',
      html: `
        <ul>
          <li><code>&amp;&amp;</code> means <b>and</b>: both sides must be true.</li>
          <li><code>||</code> means <b>or</b>: at least one side must be true.</li>
          <li><code>!</code> means <b>not</b>: flips true to false (and false to true).</li>
        </ul>`,
      examples: [
        {
          code: `const age = 20;
const hasTicket = true;

if (age >= 18 && hasTicket) {
  console.log("You can enter.");
}

const day = "Sunday";
if (day === "Saturday" || day === "Sunday") {
  console.log("It's the weekend!");
}

console.log(!true);   // false`
        }
      ]
    },
    {
      heading: 'Two handy shortcuts',
      html: `
        <p>The <b>ternary</b> <code>condition ? valueIfTrue : valueIfFalse</code> is a one-line if/else.</p>
        <p><code>switch</code> is useful when you compare one value against many exact choices.</p>`,
      examples: [
        {
          code: `const isMember = true;
const price = isMember ? 5 : 10;
console.log(price);

const color = "green";
switch (color) {
  case "red":
    console.log("Stop");
    break;
  case "green":
    console.log("Go");
    break;
  default:
    console.log("Unknown color");
}`
        }
      ],
      tip: 'Falsy values act like false inside an if: false, 0, "" (empty text), null, undefined, and NaN. Everything else is truthy.'
    }
  ],
  exercises: [
    {
      id: 'cond-grade',
      title: 'Grade a test',
      instructions: `<p>Finish the function <code>getGrade(score)</code>. It should <b>return</b>:</p>
        <ul><li><code>"A"</code> for 90 or more</li><li><code>"B"</code> for 80 to 89</li><li><code>"C"</code> for 70 to 79</li><li><code>"F"</code> for anything lower</li></ul>
        <p class="note">Remember the function shape from Lesson 1.1? Lesson 2.1 explains functions fully. For now, just write your code between the curly braces <code>{ }</code>.</p>`,
      starter: `function getGrade(score) {
  // write your if / else if / else here

}`,
      hint: 'Check the biggest score first: if (score >= 90) { return "A"; } else if (score >= 80) { ... }',
      solution: `function getGrade(score) {
  if (score >= 90) {
    return "A";
  } else if (score >= 80) {
    return "B";
  } else if (score >= 70) {
    return "C";
  } else {
    return "F";
  }
}`,
      tests: `
        test('getGrade(95) is "A"', () => assertEqual(getGrade(95), 'A'));
        test('getGrade(90) is "A"', () => assertEqual(getGrade(90), 'A'));
        test('getGrade(85) is "B"', () => assertEqual(getGrade(85), 'B'));
        test('getGrade(80) is "B"', () => assertEqual(getGrade(80), 'B'));
        test('getGrade(72) is "C"', () => assertEqual(getGrade(72), 'C'));
        test('getGrade(12) is "F"', () => assertEqual(getGrade(12), 'F'));
      `
    },
    {
      id: 'cond-ride',
      title: 'Can they ride?',
      instructions: `<p>Finish <code>canRide(age, height)</code>. It should return <code>true</code> only if the person is <b>at least 8 years old AND at least 120 cm tall</b>. Otherwise return <code>false</code>.</p>`,
      starter: `function canRide(age, height) {
  // return true or false

}`,
      hint: 'Use && to require both: return age >= 8 && height >= 120;',
      solution: `function canRide(age, height) {
  return age >= 8 && height >= 120;
}`,
      tests: `
        test('canRide(10, 130) is true', () => assertEqual(canRide(10, 130), true));
        test('canRide(8, 120) is true', () => assertEqual(canRide(8, 120), true));
        test('canRide(7, 150) is false (too young)', () => assertEqual(canRide(7, 150), false));
        test('canRide(12, 100) is false (too short)', () => assertEqual(canRide(12, 100), false));
      `
    },
    {
      id: 'cond-weekend',
      title: 'Is it the weekend?',
      instructions: `<p>Finish <code>isWeekend(day)</code>. Return <code>true</code> if <code>day</code> is <code>"Saturday"</code> or <code>"Sunday"</code>, and <code>false</code> for any other day.</p>`,
      starter: `function isWeekend(day) {

}`,
      hint: 'Use || to allow either one: return day === "Saturday" || day === "Sunday";',
      solution: `function isWeekend(day) {
  return day === "Saturday" || day === "Sunday";
}`,
      tests: `
        test('isWeekend("Saturday") is true', () => assertEqual(isWeekend('Saturday'), true));
        test('isWeekend("Sunday") is true', () => assertEqual(isWeekend('Sunday'), true));
        test('isWeekend("Monday") is false', () => assertEqual(isWeekend('Monday'), false));
        test('isWeekend("Friday") is false', () => assertEqual(isWeekend('Friday'), false));
      `
    },
    {
      id: 'cond-ticket',
      title: 'Challenge: ticket prices',
      instructions: `<p>Finish <code>ticketPrice(age)</code>. Return the price in dollars:</p>
        <ul><li>Under 5 years old: <code>0</code> (free)</li><li>5 to 17: <code>8</code></li><li>18 to 64: <code>15</code></li><li>65 or older: <code>10</code></li></ul>`,
      starter: `function ticketPrice(age) {

}`,
      hint: 'Use if / else if / else, starting with: if (age < 5) { return 0; }',
      solution: `function ticketPrice(age) {
  if (age < 5) {
    return 0;
  } else if (age < 18) {
    return 8;
  } else if (age < 65) {
    return 15;
  } else {
    return 10;
  }
}`,
      tests: `
        test('ticketPrice(3) is 0', () => assertEqual(ticketPrice(3), 0));
        test('ticketPrice(5) is 8', () => assertEqual(ticketPrice(5), 8));
        test('ticketPrice(17) is 8', () => assertEqual(ticketPrice(17), 8));
        test('ticketPrice(18) is 15', () => assertEqual(ticketPrice(18), 15));
        test('ticketPrice(64) is 15', () => assertEqual(ticketPrice(64), 15));
        test('ticketPrice(65) is 10', () => assertEqual(ticketPrice(65), 10));
      `
    }
  ],
  mistakes: [
    'Writing <code>if (x = 5)</code> with one equals sign. That stores 5 instead of comparing. Use <code>===</code>.',
    'Putting a semicolon right after the if brackets: <code>if (x &gt; 3);</code> ends the if early.',
    'Checking in the wrong order. In an else-if chain, put the most specific (or biggest) check first.'
  ],
  recap: [
    '<code>if</code> / <code>else if</code> / <code>else</code> run the first block whose condition is true.',
    'Use <code>===</code> to compare. Combine conditions with <code>&amp;&amp;</code> (and), <code>||</code> (or), <code>!</code> (not).',
    'The ternary <code>cond ? a : b</code> is a one-line if/else. Falsy values: false, 0, "", null, undefined, NaN.'
  ],
  project: {
    id: 'conditions-project',
    title: 'Project: Rock, Paper, Scissors judge',
    instructions: `<p>Build the brain of a Rock, Paper, Scissors game. Write <code>judge(player1, player2)</code>. Each player is one of <code>"rock"</code>, <code>"paper"</code>, or <code>"scissors"</code>.</p>
      <ul><li>Rock beats scissors, scissors beats paper, paper beats rock.</li>
      <li>Return <code>"player1"</code> if the first player wins, <code>"player2"</code> if the second wins, or <code>"tie"</code>.</li></ul>
      <p>Then write <code>announce(player1, player2)</code> that returns a sentence: <code>"It's a tie!"</code>, <code>"Player 1 wins!"</code>, or <code>"Player 2 wins!"</code>. It should use your <code>judge</code> function.</p>`,
    starter: `function judge(player1, player2) {
  // return "player1", "player2", or "tie"
  
}

function announce(player1, player2) {
  // use judge() and return a sentence
  
}`,
    hint: 'Check for a tie first: if (player1 === player2) return "tie". Then check the three ways player1 can win with && and ||. Otherwise player2 wins.',
    solution: `function judge(player1, player2) {
  if (player1 === player2) return "tie";
  if (
    (player1 === "rock" && player2 === "scissors") ||
    (player1 === "scissors" && player2 === "paper") ||
    (player1 === "paper" && player2 === "rock")
  ) {
    return "player1";
  }
  return "player2";
}

function announce(player1, player2) {
  const result = judge(player1, player2);
  if (result === "tie") return "It's a tie!";
  if (result === "player1") return "Player 1 wins!";
  return "Player 2 wins!";
}`,
    tests: `
      const picks = ['rock', 'paper', 'scissors'];
      test('same picks are a tie', () => picks.forEach((p) => assertEqual(judge(p, p), 'tie', 'judge("' + p + '", "' + p + '")')));
      test('rock beats scissors', () => { assertEqual(judge('rock', 'scissors'), 'player1'); assertEqual(judge('scissors', 'rock'), 'player2'); });
      test('scissors beats paper', () => { assertEqual(judge('scissors', 'paper'), 'player1'); assertEqual(judge('paper', 'scissors'), 'player2'); });
      test('paper beats rock', () => { assertEqual(judge('paper', 'rock'), 'player1'); assertEqual(judge('rock', 'paper'), 'player2'); });
      test('announce a tie', () => assertEqual(announce('paper', 'paper'), "It's a tie!"));
      test('announce a Player 1 win', () => assertEqual(announce('rock', 'scissors'), 'Player 1 wins!'));
      test('announce a Player 2 win', () => assertEqual(announce('rock', 'paper'), 'Player 2 wins!'));
    `,
    stretch: [
      'Add <code>"lizard"</code> and <code>"spock"</code> to make Rock, Paper, Scissors, Lizard, Spock.',
      'Return <code>"invalid"</code> if either player picks something that is not allowed.'
    ]
  },
  quiz: [
    {
      q: 'Which operator checks that two values are equal <b>and</b> the same type?',
      options: ['=', '==', '===', '=>'],
      answer: 2,
      explain: '=== is the strict comparison. A single = stores a value instead.'
    },
    {
      q: 'Will this print anything? <code>if (true &amp;&amp; false) { console.log("hi"); }</code>',
      options: ['Yes, it prints hi', 'No, because && needs both sides to be true', 'It gives an error', 'Only on weekends'],
      answer: 1,
      explain: 'true && false is false, so the block is skipped.'
    },
    {
      q: 'What is <code>x</code> here? <code>const x = 5 &gt; 3 ? "yes" : "no";</code>',
      options: ['"yes"', '"no"', 'true', '5'],
      answer: 0,
      explain: '5 > 3 is true, so the ternary picks the first value: "yes".'
    },
    {
      q: 'Which of these is <b>falsy</b> (acts like false inside an if)?',
      options: ['"hello"', '1', '0', '"false"'],
      answer: 2,
      explain: '0 is falsy. Non-empty text (even the word "false") and other numbers are truthy.'
    }
  ]
});
