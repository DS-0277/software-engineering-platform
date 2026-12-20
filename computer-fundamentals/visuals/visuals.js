/*
 * Which picture or widget appears where in the Computer Fundamentals course.
 *   lesson: lesson id        after: the start of a section heading
 *   kind:   'widget' (interactive) or 'diagram' (a picture)
 */
(function () {
  function w(lesson, after, name, title, intro) { VIS.list.push({ lesson: lesson, after: after, kind: 'widget', name: name, title: title, intro: intro }); }

  // Chapter 1: How a Computer Works
  w('what-is-a-computer', 'Inside the box', 'pc-explode-3d', 'Pull a computer apart', 'Slide to separate the parts, then click one to see what it does.');
  w('ipos-cycle', 'Following one keypress', 'keypress-story', 'One keypress, from finger to screen', 'Step through the journey. Watch where the letter lives at each step.');
  w('ipos-cycle', 'Memory versus storage', 'ram-vs-storage', 'RAM, storage and the power cut', 'Type, save and cut the power. What survives?');
  w('von-neumann', 'The parts', 'von-neumann-story', 'The parts and the buses', 'Step through one ADD instruction travelling between the CPU and memory.');
  w('von-neumann', 'Meet the toy computer', 'toy-machine', 'The toy computer', 'Pick a program and press Next phase to watch fetch, decode and execute. You can edit the program and the inputs too.');
  w('history-of-computers', 'Personal computers to smartphones', 'history-timeline', 'Two hundred years of computing', 'Click a year, or step through with the arrows.');
  w('history-of-computers', "Moore's law and its limits", 'moore-3d', "Moore's law in 3D", 'Each bar is a real chip; the brown dot is what Moore\'s law predicts. Switch between scales.');
  w('layers-of-abstraction', 'The stack, bottom to top', 'abstraction-stack-3d', 'Clicking Save, layer by layer', 'Step down the stack, or click a layer, to see what "Save" looks like there.');
  // Chapter 2: Binary and Data
  w('bits-and-bytes', 'Counting in binary', 'byte-switches', 'Eight switches, one byte', 'Flip the switches. The same eight bits are read five different ways below.');
  w('number-systems', 'Decimal to binary and back', 'base-converter', 'Base converter', 'Type a number in any base and see the method, step by step.');
  w('number-systems', 'Hexadecimal', 'colour-cube-3d', 'The RGB colour cube', 'Every colour on a screen is a point in this cube: one byte each of red, green and blue. Move the sliders and watch the hex code.');
  w('data-units', '1,000 or 1,024?', 'drive-size', 'Where did my space go?', 'The same drive, counted two ways.');
  w('data-units', 'Bits for speed, bytes for size', 'download-timer', 'How long will it take?', 'Pick a file and a connection, then start the download.');
  w('text-encoding', 'UTF-8', 'utf8-inspector', 'UTF-8 inspector', 'Pick a sample or type anything. Each box is one character, with its code point and its bytes.');
  w('media-encoding', 'Images are grids of pixels', 'pixel-zoom', 'Pixels and bit depth', 'Zoom in, click a pixel, and slide the bit depth down.');
  w('media-encoding', 'Sound as samples', 'sampling-lab', 'The sampling lab', 'Change how often and how precisely the wave is measured. The orange line is what a computer would store.');
  w('negative-and-decimal-numbers', "Negative numbers: two's complement", 'number-wheel', 'The 4-bit number wheel', 'Step around the wheel and watch where it overflows. Switch between signed and unsigned.');
  w('negative-and-decimal-numbers', 'Why 0.1 + 0.2 is not 0.3', 'float-explorer', 'Inside a floating-point number', 'Pick a sample or type a number. See its 64 bits and the value that is really stored.');
})();
