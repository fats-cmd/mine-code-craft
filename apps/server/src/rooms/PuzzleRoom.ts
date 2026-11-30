import { Room, type Client } from '@colyseus/core'
import { PuzzleMsg, RateLimiter, checkName, grade, puzzleById, type PuzzleLevel, type PuzzleRoomVerdict } from '@mcc/shared'
import { logSubmission } from '../trial/submissions.ts'

/**
 * One Climber, one valley puzzle (Floor 1: bits, boxes, logs, shelves,
 * stacks, queues, islands). The client lets the Climber play; this room
 * re-checks the answer with the same shared rules and decides.
 */
export class PuzzleRoom extends Room {
  maxClients = 1
  maxMessagesPerSecond = 10

  private level!: PuzzleLevel
  private name = 'Climber'
  private limiter = new RateLimiter(5, 2)

  messages = {
    [PuzzleMsg.submit]: (client: Client, raw: unknown) => {
      const send = (v: PuzzleRoomVerdict) => client.send(PuzzleMsg.verdict, v)
      if (!this.limiter.take(Date.now())) return send({ kind: 'rejected', reason: 'slow down: one try every couple of seconds' })
      const answer = (raw as { answer?: unknown } | null)?.answer
      if (JSON.stringify(answer ?? null).length > 4000) return send({ kind: 'rejected', reason: 'that answer is far too long' })
      const v = grade(this.level, answer)
      send(v.ok ? { kind: 'pass' } : { kind: 'fail', reason: v.reason })
      void logSubmission({
        at: new Date().toISOString(),
        slug: `puzzle:${this.level.id}`,
        format: `puzzle:${this.level.kind}`,
        name: this.name,
        sessionId: client.sessionId,
        passed: v.ok,
        answer: JSON.stringify(answer ?? null),
      })
    },
  }

  onCreate(options?: unknown) {
    const id = (options as { level?: unknown } | undefined)?.level
    const level = typeof id === 'string' ? puzzleById(id) : undefined
    if (!level) throw new Error(`no puzzle called ${String(id)}`)
    this.level = level
    void this.lock()
  }

  onJoin(_client: Client, options?: unknown) {
    const checked = checkName((options as { name?: unknown } | undefined)?.name)
    this.name = checked.ok ? checked.name : 'Climber'
  }
}
