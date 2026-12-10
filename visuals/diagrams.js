/* Simple pictures: few shapes, big labels. */
(function () {
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;

  dg('run-flow', function () {
    return S(640, 170,
      B(10, 40, 170, 90, 'Your code', 'soft', 'console.log("Hi")') +
      A(185, 85, 235, 85) +
      B(240, 40, 170, 90, 'The browser', 'yellow', 'reads and runs it') +
      A(415, 85, 465, 85) +
      B(470, 40, 160, 90, 'The result', 'green', 'Hi'));
  });

  dg('var-box', function () {
    return S(640, 230,
      B(20, 30, 270, 110, 'score', 'soft', '25') + T(155, 175, 'let score = 25;', 'code') + T(155, 205, 'the value CAN change', 's') +
      B(350, 30, 270, 110, 'name', 'gray', '"Ada"') + T(485, 175, 'const name = "Ada";', 'code') + T(485, 205, 'the value is locked', 's'));
  });

  dg('float-sum', function () {
    return S(640, 170,
      B(10, 40, 140, 80, '0.1', 'soft') + T(170, 90, '+', 't') +
      B(190, 40, 140, 80, '0.2', 'soft') + T(350, 90, '=', 't') +
      B(370, 40, 260, 80, '0.30000000000000004', 'yellow') +
      T(320, 155, 'Computers store decimals as tiny fractions, so a speck of error sneaks in.', 's'));
  });

  dg('if-flow', function () {
    return S(640, 250,
      B(215, 10, 210, 70, 'age >= 18 ?', 'yellow') +
      A(260, 82, 130, 135, 'yes') + A(380, 82, 510, 135, 'no') +
      B(20, 140, 220, 80, 'Can vote', 'green') +
      B(400, 140, 220, 80, 'Too young', 'red'));
  });

  dg('obj-drawers', function () {
    return S(640, 250,
      '<rect class="b soft" x="170" y="10" width="300" height="230" rx="14"/>' +
      T(320, 42, 'user  (an object)', 't') +
      B(190, 62, 260, 50, 'name:  "Ada"', 'gray') +
      B(190, 122, 260, 50, 'age:  36', 'gray') +
      B(190, 182, 260, 46, 'admin:  true', 'gray') +
      T(75, 130, 'keys', 'l') + A(110, 140, 185, 100, '', true) +
      T(560, 130, 'values', 'l') + A(525, 140, 455, 100, '', true));
  });

  dg('callback-pass', function () {
    return S(640, 190,
      B(10, 50, 180, 90, 'sayHi', 'green', 'a function') +
      A(195, 95, 245, 95, 'passed in') +
      B(250, 50, 200, 90, 'repeat(3, …)', 'soft', 'takes a function') +
      A(455, 95, 505, 95, 'calls it') +
      B(510, 50, 120, 90, '3 times', 'yellow') +
      T(320, 175, 'A function can travel like any other value.', 's'));
  });

  dg('destructure-flow', function () {
    return S(640, 220,
      B(10, 40, 250, 130, 'user', 'soft', '{ name: "Ada", age: 36 }') +
      A(265, 80, 370, 55, '') + A(265, 135, 370, 150, '') +
      B(375, 25, 250, 60, 'name  =  "Ada"', 'green') +
      B(375, 125, 250, 60, 'age  =  36', 'green') +
      T(320, 205, 'const { name, age } = user;', 'code'));
  });

  dg('json-flow', function () {
    return S(640, 210,
      B(10, 40, 170, 90, 'Object', 'soft', '{ a: 1 }') +
      A(185, 70, 255, 70, 'stringify') +
      B(260, 40, 140, 90, 'Text', 'yellow', '"{\\"a\\":1}"') +
      A(405, 100, 475, 100, '') + A(475, 100, 405, 100, '') +
      B(480, 40, 150, 90, 'Object', 'soft', 'again!') +
      T(440, 70, 'parse', 'l') +
      T(320, 180, 'Text can be saved or sent. parse turns it back into an object.', 's'));
  });

  dg('proxy-middle', function () {
    return S(640, 180,
      B(10, 40, 170, 90, 'Your code', 'soft') +
      A(185, 85, 235, 85, '') +
      B(240, 30, 170, 110, 'Proxy', 'yellow', 'checks & logs') +
      A(415, 85, 465, 85, '') +
      B(470, 40, 160, 90, 'Object', 'green', 'the real data'));
  });

  dg('state-render', function () {
    return S(640, 250,
      B(20, 20, 250, 80, 'State', 'soft', 'the data (an array)') +
      A(275, 60, 365, 60, 'render()') +
      B(370, 20, 250, 80, 'The page', 'green', 'what you see') +
      A(495, 105, 495, 160, '') +
      B(370, 165, 250, 70, 'User clicks', 'yellow') +
      A(365, 200, 150, 200, 'update the data') +
      A(145, 165, 145, 105, ''));
  });

  dg('atomic-transfer', function () {
    return S(640, 250,
      B(10, 90, 160, 80, 'Account A', 'soft', '$100') +
      A(175, 130, 255, 130, '') +
      B(260, 20, 210, 70, '1. Check everything', 'yellow') +
      T(365, 118, '2. Take $30 from A', 't') +
      T(365, 148, '3. Add $30 to B', 't') +
      A(475, 130, 455, 130, '') +
      '<rect class="b green" x="260" y="100" width="210" height="75" rx="12" fill="none"/>' +
      B(480, 90, 150, 80, 'Account B', 'soft', '$50') +
      T(320, 215, 'All steps happen, or none do. Never half.', 's'));
  });

  dg('local-storage', function () {
    return S(640, 220,
      B(10, 50, 200, 100, 'Your page', 'soft', 'JavaScript') +
      A(215, 80, 415, 80, 'setItem("name", "Ada")') +
      A(415, 125, 215, 125, 'getItem("name")') +
      B(420, 50, 210, 100, 'localStorage', 'yellow', 'stays after closing') +
      T(320, 195, 'Saved text lives in the browser, even after a refresh.', 's'));
  });

  dg('private-wall', function () {
    return S(640, 250,
      '<rect class="b soft" x="10" y="20" width="300" height="210" rx="14"/>' +
      T(160, 52, 'class Account', 't') +
      B(40, 75, 240, 60, '#balance = 100', 'red') +
      B(40, 150, 240, 60, 'deposit(50)', 'green') +
      B(430, 75, 190, 60, 'outside code', 'gray') +
      A(425, 95, 315, 95, '', true) + T(372, 80, '✕', 'l') +
      A(425, 180, 285, 180, 'allowed'));
  });

  dg('class-tree', function () {
    return S(640, 250,
      B(210, 10, 220, 70, 'Animal', 'soft', 'eat()') +
      A(280, 85, 140, 150, '') + A(360, 85, 500, 150, '') +
      B(30, 155, 220, 80, 'Dog', 'green', 'inherits eat(), adds bark()') +
      B(390, 155, 220, 80, 'Cat', 'green', 'inherits eat(), adds meow()'));
  });

  dg('promise-chain', function () {
    return S(640, 200,
      B(5, 50, 130, 80, 'promise', 'yellow') + A(140, 90, 175, 90, '') +
      B(180, 50, 130, 80, '.then', 'soft', 'returns 2') + A(315, 90, 350, 90, '') +
      B(355, 50, 130, 80, '.then', 'soft', 'uses 2') + A(490, 90, 520, 90, '') +
      B(525, 50, 110, 80, '.catch', 'red', 'any error') +
      T(320, 175, 'Each step passes its result to the next. Errors skip to .catch.', 's'));
  });

  dg('try-flow', function () {
    return S(640, 280,
      B(215, 5, 210, 55, 'try { … }', 'soft') +
      A(260, 62, 120, 115, 'error!') + A(380, 62, 520, 115, 'no error') +
      B(20, 120, 200, 55, 'catch { … }', 'red') +
      B(420, 120, 200, 55, 'skip catch', 'gray') +
      A(120, 178, 250, 218, '') + A(520, 178, 390, 218, '') +
      B(215, 222, 210, 52, 'finally { … }', 'yellow'));
  });

  dg('modules-files', function () {
    return S(640, 220,
      B(10, 40, 220, 120, 'math.js', 'soft', 'export function add') +
      A(235, 100, 395, 100, 'import { add }') +
      B(400, 40, 230, 120, 'app.js', 'green', 'uses add()') +
      T(320, 200, 'Each file keeps its own things private until it exports them.', 's'));
  });

  dg('utc-world', function () {
    return S(640, 260,
      B(215, 10, 210, 70, 'One moment', 'yellow', 'stored as UTC') +
      A(260, 82, 100, 140, '') + A(320, 82, 320, 140, '') + A(380, 82, 540, 140, '') +
      B(10, 145, 180, 85, 'New York', 'soft', '9:00 AM') +
      B(225, 145, 180, 85, 'London', 'soft', '2:00 PM') +
      B(440, 145, 190, 85, 'Tokyo', 'soft', '11:00 PM'));
  });

})();
