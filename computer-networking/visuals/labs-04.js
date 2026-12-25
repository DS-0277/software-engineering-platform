/* Consoles inside the lessons of chapter 4 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('frame-explorer', {
    net: `pc anna 14,50 ip=192.168.1.10/24 ip6=2001:db8:0:1::10/64
plain sw 50,50 label=Switch
pc ben 86,18 ip=192.168.1.11/24 ip6=2001:db8:0:1::11/64
printer prn 86,82 ip=192.168.1.30/24 label=Printer
anna -- sw
ben -- sw
prn -- sw`,
    open: 'anna',
    h: 220,
    cap: 'anna',
    keep: true,
    play: `@anna
ping -c 1 192.168.1.11
ping -6 -c 1 2001:db8:0:1::11`,
    goals: [
      { t: 'Open a frame that goes to everybody', f: function (n, h) { return (h.opened('eth.dst == ff:ff:ff:ff:ff:ff')); } },
      { t: 'Open a multicast frame, its destination starts with 33:33', f: function (n, h) { return (h.ui && h.ui.pick && /^33:33/.test(h.ui.pick.f.dst) || h.free()); } },
      { t: 'Open a frame for one computer only', f: function (n, h) { return (h.ui && h.ui.pick && !(parseInt(h.ui.pick.f.dst.slice(0, 2), 16) & 1) || h.free()); } }
    ],
    hint: 'Click the packets one after the other and look at the Ethernet box.',
    solution: `@wait 1`
  });

  NETLAB.lab('switch-console-tour', {
    net: `pc anna 14,24 ip=192.168.1.10/24
pc ben 14,76 ip=192.168.1.11/24
switch sw1 50,50 host=SW1
printer prn 86,50 ip=192.168.1.30/24 label=Printer
anna -- sw1:g0/1
ben -- sw1:g0/2
prn -- sw1:g0/5
config sw1
 interface g0/1
  description Anna
end`,
    open: 'sw1',
    h: 260,
    capture: false,
    user: true,
    goals: [
      { t: 'Go to privileged mode: <code>enable</code>', f: function (n, h) { return (h.ran('sw1', /^\s*en/)); } },
      { t: 'See all ports, one line each: <code>show interfaces status</code>', f: function (n, h) { return (h.ran('sw1', /^\s*(do )?sh\w* int\w* stat/)); } },
      { t: 'See the settings that work now: <code>show running-config</code>', f: function (n, h) { return (h.ran('sw1', /^\s*(do )?sh\w* run/)); } },
      { t: 'See everything about one port: <code>show interfaces g0/1</code>', f: function (n, h) { return (h.ran('sw1', /^\s*(do )?sh\w* int\w* g\S*\d/)); } },
      { t: 'Ask for help: <code>show ?</code>', f: function (n, h) { return (h.ran('sw1', /\?\s*$/) || h.free()); } },
      { t: 'Go to the configuration mode and back: <code>configure terminal</code>, then <code>end</code>', f: function (n, h) { return (h.ran('sw1', /^\s*conf/) && h.ran('sw1', /^\s*(end|exit)/)); } }
    ],
    solution: `@sw1
enable
show interfaces status
show running-config
show interfaces g0/1
configure terminal
end`
  });
})();
