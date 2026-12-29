---
name: awesome-doodles
description: Draws small hand-made doodles as SVG, in the style of a two-ink print with the color slightly out of place, using color combinations by Sanzo Wada. Use when the user asks for a doodle, a spot illustration, a hand-drawn picture for a card, a blog post, a cover or an empty state, a matching set of illustrations, or mentions awesome-doodles. Not for menu icons, logos or realistic pictures.
---

# awesome-doodles

Each doodle is one object that tells an idea in a second. You write a short list of shapes, look at the picture, fix it, and save an SVG.

`<skill>` below is the folder that holds this file. Use its full path.

## Reading the request

A request can be as short as `/awesome-doodles an app that reminds you to water your plants, no face, palette 303`, in any language. "Palette 303" is the number to use in `palette`. "No face" means no eyes and no mouth anywhere in the drawing. Whatever the request leaves out is your choice. If it asks to change a doodle you already made, go to [Change one](#change-one).

## Draw one

1. **Read [drawing.md](drawing.md) in full.** It holds the style and how to build the shapes.
2. **Choose the object.** Write the scene in one sentence. If the user gave an idea and not an object, find the object yourself. Do not ask.
3. **Read two or three [examples](examples)** close to what you will draw. Animals: `cat-on-shelf`, `dinosaur`, `elephant`, `penguin`, `piggy-bank`, `snail`, `turtle`. Food: `bread`, `chocolate`, `mug`, `pea-pod`. Things: `flower`, `lightning`, `magnifier`, `mailbox`, `paint-drop`, `scooter`, `speech-bubbles`.
4. **Write a JSON file** in the user's project, named after the object, such as `doodles/bread.json`. Keep it, so the doodle can be changed later.

   ```json
   {
     "scene": "A loaf fresh from the oven, smiling.",
     "title": "A smiling loaf of bread",
     "palette": 279,
     "shapes": [
       { "type": "fill", "of": 2 },
       { "type": "line", "d": "M38 108C34 84 62 66 100 65C140 64 168 82 164 106C161 126 134 134 100 134C66 135 41 127 38 108Z" },
       { "type": "dot", "cx": 82, "cy": 107, "r": 4 }
     ]
   }
   ```

   `"of": 2` makes the fill follow shape 2, the outline, already slipped to the side. `title` is for screen readers: leave it out when the picture is only decoration.

5. **Look at it.** This step is what makes the drawing good.

   ```bash
   node <skill>/scripts/doodle.mjs look doodles/bread.json --with mug,pea-pod --out /tmp/sheet.png
   ```

   Open the PNG and answer the questions at the end of drawing.md. The first try is rarely good enough: expect two or three rounds. If the drawing is weak, start over with a simpler object instead of patching it.

   `look` and `save` take several files at once, so a set can be judged in one sheet. They also point out mistakes in the file. `VALID` only means the file is well written, not that the drawing is good.

   This needs Chrome. If it is not in the usual place, set `CHROME_PATH`. If you cannot open pictures, say so and ask the user to look.

6. **Save it.**

   ```bash
   node <skill>/scripts/doodle.mjs save doodles/bread.json --to public/doodles
   ```

   `--transparent` leaves the background out.

## Colors

`palette` is a number from [palettes.json](palettes.json), which holds combinations from Sanzo Wada's *A Dictionary of Color Combinations*. `node <skill>/scripts/doodle.mjs palettes --out /tmp/palettes.png` shows them all.

For the user's own colors, write them instead of the number:

```json
"palette": { "background": "#ffeac0", "ink": "#1c1a17", "fill": "#dd4027", "fill2": "#4a7c74" }
```

In a set, use a different palette for each doodle, or the same one for all. Two or three repeated by accident look like a mistake.

Choosing one:

- **Night, calm, deep:** 314, 343, 341. **Cheerful:** 163, 253, 286, 295. **Soft:** 147, 151, 203, 334, 342.
- **For a face on top of the fill**, avoid the palettes that make `look` warn that the ink is close to the fill.
- **`fill2` exists** in 253, 256, 261, 271, 286, 295, 303, 307 and 341. In the others, color 3 is the same as color 2.
- **In a set, look at the backgrounds too.** 334, 342 and 165 are all pink, and side by side they look repeated.

## Change one

People keep asking: "give it a hat", "make it sleepy", "now in night colors". Change what was asked and keep every other number as it is.

1. **Copy the JSON first**, for example to `teapot-before.json`, and give both files to `look`. Side by side, anything that moved by accident shows. Delete the copy at the end.
2. Make the change:
   - **A new part on top**, such as a hat: open the outline where the part covers it, as drawing.md explains. Do not redraw the rest of the outline.
   - **A new fill** goes before the lines, so every line after it gets a new number. Update each `"of"`.
   - **No room in the frame:** use `move`, or let the new part overlap the body.
   - **A mood**, such as sleepy or angry: change the eyes, and the mouth if it needs to match. Nothing else.
   - **Colors:** change only `palette`. If the drawing uses color 3, choose one that has `fill2`, or two areas will become one.
3. Update `scene` and `title`, look again and save with `--force`.
