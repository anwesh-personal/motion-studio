#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildStandaloneSource, buildUsageSnippet } from '../src/lib/bundle.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const effectsDir = path.join(repoRoot, 'src', 'effects')

function readCatalogMeta() {
  const dirs = fs.readdirSync(effectsDir).filter((name) => {
    return fs.statSync(path.join(effectsDir, name)).isDirectory()
  })
  return dirs.sort().map((id) => {
    const raw = fs.readFileSync(path.join(effectsDir, id, 'index.tsx'), 'utf8')
    const nameMatch = raw.match(/name:\s*'([^']+)'/)
    const summaryMatch = raw.match(/summary:\s*'([^']+)'/)
    const compMatch = raw.match(/componentName:\s*'([^']+)'/)
    const driversMatch = raw.match(/drivers:\s*\[([^\]]+)\]/)
    return {
      id,
      name: nameMatch?.[1] ?? id,
      summary: summaryMatch?.[1] ?? '',
      componentName: compMatch?.[1] ?? id.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase()),
      drivers: driversMatch ? driversMatch[1].replace(/['"\s]/g, '').split(',').filter(Boolean) : [],
      raw,
    }
  })
}

function parseArgs(argv) {
  const args = []
  const flags = {}
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]
    if (token === '--dir' || token === '-d') {
      flags.dir = argv[i + 1]
      i += 1
    } else if (token === '--all' || token === '-a') {
      flags.all = true
    } else if (token === '--force' || token === '-f') {
      flags.force = true
    } else if (token === '--help' || token === '-h') {
      flags.help = true
    } else if (token.startsWith('--target=')) {
      flags.target = token.split('=')[1]
    } else if (token === '--target') {
      flags.target = argv[i + 1]
      i += 1
    } else {
      args.push(token)
    }
  }
  return { cmd: args[0], rest: args.slice(1), flags }
}

function printHelp(count) {
  console.log(`
Motion Studio CLI — ${count} standalone React + TypeScript web effects (zero runtime deps)

Usage:
  npx github:anwesh-personal/motion-studio list
  npx github:anwesh-personal/motion-studio add <effect-id...> [--dir src/components/motion] [--force]
  npx github:anwesh-personal/motion-studio add --all [--dir src/components/motion]
  npx github:anwesh-personal/motion-studio info <effect-id>
  npx github:anwesh-personal/motion-studio init-agent [--target cursor|codex|claude|all]

Examples:
  npx github:anwesh-personal/motion-studio add book-flip sky-tear shatter
  npx github:anwesh-personal/motion-studio add particle-portrait --dir components/effects
  npx github:anwesh-personal/motion-studio init-agent --target all
`)
}

function cmdList(catalog) {
  console.log(`\nMotion Studio — ${catalog.length} standalone effects\n`)
  catalog.forEach((item, index) => {
    const num = String(index + 1).padStart(2, '0')
    const id = item.id.padEnd(20)
    const drivers = item.drivers.join(', ').padEnd(16)
    console.log(`  ${num}  ${id}  [${drivers}]  ${item.name}`)
  })
  console.log(`\nAdd any effect: npx github:anwesh-personal/motion-studio add <effect-id>\n`)
}

function cmdAdd(catalog, ids, flags) {
  const byId = new Map(catalog.map((item) => [item.id, item]))
  const targets = flags.all ? catalog : ids.map((id) => byId.get(id)).filter(Boolean)

  if (!flags.all && ids.length === 0) {
    console.error(`Missing effect id. Run \`list\` to see all ${catalog.length} ids, or pass \`--all\`.`)
    process.exit(1)
  }

  const missing = ids.filter((id) => !byId.has(id))
  if (missing.length > 0) {
    console.error(`Unknown effect id(s): ${missing.join(', ')}`)
    console.error('Run `npx github:anwesh-personal/motion-studio list` to see available ids.')
    process.exit(1)
  }

  const outDir = path.resolve(process.cwd(), flags.dir ?? 'src/components/motion')
  fs.mkdirSync(outDir, { recursive: true })

  let written = 0
  for (const item of targets) {
    const outFile = path.join(outDir, `${item.componentName}.tsx`)
    if (fs.existsSync(outFile) && !flags.force) {
      console.log(`  skip  ${path.relative(process.cwd(), outFile)} (already exists; pass --force to overwrite)`)
      continue
    }
    const code = buildStandaloneSource(item.raw, {
      id: item.id,
      name: item.name,
      componentName: item.componentName,
    })
    fs.writeFileSync(outFile, code, 'utf8')
    console.log(`  ✓ add ${path.relative(process.cwd(), outFile)}`)
    written += 1
  }

  if (written > 0 && targets.length === 1) {
    const item = targets[0]
    const hasSrc = /\bsrc\b\s*[?=:]/.test(item.raw)
    console.log('\nQuick usage:\n')
    console.log(buildUsageSnippet(item, hasSrc))
    console.log('')
  } else if (written > 0) {
    console.log(`\nAdded ${written} standalone component(s) into ${path.relative(process.cwd(), outDir)}. Zero extra packages required.\n`)
  }
}

function cmdInfo(catalog, id) {
  const item = catalog.find((entry) => entry.id === id)
  if (!item) {
    console.error(`Unknown effect: ${id}. Run \`list\` to see all ${catalog.length} ids.`)
    process.exit(1)
  }
  const hasSrc = /\bsrc\b\s*[?=:]/.test(item.raw)
  console.log(`\n${item.name} (${item.id})`)
  console.log(`${item.summary}`)
  console.log(`Drivers: ${item.drivers.join(', ')}`)
  console.log(`\nInstall:\n  npx github:anwesh-personal/motion-studio add ${item.id}`)
  console.log(`\nUsage:\n${buildUsageSnippet(item, hasSrc)}\n`)
}

function cmdInitAgent(flags, count) {
  const target = (flags.target ?? 'all').toLowerCase()
  const skillSrc = fs.readFileSync(path.join(repoRoot, 'SKILL.md'), 'utf8')
  const ruleSrc = fs.readFileSync(path.join(repoRoot, '.cursor', 'rules', 'motion-studio.mdc'), 'utf8')

  const writes = []
  if (target === 'all' || target === 'cursor') {
    writes.push({ dest: '.cursor/rules/motion-studio.mdc', content: ruleSrc })
  }
  if (target === 'all' || target === 'codex' || target === 'claude' || target === 'ag' || target === 'antigravity') {
    writes.push({ dest: '.agents/skills/motion-studio/SKILL.md', content: skillSrc })
  }

  for (const w of writes) {
    const abs = path.resolve(process.cwd(), w.dest)
    fs.mkdirSync(path.dirname(abs), { recursive: true })
    fs.writeFileSync(abs, w.content, 'utf8')
    console.log(`  ✓ installed ${w.dest}`)
  }
  console.log(`\nYour AI agent (Cursor, Codex, Antigravity, Claude Code) now knows all ${count} Motion Studio effects and how to install & customize them.\n`)
}

const catalog = readCatalogMeta()
const { cmd, rest, flags } = parseArgs(process.argv.slice(2))
if (flags.help || !cmd) {
  printHelp(catalog.length)
  process.exit(0)
}

if (cmd === 'list' || cmd === 'ls') cmdList(catalog)
else if (cmd === 'add') cmdAdd(catalog, rest, flags)
else if (cmd === 'info') cmdInfo(catalog, rest[0])
else if (cmd === 'init-agent') cmdInitAgent(flags, catalog.length)
else {
  console.error(`Unknown command: ${cmd}`)
  printHelp(catalog.length)
  process.exit(1)
}
