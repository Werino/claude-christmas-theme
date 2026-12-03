export type Sin = 'force-push' | 'no-verify' | 'rm-rf' | 'reset-hard' | 'skipped-test'

export type Scene = {
  /** Santa's girth, 0 to STEPS, from the context fill. */
  level: number
  /** Naughty list: how many times each sin was attempted. */
  sins: Partial<Record<Sin, number>>
  /** Turns ended with uncommitted edits since the last commit. */
  snowTurns: number
  /** A file was edited since the last commit. */
  dirty: boolean
  /** Tree lights the goblin has taken, 0 to 9. */
  stolen: number
  /** Turns the goblin stays in view. */
  goblinTurns: number
  /** The date in December (1 to 31), 0 in other months. Doors 1 to 24 open on their day and stay open. */
  advent: number
  /** What Santa is saying after a click, '' when he is quiet. */
  joke: string
}

declare module 'claude-code' {
  interface PluginState {
    'christmas-theme': { scene: Shaped<Scene> }
  }
}
