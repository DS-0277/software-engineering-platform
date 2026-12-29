/* Python version of lessons/ch12-multimodal/03-voice-loops.js: the code, and the words that differ. */
window.PY_LESSON('voice-loops', {
  examples: [
    py`
# Fixed-silence end of turn on 20 ms frames of speech energy.
def turn_end(frames, threshold=0.3, silence_ms=600, frame_ms=20):
    spoke, quiet = False, 0
    for i, energy in enumerate(frames, start=1):
        if energy >= threshold:
            spoke, quiet = True, 0
        elif spoke:
            quiet += frame_ms
            if quiet >= silence_ms:
                return i * frame_ms
    return None

def pause(ms): return [0.05] * (ms // 20)
def talk(ms): return [0.8] * (ms // 20)

speech = talk(1200) + pause(400) + talk(800) + pause(1000)
print("600 ms rule ends at", turn_end(speech), "ms")
print("300 ms rule ends at", turn_end(speech, silence_ms=300), "ms (cuts the speaker off)")
`
  ],
  tasks: {
    'vce-speak': {
      instructions: `<p>Write <code>speakable(text)</code> that prepares a model reply for TTS:</p>
          <ol>
            <li>remove Markdown: <code>**bold**</code> and <code>*italic*</code> markers, leading <code>- </code> or <code>* </code> bullets and <code># </code> headings at the start of lines, and links <code>[label](url)</code> → <code>label</code>;</li>
            <li>replace order ids like <code>OL-1043</code> (two capital letters, hyphen, digits) with the letters and digits separated by spaces: <code>O L 1 0 4 3</code>;</li>
            <li>replace amounts like <code>£420</code> or <code>£19.99</code> with <code>420 pounds</code> or <code>19 pounds 99</code>;</li>
            <li>turn line breaks into <code>. </code> where the line does not already end with <code>.</code>, <code>!</code> or <code>?</code> (otherwise a space), and collapse repeated spaces. Trim the result.</li>
          </ol>`,
      hint: "Do the replacements in order with re.sub, then join lines. A replacement can be a function that receives the match.",
      starter: py`
import re

def speakable(text):
    pass
`,
      solution: py`
import re

def speakable(text):
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)                    # links
    text = re.sub(r"\*\*([^*]+)\*\*", r"\1", text)                          # bold
    text = re.sub(r"\*([^*]+)\*", r"\1", text)                              # italic
    text = re.sub(r"^\s*(?:[-*]|#+)\s+", "", text, flags=re.MULTILINE)      # bullets, headings
    text = re.sub(r"\b([A-Z]{2})-(\d+)\b", lambda m: " ".join(m[1] + m[2]), text)
    text = re.sub(r"£(\d+)(?:\.(\d{2}))?", lambda m: f"{m[1]} pounds" + (f" {m[2]}" if m[2] else ""), text)

    lines = [line.strip() for line in text.splitlines() if line.strip()]
    lines = [line if line.endswith((".", "!", "?")) else line + "." for line in lines[:-1]] + lines[-1:]
    return " ".join(" ".join(lines).split())
`,
      demo: py`
print(speakable("""**Good news!**
- Order OL-1043 ships today
- Refund of £19.99 is [approved](https://x.example)"""))
`,
      tests: py`
@test("full example")
def _(): assert_equal(speakable("**Good news!**\n- Order OL-1043 ships today\n- Refund of £19.99 is [approved](https://x.example)"), "Good news! Order O L 1 0 4 3 ships today. Refund of 19 pounds 99 is approved")
@test("whole pounds")
def _(): assert_equal(speakable("That is £420."), "That is 420 pounds.")
@test("headings and italics")
def _(): assert_equal(speakable("# Delivery\nIt arrives *Tuesday*"), "Delivery. It arrives Tuesday")
@test("plain text untouched")
def _(): assert_equal(speakable("Thanks for calling."), "Thanks for calling.")
`
    },
    'vce-project': {
      instructions: `<p>Simulate turn-taking over 20 ms audio frames. Write this function:</p>
<pre class="w-code">def turn_taking(frames, threshold=0.3, silence_ms=600, min_speech_ms=200, frame_ms=20,
                wait_words=(), transcript_at=lambda t: "")</pre>
<ul>
<li>A frame is speech if its value ≥ <code>threshold</code>. A turn starts after at least <code>min_speech_ms</code> of speech in a row (shorter bursts, like a cough, are ignored).</li>
<li>Once a turn has started, count silence. The turn ends when silence reaches <code>silence_ms</code>, <b>or double</b> that if the transcript so far (<code>transcript_at(time_ms)</code>, where time_ms is the end of the current frame) ends with one of <code>wait_words</code> (case-insensitive, ignoring trailing punctuation). Speech resets the silence count.</li>
<li>After a turn ends, the assistant speaks; any later run of at least <code>min_speech_ms</code> of speech is a <b>barge-in</b>, and starts a new turn.</li>
</ul>
<p>Return <code>{"turns": [{"start": ..., "end": ...}], "barge_ins": ...}</code>, in ms, where <code>start</code> is the time the first frame of the run began and <code>end</code> is the end of the frame where the turn ended. A turn still open at the end of the frames is not included.</p>`,
      hint: "Track the current speech run, whether a turn is open, and the silence so far.",
      starter: py`
def turn_taking(frames, threshold=0.3, silence_ms=600, min_speech_ms=200, frame_ms=20,
                wait_words=(), transcript_at=lambda t: ""):
    pass
`,
      solution: py`
def last_word(text):
    words = text.lower().rstrip(" .,!?;:").split()
    return words[-1] if words else ""

def turn_taking(frames, threshold=0.3, silence_ms=600, min_speech_ms=200, frame_ms=20,
                wait_words=(), transcript_at=lambda t: ""):
    waiting = {word.lower() for word in wait_words}
    turns, barge_ins = [], 0
    run = quiet = 0
    run_start, turn_start = 0, None          # turn_start is None while no turn is open

    for i, energy in enumerate(frames):
        end = (i + 1) * frame_ms
        if energy >= threshold:
            if run == 0:
                run_start = i * frame_ms
            run += frame_ms
            quiet = 0
            if turn_start is None and run >= min_speech_ms:
                turn_start = run_start
                barge_ins += bool(turns)
            continue

        run = 0
        if turn_start is None:
            continue
        quiet += frame_ms
        needed = silence_ms * 2 if last_word(transcript_at(end)) in waiting else silence_ms
        if quiet >= needed:
            turns.append({"start": turn_start, "end": end})
            turn_start, quiet = None, 0
    return {"turns": turns, "barge_ins": barge_ins}
`,
      tests: py`
def pause(ms): return [0] * (ms // 20)
def talk(ms): return [1] * (ms // 20)
@test("one turn")
def _(): assert_equal(turn_taking(talk(1000) + pause(800)), {"turns": [{"start": 0, "end": 1600}], "barge_ins": 0})
@test("a cough is ignored")
def _(): assert_equal(turn_taking(talk(100) + pause(1000))["turns"], [])
@test("pause shorter than the rule continues the turn")
def _(): assert_equal(turn_taking(talk(400) + pause(400) + talk(400) + pause(700))["turns"], [{"start": 0, "end": 1800}])
@test("barge-in counted")
def _(): assert_equal(turn_taking(talk(400) + pause(700) + talk(300) + pause(700)), {"turns": [{"start": 0, "end": 1000}, {"start": 1100, "end": 2000}], "barge_ins": 1})
@test("wait words double the silence")
def _():
    frames = talk(600) + pause(800) + talk(400) + pause(700)
    said = lambda t: "my order number is" if t <= 1400 else "my order number is OL 1043."
    assert_equal(turn_taking(frames, wait_words=["is"], transcript_at=said)["turns"], [{"start": 0, "end": 2400}])
`
    }
  }
});
