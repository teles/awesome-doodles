# awesome-doodles

A skill that teaches your coding agent to draw small two-ink doodles as SVG, in the style of [Awesome Ideas](https://awesome-ideas.dev).

Ask for "a doodle for a post about sleep" and the agent picks an object, draws it, looks at the picture, fixes it and saves an SVG. The color combinations come from Sanzo Wada's *A Dictionary of Color Combinations*.

![Nine doodles made with the skill: a running page, a floppy disk in a bathtub, a sleeping microphone, an anglerfish, a relaxed clipboard, a guitar, a watering can, a moka pot and a camera](.github/gallery.png)

## Install

```sh
npx skills add teles/awesome-doodles
```

Then ask your agent for a doodle: *"Use awesome-doodles to draw something for my page about bread"*. It runs in your own agent, so nothing is sent to me.

Then keep asking: *"give it a hat"*, *"make it look sleepy"*, *"now in night colors"*. Only what you asked for changes.

![The same octopus four times: smiling, with a hat, asleep, and in night colors](.github/changes.png)

## What is inside

- [SKILL.md](SKILL.md): the steps the agent follows
- [drawing.md](drawing.md): the style
- [examples](examples): 18 doodles from the site
- [gallery](gallery): ten doodles drawn by agents that only had this skill

Looking at the drawings needs Node 20 or newer and Chrome. There is nothing else to install.

The code is [MIT](LICENSE). The doodles in `examples` are [CC0](examples/LICENSE).
