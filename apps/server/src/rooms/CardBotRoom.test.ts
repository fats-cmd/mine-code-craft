import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { Client, type Room } from '@colyseus/sdk'
import { CARDBOT_ROOM, CardBotMsg, type Card, type CardBotVerdict } from '@mcc/shared'
import { createServer } from '../server.ts'

process.env.SUBMISSIONS_LOG = join(mkdtempSync(join(tmpdir(), 'mcc-cardbot-')), 'submissions.jsonl')
const PORT = 3300 + Math.floor(Math.random() * 300)
const server = createServer({ gracefullyShutdown: false })
const url = `http://localhost:${PORT}`

beforeAll(async () => {
  await server.listen(PORT)
})
afterAll(async () => {
  await server.gracefullyShutdown(false)
})

const s = (): Card => ({ op: 'step' })
const L = (): Card => ({ op: 'left' })

async function submit(level: string, cards: unknown): Promise<CardBotVerdict> {
  const room: Room = await new Client(url).create(CARDBOT_ROOM, { level, name: 'Bright' })
  const v = await new Promise<CardBotVerdict>((resolve) => {
    room.onMessage(CardBotMsg.verdict, resolve)
    room.send(CardBotMsg.submit, { cards })
  })
  await room.leave()
  return v
}

describe('CardBotRoom', () => {
  it('passes cards that work', async () => {
    expect(await submit('lantern-1', [s(), s(), s(), s(), s()])).toEqual({ kind: 'pass' })
  })

  it('fails cards that only fit the picture, and shows the hidden layout they failed on', async () => {
    const v = await submit('woods-1', [s(), s(), L(), s(), s()])
    expect(v).toMatchObject({ kind: 'fail', hidden: true, outcome: { kind: 'bump' } })
  })

  it('fails on the visible layout first', async () => {
    expect(await submit('lantern-1', [s(), s()])).toMatchObject({ kind: 'fail', hidden: false, outcome: { kind: 'stopped' } })
  })

  it("rejects cards a place doesn't use yet, too many cards, and junk", async () => {
    expect(await submit('lantern-1', [{ op: 'repeat', times: 5, body: [s()] }])).toMatchObject({ kind: 'rejected' })
    expect(await submit('mill-1', Array.from({ length: 12 }, s))).toMatchObject({ kind: 'rejected', reason: 'only 3 cards fit here' })
    expect(await submit('lantern-1', 'step step step')).toMatchObject({ kind: 'rejected' })
  })

  it('refuses a level that does not exist', async () => {
    await expect(new Client(url).create(CARDBOT_ROOM, { level: 'nope' })).rejects.toThrow()
  })
})
