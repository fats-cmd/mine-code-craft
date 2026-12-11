// The playtest bot: plays Floor 1 (First Light) from waking up to the floor's
// ending in a real browser, against a real game server, and fails loudly if
// anything breaks along the way. Run it with `npm run playtest`.
//
// It starts its own game server (with dev teleports) and Vite dev server on
// spare ports, so it doesn't disturb a `npm run dev` you have open. It moves
// around with the ?debug teleports and solves challenges with the dev-only
// "solve" and "miss" buttons, so every pass and miss still goes through the
// server's grading.
//
//   npm run playtest                # headless
//   npm run playtest -- --headed    # watch it play
//   PLAYTEST_URL=http://localhost:5173 npm run playtest   # use servers you already run (npm run dev)
//
// First time on a machine: npx playwright install chromium

import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Locator, type Page } from 'playwright'
import { FIRST_LIGHT_ZONES, GLITCHES, zoneOpen, type ValleyProgress, type ZoneId } from '@mcc/shared'

const ROOT = join(import.meta.dirname, '..')
const OUT = join(ROOT, 'scripts', '.playtest')
const HEADED = process.argv.includes('--headed')
const SERVER_PORT = 2599
const CLIENT_PORT = 5199

const t0 = Date.now()
const log = (...a: unknown[]) => console.log(`${((Date.now() - t0) / 1000).toFixed(1).padStart(6)}s`, ...a)

// ---- servers -----------------------------------------------------------------

const children: ChildProcess[] = []
function start(cwd: string, args: string[], env: Record<string, string> = {}) {
  const windows = process.platform === 'win32'
  // Its own process group, so stopping it also stops what npx started.
  const child = spawn('npx', args, { cwd: join(ROOT, cwd), env: { ...process.env, ...env }, stdio: 'ignore', shell: windows, detached: !windows })
  children.push(child)
}
function stopAll() {
  for (const c of children) {
    if (!c.pid) continue
    try {
      if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(c.pid), '/T', '/F'])
      else process.kill(-c.pid, 'SIGTERM')
    } catch {
      // already gone
    }
  }
}
process.on('exit', stopAll)
process.on('SIGINT', () => process.exit(130))
process.on('SIGTERM', () => process.exit(143))

async function waitFor(url: string, ms = 60_000) {
  const deadline = Date.now() + ms
  while (Date.now() < deadline) {
    try {
      await fetch(url)
      return
    } catch {
      await new Promise((r) => setTimeout(r, 300))
    }
  }
  throw new Error(`${url} didn't come up in ${ms / 1000}s`)
}

let base = process.env.PLAYTEST_URL
if (!base) {
  log('starting the game server and the dev client…')
  start('apps/server', ['tsx', 'src/index.ts', '--dev-teleport'], { PORT: String(SERVER_PORT) })
  start('apps/client', ['vite', '--port', String(CLIENT_PORT), '--strictPort'], { VITE_SERVER_URL: `http://localhost:${SERVER_PORT}` })
  base = `http://localhost:${CLIENT_PORT}`
  await waitFor(`http://localhost:${SERVER_PORT}`)
  await waitFor(base)
}

// ---- the browser ------------------------------------------------------------

mkdirSync(OUT, { recursive: true })
// SwiftShader gives headless Chromium WebGL on machines without a GPU.
const browser = await chromium.launch({
  headless: !HEADED,
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 820 } })
const errors: string[] = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

let stepName = 'start'
async function step<T>(name: string, fn: () => Promise<T>): Promise<T> {
  stepName = name
  log(`▸ ${name}`)
  return fn()
}

const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('mcc.firstlight.v1') ?? 'null') as ValleyProgress)
const objective = () => page.locator('.bg-black\\/55').first().textContent({ timeout: 5000 })
const prompt = page.locator('.rounded-full.bg-black\\/70')
const speech = page.locator('.bg-slate-950\\/85')

async function expectObjective(text: string | RegExp) {
  await page.locator('.bg-black\\/55').first().filter({ hasText: text }).waitFor({ timeout: 15_000 })
}

/** Click a button in the ?debug panel. */
async function dev(name: string) {
  await page.getByRole('button', { name, exact: true }).dispatchEvent('click')
  await page.waitForTimeout(1500)
}

/** Walk up to something: wait for the E prompt, then press E. */
async function interact(expect: RegExp) {
  await prompt.filter({ hasText: expect }).waitFor({ timeout: 30_000 })
  await page.keyboard.press('KeyE')
  await page.waitForTimeout(400)
}

/** Press E through a conversation until it ends. */
async function talk() {
  for (let i = 0; i < 15 && (await speech.count()) > 0; i++) {
    await page.keyboard.press('KeyE')
    await page.waitForTimeout(350)
  }
}

/** Click a dev button in a challenge and wait for the panel to settle. */
async function solve(scope: Locator, which: 'solve' | 'miss' = 'solve') {
  const b = scope.getByTestId(`dev-${which}`)
  await b.waitFor({ timeout: 20_000 })
  await page.waitForFunction(() => !document.querySelector('[data-testid=dev-solve]')?.hasAttribute('disabled'), null, { timeout: 30_000 })
  await b.click()
  // a miss on the card bot replays the night it failed on; give it time
  await page.waitForTimeout(which === 'miss' ? 2500 : 800)
}

const integrity = (scope: Locator) => scope.locator('[aria-label$="Integrity"]').getAttribute('aria-label')

// ---- the floor ----------------------------------------------------------------

try {
  await step('enter the valley', async () => {
    await page.goto(`${base}/?debug`)
    await page.evaluate(() => localStorage.removeItem('mcc.firstlight.v1'))
    await page.reload()
    await page.fill('input[placeholder]', 'Playtest Bot')
    await page.getByRole('button', { name: 'Enter the Base' }).click()
    await page.getByTestId('dev-position').filter({ hasText: 'The Waking Glade' }).waitFor({ timeout: 60_000 })
    // open the debug folders so their buttons are on the page
    for (const folder of ['Floor 1', 'Floor 1 · jump to']) await page.getByText(folder, { exact: true }).dispatchEvent('click')
  })

  await step('meet Bright', async () => {
    await dev("→ Bright's camp")
    await interact(/talk to the stranger/)
    await talk()
    await expectObjective(`Put the valley in order · 0/${FIRST_LIGHT_ZONES.length}`)
  })

  await step('put the valley in order', async () => {
    const left = new Set<ZoneId>(FIRST_LIGHT_ZONES.map((z) => z.id))
    while (left.size) {
      const p = await progress()
      const zone = FIRST_LIGHT_ZONES.find((z) => left.has(z.id) && zoneOpen(p, z.id))
      if (!zone) throw new Error(`no open place left to play; still to do: ${[...left].join(', ')}`)
      await playZone(zone.id, 'all')
      left.delete(zone.id)
      log(`  ✓ ${zone.name}`)
    }
    await expectObjective(/Meet Bright at the gate|Face the Tangle/)
  })

  await step('fight a Glitch (one miss, then zap it)', async () => {
    const g = GLITCHES.find((x) => x.levels.length > 0)!
    await dev(`→ ${g.name} (${g.id})`)
    await interact(/fight the/)
    const fight = page.getByRole('dialog', { name: g.name })
    await solve(fight, 'miss')
    const sparks = await fight.locator('[aria-label$="sparks left"]').getAttribute('aria-label')
    if (!sparks?.startsWith('2 of')) throw new Error(`a miss should cost a spark, but it reads "${sparks}"`)
    await solve(fight)
    await fight.getByText('Zapped!').waitFor({ timeout: 20_000 })
    await fight.getByRole('button', { name: 'Back to the valley' }).last().click()
  })

  await step('untangle the Tangle (one miss first)', async () => {
    await dev('→ the gate')
    await interact(/face the Tangle/)
    await talk()
    const fight = page.getByRole('dialog', { name: 'The Tangle' })
    await solve(fight, 'miss')
    if ((await integrity(fight)) !== '4 of 5 Integrity') throw new Error(`a miss should cost 1 Integrity, it reads "${await integrity(fight)}"`)
    for (let i = 0; i < 20; i++) {
      await solve(fight)
      const next = fight.getByRole('button', { name: /^(Next: .*|On to .*|Through the gate)$/ })
      await next.waitFor({ timeout: 30_000 })
      const label = await next.textContent()
      await next.click()
      await page.waitForTimeout(500)
      if (label?.startsWith('Through the gate')) break
    }
    await expectObjective('Go through the gate and find Bright')
  })

  await step("fail Bright's Test on purpose", async () => {
    await dev('→ Bright in the Clearing')
    await interact(/talk to Bright/)
    await talk()
    const test = page.getByRole('dialog', { name: "Bright's Test" })
    for (let i = 0; i < 5; i++) await solve(test, 'miss')
    await test.getByText('Not yet').waitFor({ timeout: 20_000 })
    await test.getByRole('button', { name: 'Back to the Clearing' }).last().click()
    const p = await progress()
    if (!p.service.length) throw new Error('a failed Test should put places in Service')
    log(`  Service at: ${p.service.join(', ')}`)
    await expectObjective(/^Bright's Service/)
  })

  await step("do Bright's Service", async () => {
    for (const id of (await progress()).service) {
      await playZone(id, 'one')
      log(`  ✓ practised ${id}`)
    }
    await expectObjective('Find Bright in the Clearing')
  })

  await step("pass Bright's Test", async () => {
    await dev('→ Bright in the Clearing')
    await interact(/talk to Bright/)
    await talk()
    const test = page.getByRole('dialog', { name: "Bright's Test" })
    for (let i = 0; i < 9; i++) {
      await solve(test)
      const done = test.getByText('You passed')
      const next = test.getByRole('button', { name: /^Next: / })
      await Promise.race([done.waitFor({ timeout: 30_000 }), next.waitFor({ timeout: 30_000 })])
      if (await done.isVisible()) break
      await next.click()
    }
    await test.getByText('You passed').waitFor({ timeout: 5000 })
    await test.getByRole('button', { name: 'Back to the Clearing' }).last().click()
    await expectObjective(/climb the stair/)
  })

  await step('climb the stair: the end of the floor', async () => {
    await dev('→ the foot of the stair')
    await page.keyboard.down('KeyW')
    await page.getByText('Floor cleared').waitFor({ timeout: 30_000 }).finally(() => page.keyboard.up('KeyW'))
    await page.screenshot({ path: join(OUT, 'ending.png') })
    await page.getByRole('button', { name: 'Back to the Clearing' }).click()
    await expectObjective('Floor 1 done · Floor 2 is coming')
  })

  await step('come back later: you start in the Clearing', async () => {
    await page.reload()
    await page.getByRole('button', { name: 'Enter the Base' }).click()
    await page.getByTestId('dev-position').filter({ hasText: 'The Clearing' }).waitFor({ timeout: 60_000 })
  })

  if (errors.length) throw new Error(`console errors:\n  ${errors.join('\n  ')}`)
  log(`✅ Floor 1 played end to end in ${((Date.now() - t0) / 1000).toFixed(0)}s, no console errors.`)
  await browser.close()
  process.exit(0)
} catch (err) {
  const shot = join(OUT, 'failure.png')
  await page.screenshot({ path: shot }).catch(() => {})
  console.error(`\n❌ failed at "${stepName}": ${err instanceof Error ? err.message : String(err)}`)
  console.error(`   objective: ${await objective().catch(() => '?')}`)
  console.error(`   screenshot: ${shot}`)
  if (errors.length) console.error(`   console errors:\n     ${errors.join('\n     ')}`)
  await browser.close()
  process.exit(1)
}

/** Open a place's pad and solve its levels: all of them, or just the one it opens on (Bright's Service). */
async function playZone(id: ZoneId, how: 'all' | 'one') {
  const zone = FIRST_LIGHT_ZONES.find((z) => z.id === id)!
  await dev(`→ ${zone.name}`)
  await interact(/look at/)
  await page.keyboard.press('KeyE') // begin
  const trial = page.getByRole('dialog', { name: zone.name })
  await trial.waitFor({ timeout: 15_000 })
  for (let i = 0; i < 10; i++) {
    await solve(trial)
    const next = trial.locator('footer').getByRole('button')
    await next.waitFor({ timeout: 30_000 })
    if (how === 'one' || (await next.textContent())?.startsWith('Back to the valley')) break
    await next.click()
    await page.waitForTimeout(500)
  }
  await page.keyboard.press('Escape')
  await page.waitForTimeout(500)
}
