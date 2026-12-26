/* Consoles inside the lessons of chapter 5 (made by the course generator). */
(function () {
  'use strict';
  NETLAB.lab('tag-explorer', {
    net: `pc anna 8,18 ip=192.168.10.10/24
pc cleo 8,82 ip=192.168.20.13/24
switch sw1 34,50 host=SW1
switch sw2 66,50 host=SW2
pc ben 92,18 ip=192.168.10.11/24
pc dan 92,82 ip=192.168.20.14/24
anna -- sw1:g0/1
cleo -- sw1:g0/2
sw1:g0/8 -- sw2:g0/8
ben -- sw2:g0/1
dan -- sw2:g0/2
config sw1
 vlan 10
  name Office
 vlan 20
  name Workshop
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface g0/8
  switchport mode trunk
end
config sw2
 vlan 10
  name Office
 vlan 20
  name Workshop
 interface g0/1
  switchport mode access
  switchport access vlan 10
 interface g0/2
  switchport mode access
  switchport access vlan 20
 interface g0/8
  switchport mode trunk
end`,
    open: 'sw1',
    h: 260,
    cap: 'sw1',
    keep: true,
    play: `@anna
ping -c 1 192.168.10.11
@cleo
ping -c 1 192.168.20.14`,
    goals: [
      { t: 'Open a frame with a tag for VLAN 10', f: function (n, h) { return (h.opened('vlan.id == 10')); } },
      { t: 'Open a frame with a tag for VLAN 20', f: function (n, h) { return (h.opened('vlan.id == 20')); } },
      { t: 'See the trunk on the switch: <code>show interfaces trunk</code>', f: function (n, h) { return (h.ran('sw1', /show int\w* trunk/)); } }
    ],
    hint: 'Type <code>vlan.id == 10</code> into the filter field. The packet list also shows the frames on Anna\'s cable. Those have no tag.',
    solution: `@sw1
show interfaces trunk`
  });
})();
