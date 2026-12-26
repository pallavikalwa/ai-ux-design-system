// Local preflight after build and Wrangler dry run. Never print matched values.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { parseEnv } from 'node:util'

const vars = parseEnv(readFileSync('.dev.vars', 'utf8'))
const secrets = [vars.GEMINI_API_KEY, vars.QUOTA_SECRET]
if (secrets.some(value => !value?.trim())) throw Error('Local comparison values missing')
if (vars.LIVE_AI_ENABLED !== 'false') throw Error('Disable local AI before preview checks')

function check(bytes) {
  if (secrets.some(value => bytes.includes(value))) throw Error('Local credential detected. Stop release.')
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const files = git('ls-files', '--cached', '--others', '--exclude-standard', '-z').split('\0').filter(Boolean)
for (const file of files) {
  if (/^\.(dev\.vars|env)(\.|$)/.test(basename(file)) && !file.endsWith('.example')) {
    throw Error('Private environment file in Git candidates')
  }
  check(readFileSync(file))
}

// Include staged contents and prior versions, even when the working copy differs.
const objects = git('rev-list', '--objects', '--all', '--indexed-objects', '--no-object-names')
check(execFileSync('git', ['cat-file', '--batch'], { input: objects, maxBuffer: 128 * 1024 * 1024 }))

for (const directory of ['dist', '.wrangler/j0-dry-run']) {
  const entries = readdirSync(directory, { recursive: true, withFileTypes: true })
  const artifacts = entries.filter(entry => entry.isFile())
  if (!artifacts.length || entries.some(entry => entry.isSymbolicLink())) throw Error('Check artifact directory')
  for (const entry of artifacts) {
    if (/^\.(dev\.vars|env)(\.|$)|\.(key|pem)$/i.test(entry.name)) throw Error('Private artifact detected')
    check(readFileSync(join(entry.parentPath, entry.name)))
  }
  console.log(directory, artifacts.length, 'files checked')
}
console.log('No exact local credential matches in Git history, index, release candidates or artifacts.')
