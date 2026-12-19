/*
 * The Computer Fundamentals course's toy kit.
 *
 * Small, honest stand-ins for real hardware that learner code (and the widgets) can poke at.
 * The same kit is used in two places:
 *   - window.COURSE_PRELUDE: run before every code example and exercise, so learner code can use the global CF object.
 *   - window.CFKIT: the same object on the page, for the widgets.
 *
 * What CF holds:
 *   CF.OPS                       the toy machine's instruction set: { LOAD: 1, STORE: 2, ... }
 *   CF.assemble(source)          turn toy assembly into 100 memory cells (numbers 0..999): { memory, labels }
 *   CF.disassemble(word)         one memory cell back to text, for example 307 -> 'ADD 07'
 *   CF.machine(source, opts)     a fresh toy computer: { memory, pc, acc, ir, step(), run(), outputs, halted, trace }
 *   CF.run(source, opts)         assemble and run to the end: { outputs, acc, steps, memory, trace, halted }
 *                                opts: { inputs: [numbers], maxSteps: 1000 }
 *   CF.utf8(text)                the UTF-8 bytes of a string, as an array of numbers 0..255
 *   CF.pad(text, n, ch)          pad on the left, for example CF.pad('101', 8, '0') -> '00000101'
 */
(function () {
  function kit() {
    var CF = {};

    /* ---------- the toy stored-program computer ----------
     * 100 memory cells (addresses 00..99), each holding a number from 0 to 999.
     * Program and data share the same memory (the von Neumann idea).
     * A word is opcode × 100 + address. Registers: PC (program counter), IR (instruction register), ACC (accumulator).
     */
    var OPS = CF.OPS = { HALT: 0, LOAD: 1, STORE: 2, ADD: 3, SUB: 4, JUMP: 5, JZ: 6, JNEG: 7, IN: 8, OUT: 9 };
    var NAMES = ['HALT', 'LOAD', 'STORE', 'ADD', 'SUB', 'JUMP', 'JZ', 'JNEG', 'IN', 'OUT'];
    var NOARG = { HALT: 1, IN: 1, OUT: 1 };
    CF.describe = {
      HALT: 'stop the machine',
      LOAD: 'ACC = memory[address]',
      STORE: 'memory[address] = ACC',
      ADD: 'ACC = ACC + memory[address]',
      SUB: 'ACC = ACC - memory[address]',
      JUMP: 'PC = address',
      JZ: 'if ACC is 0, PC = address',
      JNEG: 'if ACC is negative, PC = address',
      IN: 'ACC = the next input number',
      OUT: 'send ACC to the output'
    };

    CF.assemble = function (source) {
      var lines = String(source).split('\n'), rows = [], labels = {};
      lines.forEach(function (raw, i) {
        var line = raw.replace(/(\/\/|;|#).*$/, '').trim();
        if (!line) return;
        var parts = line.split(/[\s,]+/), label = null;
        if (/:$/.test(parts[0])) { label = parts.shift().slice(0, -1); }
        else if (parts.length > 1 && !(parts[0].toUpperCase() in OPS) && parts[0].toUpperCase() !== 'DAT') { label = parts.shift(); }
        if (label) {
          if (labels[label] != null) throw new Error('Line ' + (i + 1) + ': the label "' + label + '" is used twice');
          labels[label] = rows.length;
        }
        if (!parts.length || !parts[0]) { rows.push({ op: 'DAT', arg: '0', line: i + 1 }); return; }
        rows.push({ op: parts[0].toUpperCase(), arg: parts[1], line: i + 1 });
      });
      if (rows.length > 100) throw new Error('The program needs ' + rows.length + ' cells, but memory has only 100');
      var memory = new Array(100).fill(0);
      rows.forEach(function (r, addr) {
        function val(a) {
          if (a == null) throw new Error('Line ' + r.line + ': ' + r.op + ' needs an address');
          if (/^-?\d+$/.test(a)) return +a;
          if (labels[a] == null) throw new Error('Line ' + r.line + ': unknown label "' + a + '"');
          return labels[a];
        }
        if (r.op === 'DAT') { var n = r.arg == null ? 0 : val(r.arg); if (n < -999 || n > 999) throw new Error('Line ' + r.line + ': a cell holds -999..999'); memory[addr] = n; return; }
        if (!(r.op in OPS)) throw new Error('Line ' + r.line + ': unknown instruction "' + r.op + '"');
        if (NOARG[r.op]) { memory[addr] = OPS[r.op] * 100; return; }
        var a = val(r.arg);
        if (a < 0 || a > 99) throw new Error('Line ' + r.line + ': addresses go from 0 to 99');
        memory[addr] = OPS[r.op] * 100 + a;
      });
      return { memory: memory, labels: labels, size: rows.length };
    };

    CF.disassemble = function (word) {
      if (word < 0 || word > 999) return 'DAT ' + word;
      var op = Math.floor(word / 100), a = word % 100, name = NAMES[op];
      if (NOARG[name]) return word % 100 === 0 ? name : 'DAT ' + word;
      return name + ' ' + (a < 10 ? '0' : '') + a;
    };

    CF.machine = function (source, opts) {
      opts = opts || {};
      var prog = Array.isArray(source) ? { memory: source.slice() } : CF.assemble(source);
      var inputs = (opts.inputs || []).slice();
      var m = { memory: prog.memory.slice(), pc: 0, acc: 0, ir: 0, outputs: [], halted: false, steps: 0, trace: [], labels: prog.labels || {} };
      function wrap(v) { if (v > 999) return v - 1999; if (v < -999) return v + 1999; return v; }   // a 3-digit register overflows
      m.step = function () {
        if (m.halted) return null;
        var at = m.pc;
        m.ir = m.memory[m.pc];                       // fetch
        m.pc = (m.pc + 1) % 100;
        var op = Math.floor(m.ir / 100), a = m.ir % 100, name = NAMES[op];   // decode
        if (m.ir < 0 || name == null) throw new Error('Cell ' + at + ' holds ' + m.ir + ', which is not an instruction');
        switch (name) {                               // execute
          case 'HALT': m.halted = true; break;
          case 'LOAD': m.acc = m.memory[a]; break;
          case 'STORE': m.memory[a] = m.acc; break;
          case 'ADD': m.acc = wrap(m.acc + m.memory[a]); break;
          case 'SUB': m.acc = wrap(m.acc - m.memory[a]); break;
          case 'JUMP': m.pc = a; break;
          case 'JZ': if (m.acc === 0) m.pc = a; break;
          case 'JNEG': if (m.acc < 0) m.pc = a; break;
          case 'IN': if (!inputs.length) throw new Error('IN at cell ' + at + ': no more input'); m.acc = inputs.shift(); break;
          case 'OUT': m.outputs.push(m.acc); break;
        }
        m.steps++;
        var t = { at: at, ir: m.ir, text: CF.disassemble(m.ir), acc: m.acc, pc: m.pc };
        m.trace.push(t);
        return t;
      };
      m.run = function (max) {
        max = max || opts.maxSteps || 1000;
        while (!m.halted) {
          if (m.steps >= max) throw new Error('Still running after ' + max + ' steps (an endless loop?)');
          m.step();
        }
        return m;
      };
      return m;
    };

    CF.run = function (source, opts) {
      var m = CF.machine(source, opts).run();
      return { outputs: m.outputs, acc: m.acc, steps: m.steps, memory: m.memory, trace: m.trace, halted: m.halted };
    };

    /* ---------- text and bytes ---------- */
    CF.utf8 = function (text) {
      var out = [];
      for (var i = 0; i < text.length; i++) {
        var c = text.codePointAt(i);
        if (c > 0xffff) i++;
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
        else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
        else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
      return out;
    };
    CF.pad = function (text, n, ch) { text = String(text); while (text.length < n) text = (ch || '0') + text; return text; };

    return CF;
  }

  window.COURSE_PRELUDE = 'const CF = (' + kit.toString() + ')();';
  window.CFKIT = kit();
})();
