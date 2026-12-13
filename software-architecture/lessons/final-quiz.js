/*
 * The Software Architecture final exam. It grows as chapters are added (40+ questions when the course is complete).
 */
window.FINAL_QUIZ = {
  title: 'Final exam',
  summary: 'Questions from every chapter so far, mixing ideas, scenarios and numbers. You need 70% to pass, and you can retake it as often as you like.',
  questions: [
    { q: 'Which decision is most clearly architectural?', options: ['Renaming a variable', 'Whether the system is one deployable program or many services', 'The colour of the login button', 'The order of fields on a form'], answer: 1, explain: 'It is expensive to change, affects everything and trades qualities.' },
    { q: 'The first law of software architecture is…', options: ['Never use databases', 'Everything is a trade-off', 'How matters more than why', 'Always pick microservices'], answer: 1, explain: 'Every choice gains something and costs something.' },
    { q: 'Why do architects record the WHY of decisions?', options: ['The code keeps the how, but the reasons and rejected options are easily lost', 'It is required by law', 'To slow down the team', 'Because diagrams are not allowed'], answer: 0, explain: 'The second law: why is more important than how.' },
    { q: 'An architect should mainly grow…', options: ['Depth in one framework', 'Breadth: many options and their trade-offs', 'Typing speed', 'Only management skills'], answer: 1, explain: 'Choosing well needs knowing the options exist.' },
    { q: '"Seat maps load within 1 second for 95% of visits during the release-day peak" is…', options: ['A functional requirement', 'A measurable quality attribute scenario', 'A constraint', 'An assumption'], answer: 1, explain: 'It has a situation, a response and a measure.' },
    { q: '"Must launch before the summer with the current team of six" is…', options: ['A quality attribute', 'A constraint', 'A feature', 'A principle'], answer: 1, explain: 'It is fixed and removes options.' },
    { q: 'In the course notation, a dashed pink arrow means…', options: ['A broken link', 'An asynchronous message: the sender does not wait', 'A slow call', 'A database replica'], answer: 1, explain: 'Solid arrows wait for an answer; dashed pink ones do not.' },
    { q: 'An email provider is called through a queue and a worker. It goes down for 20 minutes. Orders…', options: ['All fail', 'Keep working; emails wait in the queue', 'Are deleted', 'Go to the email provider directly'], answer: 1, explain: 'Asynchronous hand-off isolates the order flow from the email provider.' },
    { q: 'Which lens would you pick up first for "how many servers for the TV-show spike?"', options: ['Software architecture', 'System design', 'UX design', 'Project management'], answer: 1, explain: 'Capacity questions are system design.' },
    { q: 'Why keep services stateless even at small scale?', options: ['It is required by the cloud', 'It lets you add replicas behind a load balancer later without a rewrite', 'It makes code shorter', 'It removes the need for tests'], answer: 1, explain: 'A cheap decision that keeps a valuable option open.' },
    { q: 'Which three tests make something an architecture characteristic?', options: ['It is a feature, it is cheap, it is optional', 'It is not a feature, it shapes the structure, and it is critical to success', 'It is in the ISO list, it is new, it is popular', 'It is fast, secure and cheap'], answer: 1, explain: 'Non-domain, structural and critical.' },
    { q: 'In ISO/IEC 25010:2023, availability belongs to…', options: ['Reliability', 'Compatibility', 'Interaction capability', 'Flexibility'], answer: 0, explain: 'Reliability includes faultlessness, availability, fault tolerance and recoverability.' },
    { q: 'What does p99 = 900 ms tell you?', options: ['The average is 900 ms', '1% of requests take longer than 900 ms', 'All requests take 900 ms', '99% take longer than 900 ms'], answer: 1, explain: 'p99 is the boundary of the slowest 1%.' },
    { q: 'As a server approaches full capacity, its latency…', options: ['Grows evenly', 'Stays the same', 'Shoots up because requests queue', 'Drops'], answer: 2, explain: 'Queueing makes latency explode near capacity.' },
    { q: 'Three parts in a row, each 99.9% available, give about…', options: ['99.9%', '99.7%', '99.99%', '100%'], answer: 1, explain: '0.999³ ≈ 0.997.' },
    { q: 'Two independent servers at 99% each, where one is enough, give…', options: ['98%', '99%', '99.99%', '100%'], answer: 2, explain: '1 − 0.01 × 0.01 = 0.9999.' },
    { q: 'Adding API replicas did not fix slow lunchtime traffic. The menu database was full. A good fix is…', options: ['Even more API replicas', 'Caching menus so fewer requests reach the database', 'Removing the load balancer', 'Lowering the timeout'], answer: 1, explain: 'Fix the shared bottleneck; more API copies all wait on the same database.' },
    { q: 'According to DORA research, teams that deploy small changes often…', options: ['Break more things', 'Are both faster and more stable', 'Need more manual testing', 'Cannot roll back'], answer: 1, explain: 'Speed and stability go together.' },
    { q: '"Our rivals ship features every week; we take months" mostly points to…', options: ['Agility and deployability', 'Interoperability', 'Safety', 'Portability'], answer: 0, explain: 'Time to market.' },
    { q: 'A check that fails the build when the web layer imports the database layer is…', options: ['A unit test of a feature', 'A structural fitness function', 'A load test', 'A code style rule only'], answer: 1, explain: 'It protects an architecture rule automatically.' },
    { q: 'Caching product pages for 10 minutes mainly trades…', options: ['Speed for freshness', 'Security for usability', 'Cost for testability', 'Nothing'], answer: 0, explain: 'Pages are faster but prices may be stale.' },
    { q: 'How should you present a trade-off to a business owner?', options: ['In technical jargon', 'In business outcomes and money, with options and a recommendation', 'Only the chosen option', 'Without costs'], answer: 1, explain: 'Make the trade-off visible and honest.' }
  ]
};
