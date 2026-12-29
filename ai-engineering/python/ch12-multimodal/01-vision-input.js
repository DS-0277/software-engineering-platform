/* Python version of lessons/ch12-multimodal/01-vision-input.js: the code, and the words that differ. */
window.PY_LESSON('vision-input', {
  examples: [
    py`
import math

# A typical tiling scheme (numbers are illustrative; check your provider).
def image_tokens(width, height, max_side=2048, tile=512, per_tile=170, base=85):
    scale = min(1, max_side / max(width, height))
    w, h = round(width * scale), round(height * scale)
    tiles = math.ceil(w / tile) * math.ceil(h / tile)
    return {"size": f"{w}x{h}", "tiles": tiles, "tokens": base + tiles * per_tile}

print("phone photo  ", image_tokens(4032, 3024))
print("cropped area ", image_tokens(900, 700))
print("thumbnail    ", image_tokens(512, 384))
`
  ],
  tasks: {
    'vis-check': {
      instructions: `<p>A vision model returns a damage report for a customer photo. Write <code>check_damage(report, order)</code>. <code>report</code> is <code>{"item": ..., "damage": ..., "severity": ..., "whole_item_visible": ..., "unclear_reason": ...}</code>; <code>order</code> is <code>{"item": ..., "value": ...}</code>. Return <code>{"action": ..., "problems": ...}</code>:</p>
          <ul>
            <li><code>problems</code> lists, in this order: <code>"bad damage"</code> if damage is not one of none, scratch, dent, crack, stain, unclear; <code>"bad severity"</code> if damage is not none/unclear and severity is not an integer 1–3; <code>"item mismatch"</code> if <code>report.item</code> differs from <code>order.item</code> (case-insensitive).</li>
            <li><code>action</code>: <code>"invalid"</code> if there are problems; else <code>"ask for photo"</code> if damage is unclear or the whole item is not visible; else <code>"no claim"</code> if damage is none; else <code>"review"</code> if severity is 3 or order value is over 300; else <code>"auto claim"</code>.</li>
          </ul>`,
      hint: "Collect problems first; then decide the action in order. report.get(\"severity\") is safe when the key is missing.",
      starter: py`
KINDS = ["none", "scratch", "dent", "crack", "stain", "unclear"]

def check_damage(report, order):
    pass
`,
      solution: py`
KINDS = ["none", "scratch", "dent", "crack", "stain", "unclear"]

def check_damage(report, order):
    problems = []
    damage, severity = report.get("damage"), report.get("severity")
    if damage not in KINDS:
        problems.append("bad damage")
    elif damage not in ("none", "unclear") and severity not in (1, 2, 3):
        problems.append("bad severity")
    if report.get("item", "").lower() != order["item"].lower():
        problems.append("item mismatch")

    if problems:
        action = "invalid"
    elif damage == "unclear" or not report.get("whole_item_visible"):
        action = "ask for photo"
    elif damage == "none":
        action = "no claim"
    elif severity == 3 or order["value"] > 300:
        action = "review"
    else:
        action = "auto claim"
    return {"action": action, "problems": problems}
`,
      demo: py`
report = {"item": "Table", "damage": "scratch", "severity": 1, "whole_item_visible": True}
print(check_damage(report, {"item": "table", "value": 249}))
`,
      tests: py`
table = {"item": "table", "value": 249}
def report(item="table", damage="none", visible=True, **more): return {"item": item, "damage": damage, "whole_item_visible": visible, **more}
@test("auto claim")
def _(): assert_equal(check_damage(report("Table", "scratch", severity=1), table), {"action": "auto claim", "problems": []})
@test("severe goes to review")
def _(): assert_equal(check_damage(report(damage="crack", severity=3), table)["action"], "review")
@test("expensive goes to review")
def _(): assert_equal(check_damage(report("sofa", "stain", severity=1), {"item": "sofa", "value": 899})["action"], "review")
@test("unclear asks for a photo")
def _(): assert_equal(check_damage(report(damage="unclear"), table)["action"], "ask for photo")
@test("partial view asks for a photo")
def _(): assert_equal(check_damage(report(damage="dent", severity=2, visible=False), table)["action"], "ask for photo")
@test("problems listed in order")
def _(): assert_equal(check_damage(report("chair", "dent", severity=5), table), {"action": "invalid", "problems": ["bad severity", "item mismatch"]})
@test("unknown damage")
def _(): assert_equal(check_damage(report(damage="melted"), table)["problems"], ["bad damage"])
@test("no damage, no claim")
def _(): assert_equal(check_damage(report(), table)["action"], "no claim")
`
    },
    'vis-project': {
      instructions: `<p>Before sending a photo, a pipeline decides how to send it. Write <code>prepare_image(image, task, budget)</code>. <code>image</code> is <code>{"width": ..., "height": ..., "exif": {...}}</code> (<code>exif</code> may be missing), <code>task</code> is <code>"classify"</code>, <code>"read-text"</code> or <code>"inspect-damage"</code>, and <code>budget</code> is the maximum image tokens allowed.</p>
<ul>
<li>Start from a maximum long side per task: classify 512, inspect-damage 1,536, read-text 2,048. Scale down (never up) so the long side is at most that.</li>
<li>Tokens are <code>85 + tiles × 170</code> with 512 px tiles (round the scaled width and height first).</li>
<li>While tokens exceed <code>budget</code> and the maximum long side is above 512, reduce it by 512 and rescale.</li>
<li>Remove the EXIF keys <code>GPSLatitude</code>, <code>GPSLongitude</code>, <code>SerialNumber</code>, keeping the rest.</li>
</ul>
<p>Return <code>{"width": ..., "height": ..., "tokens": ..., "within_budget": ..., "exif": ...}</code>.</p>`,
      hint: "Write a helper that computes size and tokens for a given maximum side.",
      starter: py`
import math

START = {"classify": 512, "inspect-damage": 1536, "read-text": 2048}
PRIVATE = {"GPSLatitude", "GPSLongitude", "SerialNumber"}

def prepare_image(image, task, budget):
    pass
`,
      solution: py`
import math

START = {"classify": 512, "inspect-damage": 1536, "read-text": 2048}
PRIVATE = {"GPSLatitude", "GPSLongitude", "SerialNumber"}

def prepare_image(image, task, budget):
    def at(max_side):
        scale = min(1, max_side / max(image["width"], image["height"]))
        w, h = round(image["width"] * scale), round(image["height"] * scale)
        return w, h, 85 + math.ceil(w / 512) * math.ceil(h / 512) * 170

    side = START[task]
    width, height, tokens = at(side)
    while tokens > budget and side > 512:
        side -= 512
        width, height, tokens = at(side)

    exif = {key: value for key, value in image.get("exif", {}).items() if key not in PRIVATE}
    return {"width": width, "height": height, "tokens": tokens, "within_budget": tokens <= budget, "exif": exif}
`,
      tests: py`
photo = {"width": 4032, "height": 3024, "exif": {"GPSLatitude": 53.27, "GPSLongitude": -9.05, "Orientation": 1, "SerialNumber": "X1"}}
@test("classify is small")
def _(): assert_equal(prepare_image(photo, "classify", 1000), {"width": 512, "height": 384, "tokens": 255, "within_budget": True, "exif": {"Orientation": 1}})
@test("read text uses full size")
def _(): assert_equal(prepare_image(photo, "read-text", 5000)["tokens"], 2125)
@test("budget forces a smaller size")
def _(): assert_equal(prepare_image(photo, "read-text", 1000), {"width": 1024, "height": 768, "tokens": 765, "within_budget": True, "exif": {"Orientation": 1}})
@test("never scales up")
def _(): r = prepare_image({"width": 300, "height": 200}, "read-text", 500); assert_equal([r["width"], r["tokens"], r["exif"]], [300, 255, {}])
@test("budget impossible")
def _(): assert_equal(prepare_image(photo, "inspect-damage", 100)["within_budget"], False)
`
    }
  }
});
