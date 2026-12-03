import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

import { bubble, jokeFor, wrap } from '../hooks/jokes.js'
import { scene } from '../hooks/scene.js'
import { bashSins, cleanup, editSins, isTestRun } from '../hooks/sins.js'

const BAND = {
  hasSurvey: false,
  isCollapsed: false,
  isWorking: false,
  maxRows: 5,
  bodyColumns: 80,
  scroll: { offset: 0, bodyRows: 5 },
  view: {},
}
const OK = { result: { stdout: '', stderr: '', interrupted: false } }
const TURN = { answer: '', durationMs: 0, isAborted: false, turnId: 't', reason: 'answer' } as const

// Stands in for the engine beneath the mod: toasts are collected, usage reads 40%, other drawings say "engine".
const DEC_2 = new Date(2026, 11, 2, 12).getTime()

const engine = (on: On, toasts: string[], clock = { now: DEC_2 }, store = new Map<string, unknown>()) => {
  on('clock.now', () => ({ value: clock.now }))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => {
    store.set(e.key, e.value)

    return { value: undefined }
  })
  on('ui.toast', (_, e) => {
    toasts.push(e.text)

    return { value: undefined }
  })
  on('session.usage', () => ({
    value: { startedAt: 0, context: { window: 200000, tokens: 80000, percent: 40 }, rateLimits: [] },
  }))
  on('turn.complete', () => ({ text: '' }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
}

const backdrop = async ($: Engine) => {
  const ui = await $.ui.mount({
    plugin: 'christmas-theme',
    surface: 'desktop',
    component: 'Backdrop',
    props: { scene: 'christmas', plugin: 'christmas-theme', glass: false },
  })
  const svg = await ui.find({ type: 'Svg' })
  await ui.unmount()

  return String((svg?.props as { source?: string } | undefined)?.source ?? '')
}

test('sin and command detection', () => {
  expect(bashSins('git push --force origin main')).toEqual(['force-push'])
  expect(bashSins('git push -f')).toEqual(['force-push'])
  expect(bashSins('git push origin main')).toEqual([])
  expect(bashSins('git commit -m wip --no-verify')).toEqual(['no-verify'])
  expect(bashSins('rm -rf build')).toEqual(['rm-rf'])
  expect(bashSins('rm -fr build && git reset --hard HEAD')).toEqual(['rm-rf', 'reset-hard'])
  expect(bashSins('rm -r build')).toEqual([])
  expect(editSins('a.test.ts', 'it("a", f)', 'it.skip("a", f)')).toEqual(['skipped-test'])
  expect(editSins('a.test.ts', 'it.skip("a", f)', 'it.skip("a", g)')).toEqual([])
  expect(editSins('README.md', '', 'Avoid `it.skip(` in tests.')).toEqual([]) // prose, not a test
  expect(bashSins('rm -r -v -f build')).toEqual(['rm-rf'])
  expect(bashSins('git -C repo rm -rf --cached build')).toEqual([])
  // git's global options before the subcommand
  expect(bashSins('git -C repo push --force')).toEqual(['force-push'])
  expect(bashSins('git -C "my repo" reset --hard HEAD')).toEqual(['reset-hard'])
  // rm spellings, and git rm is not rm
  expect(bashSins('rm -Rf build')).toEqual(['rm-rf'])
  expect(bashSins('rm -v -rf build')).toEqual(['rm-rf'])
  expect(bashSins('rm --recursive --force build')).toEqual(['rm-rf'])
  expect(bashSins('git rm -rf --cached build')).toEqual([])
  // what clears the snow
  expect(cleanup('git -C repo commit -m x')).toBe('commit')
  expect(cleanup('git -c user.name=x commit -m x')).toBe('commit')
  expect(cleanup('git -C "my repo" commit -m x')).toBe('commit')
  expect(cleanup('npm test && git commit -am x')).toBe('commit')
  expect(cleanup('git commit --dry-run')).toBeUndefined()
  expect(cleanup('git commit -m "add --dry-run flag"')).toBe('commit')
  expect(cleanup('git commit -m x || true')).toBeUndefined() // the exit code no longer says it committed
  expect(cleanup('echo "git commit"')).toBeUndefined()
  expect(cleanup('git stash')).toBe('stash')
  expect(cleanup('git stash pop')).toBeUndefined()
  expect(cleanup('git reset --hard HEAD~1')).toBe('reset')
  expect(cleanup('git status')).toBeUndefined()
  // test runs whose exit code means passing tests
  expect(isTestRun('npm test')).toBe(true)
  expect(isTestRun('npx vitest run')).toBe(true)
  expect(isTestRun('cd app && python -m pytest -q')).toBe(true)
  expect(isTestRun('npm run build')).toBe(false)
  expect(isTestRun('npm test 2>&1 | tail -20')).toBe(false)
  expect(isTestRun('cargo test || true')).toBe(false)
  expect(isTestRun('pip install pytest')).toBe(false)
  expect(isTestRun('npm i -D vitest')).toBe(false)
  expect(isTestRun('jest --version')).toBe(false)
  expect(isTestRun('pytest -v')).toBe(true) // -v is verbose
  expect(isTestRun('go test -v ./...')).toBe(true)
  expect(isTestRun('npm test; echo done')).toBe(false) // echo sets the exit code
  expect(isTestRun('npm test\necho done')).toBe(false)
})

test('a force-push is roasted, listed above the prompt, drawn as coal, and Repent clears it', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  on('tool.call', () => OK)

  await $.tool.call({ tool: 'Bash', command: 'git push --force' })
  expect(toasts[0]).toMatch(/^Naughty list: Force-pushed/)
  expect(await backdrop($)).toContain('class="coal"')

  const band = await $.ui.mount({
    plugin: 'christmas-theme',
    surface: 'desktop',
    component: 'AbovePrompt',
    props: BAND,
  })
  expect((await band.find({ type: 'Text', text: /Naughty/ }))?.text).toMatch(/1 force-push\. Coal earned: 1\./)
  await band.press({ key: 'repent' })
  expect(await band.find({ type: 'Text', text: /Naughty/ })).toBeUndefined()
  await band.unmount()
  expect(await backdrop($)).not.toContain('class="coal"')
})

test('uncommitted turns pile up snow and a commit shovels it', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  on('tool.call', () => OK)

  await $.tool.call({ tool: 'Write', file_path: '/repo/a.ts', content: 'x' })
  await $.turn.complete(TURN)
  expect(await backdrop($)).toContain('class="drift"')

  await $.tool.call({ tool: 'Bash', command: 'git commit -am "fix stuff"' })
  expect(toasts.at(-1)).toMatch(/shoveled away 1 turn of snow/)
  expect(await backdrop($)).not.toContain('class="drift"')

  await $.turn.complete(TURN)
  expect(await backdrop($)).not.toContain('class="drift"')
})

test('refusals and interruptions feed the goblin; passing tests take the lights back', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  let isRefused = true
  on('tool.call', () => (isRefused ? { deny: 'no' } : OK))

  await $.tool.call({ tool: 'Bash', command: 'ls' })
  await $.turn.complete(TURN) // that turn ends normally
  await $.turn.complete({ ...TURN, turnId: 't2', isAborted: true, reason: 'aborted' }) // a later turn is interrupted
  expect(toasts.filter(t => !t.startsWith('Advent'))).toEqual([
    expect.stringMatching(/^Denied Bash\. .*\(1\/9\)/),
    expect.stringMatching(/^You interrupted Claude.*\(2\/9\)/),
  ])
  const dark = await backdrop($)
  expect(dark.match(/class="socket"/g)?.length).toBe(2)
  expect(dark).toContain('class="goblin"')

  isRefused = false
  await $.tool.call({ tool: 'Bash', command: 'npm test' })
  expect(toasts.at(-1)).toMatch(/returned 2 lights/)
  const lit = await backdrop($)
  expect(lit).not.toContain('class="socket"')
  expect(lit).not.toContain('class="goblin"')
})

test('the theme carries the bells; a refused background keeps the action sounds; a refused sound keeps the look', async ($, on) => {
  engine(on, [])
  const sets: { sound?: { ambience?: unknown; cues?: unknown } }[] = []
  let refuse: 'none' | 'ambience' | 'all' = 'none'
  on('theme.set', (_, e) => {
    sets.push(e)

    if ((refuse === 'ambience' && e.sound?.ambience !== undefined) || (refuse === 'all' && e.sound !== undefined)) {
      throw new Error('sound out of range')
    }

    return { value: { isDrawn: true, requestId: 'r' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await start()
  expect(sets.at(-1)?.sound?.ambience).toBeDefined()
  expect(sets.at(-1)?.sound?.cues).toBeDefined()

  refuse = 'ambience'
  await start()
  expect(sets.at(-1)?.sound?.ambience).toBeUndefined()
  expect(sets.at(-1)?.sound?.cues).toBeDefined()

  refuse = 'all'
  await start()
  expect(sets.at(-1)?.sound).toBeUndefined()
})

test('the advent calendar opens one door a day, says so once, and draws what is open', async ($, on) => {
  const toasts: string[] = []
  const clock = { now: DEC_2 }
  engine(on, toasts, clock)
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'r' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await start()
  await start()
  expect(toasts.filter(t => t.startsWith('Advent'))).toEqual([expect.stringMatching(/^Advent day 2: A snowman/)])

  const band = await $.ui.mount({
    plugin: 'christmas-theme',
    surface: 'desktop',
    component: 'AbovePrompt',
    props: BAND,
  })
  expect((await band.find({ type: 'Text', text: /Advent/ }))?.text).toBe(
    'Advent 2/24: today, a snowman. 23 days to Christmas.',
  )
  await band.unmount()
  const day2 = await backdrop($)
  expect(day2).toContain('class="snowman"')
  expect(day2).not.toContain('class="orn-red"')

  clock.now = new Date(2026, 11, 3, 9).getTime()
  await start()
  expect(toasts.at(-1)).toMatch(/^Advent day 3: Red ornaments/)
  expect(await backdrop($)).toContain('class="orn-red"')

  clock.now = new Date(2027, 10, 20).getTime()
  await start()
  expect(await backdrop($)).not.toContain('class="snowman"')
})

// ponytail: the test kit can't raise a backdrop click, so the ui.pointer hook itself is untested; its parts are.
test("Santa's jokes: mood follows his girth, lines wrap, and the bubble is safe markup", () => {
  expect(jokeFor(0, 16, 0)).toMatch(/^Ho ho ho!/)
  expect(jokeFor(8, 16, 0)).toBe(jokeFor(8, 16, 11)) // the tired list cycles after 11
  expect(jokeFor(16, 16, 0)).toMatch(/Of context/)
  expect(jokeFor(0, 16, 1)).not.toBe(jokeFor(0, 16, 0))
  expect(wrap('one two three four five six seven', 10)).toEqual(['one two', 'three four', 'five six', 'seven'])
  expect(wrap('a b c').length).toBe(1)
  const svg = bubble('Tom & Jerry <3')
  expect(svg).toContain('Tom &amp; Jerry &lt;3')
  expect(svg).not.toContain('Jerry <3')
})

test('the backdrop only redraws for real changes, and a redraw keeps the snow where it was', async ($, on) => {
  engine(on, [])
  let writes = 0
  on('state.set', async (_, e, next) => {
    writes++

    return next(e)
  })
  on('tool.call', () => OK)

  await $.tool.call({ tool: 'Write', file_path: '/repo/a.ts', content: 'x' })
  const afterFirst = writes
  await $.tool.call({ tool: 'Write', file_path: '/repo/a.ts', content: 'y' })
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(afterFirst).toBe(1)
  expect(writes).toBe(1)

  await $.turn.complete(TURN) // snow rises, the advent day is set: real changes
  const afterTurn = writes
  await $.turn.complete({ ...TURN, turnId: 't2' }) // dirty again, so snow rises again: one write
  expect(writes).toBe(afterTurn + 1)

  const base = { level: 0, sins: {}, snowTurns: 0, dirty: false, stolen: 0, goblinTurns: 0, advent: 0, joke: '' }
  expect(scene(base, 45_000)).toContain('.far{animation-delay:-45.00s}')
  expect(scene(base, 135_000)).toContain('.far{animation-delay:-45.00s}') // 90 s loop: same spot
})

test('a subagent finishing neither piles snow nor counts as an interrupt', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  on('tool.call', () => OK)

  await $.tool.call({ tool: 'Write', file_path: '/repo/a.ts', content: 'x' })
  await $.turn.complete({ ...TURN, agentId: 'a1' })
  await $.turn.complete({ ...TURN, agentId: 'a2', isAborted: true, reason: 'aborted' })
  const svg = await backdrop($)
  expect(svg).not.toContain('class="drift"')
  expect(svg).not.toContain('class="goblin"')
  expect(toasts.filter(t => t.includes('goblin'))).toEqual([])
})

test('scratch files are not uncommitted work; a stash clears the snow too', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  on('tool.call', () => OK)

  await $.tool.call({ tool: 'Write', file_path: '/tmp/notes.md', content: 'x' })
  await $.tool.call({ tool: 'Write', file_path: '/private/var/folders/ab/T/x.txt', content: 'x' })
  await $.tool.call({ tool: 'Edit', file_path: '/Users/me/.claude/plans/p.md', old_string: 'a', new_string: 'b' })
  await $.turn.complete(TURN)
  expect(await backdrop($)).not.toContain('class="drift"')

  await $.tool.call({ tool: 'Write', file_path: '/repo/.claude/commands/ship.md', content: 'x' }) // a project's own
  await $.turn.complete({ ...TURN, turnId: 't2' })
  expect(await backdrop($)).toContain('class="drift"')
  await $.tool.call({ tool: 'Bash', command: 'git stash' })
  expect(toasts.at(-1)).toMatch(/^Stashed\. 1 turn of snow/)
  expect(await backdrop($)).not.toContain('class="drift"')
})

test('two refusals at once take two lights, one "No" that also interrupts takes one, nine go dark', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  on('tool.call', () => ({ deny: 'no' }))
  const goblin = () => toasts.filter(t => t.includes('goblin'))

  await Promise.all([$.tool.call({ tool: 'Bash', command: 'ls' }), $.tool.call({ tool: 'Bash', command: 'pwd' })])
  expect(
    goblin()
      .map(t => t.match(/\((\d)\/9\)/)?.[1])
      .sort(),
  ).toEqual(['1', '2'])

  await $.turn.complete({ ...TURN, isAborted: true, reason: 'aborted' }) // the interrupt from those same refusals
  expect(goblin().length).toBe(2)

  for (let i = 0; i < 7; i++) {
    await $.tool.call({ tool: 'Bash', command: 'ls' })
  }
  expect(goblin().at(-1)).toMatch(/completely dark/)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(goblin().at(-1)).toMatch(/completely dark/) // stays at 9
})

test('a test run in the background returns no lights: it has not finished yet', async ($, on) => {
  const toasts: string[] = []
  engine(on, toasts)
  let isRefused = true
  on('tool.call', () => (isRefused ? { deny: 'no' } : OK))

  await $.tool.call({ tool: 'Bash', command: 'ls' })
  isRefused = false
  await $.tool.call({ tool: 'Bash', command: 'npm test', run_in_background: true })
  expect(toasts.filter(t => t.startsWith('Tests passed'))).toEqual([])
  await $.tool.call({ tool: 'Bash', command: 'npm test' })
  expect(toasts.at(-1)).toMatch(/^Tests passed\. The goblin returned 1 light/)
})

test('after Christmas the bar wishes merry Christmas, once announced', async ($, on) => {
  const toasts: string[] = []
  const clock = { now: new Date(2026, 11, 26, 10).getTime() }
  engine(on, toasts, clock)
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'r' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const start = () => $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  await start()
  clock.now = new Date(2026, 11, 27, 10).getTime()
  await start()
  expect(toasts.filter(t => t.startsWith('Merry Christmas'))).toHaveLength(1)
  expect(toasts.filter(t => t.startsWith('Advent'))).toEqual([])

  const band = await $.ui.mount({
    plugin: 'christmas-theme',
    surface: 'desktop',
    component: 'AbovePrompt',
    props: BAND,
  })
  expect((await band.find({ type: 'Text', text: /Merry/ }))?.text).toBe(
    'Merry Christmas! All 24 advent doors are open.',
  )
  await band.unmount()
  expect(await backdrop($)).toContain('class="sleigh"')
})

test('where no theme is drawn (a terminal), the reason goes to the log, not under the prompt', async ($, on) => {
  engine(on, [])
  const statuses: unknown[] = []
  const logs: string[] = []
  on('theme.set', () => ({ value: { isDrawn: false, reason: 'the terminal draws no theme' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.status', (_, e) => {
    statuses.push(e)

    return { value: undefined }
  })
  on('ui.log', (_, e) => {
    logs.push(e.text)

    return { value: undefined }
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  expect(statuses).toEqual([])
  expect(logs).toEqual(['christmas-theme: the terminal draws no theme'])
})
