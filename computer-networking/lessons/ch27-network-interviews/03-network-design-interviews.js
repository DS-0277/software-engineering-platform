window.LESSONS.push({
  id: 'network-design-interviews',
  title: 'Design interviews',
  summary: 'A blank whiteboard and 45 minutes: an office, a data centre, a service for the whole world.',
  sections: [
    {
      heading: 'What is being tested here',
      html: `
<p>"Design a network for an office with 300 people." There is no correct solution. What is being rated: do you ask questions, do you make decisions, do you know their price, and can you still find the main road after half an hour?</p>
<p>The most frequent mistake: people draw 25 boxes at once. Begin with the <b>people</b> instead. Who works here, with what, and what must never happen?</p>
`
    },
    {
      heading: 'Ask first',
      html: `
<ol><li>How many people and devices, today and in three years?</li><li>What must never fail, and how long may the rest be down?</li><li>What already exists, and what has to stay?</li><li>Who runs it? Two people can't look after ten kinds of devices.</li><li>What may it cost? "I don't know" is a good reason to offer two versions.</li></ol>
`
    },
    {
      heading: 'Arithmetic on the whiteboard',
      html: `
<p>A rough number decides more than the name of a product:</p>
`,
      examples: [
        { caption: 'Is one line of 1 Gbit/s enough for 300 people?', noRun: true, lang: 'text', code: `300 people, a third of them online at the same moment  = 100
video call: 3 Mbit/s each, half of them                = 150 Mbit/s
everything else: 1 Mbit/s each                         = 100 Mbit/s
reserve for updates, factor 2                          = 500 Mbit/s
Answer: yes, 1 Gbit/s is enough. A second line isn't needed for
the speed, but for the day when the first one is cut.` }
      ],
      tip: 'Towards the end, name the weakest point of your design yourself. The interviewer has long seen it. Now they know that you have, too.'
    }
  ],
  exercises: [
    {
      id: 'network-design-interviews-1',
      title: 'The 45 minutes',
      instructions: `<p>Bring the parts of the conversation into the order that works best.</p>`,
      kind: 'scenario',
      type: 'order',
      items: ['Ask about people, goals and what must never happen', 'Do rough calculations: devices, addresses, bandwidth', 'Draw the main road, from the user to the service', 'Go into detail in two places', 'Play through what happens when something fails', 'Sum up: three decisions, the weakest point, the next step']
    },
    {
      id: 'network-design-interviews-2',
      title: 'Good reasons and bad reasons',
      instructions: `<p>Somebody is justifying their design. Which reasons carry weight?</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Carries weight', 'Carries no weight'],
      items: [
      { text: '"Two core switches, because the office may be down for 10 minutes a year at most."', bucket: 'Carries weight', why: 'The number leads to the decision.' },
      { text: '"A /23 for the Wi-Fi: 300 people, two devices each, short leases."', bucket: 'Carries weight', why: '510 addresses, calculated.' },
      { text: '"Layer 3 between the switches, so that no loop takes down the whole house."', bucket: 'Carries weight', why: 'Names the danger.' },
      { text: '"That\'s how the big cloud companies do it."', bucket: 'Carries no weight', why: 'Are you one?' },
      { text: '"100 Gbit/s everywhere, so that it\'s enough."', bucket: 'Carries no weight', why: 'For 300 people with email?' },
      { text: '"BGP is more professional than OSPF."', bucket: 'Carries no weight', why: 'For two routers?' }
    ]
    }
  ],
  quiz: [
    { q: 'Somebody asks you: "Design a network for a shop." What do you do in the first five minutes?', options: ['Draw the firewall', 'Ask how many people, what must never fail, and who runs it', 'List all the products you know', 'Calculate the costs'], answer: 1, explain: 'The same task has different answers for 3 tills and for 3,000.' },
    { q: 'When is a second line to the internet justified?', options: ['Always', 'If the first one is slow', 'If an outage costs more than the second line', 'If the first one is a fibre'], answer: 2, explain: 'That is a calculation, not a matter of taste. A second line that runs through the same trench isn\'t one.' },
    { q: 'Why is one name of a product not a reason?', options: ['Because products have long names', 'Because it is advertising', 'Because it doesn\'t say which problem it solves, and what it costs', 'Because interviewers prefer open source'], answer: 2, explain: 'First the problem, then the kind of solution, at the very end the product.' }
  ],
  project:
  {
    id: 'network-design-interviews-p',
    title: 'Your design: the library',
    instructions: `<p>A city library with a main building (120 staff, 400 visitors at the same time in the Wi-Fi) and eight small branches (5 staff each). The catalogue runs in the cloud, but lending books must also work when the internet is down.</p>
<p>Take 45 minutes, a sheet of paper, and a clock.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three questions you would ask first', placeholder: 'And the answers that you assume', rows: 4 }, { label: 'Your numbers', placeholder: 'Devices, addresses, Mbit/s', rows: 4 }, { label: 'The main road, in one sentence per station', placeholder: 'From the visitor\'s phone to the catalogue', rows: 4 }, { label: 'Two decisions with their price', placeholder: '"I choose … . The price is … ."', rows: 4 }, { label: 'What happens when the internet is down?', placeholder: 'In the main building, and in a branch', rows: 4 }, { label: 'The weakest point', placeholder: 'And what it would cost to remove it', rows: 4 }],
    checklist: ['Visitors and staff are separated, and I say where the rule stands', 'Every branch has its own address range that can be summarised', 'There is a second way to the outside, or a reason why not'],
    model: `<p><b>Questions:</b> What does "lending" need? (Assumed: a small database.) How long may a branch be offline? (One day.) Who looks after it? (Two people in the main building.)</p>
<p><b>Numbers:</b> 400 visitors with 1.5 devices = 600 addresses, so a /22 for the Wi-Fi with leases of an hour. 200 visitors active at 2 Mbit/s = 400 Mbit/s. A line of 1 Gbit/s for the main building, 100 Mbit/s for each branch.</p>
<p><b>Main road:</b> Phone, access point, visitors' VLAN, firewall, internet. Staff: VLAN of their own, firewall, tunnel to the cloud.</p>
<p><b>Decisions:</b> SD-WAN from the branches directly to the cloud. The price: a licence for each branch. In return, no detour through the main building. A copy of the lending database on a small computer in each branch. The price: it has to be compared every night.</p>
<p><b>Internet down:</b> The main building switches to a second provider within a few seconds. A branch works with its copy and uses a mobile router for the comparison.</p>
<p><b>Weakest point:</b> One firewall in the main building. A second one costs about as much again. I would propose it as soon as the budget is clear.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
