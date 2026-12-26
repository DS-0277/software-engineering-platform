/*
 * playground.js: the "Network table" page: ready networks to play with, and an empty table.
 */
(function () {
  'use strict';
  const U = window.NETLAB, el = U.el, FREE = [];
  // U.free(name, one line about it, spec)
  U.free = (name, lead, spec) => FREE.push([name, lead, spec]); U.free.all = FREE;
  U.playground = function (page) {
    const box = el('div'), lead = el('p'), seg = el('div', { class: 'oc-tabs oc-pick', role: 'tablist' });
    const pick = (i) => { [...seg.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); }); box.innerHTML = ''; lead.textContent = FREE[i][1]; U.mount(box, FREE[i][2]); };
    FREE.forEach((f, i) => seg.appendChild(el('button', { type: 'button', class: 'oc-tab', role: 'tab', text: f[0], onclick: () => pick(i) })));
    page.appendChild(el('div', { class: 'eyebrow', text: 'Free practice' })); page.appendChild(el('h1', { text: 'Network table' })); page.appendChild(el('p', { class: 'lead', text: 'Your own table to build on. Nothing here is graded, and nothing here can break anything real.' }));
    page.appendChild(el('section', { class: 'card' }, [seg, lead, box])); pick(0);
  };
  const ADD = ['pc', 'laptop', 'server', 'switch', 'router', 'plain'];
  U.free('Empty table', 'Add devices, connect them with Cable, and give the computers addresses under Settings.', { h: 440, tools: { cable: true, add: ADD }, warm: 3000, open: 'pc1', net: 'pc pc1 12,40 ip=192.168.1.1/24\nswitch sw1 45,40 host=SW1\npc1 -- sw1:g0/1' });
  U.free('Office', 'Two departments on two switches, one router and a server.', { h: 420, tools: { cable: true, add: ADD }, open: 'sw1', net: 'pc anna 8,20 ip=10.0.10.10/24 gw=10.0.10.1\npc ben 8,80 ip=10.0.20.10/24 gw=10.0.20.1\nswitch sw1 32,50 host=SW1\nswitch sw2 60,50 host=SW2\nrouter r1 60,14 host=R1\nserver files 90,50 ip=10.0.30.10/24 gw=10.0.30.1\nanna -- sw1:g0/1\nben -- sw1:g0/2\nsw1:g0/8 -- sw2:g0/8\nsw2:g0/7 -- r1:g0/0\nfiles -- sw2:g0/1\nconfig sw1\n vlan 10\n  name SALES\n vlan 20\n  name OFFICE\n vlan 30\n  name SERVERS\n interface g0/1\n  switchport mode access\n  switchport access vlan 10\n interface g0/2\n  switchport mode access\n  switchport access vlan 20\n interface g0/8\n  switchport mode trunk\nend\nconfig sw2\n vlan 10,20,30\n interface g0/1\n  switchport mode access\n  switchport access vlan 30\n interface range g0/7 - 8\n  switchport mode trunk\nend\nconfig r1\n interface g0/0\n  no shutdown\n interface g0/0.10\n  encapsulation dot1q 10\n  ip address 10.0.10.1 255.255.255.0\n interface g0/0.20\n  encapsulation dot1q 20\n  ip address 10.0.20.1 255.255.255.0\n interface g0/0.30\n  encapsulation dot1q 30\n  ip address 10.0.30.1 255.255.255.0\nend' });
  U.free('Three sites', 'Three routers in a triangle that run OSPF. Cut a cable and see what happens.', { h: 420, tools: { cable: true, add: ADD }, open: 'r1', net: 'pc anna 6,22 ip=10.1.0.10/24 gw=10.1.0.1\npc ben 94,22 ip=10.2.0.10/24 gw=10.2.0.1\npc cleo 74,86 ip=10.3.0.10/24 gw=10.3.0.1\nrouter r1 28,22 host=R1\nrouter r2 72,22 host=R2\nrouter r3 50,86 host=R3\nanna -- r1:g0/2\nben -- r2:g0/2\ncleo -- r3:g0/2\nr1:g0/0 -- r2:g0/0 ms=5\nr1:g0/1 -- r3:g0/0 ms=8\nr2:g0/1 -- r3:g0/1 ms=8\n' + [[1, '10.0.12.1', '10.0.13.1'], [2, '10.0.12.2', '10.0.23.2'], [3, '10.0.13.3', '10.0.23.3']].map(([n, a, b]) => 'config r' + n + '\n interface g0/0\n  ip address ' + a + ' 255.255.255.0\n  no shutdown\n interface g0/1\n  ip address ' + b + ' 255.255.255.0\n  no shutdown\n interface g0/2\n  ip address 10.' + n + '.0.1 255.255.255.0\n  no shutdown\n router ospf 1\n  router-id ' + [n, n, n, n].join('.') + '\n  passive-interface g0/2\n  network 10.0.0.0 0.255.255.255 area 0\nend').join('\n') });
})();
