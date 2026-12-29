<h1 align="center">awesome-doodles</h1>

<p align="center">
  <a href="https://github.com/teles/awesome-doodles/actions/workflows/test.yml"><img src="https://github.com/teles/awesome-doodles/actions/workflows/test.yml/badge.svg" alt="Test"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-1c4286" alt="MIT license"></a>
  <a href="https://awesome-ideas.dev/doodles/"><img src="https://img.shields.io/badge/see%20it-awesome--ideas.dev-dd4027" alt="See it at awesome-ideas.dev"></a>
</p>

<p align="center"><strong>A skill that teaches your coding agent to draw small two-ink doodles as SVG.</strong></p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#usage">Usage</a> ·
  <a href="https://awesome-ideas.dev/doodles/">See the doodles on the site</a>
</p>

![Five doodles drawing themselves: a running page, a microphone asleep in a nightcap, a smiling watering can, a guitar and an anglerfish](.github/hero.svg)

You bring an idea, such as "an app that reminds you to water your plants". The agent finds an object that tells it, draws it, looks at the picture, fixes it and saves an SVG.

- **An idea is enough.** You don't have to know what to draw. Finding the object is part of the job.
- **The agent looks before it saves.** It opens the picture, big and at stamp size, and answers seven questions about it.
- **You can keep asking.** "Make it wink", "now in night colors". Only what you asked for changes.
- **24 color combinations** from Sanzo Wada's *A Dictionary of Color Combinations*, or your own colors.
- **Small, plain SVG.** The watering can above is 725 bytes. Each drawing is also a short JSON file, so it can be changed later.
- **Nothing to sign up for.** It runs in your own agent, and there are no packages to install.

https://github.com/user-attachments/assets/12aaee46-a2b9-4ddc-bd9d-ea3bb7680420

*From an idea to an SVG in 24 seconds. This is an animation of the steps, not a screen recording.*

## Table of Contents

- [Install](#install)
- [Usage](#usage)
- [The style](#the-style)
- [Colors](#colors)
- [How it works](#how-it-works)
- [What is inside](#what-is-inside)
- [Maintainers](#maintainers)
- [Thanks](#thanks)
- [Contributing](#contributing)
- [License](#license)

## Install

```sh
npx skills add teles/awesome-doodles
```

It works with coding agents that support skills. To look at its drawings, the agent needs Node 20 or newer and Chrome. If Chrome is not in the usual place, set `CHROME_PATH`.

## Usage

Ask for a doodle, in any language:

```text
/awesome-doodles an app that reminds you to water your plants
```

You can also choose the colors, or ask for a set:

```text
/awesome-doodles a post about sleep, palette 314
/awesome-doodles three doodles for the empty states of my app
```

The agent saves the SVG in your project and keeps the JSON it came from.

### Keep asking

Then ask for changes in the same conversation. The rest of the drawing stays where it was.

https://github.com/user-attachments/assets/97a281a4-1007-4700-8a74-c6b2a6723662

| `an app that reminds you to water your plants` → `show that it is a reminder` → `make it wink` → `now in night colors` |
| --- |
| ![The same watering can four times: smiling, with a ringing bell, winking, and in night colors](.github/changes.png) |

### Made with the skill

These were drawn by agents that only had this skill. Their files are in [gallery](gallery).

![Nine doodles made with the skill: a running page, a floppy disk in a bathtub, a sleeping microphone, an anglerfish, a relaxed clipboard, a guitar, a watering can, a moka pot and a camera](.github/gallery.png)

## The style

A friendly drawing made with one thick pen, then printed with two inks that did not line up. The color sits 5 to the right and 5 down from its outline, so a sliver of background shows on one side and a sliver of color sticks out on the other.

| The color | The pen | The print that slipped |
| --- | --- | --- |
| <img src=".github/slip-fill.svg" alt="A flat brown shape on a pink background" width="250"> | <img src=".github/slip-line.svg" alt="The outline of a smiling loaf of bread" width="250"> | <img src=".github/slip-both.svg" alt="The loaf with its color slightly out of place" width="250"> |

One object, recognized by its outline alone, at the size of a stamp. The full guide is in [drawing.md](drawing.md).

## Colors

Ask for a combination by its number, such as "palette 314". The small square shows the second color, when the combination has one.

![The same loaf of bread in 24 color combinations, each with its number](.github/palettes.png)

To use your own colors, give the agent a background, an ink and one or two fills.

## How it works

```mermaid
flowchart LR
  idea["Your idea"] --> object["Choose an object"]
  object --> json["Write the shapes in a JSON file"]
  json --> look["Look at the picture"]
  look -->|"something is off"| json
  look -->|"it is good"| svg["Save the SVG"]
  svg -->|"make it wink"| json
```

A drawing is a list of three kinds of shape: `fill`, `line` and `dot`. This is a loaf of bread, shortened. `"of": 2` makes the color follow shape 2, the outline, and slip by itself:

```json
{
  "scene": "A loaf fresh from the oven, smiling.",
  "palette": 279,
  "shapes": [
    { "type": "fill", "of": 2 },
    { "type": "line", "d": "M38 108C34 84 62 66 100 65C140 64 168 82 164 106C161 126 134 134 100 134C66 135 41 127 38 108Z" },
    { "type": "dot", "cx": 82, "cy": 107, "r": 4 }
  ]
}
```

A small script checks the file for mistakes and turns it into a picture. The agent puts its drawing beside finished ones and compares the line, the size and the calm:

![A sheet with the new watering can beside two finished examples, a mug and a flower, each one big and at stamp size](.github/look.png)

You can run the same script by hand:

| Command | What it does |
| --- | --- |
| `node scripts/doodle.mjs check <file.json>` | Finds mistakes |
| `node scripts/doodle.mjs look <file.json> --with mug,flower --out sheet.png` | Draws a sheet to look at, beside finished examples |
| `node scripts/doodle.mjs save <file.json> --to <folder>` | Writes the SVG. `--transparent` leaves the background out |
| `node scripts/doodle.mjs palettes --out palettes.png` | Draws every color combination |
| `node scripts/doodle.mjs split "M20 80C20 40 60 20 100 20" 0.4` | Cuts a curve in two and keeps its shape |

## What is inside

| File | What's in it |
| --- | --- |
| [SKILL.md](SKILL.md) | The steps the agent follows |
| [drawing.md](drawing.md) | The style, and how to build the shapes |
| [examples](examples) | 18 doodles from [Awesome Ideas](https://awesome-ideas.dev), for the agent to learn from |
| [gallery](gallery) | 13 doodles drawn by agents that only had this skill |
| [palettes.json](palettes.json) | The 24 color combinations |
| [scripts](scripts) | The script that checks, draws and saves |

## Maintainers

[José Teles](https://github.com/teles)

## Thanks

- Colors: *A Dictionary of Color Combinations*, by Sanzo Wada.
- The style comes from the drawings of [Awesome Ideas](https://awesome-ideas.dev), a free app idea a day.

## Contributing

Issues and pull requests are welcome. Before opening a pull request, run `npm test`. There is nothing to install first.

If you change how the agent draws, include a picture made with `look`, so the difference can be seen.

## License

The code is [MIT](LICENSE) © Teles. The doodles in `examples` are [CC0](examples/LICENSE).
