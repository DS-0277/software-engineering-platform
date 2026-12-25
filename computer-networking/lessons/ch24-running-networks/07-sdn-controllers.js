window.LESSONS.push({
  id: 'sdn-controllers',
  title: 'Controllers and SDN',
  summary: 'A signal tower for the whole railway: who thinks, who carries, and who speaks to whom.',
  sections: [
    {
      heading: 'Every station thinks for itself',
      html: `
<p>In a classic network, every router works out by itself where packets have to go. It asks its neighbours, makes a table, and moves packets. Two jobs in one box:</p>
<ul><li>The <b>control plane</b> thinks: OSPF, BGP, spanning tree, the making of tables.</li><li>The <b>data plane</b> carries: look it up in the table, out at the right port, millions of times a second, in special chips.</li></ul>
<p>A third one belongs to people: the <b>management plane</b>, with SSH, SNMP and the web page.</p>
<p>That has worked well for fifty years, and the internet runs like this. But nobody in it sees the whole. Try to say "the traffic of the shop should avoid the line over the harbour between eight and ten". You would have to turn screws at eleven places.</p>
`
    },
    {
      heading: 'One tower for all',
      html: `
<p><b>Software-defined networking (SDN)</b> moves the thinking to one place, the <b>controller</b>. It knows all the devices and lines, decides, and tells them what to do. The switches carry.</p>
`
    },
    {
      heading: 'North and south',
      html: `
<p>A controller has two sides, and drawings always show them in the same way:</p>
<ul><li><b>Southbound</b> (down): to the devices. OpenFlow, NETCONF, gNMI, or simply SSH.</li><li><b>Northbound</b> (up): to people and programs, nearly always a REST API. There you say *what* you want ("guests must not reach the tills"), not how each switch does it. This is called <b>intent</b>.</li></ul>
<p>In its pure form, with OpenFlow and very simple switches, SDN is found in research and in the networks of very large companies. What has caught on is a mixture:</p>
`,
      tip: 'In most of these, the devices keep their own tables if the controller is down. Packets continue to flow, but nobody can change anything. Before you buy, ask exactly this question: "What still works if the controller or the cloud is gone for a day?"'
    },
    {
      heading: 'What it changes for you',
      html: `
<ul><li>A new branch: plug in the box, it calls home, gets its settings. That's <b>zero-touch provisioning</b>.</li><li>A new rule: say it once, and it counts everywhere.</li><li>An error: one place where all the numbers come together.</li></ul>
<p>And what remains? Everything that you have learned. The controller builds VLANs, OSPF, BGP and VXLAN, only you don't type them any more. If something doesn't work, somebody has to understand what it has built.</p>
`
    }
  ],
  exercises: [
    {
      id: 'sdn-controllers-1',
      title: 'Which plane is at work?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Control plane', 'Data plane', 'Management plane'],
      items: [
      { text: 'Two routers agree on routes with OSPF', bucket: 'Control plane', why: 'Working out where things go is thinking.' },
      { text: 'Spanning tree blocks a port', bucket: 'Control plane', why: 'A decision, not transport.' },
      { text: 'A frame leaves through port 7', bucket: 'Data plane', why: 'Pure carrying.' },
      { text: 'The TTL goes down by one', bucket: 'Data plane', why: 'It happens to every packet, in the chip.' },
      { text: 'Tom logs in with SSH', bucket: 'Management plane', why: 'A person looks after the device.' },
      { text: 'The station asks counters with SNMP', bucket: 'Management plane', why: 'Looking after it, not carrying packets.' }
    ]
    },
    {
      id: 'sdn-controllers-2',
      title: 'An hour without the tower',
      instructions: `<p>The controller of an office network with cloud management can't be reached for an hour. What happens in most products?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'All switches stop at once', why: 'Then nobody would buy them.' },
      { text: 'Everything runs on with the last settings, but nothing can be changed or seen', why: 'That is why the switches keep their tables. Logins that need the cloud can fail, though.' },
      { text: 'Each switch begins to learn from its neighbours', why: 'They don\'t change their way of working because of an outage.' }
    ],
      answer: 1
    },
    {
      id: 'sdn-controllers-3',
      title: 'North or south?',
      instructions: `<p>What is a northbound interface?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The interface through which people and programs tell the controller what they want', why: 'Usually a REST API with JSON.' },
      { text: 'The port on the back of a switch', why: 'It is about programs, not cables.' },
      { text: 'The way from the controller to the switches', why: 'That is southbound.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does the data plane of a switch do?', options: ['It moves frames and packets according to finished tables', 'It talks to other switches about the best way', 'It gives people a web page', 'It stores the configuration'], answer: 0, explain: 'The control plane makes the tables, the data plane uses them.' },
    { q: 'What is the core idea of SDN?', options: ['Replacing all cables with Wi-Fi', 'Every device works out the ways alone', 'The decisions are made in one place, by software, and the devices carry them out', 'Software instead of hardware for moving packets'], answer: 2, explain: 'The controller sees the whole network. A single router only knows what its neighbours tell it.' },
    { q: 'A rule in an OpenFlow switch consists mainly of ...', options: ['a name and a password', 'a pattern (match), an action, a priority and counters', 'a source code in Python', 'a route and a metric'], answer: 1, explain: 'If no rule fits, the packet is dropped, or the controller is asked.' },
    { q: 'What is zero-touch provisioning?', options: ['Devices without any settings', 'Maintenance without gloves', 'A network without passwords', 'A new device fetches its settings by itself after it has been plugged in'], answer: 3, explain: 'Nobody with special knowledge has to travel there.' }
  ],
  project:
  {
    id: 'sdn-controllers-p',
    title: 'Tower or no tower?',
    instructions: `<p>A chain of bakeries has 60 shops, each with a router, a switch and two access points. At the moment, a technician drives there for each change. The company is considering a system with a controller in the cloud. Write one page for the boss.</p>
<ol><li>What would become easier? Give two examples from the everyday life of a bakery.</li><li>What happens to the tills if the internet fails? What if the maker of the cloud fails?</li><li>What does the company depend on afterwards, and what would it cost to leave?</li><li>What do you recommend, and how would you try it out first?</li></ol>`,
    kind: 'decision',
    prompts: [{ label: 'What becomes easier', placeholder: 'A new Wi-Fi password for all 60 shops ...', rows: 4 }, { label: 'When something fails', placeholder: 'If the internet is gone, then ...', rows: 4 }, { label: 'What we depend on', placeholder: 'Licences, one maker, ...', rows: 4 }, { label: 'My recommendation', placeholder: 'First in two shops, for ...', rows: 4 }],
    checklist: ['I told the boss what still works without the controller', 'I named a price that isn\'t on the invoice: dependence, licences, training', 'I suggested a trial with a small number of shops', 'A person without technical knowledge can understand the text'],
    model: `<p><b>What becomes easier.</b> Today, a new password for the Wi-Fi means 60 journeys. With the controller, it is one change in the evening. A new shop gets a box by post, somebody plugs it in, and it fetches its settings by itself.</p>
<p><b>When something fails.</b> If the internet in a shop fails, the devices there keep their last settings. Tills, printer and Wi-Fi in the shop still work with each other. Card payments need the internet and would stop, as they do today, so each shop should get a mobile backup. If the cloud of the maker fails, we can't change anything or see any numbers for that time. The shops go on selling.</p>
<p><b>What we depend on.</b> We pay a licence for each device each year. If we stop paying, the devices can no longer be managed, and with some makers they stop working. All devices are from one maker. Leaving means exchanging all the devices, so we should reckon with five years.</p>
<p><b>My recommendation.</b> Yes, but step by step. First two shops for three months. During that time, we pull out the internet cable once, on purpose, and write down what still works. Then we decide.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
