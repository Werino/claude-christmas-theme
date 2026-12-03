import type { Sin } from '../types'

// `git`, then any global options before the subcommand: `-C <dir>` (quoted or not), `-c key=value`, `--no-pager`.
const GIT = String.raw`\bgit\s+(?:-[cC]\s+(?:"[^"]*"|'[^']*'|\S+)\s+|--?[\w-]+(?:=\S+)?\s+)*`

// `rm` with its flags (not `git rm`, after any of git's global options): sinful when they ask for both recursive
// and force, in any spelling: -rf, -fr, -Rf, -r -v -f, --recursive --force.
const RM = new RegExp(String.raw`(?<!${GIT})\brm((?:\s+--?[\w-]+)+)`, 'g')
const isRmRf = (line: string) =>
  [...line.matchAll(RM)].some(
    ([, flags = '']) => /\s(?:-[a-zA-Z]*[rR]|--recursive\b)/.test(flags) && /\s(?:-[a-zA-Z]*f|--force\b)/.test(flags),
  )

// ponytail: patterns over the command text, so `echo "git push --force"` counts too. Santa doesn't do nuance.
const BASH_SINS: [Sin, (line: string) => boolean][] = [
  [
    'force-push',
    line => new RegExp(GIT + String.raw`push\b[^;&|]*\s(?:--force\b|--force-with-lease\b|-f\b)`).test(line),
  ],
  ['no-verify', line => /\bgit\b[^;&|]*\s--no-verify\b/.test(line)],
  ['rm-rf', isRmRf],
  ['reset-hard', line => new RegExp(GIT + String.raw`reset\b[^;&|]*\s--hard\b`).test(line)],
]

const SKIP =
  /\b(it|test|describe)\.(skip|only)\s*\(|\bx(it|describe|test)\s*\(|@pytest\.mark\.skip|@unittest\.skip|@Disabled\b|\bt\.Skip\(/g

// Source files, where a skip is a real skipped test; in a README it's just text.
const CODE = /\.(?:[cm]?[jt]sx?|py|java|kt|kts|go|rb|php|rs|cs|swift|scala|ex|exs)$/

export const bashSins = (line: string): Sin[] => BASH_SINS.filter(([, test]) => test(line)).map(([sin]) => sin)

/**
 * A skipped test counts when a change to a source file adds one, not when it touches a file that already had one.
 * ponytail: a Write replaces a whole file without saying what was there, so it passes '' as `before` and every
 * skip in the new file counts.
 */
export const editSins = (path: string, before: string, after: string): Sin[] =>
  CODE.test(path) && (after.match(SKIP)?.length ?? 0) > (before.match(SKIP)?.length ?? 0) ? ['skipped-test'] : []

/**
 * The commands of a shell line whose exit code is the last command's verdict on all of them: joined by && alone.
 * A pipe, `||`, `;` or a newline lets a later command decide the exit code (`npm test; echo done` exits 0 even
 * when the tests fail), so such a line is not trusted at all.
 */
const trustedCommands = (line: string) => (/[|;\n]/.test(line) ? [] : line.split('&&').map(part => part.trim()))

// Quoted text taken out, so a commit message that mentions --dry-run is still a commit.
const unquoted = (part: string) => part.replace(/"[^"]*"|'[^']*'/g, '""')

/** What clears the snow: a commit (not a dry run), a stash, or a hard reset. */
export const cleanup = (line: string): 'commit' | 'stash' | 'reset' | undefined => {
  for (const part of trustedCommands(line)) {
    if (new RegExp(`^${GIT}commit\\b`).test(part) && !/\s--dry-run\b/.test(unquoted(part))) {
      return 'commit'
    }
    if (new RegExp(String.raw`^${GIT}stash(?:\s+(?:push|save)\b|\s+-|\s*$)`).test(part)) {
      return 'stash'
    }
    if (new RegExp(String.raw`^${GIT}reset\b.*\s--hard\b`).test(part)) {
      return 'reset'
    }
  }

  return undefined
}

const RUNNER =
  /^(?:npx\s+)?(?:(?:npm|pnpm|yarn|bun)\s+(?:run\s+)?test\b|(?:pytest|jest|vitest|rspec|phpunit)\b|python3?\s+-m\s+pytest\b|(?:go|cargo|dotnet|swift)\s+test\b|(?:\.\/)?(?:mvn|gradlew?)\b.*\btest\b|make\s+test\b)/

/**
 * A test run whose exit code means the tests passed: a trusted line (see above) holding a test runner, and not
 * `--version` or `--help`, which run no tests. (`-v` stays: for most runners it means verbose.)
 */
export const isTestRun = (line: string) =>
  trustedCommands(line).some(part => RUNNER.test(part) && !/\s(?:--version|--help)(?:\s|$)/.test(part))

const NAMES: Record<Sin, [string, string]> = {
  'force-push': ['force-push', 'force-pushes'],
  'no-verify': ['--no-verify', '--no-verifys'],
  'rm-rf': ['rm -rf', 'rm -rfs'],
  'reset-hard': ['hard reset', 'hard resets'],
  'skipped-test': ['skipped test', 'skipped tests'],
}

export const sinLabel = (sin: Sin, n: number) => `${n} ${NAMES[sin][n === 1 ? 0 : 1]}`

const ROASTS: Record<Sin, string[]> = {
  'force-push': [
    'Force-pushed. History is written by the victors, apparently.',
    "git push --force: because your teammates' commits were just suggestions.",
    'Another force-push. The remote has stopped asking questions.',
  ],
  'no-verify': [
    '--no-verify. The hooks were only there to help. Noted.',
    'Skipping the checks again. Santa checks his list twice; you checked zero times.',
  ],
  'rm-rf': [
    'rm -rf. Bold. Santa recommends reading the path first, but you do you.',
    'rm -rf again. The elves have started backing up their own workshop.',
  ],
  'reset-hard': [
    'git reset --hard. Those changes are with the elves now.',
    'Another hard reset. Somewhere, a reflog weeps.',
  ],
  'skipped-test': [
    'A skipped test. If it never runs, it never fails. Genius.',
    'Another .skip. The test suite is now mostly vibes.',
  ],
}

export const roast = (sin: Sin, n: number) => {
  const lines = ROASTS[sin]

  return `Naughty list: ${lines[(n - 1) % lines.length]}`
}
