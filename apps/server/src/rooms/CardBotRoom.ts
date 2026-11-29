import { Room, type Client } from '@colyseus/core'
import {
  CardBotMsg,
  RateLimiter,
  cardCount,
  checkName,
  levelById,
  opsUsed,
  parseProgram,
  run,
  succeeded,
  type CardBotLevel,
  type CardBotVerdict,
} from '@mcc/shared'
import { HIDDEN_LAYOUTS } from '@mcc/shared/cardbot-hidden'
import { logSubmission } from '../trial/submissions.ts'

/**
 * One Climber, one card-bot level (Floor 1, First Light). The client runs the
 * cards to animate them; this room re-runs them on the visible layout and the
 * level's hidden layouts, and decides. A miss reveals the layout it failed on,
 * so the Climber can see why; that's a test case, not an answer.
 */
export class CardBotRoom extends Room {
  maxClients = 1
  maxMessagesPerSecond = 10

  private level!: CardBotLevel
  private name = 'Climber'
  private limiter = new RateLimiter(5, 2)

  messages = {
    [CardBotMsg.submit]: (client: Client, raw: unknown) => {
      const send = (v: CardBotVerdict) => client.send(CardBotMsg.verdict, v)
      if (!this.limiter.take(Date.now())) return send({ kind: 'rejected', reason: 'slow down: one run every couple of seconds' })
      const parsed = parseProgram((raw as { cards?: unknown } | null)?.cards)
      if (!parsed.ok) return send({ kind: 'rejected', reason: parsed.reason })
      const program = parsed.program
      const banned = [...opsUsed(program)].filter((op) => !this.level.ops.includes(op))
      if (banned.length) return send({ kind: 'rejected', reason: `this place doesn't use the ${banned[0]} card yet` })
      if (this.level.maxCards && cardCount(program) > this.level.maxCards)
        return send({ kind: 'rejected', reason: `only ${this.level.maxCards} cards fit here` })

      let verdict: CardBotVerdict = { kind: 'pass' }
      const layouts = [{ layout: this.level.layout, hidden: false }, ...(HIDDEN_LAYOUTS[this.level.id] ?? []).map((layout) => ({ layout, hidden: true }))]
      for (const { layout, hidden } of layouts) {
        const { outcome } = run(program, layout, this.level.goal)
        if (!succeeded(outcome)) {
          verdict = { kind: 'fail', hidden, layout, outcome }
          break
        }
      }
      send(verdict)
      void logSubmission({
        at: new Date().toISOString(),
        slug: `cardbot:${this.level.id}`,
        format: 'cardbot',
        name: this.name,
        sessionId: client.sessionId,
        passed: verdict.kind === 'pass',
        answer: JSON.stringify(program),
      })
    },
  }

  onCreate(options?: unknown) {
    const id = (options as { level?: unknown } | undefined)?.level
    const level = typeof id === 'string' ? levelById(id) : undefined
    if (!level) throw new Error(`no card-bot level called ${String(id)}`)
    this.level = level
    void this.lock()
  }

  onJoin(_client: Client, options?: unknown) {
    const checked = checkName((options as { name?: unknown } | undefined)?.name)
    this.name = checked.ok ? checked.name : 'Climber'
  }
}
