/*
 * The System Design final exam. It grows as chapters are added (40+ questions when the course is complete).
 */
window.FINAL_QUIZ = {
  title: 'Final exam',
  summary: 'Questions from every chapter, mixing ideas, scenarios and numbers. You need 70% to pass, and you can retake it as often as you like.',
  questions: [
    { q: 'What is a bottleneck?', options: ['The most expensive part', 'The first part to run out of capacity', 'The newest part', 'The part with the most code'], answer: 1, explain: 'It limits the whole system; fixing it moves the limit elsewhere.' },
    { q: 'A chat app has 10 million daily users sending 30 messages each. Roughly how many messages per second on average?', options: ['30', '300', '3,000', '30,000'], answer: 2, explain: '3 × 10⁸ per day ÷ 10⁵ seconds ≈ 3,000 per second.' },
    { q: 'Why keep servers around 50-70% busy at peak?', options: ['Waiting time explodes as utilisation nears 100%', 'Servers break at 71%', 'It is cheaper', 'To confuse attackers'], answer: 0, explain: 'Queueing delay grows like u ÷ (1 − u).' },
    { q: 'An API serves 1,000 requests per second, each taking 200 ms. How many are in flight on average?', options: ['5', '200', '1,000', '5,000'], answer: 1, explain: 'Little\'s law: 1,000 × 0.2 = 200.' },
    { q: 'Three parts in series are 99.9%, 99.9% and 99.99% available. The path is about…', options: ['99.99%', '99.9%', '99.79%', '97%'], answer: 2, explain: 'Multiply: ≈ 0.9979.' },
    { q: 'Which usually buys more nines most cheaply?', options: ['Faster recovery (automatic failover)', 'Never deploying', 'Bigger logos', 'Longer timeouts'], answer: 0, explain: 'Availability ≈ MTBF ÷ (MTBF + MTTR).' }
  ]
};
