window.LESSONS.push({
  id: 'switch-console',
  title: 'Your first switch console',
  summary: 'Modes, show commands, saving, and naming the ports.',
  sections: [
    {
      heading: 'The levels',
      html: `
<p>Switches and routers of many makers are operated by typing. The commands in this course follow Cisco IOS, which many others resemble. The line in front of the cursor, the <b>prompt</b>, tells you where you are:</p>
<div class="tbl"><table><tr><th>Prompt</th><th>Mode</th><th>What you can do</th></tr><tr><td><code>SW1&gt;</code></td><td>User mode</td><td>Look a little</td></tr><tr><td><code>SW1#</code></td><td>Privileged mode, after <code>enable</code></td><td>Look at everything, save, restart</td></tr><tr><td><code>SW1(config)#</code></td><td>After <code>configure terminal</code></td><td>Settings for the whole device</td></tr><tr><td><code>SW1(config-if)#</code></td><td>After <code>interface g0/1</code></td><td>Settings for one port</td></tr></table></div>
<p><code>exit</code> takes you one level up, <code>end</code> takes you straight back to <code>SW1#</code>.</p>
`
    },
    {
      heading: 'Three helpers',
      html: `
<ul><li><b><code>?</code></b> shows what is possible here. <code>show ?</code> lists all show commands, <code>sh ip int?</code> continues a word.</li><li><b>Tab</b> completes a word.</li><li><b>Shortening</b> works as long as it is clear: <code>conf t</code>, <code>int g0/1</code>, <code>sh run</code>. <code>do</code> in front runs a show command from the configuration mode.</li></ul>
`
    },
    {
      heading: 'Changes work at once, but they are not saved',
      html: `
<p>There are two copies of the settings:</p>
<ul><li>the <b>running-config</b> in memory. Every line you type changes it, and it works immediately.</li><li>the <b>startup-config</b> on the flash memory. It is read when the device starts.</li></ul>
<p>So after a restart, everything that you didn't save is gone. Save with <code>copy running-config startup-config</code> or the short old form <code>write memory</code>. This is also your emergency exit: if a change went wrong and you haven't saved, a restart brings back the old state.</p>
`
    },
    {
      heading: 'Good habits',
      html: `
<ul><li><b>Give the switch a name.</b> <code>hostname SW-Office-1</code> prevents that you work on the wrong device.</li><li><b>Describe the ports.</b> <code>description Camera front door</code>.</li><li><b>Switch off unused ports</b> with <code>shutdown</code>. Nobody should be able to plug in just like that.</li><li><b>Look, change, look.</b> Run the same show command before and after.</li></ul>
`,
      examples: [
        { caption: 'A port with a description, and an unused group switched off', noRun: true, lang: 'text', code: `SW1# configure terminal
SW1(config)# interface g0/3
SW1(config-if)# description Camera front door
SW1(config-if)# exit
SW1(config)# interface range g0/6 - 8
SW1(config-if-range)# shutdown
SW1(config-if-range)# end
SW1# copy running-config startup-config` }
      ]
    }
  ],
  exercises: [
    {
      id: 'switch-console-1',
      title: 'Set up the new switch',
      instructions: `<p>The new switch is still called <code>Switch</code>. Do this:</p>
<ol><li>Name it <code>SW-Office</code>.</li><li>Describe port <code>g0/1</code> as <code>Anna</code> and port <code>g0/2</code> as <code>Ben</code>.</li><li>Switch off the ports <code>g0/5</code> to <code>g0/8</code>.</li><li>Save the settings.</li></ol>`,
      kind: 'net',
      net: `pc anna 18,50 ip=192.168.1.10/24
switch sw1 50,50
pc ben 82,50 ip=192.168.1.11/24
anna -- sw1:g0/1
ben -- sw1:g0/2`,
      open: 'sw1',
      h: 280,
      capture: false,
      user: true,
      goals: [
      { t: 'The switch is called SW-Office', f: function (n, h) { return (h.cfg('sw1').host === 'SW-Office'); } },
      { t: 'Port g0/1 is described as Anna', f: function (n, h) { return (h.port('sw1', 'g0/1').desc === 'Anna' || /description Anna/.test(h.show('sw1', 'show running-config interface g0/1'))); } },
      { t: 'Port g0/2 is described as Ben', f: function (n, h) { return (/description Ben/.test(h.show('sw1', 'show running-config interface g0/2'))); } },
      { t: 'The ports g0/5 to g0/8 are off', f: function (n, h) { return (['5', '6', '7', '8'].every((k) => /shutdown/.test(h.show('sw1', 'show running-config interface g0/' + k)))); } },
      { t: 'Anna still reaches Ben', f: function (n, h) { return (h.ping('anna', '192.168.1.11')); }, keep: true },
      { t: 'Everything is saved', f: function (n, h) { return (/hostname SW-Office/.test(h.show('sw1', 'show startup-config'))); } }
    ],
      hint: '<code>interface range g0/5 - 8</code> works on four ports at once.',
      solution: `@sw1
enable
configure terminal
hostname SW-Office
interface g0/1
description Anna
interface g0/2
description Ben
interface range g0/5 - 8
shutdown
end
copy running-config startup-config`
    },
    {
      id: 'switch-console-2',
      title: 'Lost after the storm',
      instructions: `<p>After a power cut, all port descriptions from last week are gone. The switch works normally otherwise. Why?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The switch is broken', why: 'Then more would be wrong.' },
      { text: 'The changes were never saved to the startup-config', why: 'They only lived in memory.' },
      { text: 'Descriptions are always lost at a restart', why: 'Not if they are saved.' },
      { text: 'Somebody has hacked the switch', why: 'The power cut explains it.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'Which prompt do you see while you change the settings of one port?', options: ['<code>SW1&gt;</code>', '<code>SW1#</code>', '<code>SW1(config)#</code>', '<code>SW1(config-if)#</code>'], answer: 3, explain: '<code>if</code> stands for interface.' },
    { q: 'You made a change and lost the connection to the switch. The change isn\'t saved. What is the simplest way back?', options: ['Reset it to factory settings', 'Restart the switch, so that it reads the startup-config', 'Buy a new one', 'Wait five minutes'], answer: 1, explain: 'The saved settings are still the old ones. Just take care that the restart itself hurts nobody.' },
    { q: 'What does <code>interface range g0/6 - 8</code> do?', options: ['It shows three ports', 'It joins three ports to one fast port', 'It lets you change three ports at the same time', 'It deletes three ports'], answer: 2, explain: 'Every following line applies to all ports in the range.' }
  ],
  project:
  {
    id: 'switch-console-p',
    title: 'A checklist for new switches',
    instructions: `<p>Write a checklist for Ben and Tom: what do you do with every new switch before it goes into the rack? At least seven points, each with the command or the place where it is done, and half a sentence why.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The checklist', placeholder: '1. ...', rows: 4 }],
    checklist: ['At least seven points', 'Commands where they fit', 'It ends with a check and with saving'],
    model: `<ol><li><b>Name</b>: <code>hostname SW-Workshop-1</code>. The name says where it stands.</li><li><b>Password</b> for the console and the privileged mode, from the password manager: <code>enable secret ...</code>.</li><li><b>Descriptions</b> on every used port: <code>description Printer workshop</code>.</li><li><b>Unused ports off</b>: <code>interface range g0/9 - 24</code>, <code>shutdown</code>. Nobody can plug in unnoticed.</li><li><b>Speed and duplex on automatic</b>, on both ends.</li><li><b>An address for management</b>, so that we can reach it later without a console cable.</li><li><b>Check</b>: <code>show interfaces status</code>. All expected ports are connected, with full duplex and 1,000 Mbit/s.</li><li><b>Save</b>: <code>copy running-config startup-config</code>.</li><li><b>Document</b>: serial number, place, date and a copy of the settings go into our folder.</li></ol>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
