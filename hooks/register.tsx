import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Scene, Sin } from '../types'
import { adventDay, DOORS } from './advent.js'
import { COLORS } from './colors.js'
import { jokeFor } from './jokes.js'
import { scene, STEPS } from './scene.js'
import { SOUND } from './sound.js'
import { bashSins, cleanup, editSins, isTestRun, roast, sinLabel } from './sins.js'

const EMPTY: Scene = { level: 0, sins: {}, snowTurns: 0, dirty: false, stolen: 0, goblinTurns: 0, advent: 0, joke: '' }
// Everything the scene and the band draw from. Bump the tag when Scene's fields change.
const state = atom({ plugin: 'christmas-theme', key: 'scene' } as const, EMPTY, { shape: 'scene-4' })

// ponytail: Santa is at full girth at 80% context, near where auto-compact kicks in.
const levelFor = (percent: number | undefined) => Math.min(STEPS, Math.round(((percent ?? 0) / 80) * STEPS))
const contextLevel = async ($: EngineInterface) => levelFor((await $.session.usage()).context.percent)

// Across sessions: the last advent door that got its reveal toast, as { year, day }.
const REVEALED = 'advent-revealed'

async function openToday($: EngineInterface) {
  const now = await $.clock.now()
  const day = adventDay(now)
  await patch($, s => (s.advent === day ? s : { ...s, advent: day }))

  if (day === 0) {
    return
  }
  const year = new Date(now).getFullYear()
  const seen = (await $.store.get(REVEALED)) as { year?: number; day?: number } | undefined
  const last = seen?.year === year ? (seen.day ?? 0) : 0

  if (day > last) {
    await $.store.set(REVEALED, { year, day })

    if (day <= 24) {
      $.ui.toast(`Advent day ${day}: ${DOORS[day - 1]?.line ?? ''}`)
    } else if (last < 25) {
      $.ui.toast("Merry Christmas! Santa's off duty until next year. The bugs, sadly, are not.")
    }
  }
}

/**
 * Writes the scene only when it really changes. Every write redraws the backdrop, so a write that changes
 * nothing (an edit while already dirty, a turn that moved nothing) used to redraw it for no reason.
 */
async function patch($: EngineInterface, change: (s: Scene) => Scene) {
  const before = await read($, state)
  const after = change(before)

  return JSON.stringify(after) === JSON.stringify(before) ? before : update($, state, change)
}

let told = 0

// ponytail: a click reports only where it landed (0 to 1 across and down), not the window's shape, so
// "Santa" is his whole bottom-left corner; the trees beside him count as poking him too.
const isSantaCorner = (x: number, y: number) => x < 0.42 && y > 0.6

async function tellJoke($: EngineInterface) {
  const { level } = await read($, state)
  const joke = jokeFor(level, STEPS, told++)
  await patch($, s => ({ ...s, joke }))
  // The bubble goes after 8 s, unless a newer click already replaced it.
  $.clock.after(8000, () => {
    patch($, s => (s.joke === joke ? { ...s, joke: '' } : s)).catch(() => undefined)
  })
}

// Set when a tool call is refused, so the interrupt that often follows the same "No" doesn't strike again.
let refusedThisTurn = false

async function goblinStrikes($: EngineInterface, why: string) {
  // One read-modify-write, so two refusals at once take two lights.
  const after = await patch($, s => ({ ...s, stolen: Math.min(9, s.stolen + 1), goblinTurns: 2 }))

  $.ui.toast(
    after.stolen === 9
      ? `${why} The tree is now completely dark. The goblin is thriving.`
      : `${why} The goblin took that as encouragement and stole a light (${after.stolen}/9).`,
  )
}

// Scratch files, plans and Claude's own settings aren't work waiting for a commit.
const isScratch = (path: string) =>
  /^(?:\/private)?\/tmp\/|^(?:\/private)?\/var\/folders\/|^\/(?:Users|home)\/[^/]+\/\.claude\//.test(path)

const CLEANED = {
  commit: (turns: string) => `Committed. An elf shoveled away ${turns} of snow. You're welcome.`,
  stash: (turns: string) => `Stashed. ${turns} of snow swept under the rug. Classic.`,
  reset: (turns: string) => `Hard reset. ${turns} of snow and everything under it: gone.`,
}

async function confess($: EngineInterface, sins: Sin[]) {
  if (sins.length === 0) {
    return
  }
  const next = await patch($, s => {
    const counts = { ...s.sins }

    for (const sin of sins) {
      counts[sin] = (counts[sin] ?? 0) + 1
    }

    return { ...s, sins: counts }
  })
  const sin = sins[0] as Sin

  $.ui.toast(roast(sin, next.sins[sin] ?? 1))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const level = await contextLevel($)
    await patch($, s => ({ ...s, level }))
    await openToday($)
    const look = { colors: COLORS, backdrop: { scene: 'christmas' } }
    let set

    try {
      set = await $.theme.set({ ...look, sound: SOUND })
    } catch (error) {
      // The app finds the background sound out of range or too costly: keep the action sounds without it.
      $.ui.log(`christmas-theme: background sound refused, keeping the action sounds: ${String(error)}`)

      try {
        set = await $.theme.set({ ...look, sound: { cues: SOUND.cues } })
      } catch (again) {
        // An older build that takes no sound at all: keep the look.
        $.ui.log(`christmas-theme: sound refused, theme set without it: ${String(again)}`)
        set = await $.theme.set(look)
      }
    }

    if (!set.isDrawn) {
      // Expected in a terminal or editor, which draw no theme: say why in the log, not under the prompt.
      $.ui.log(`christmas-theme: ${set.reason}`)
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    // Sins count when attempted: Santa judges intent.
    const sins =
      e.tool === 'Bash'
        ? bashSins(e.command)
        : e.tool === 'Edit'
          ? editSins(e.file_path, e.old_string, e.new_string)
          : e.tool === 'Write'
            ? editSins(e.file_path, '', e.content)
            : []
    await confess($, sins)

    const ran = await next(e)

    if (ran.deny !== undefined) {
      // ponytail: any refusal counts (the person, auto mode or another hook); none of them say which.
      refusedThisTurn = true
      await goblinStrikes($, `Denied ${e.tool}.`)
    } else if (ran.isError !== true) {
      const edited =
        e.tool === 'Edit' || e.tool === 'Write' ? e.file_path : e.tool === 'NotebookEdit' ? e.notebook_path : undefined
      // A background command "succeeds" as soon as it starts, so its exit code says nothing yet.
      const settled = e.tool === 'Bash' && e.run_in_background !== true ? e.command : undefined
      const cleaned = settled === undefined ? undefined : cleanup(settled)

      if (edited !== undefined && !isScratch(edited)) {
        await patch($, s => (s.dirty ? s : { ...s, dirty: true }))
      } else if (cleaned !== undefined) {
        // ponytail: only what Claude runs clears the snow; a commit from your own terminal goes unseen.
        // One read-modify-write, so a strike landing at the same moment isn't overwritten.
        let snowTurns = 0
        await patch($, s => {
          snowTurns = s.snowTurns

          return { ...s, dirty: false, snowTurns: 0 }
        })

        if (snowTurns > 0) {
          $.ui.toast(CLEANED[cleaned](`${snowTurns} turn${snowTurns === 1 ? '' : 's'}`))
        }
      } else if (settled !== undefined && isTestRun(settled)) {
        let stolen = 0
        await patch($, s => {
          stolen = s.stolen

          return s.stolen === 0 ? s : { ...s, stolen: 0, goblinTurns: 0 }
        })

        if (stolen > 0) {
          $.ui.toast(
            `Tests passed. The goblin returned ${stolen} light${stolen === 1 ? '' : 's'}, muttering about green checkmarks.`,
          )
        }
      }
    }

    return ran
  }).catch(($, e, next) => next(e)) // a bookkeeping failure never blocks or changes a tool call

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)

    // A subagent finishing is not one of your turns: it neither piles snow nor counts as an interrupt.
    if (e.agentId !== undefined) {
      return result
    }
    const level = await contextLevel($)
    const after = await patch($, s => ({
      ...s,
      level,
      snowTurns: s.dirty ? s.snowTurns + 1 : s.snowTurns,
      goblinTurns: Math.max(0, s.goblinTurns - 1),
    }))

    if (after.dirty && after.snowTurns === 5) {
      $.ui.toast('5 turns without a commit. Santa can no longer see your work under the snow.')
    } else if (after.dirty && after.snowTurns === 10) {
      $.ui.toast('10 turns uncommitted. Your work is now a glacier. Future archaeologists thank you.')
    }

    if (e.isAborted && !refusedThisTurn) {
      await goblinStrikes($, 'You interrupted Claude mid-sentence.')
    }
    refusedThisTurn = false
    await openToday($) // a session left open past midnight gets the next door too

    return result
  })

  on('ui.pointer', async ($, e, next) => {
    if (e.scene === 'christmas' && isSantaCorner(e.x, e.y)) {
      await tellJoke($)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== 'christmas') {
      return next(e)
    }
    const s = await read($, state)
    const now = await $.clock.now()
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene(s, now)} alt="Santa, a tree and falling snow on a winter hill" isInteractive />
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await read($, state)
    const entries = Object.entries(s.sins).filter(([, n]) => (n ?? 0) > 0) as [Sin, number][]

    if (e.props.hasSurvey || (entries.length === 0 && s.advent === 0)) {
      return next(e)
    }
    const coal = entries.reduce((a, [, n]) => a + n, 0)
    const door = DOORS[Math.min(s.advent, 24) - 1]?.name
    const calendar =
      s.advent >= 25
        ? 'Merry Christmas! All 24 advent doors are open.'
        : s.advent === 24
          ? `Advent 24/24: today, ${door}. It's Christmas Eve!`
          : `Advent ${s.advent}/24: today, ${door}. ${25 - s.advent} days to Christmas.`
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        {s.advent > 0 ? <Text dimColor>{calendar}</Text> : null}
        {entries.length > 0 ? (
          <Box>
            <Text dimColor>
              Naughty list: {entries.map(([sin, n]) => sinLabel(sin, n)).join(' · ')}. Coal earned: {coal}.{' '}
            </Text>
            <Button
              key="repent"
              label="Repent"
              onPress={async () => {
                await update($, state, st => ({ ...st, sins: {} })) // keep: a press always changes it
                $.ui.toast('Repentance accepted. Santa has a short memory and a long list.')
              }}
            />
          </Box>
        ) : null}
      </Box>
    )
  })
}
