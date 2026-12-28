// Runs the real client against the real security rules in the Firebase emulator.
// Skipped by `npm test`; use `npm run test:live`.
import { getApp } from 'firebase/app'
import { collection, doc, getDoc, getDocs, getFirestore, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore'
import { describe, expect, it, vi } from 'vitest'
import { createGame, submitBids } from '../game/game'
import { createLiveClient, isPermissionDenied, type WatchUpdate } from './client'
import { newLiveId } from './link'

const config = { apiKey: 'demo-key', projectId: 'demo-wizard', appId: 'demo-app', emulator: true }
const game = createGame(['Ana', 'Ben', 'Cy'], 0)

async function expectDenied(action: Promise<unknown>) {
  const error = await action.then(
    () => null,
    (e: unknown) => e,
  )
  expect(isPermissionDenied(error), `expected permission-denied, got ${error}`).toBe(true)
}

describe.skipIf(!import.meta.env.FIRESTORE_EMULATOR_HOST)('live sharing against the security rules', () => {
  const host = createLiveClient(config, 'host')
  const stranger = createLiveClient(config, 'stranger') // signs in as someone else when it writes
  const viewer = createLiveClient(config, 'viewer') // never signs in
  const viewerDb = getFirestore(getApp('viewer'))
  const strangerDb = getFirestore(getApp('stranger'))
  const hostDb = getFirestore(getApp('host'))

  it('sends host changes to a viewer who is not signed in', async () => {
    const id = newLiveId()
    const updates: WatchUpdate[] = []
    const stop = viewer.watch(id, (u) => updates.push(u), () => expect.unreachable())
    const latest = () => updates.at(-1)

    await vi.waitFor(() => expect(latest()).toEqual({ game: null, connected: true }), 10_000)
    await host.publish(id, game)
    await vi.waitFor(() => expect(latest()?.game).toEqual(game), 5000)
    const next = submitBids(game, [1, 0, 0])
    await host.publish(id, next)
    await vi.waitFor(() => expect(latest()?.game).toEqual(next), 5000)
    await host.remove(id)
    await vi.waitFor(() => expect(latest()?.game).toBeNull(), 5000)
    stop()
  }, 30_000)

  it('stops anyone but the host from changing or removing a game', async () => {
    const id = newLiveId()
    await host.publish(id, game)
    const { hostUid } = (await getDoc(doc(viewerDb, 'liveGames', id))).data()!

    await expectDenied(stranger.publish(id, game)) // take over with their own identity
    await expectDenied(setDoc(doc(strangerDb, 'liveGames', id), { hostUid, game, updatedAt: serverTimestamp() })) // pretend to be the host
    await expectDenied(updateDoc(doc(viewerDb, 'liveGames', id), { 'game.firstDealer': 1, updatedAt: serverTimestamp() }))
    await expectDenied(stranger.remove(id))
    expect((await getDoc(doc(viewerDb, 'liveGames', id))).data()!.game).toEqual(game)
  }, 30_000)

  it('does not let anyone list games', async () => {
    await expectDenied(getDocs(collection(viewerDb, 'liveGames')))
    await expectDenied(getDocs(collection(hostDb, 'liveGames')))
  })

  it('rejects writes without sign-in, badly shaped games, short ids and other collections', async () => {
    const id = newLiveId()
    await expectDenied(setDoc(doc(viewerDb, 'liveGames', id), { hostUid: 'x', game, updatedAt: serverTimestamp() }))
    await expectDenied(host.publish(id, { ...game, players: ['only one'] }))
    await expectDenied(host.publish(id, { ...game, players: ['A', 'B', 'x'.repeat(500)] }))
    await expectDenied(host.publish(id, { ...game, extra: 'data' } as typeof game))
    await expectDenied(host.publish('short', game))
    await expectDenied(setDoc(doc(hostDb, 'other', id), { a: 1 }))
  })
})
