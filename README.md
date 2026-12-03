# Christmas Theme for Claude Code

A festive mod for the Claude Code desktop app. Snow falls behind your conversation, Santa stands on the hill and slowly gets fatter as your context fills up, and he keeps a list of everything naughty your agent tries.

![Dark mode: Santa telling a joke, coal from the naughty list, the goblin stealing lights, all 24 advent decorations](docs/dark.png)

![Light mode: a lean Santa early in the session, mid-December decorations](docs/light.png)

## What's in it

- **Christmas colors** for the whole app: pine-green nights, snowy days, cranberry, holly and gold. Works in light and dark mode.
- **Falling snow** behind the conversation, in three layers.
- **Santa grows with your context.** He starts lean, and by the time the context is about 80% full (around where auto-compaction kicks in) he's straining his belt and sweating. Compact or `/clear` and he slims down again.
- **Click Santa for a joke.** 36 of them, and his mood follows his size: cheerful, then tired, then grumpy.
- **The naughty list.** Every `git push --force`, `--no-verify`, `rm -rf`, `git reset --hard` or newly skipped test in a source file lands on a list above the prompt, earns a sarcastic note and adds a lump of coal next to Santa. There's a **Repent** button.
- **Snowed in.** Each turn that ends with uncommitted edits raises a snowdrift around Santa. When Claude commits (or stashes, or hard-resets) an elf shovels it away. Edits to scratch files and plans don't count. It only sees what Claude runs, so a commit from your own terminal goes unnoticed until the next one.
- **The light-stealing goblin.** Deny a tool call or interrupt Claude mid-reply, and a grumpy little creature peeks out from behind the tree and steals a light. When Claude runs your tests and they pass, he gives them back. (A run that can't prove it passed doesn't count: one piped like `npm test | tail`, chained with `;`, or still running in the background.)
- **An advent calendar.** December 1 to 24, a new decoration appears each day (a snowman, a cardinal, the northern lights, Santa's sleigh...), each with its own one-liner, and a countdown sits above the prompt.
- **Sounds:** sleigh bells, distant church bells and a music box in the background, plus little bells when you send a message, when Claude finishes, and when something needs your answer.

## Install

You need Claude Code with support for mods (plugins with a hooks module). The mod was built and tested on Claude Code 2.1.331.

At the prompt of a Claude Code terminal session:

```
/plugin install christmas-theme --marketplace Werino/claude-christmas-theme
```

Answer `y` to add the marketplace, then pick a scope (the user scope makes it apply everywhere).

Or from a shell:

```bash
claude plugin install christmas-theme --marketplace Werino/claude-christmas-theme
```

In the desktop app, where `/plugin` doesn't run: click **+** next to the prompt box, then **Plugins**, **Add marketplace** with `Werino/claude-christmas-theme`, then **Add plugin**.

The theme appears in the next session you start.

### Where it shows

|                                              | Desktop app                | Mobile app | Terminal / editors |
| -------------------------------------------- | -------------------------- | ---------- | ------------------ |
| Colors, snow scene, Santa, decorations       | Yes                        | Yes\*      | No                 |
| Naughty list and advent bar above the prompt | Yes                        | Untested   | Yes                |
| Pop-up notes (roasts, advent reveals)        | Yes                        | Untested   | Yes                |
| Sounds                                       | Yes, once you turn them on | No         | No                 |

\*Claude Code's documentation says themes draw in the mobile app; it hasn't been tried on a phone yet.

**Sound is off until you turn it on:** press the speaker icon in the session's title bar. You can switch the background music off and keep the action sounds.

**Clicking Santa** works where the snowy background isn't covered by a panel: anywhere in his bottom-left corner counts.

## Privacy and cost

- **No network calls and no model calls.** Everything runs locally and costs no tokens.
- **What it reads:** which tools Claude calls and whether you deny or interrupt them, the commands it runs, the paths of files it edits and the text it writes or replaces (to spot naughty commands, newly skipped tests, uncommitted work and passing test runs), where you click on the background, and the context fill the status line already shows. The mod itself sends none of it anywhere.
- **What it stores:** the scene's state for the current session, and one small value across sessions (the last advent day it announced) so each day's reveal shows once.

## Customize

Everything lives in `hooks/`:

| File           | What's in it                                    |
| -------------- | ----------------------------------------------- |
| `jokes.ts`     | Santa's jokes, by mood                          |
| `sins.ts`      | What counts as naughty, and the roast lines     |
| `advent.ts`    | The 24 decorations and their one-liners         |
| `sound.ts`     | The background music and the action sounds      |
| `santa.ts`     | Santa himself                                   |
| `scene.ts`     | The sky, hills, trees, snow, coal and snowdrift |
| `colors.ts`    | The app colors (generated, see below)           |
| `register.tsx` | The hooks that tie it all together              |

To change the app colors, edit the palette in `scripts/build-colors.mjs` and regenerate `hooks/colors.ts` (see Development).

## Uninstall

```bash
claude plugin uninstall christmas-theme
```

## Development

Run the mod straight from a checkout:

```bash
claude --plugin-dir /path/to/claude-christmas-theme
```

Check and test it:

```bash
claude plugin validate .
```

```bash
claude plugin test .
```

The tests run against Claude Code's own engine: the naughty list, snow, goblin, advent calendar, jokes, sound fallbacks, and that the background only redraws when something actually changes.

**Type-checking.** `tsconfig.json` extends the types Claude Code writes into `.claude-plugin/types/` the first time it loads the mod (with `--plugin-dir`, or once installed). After that, `npx tsc -p .` checks everything.

**Colors.** The desktop app's theme has about 100 colors per mode under design-system names. `scripts/build-colors.mjs` derives them from a small palette using `make-colors.js`, a helper that ships with Claude Code's mod-authoring kit (not part of this project, so not included). Point the script at your copy, then format the output:

```bash
node scripts/build-colors.mjs /path/to/make-colors.js && npx prettier --write hooks/colors.ts
```

**Performance.** Only the snow moves; everything else is drawn still. Each snow layer is a single shape, the scene only redraws when its state really changes, and a redraw resumes the snowfall where it was instead of restarting it.

## License

[MIT](LICENSE). Santa, the goblin and every decoration are original drawings made for this mod.
