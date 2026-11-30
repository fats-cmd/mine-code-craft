import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Client } from '@colyseus/sdk'
import { PUZZLE_ROOM, PuzzleMsg, type PuzzleRoomVerdict } from '@mcc/shared'
import { createServer } from '../server.ts'

process.env.SUBMISSIONS_LOG = join(mkdtempSync(join(tmpdir(), 'mcc-puzzle-')), 'submissions.jsonl')
const PORT = 3700 + Math.floor(Math.random() * 300)
const server = createServer({ gracefullyShutdown: false })
const url = `http://localhost:${PORT}`

beforeAll(async () => {
  await server.listen(PORT)
})
afterAll(async () => {
  await server.gracefullyShutdown(false)
})

async function submit(level: string, answer: unknown): Promise<PuzzleRoomVerdict> {
  const room = await new Client(url).create(PUZZLE_ROOM, { level, name: 'Bright' })
  const v = await new Promise<PuzzleRoomVerdict>((resolve) => {
    room.onMessage(PuzzleMsg.verdict, resolve)
    room.send(PuzzleMsg.submit, { answer })
  })
  await room.leave()
  return v
}

describe('PuzzleRoom', () => {
  it('passes a right answer', async () => {
    expect(await submit('falls-1', [true, false, true])).toEqual({ kind: 'pass' })
    expect(await submit('ferry-3', ['A', 'B', 'D', 'E', 'F'])).toEqual({ kind: 'pass' })
  })

  it('explains a wrong one', async () => {
    expect(await submit('falls-1', [true, true, true])).toEqual({ kind: 'fail', reason: 'Those lamps make 7, not 5.' })
    expect(await submit('logjam-3', [[0, 2]])).toMatchObject({ kind: 'fail' })
  })

  it('rejects huge answers and unknown puzzles', async () => {
    expect(await submit('quay-1', Array.from({ length: 600 }, () => 'Gull'))).toMatchObject({ kind: 'rejected' })
    await expect(new Client(url).create(PUZZLE_ROOM, { level: 'nope' })).rejects.toThrow()
  })
})
