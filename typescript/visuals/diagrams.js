/* TypeScript course pictures (SVG). Few shapes, big labels. Uses D from ../visuals/core.js */
(function () {
  'use strict';
  var B = D.box, A = D.arrow, T = D.text, S = D.svg;

  /* ---------- Chapter 1 ---------- */
  dg('ts-pipeline', function () {
    return S(780, 250,
      B(10, 60, 150, 100, 'app.ts', 'soft', 'code + types') + A(165, 110, 205, 110) +
      B(210, 60, 160, 100, 'Type checker', 'yellow', 'finds mistakes') + A(375, 110, 415, 110) +
      B(420, 60, 150, 100, 'Emitter', 'gray', 'erases types') + A(575, 110, 615, 110) +
      B(620, 60, 150, 100, 'app.js', 'green', 'runs anywhere') +
      A(290, 165, 290, 205, '', true) + T(290, 232, 'type errors', 'l') +
      T(495, 30, 'tsc does both of these steps', 's'));
  });

  dg('ts-array-tuple', function () {
    var out = T(190, 30, 'number[]  (an array)', 'l') + T(580, 30, '[string, number]  (a tuple)', 'l');
    [7, 2, 9, 4].forEach(function (v, i) { out += B(30 + i * 82, 50, 72, 64, String(v)) + T(66 + i * 82, 140, 'number', 's'); });
    out += T(190, 175, 'any length · every item the same type', 's');
    out += B(440, 50, 150, 64, '"Nova"', 'green') + T(515, 140, '[0] is a string', 's');
    out += B(600, 50, 110, 64, '1200', 'soft') + T(655, 140, '[1] a number', 's');
    out += T(580, 175, 'fixed length · a type per position', 's');
    return S(760, 200, out);
  });

  dg('ts-function-anatomy', function () {
    return S(780, 230,
      '<rect class="b soft" x="20" y="60" width="740" height="70" rx="14"/>' +
      T(390, 105, 'function area(width: number, height: number): number', 'code') +
      A(250, 190, 250, 136) + T(250, 215, 'parameter types: always write these', 's') +
      A(640, 30, 640, 58) + T(640, 22, 'return type: inferred, but good to write', 's') +
      T(390, 172, '(width: number, height: number) => number   is the function\'s TYPE', 'l'));
  });

  /* ---------- Chapter 2 ---------- */
  dg('ts-extends', function () {
    return S(760, 260,
      B(40, 20, 260, 70, 'Shape', 'soft', 'color: string') + B(460, 20, 260, 70, 'HasPosition', 'soft', 'x, y: number') +
      A(170, 95, 330, 160) + A(590, 95, 430, 160) +
      B(230, 160, 300, 80, 'Circle', 'green', 'color, x, y + radius') +
      T(380, 135, 'interface Circle extends Shape, HasPosition', 's'));
  });

  dg('ts-tagged-union', function () {
    var out = T(380, 30, 'type Shape = Circle | Square | Rect', 'code');
    [['circle', 'radius'], ['square', 'side'], ['rect', 'width, height']].forEach(function (m, i) {
      var x = 30 + i * 245;
      out += '<rect class="b" x="' + x + '" y="60" width="220" height="120" rx="12"/>';
      out += '<rect class="b yellow" x="' + (x + 14) + '" y="74" width="192" height="40" rx="8"/>';
      out += T(x + 110, 101, 'kind: "' + m[0] + '"', 'code');
      out += T(x + 110, 152, m[1], 's');
    });
    out += T(380, 220, 'The yellow tag is different in every member: checking it tells TypeScript which one you have.', 's');
    return S(760, 240, out);
  });

  /* ---------- Chapter 3 ---------- */
  dg('ts-class-two-things', function () {
    return S(760, 250,
      '<rect class="b soft" x="230" y="10" width="300" height="56" rx="12"/>' + T(380, 46, 'class Point { x; y; ... }', 'code') +
      A(330, 70, 180, 120) + A(430, 70, 580, 120) +
      B(30, 125, 300, 100, 'a VALUE', 'green', 'new Point(1, 2) creates objects') +
      B(430, 125, 300, 100, 'a TYPE', 'yellow', 'p: Point describes their shape') +
      T(380, 245, 'The same name lives in both worlds. Only the value exists at run time.', 's'));
  });

  dg('ts-di', function () {
    return S(780, 260,
      B(270, 20, 240, 70, 'SessionService', 'soft', 'needs a Clock and a Store') +
      A(330, 95, 170, 150, 'real app') + A(450, 95, 610, 150, 'in a test') +
      B(20, 155, 300, 80, 'SystemClock, SqlStore', 'gray', 'slow, real, side effects') +
      B(460, 155, 300, 80, 'fakeClock, fakeStore', 'green', 'fast, predictable') +
      T(390, 252, 'Both fit the same interfaces, so the service never knows the difference.', 's'));
  });

  dg('ts-static-instance', function () {
    return S(760, 230,
      B(250, 15, 260, 80, 'class Ticket', 'yellow', 'static nextNumber = 3') +
      A(300, 100, 120, 140) + A(380, 100, 380, 140) + A(460, 100, 640, 140) +
      B(20, 140, 200, 70, 'ticket a', 'soft', 'code: TK-1') + B(280, 140, 200, 70, 'ticket b', 'soft', 'code: TK-2') + B(540, 140, 200, 70, 'ticket c', 'soft', 'code: TK-3') +
      T(380, 228, 'One static value shared by the class; one code per object.', 's'));
  });

  /* ---------- Chapter 4 ---------- */
  dg('ts-generic-link', function () {
    return S(780, 250,
      T(390, 28, 'function first<T>(items: T[]): T', 'code') +
      B(20, 70, 200, 70, 'first(["a", "b"])', 'soft', 'argument: string[]') + A(225, 105, 285, 105) +
      B(290, 70, 200, 70, 'T = string', 'yellow', 'inferred from the call') + A(495, 105, 555, 105) +
      B(560, 70, 200, 70, 'returns string', 'green', 'the link is kept') +
      B(20, 160, 200, 60, 'first([1, 2])', 'soft', 'number[]') + A(225, 190, 285, 190) +
      B(290, 160, 200, 60, 'T = number', 'yellow') + A(495, 190, 555, 190) +
      B(560, 160, 200, 60, 'returns number', 'green'));
  });

  dg('ts-keyof-map', function () {
    return S(780, 260,
      B(20, 40, 230, 170, 'type User', 'soft', '') +
      T(135, 120, 'id: number', 'code') + T(135, 150, 'name: string', 'code') + T(135, 180, 'tags: string[]', 'code') +
      A(255, 90, 315, 70) + A(255, 170, 315, 190) +
      B(320, 30, 210, 80, 'keyof User', 'yellow', '"id" | "name" | "tags"') +
      B(320, 150, 210, 80, 'User["name"]', 'green', 'string') +
      A(535, 70, 575, 70) + B(580, 30, 180, 80, 'the keys', 'gray', 'a union of names') +
      A(535, 190, 575, 190) + B(580, 150, 180, 80, 'one property', 'gray', 'its type'));
  });

  /* ---------- Chapter 5 ---------- */
  dg('ts-conditional', function () {
    return S(780, 250,
      T(390, 28, 'T extends U ? X : Y', 'code') +
      B(20, 85, 170, 80, 'T', 'soft', 'the type to test') + A(195, 125, 265, 125) +
      '<polygon class="b yellow" points="390,60 510,125 390,190 270,125"/>' + T(390, 120, 'assignable', 'l') + T(390, 142, 'to U?', 'l') +
      A(510, 105, 590, 70, 'yes') + A(510, 145, 590, 180, 'no') +
      B(595, 35, 165, 70, 'X', 'green', 'true branch') + B(595, 145, 165, 70, 'Y', 'gray', 'false branch') +
      T(390, 232, 'For a union T, this runs once per member (distribution).', 's'));
  });

  dg('ts-three-ways', function () {
    return S(780, 270,
      T(130, 28, 'c: Config = …', 'code') + T(390, 28, '… satisfies Config', 'code') + T(650, 28, '… as Config', 'code') +
      B(30, 50, 200, 70, 'checked ✓', 'green', 'errors if it does not fit') +
      B(290, 50, 200, 70, 'checked ✓', 'green', 'errors if it does not fit') +
      B(550, 50, 200, 70, 'trusted ⚠', 'yellow', 'barely checked') +
      A(130, 125, 130, 160) + A(390, 125, 390, 160) + A(650, 125, 650, 160) +
      B(30, 165, 200, 70, 'type of c: Config', 'soft', 'details forgotten') +
      B(290, 165, 200, 70, 'its own exact type', 'soft', 'details kept') +
      B(550, 165, 200, 70, 'type: Config', 'soft', 'whatever you said') +
      T(390, 260, 'Prefer satisfies for config objects; keep as for the rare cases you really know better.', 's'));
  });

  /* ---------- Chapter 6 ---------- */
  dg('ts-promise-states', function () {
    return S(780, 230,
      B(20, 80, 170, 80, 'pending', 'yellow', 'Promise<User>') +
      A(195, 105, 290, 60) + A(195, 135, 290, 180) + T(235, 52, 'resolve', 's') + T(235, 200, 'reject', 's') +
      B(295, 20, 190, 80, 'fulfilled', 'green', 'value: User') + B(295, 140, 190, 80, 'rejected', 'gray', 'reason: unknown') +
      A(490, 60, 535, 60) + T(650, 55, 'await gives User', 'l') + T(650, 80, '.then(user => …)', 's') +
      A(490, 180, 535, 180) + T(650, 175, 'await throws', 'l') + T(650, 200, 'catch (e): e is unknown', 's'));
  });

  dg('ts-boundary', function () {
    return S(780, 250,
      '<rect class="b soft" x="300" y="20" width="460" height="210" rx="18"/>' + T(530, 48, 'your program: types can be trusted', 'l') +
      B(20, 40, 180, 50, 'fetch / API', 'gray') + B(20, 100, 180, 50, 'forms / input', 'gray') + B(20, 160, 180, 50, 'files / storage', 'gray') +
      A(205, 65, 255, 120) + A(205, 125, 255, 125) + A(205, 185, 255, 130) +
      B(260, 90, 150, 70, 'validate', 'yellow', 'schema.parse') + A(415, 125, 475, 125, 'typed') +
      B(480, 90, 250, 70, 'User, Order, …', 'green', 'no more checks needed') +
      T(110, 232, 'unknown data from outside', 's'));
  });

  /* ---------- Chapter 7 ---------- */
  dg('ts-dts', function () {
    return S(780, 240,
      B(20, 30, 220, 80, 'slugify.js', 'gray', 'the code that runs') +
      B(20, 130, 220, 80, 'slugify.d.ts', 'yellow', 'only the types') +
      A(245, 70, 330, 110) + A(245, 170, 330, 130) +
      B(335, 80, 190, 80, 'import { slugify }', 'soft', 'in your .ts file') +
      A(530, 100, 590, 70) + A(530, 140, 590, 170) + T(548, 68, 'runs', 's') + T(548, 178, 'checks', 's') +
      B(595, 30, 170, 70, 'JavaScript', 'green', 'from .js') + B(595, 140, 170, 70, 'type checker', 'green', 'from .d.ts'));
  });

  dg('ts-migration', function () {
    var steps = [['1', 'allowJs', 'mix JS and TS'], ['2', 'checkJs', 'JSDoc types'], ['3', 'rename', 'leaf files first'], ['4', 'edges', 'API, inputs'], ['5', 'strict', 'flag by flag']];
    var out = '';
    steps.forEach(function (st, i) {
      var x = 8 + i * 156;
      out += B(x, 60, 130, 90, st[0] + '. ' + st[1], i === 4 ? 'green' : 'soft', st[2]);
      if (i < 4) out += A(x + 133, 105, x + 153, 105);
    });
    out += T(390, 30, 'A gradual migration: every step ships and keeps working', 'l');
    out += T(390, 190, 'tsc --noEmit runs in CI from step 1, so no new errors sneak in', 's');
    return S(780, 210, out);
  });

  /* ---------- Chapter 8 ---------- */
  dg('ts-api-client', function () {
    return S(780, 270,
      B(20, 15, 250, 70, 'type Api', 'yellow', 'route → params, body, response') +
      A(145, 90, 145, 125) +
      B(20, 130, 250, 70, 'request(route, opts)', 'soft', 'checked at compile time') +
      A(275, 165, 300, 165) + B(305, 130, 130, 70, 'fetch', 'gray', 'the network') +
      A(440, 165, 465, 165) + B(470, 130, 140, 70, 'validate', 'yellow', 'schema.parse') +
      A(615, 150, 645, 105) + A(615, 180, 645, 220) +
      B(650, 70, 120, 50, 'ok: value', 'green') + B(650, 200, 120, 50, 'ok: false', 'gray') +
      T(330, 250, 'network, HTTP and validation problems all become one typed ApiError', 's'));
  });
})();
