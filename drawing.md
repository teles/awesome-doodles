# How to draw

The look: a friendly doodle made with one thick pen, then printed with two inks that did not line up. Simple, a little crooked, never sloppy.

## Choose the object

- **One object or character.** A main character with one prop is fine: a cat on a shelf, a mug with the sun behind it. A place with several things going on is not. A pair is fine when the pair is the idea.
- **It must be recognized by its outline alone**, at the size of a stamp. Draw the most typical view: a teapot from the side, a fish from the side, an owl from the front.
- **Turn an abstract idea into a thing.** "Take your time" is a snail. "Never forget" is an elephant with a bow. "Before 8 am" is a mug with the sun rising out of it.
- **At most one or two extras**, and only if they are recognized at once: steam, a drop, a few motion marks, a sparkle.
- No words, letters, logos or brand characters. Signs everyone knows, such as a check mark, a heart or a music note, are fine.

## The frame

200 wide and 160 tall, with 0,0 at the top left. The object is centered on 100,80 and takes about 70% of the frame: usually 110 to 130 tall, or 140 to 170 wide. Leave at least 5 free on every side, counting the thickness of the pen.

Two shortcuts act on the whole drawing: `"rotate": 35` turns it around the center, good for a guitar or a pencil that you draw upright, and `"move": [6, -4]` shifts it. Lines, fills and faces go together.

## The three shapes

They are drawn in order, so **fills go first**, then lines, then dots.

| type | what it is | color when you leave it out |
|---|---|---|
| `fill` | a flat area of color, no outline | 2, the main fill |
| `line` | the pen, 5.5 thick. Use `"width": 4.5` for small details such as mouths | 1, the ink |
| `dot` | a solid circle with `cx`, `cy`, `r`. Eyes have `r` 4 | 1, the ink |

`"color"` can be 1 (ink), 2 (fill) or 3 (fill2). Color 3 is for one second area, such as a leaf or a scarf. Many doodles do not need it.

**Paths** take only capital `M`, `L`, `C` and `Z`, with one space between numbers and at most one decimal: `M10 20C15 30 25 30 30 20L40 50Z`. Two pieces can share one path: `M60 40L70 45M60 60L70 55`.

## The print that slipped

This is the signature of the style. A fill repeats the outline it belongs to, **moved about 5 to the right and 5 down**. A sliver of background shows on the upper left, and a sliver of color sticks out on the lower right.

- Write `{ "type": "fill", "of": 2 }` and the fill copies shape 2 and slips by itself.
- When the fill covers something else than one outline, write its own `d` exactly over the lines and add `"slip": true`. Without it the fill stays where you wrote it, with no sliver.
- Fill the character, not the prop, even if the prop is larger. Leave ears, legs and handles without fill, or the drawing gets heavy.
- When things sit inside something, such as books on a shelf or peas in a pod, fill only one of the two: the one that tells the idea. In `gallery/book-house.json` the books have color and the house does not. Things that touch share one fill.
- A body in two parts takes one fill around both. Two fills leave a seam.
- Small solid details, such as teeth or a nose, are a fill with `"color": 1`. They stay in place: only areas of color slip.
- A label with a mark on it, such as a name badge, is that same solid fill with a `line` of `"color": 2` on top. Put the label with the other fills, after the one it sits on, and the mark with the lines. From `gallery/star-badge.json`:

  ```json
  { "type": "fill", "of": 3 },
  { "type": "fill", "color": 1, "d": "M75 90L123 87L125 112L77 115Z" },
  { "type": "line", "d": "M99 9L122 51L172 58L137 94L146 146L100 124L55 148L62 95L27 60L77 51Z" },
  { "type": "line", "color": 2, "width": 4.5, "d": "M85 102C89 95 92 107 96 101C100 95 103 107 107 100L115 100" }
  ```

## Lines that look handmade

- Tilt things a little. A table is `M20 108L180 105`, not `M20 105L180 105`.
- Two sides of the same thing are never perfect mirrors. Change some numbers by 1 to 4.
- Round shapes take four `C` curves. For a circle of radius `r`, the control points sit about `0.55 × r` from each end. Move a few by 1 or 2.
- Corners of boxes can be sharp: the pen rounds them.
- The hand is loose, but the parts meet. A handle starts and ends **on** the outline. A leg starts at the edge of the body. A line that stops 5 short looks like a mistake, not like charm.
- Where one part is in front of another, leave out the hidden line. There is no eraser: lines do not cover each other. Open the outline there and start again on the other side: a box with a clip on top is `M40 30L80 29M120 28L160 27L161 130L41 132L40 30`. To cut a curve without changing its shape, split it: for `P0`, `P1`, `P2`, `P3` cut at `t`, take the points between neighbors at `t`, three times over. `node <skill>/scripts/doodle.mjs split "M20 80C20 40 60 20 100 20" 0.4` does it for you. A fill with `of` still works on an open outline: it closes with a straight edge.

## Faces

A face makes most objects friendlier. Two dots and a curve, nothing else:

```json
{ "type": "dot", "cx": 82, "cy": 107, "r": 4 },
{ "type": "dot", "cx": 119, "cy": 106, "r": 4 },
{ "type": "line", "d": "M92 113C96 120 105 120 110 112" }
```

- The mouth sits **between** the eyes and just below them, about as wide as half the gap between the eyes. Low and wide mouths look strange.
- A closed eye is a short curve: `M76 105C79 110 85 110 88 105` for asleep, or upside down for happy. Use `"width": 4.5`, and a small mouth: three curves of the same size blur together.
- Put the face on the largest calm area. Keep other lines at least 8 away from it.
- Leave the face out when the object already has one part that draws the eye, such as a clock dial or a keyhole.

## How much

Most doodles have 7 to 13 shapes. Lines need air: two parallel lines closer than 10 become one blob at stamp size. If a detail does not help people name the object, take it out.

## Questions to answer while looking at the picture

1. Covering the name, would a stranger say what it is? Look at the small one too.
2. Does it stand beside the examples with the same line weight, size and calm?
3. Do the parts that should touch really touch? Does any line cross where it should be hidden?
4. Does the fill follow its outline, slipped to the lower right, with no hole or stray corner?
5. Is the mouth between the eyes? Is the look the one you wanted?
6. Is it centered, with free space around it?
7. Could the outline be mistaken for something rude or sad? If in doubt, draw something else.

If any answer is no, fix it and look again.
