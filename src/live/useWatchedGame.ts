import { useEffect, useState } from 'react'
import type { WatchUpdate } from './client'
import { isLiveId } from './link'
import { loadLive } from './load'

export type WatchState = { kind: 'loading' } | { kind: 'error' } | ({ kind: 'ready' } & WatchUpdate)

export function useWatchedGame(id: string): WatchState {
  const [state, setState] = useState<WatchState>(isLiveId(id) ? { kind: 'loading' } : { kind: 'ready', game: null, connected: true })
  useEffect(() => {
    if (!isLiveId(id)) return
    let active = true
    let unsubscribe: (() => void) | undefined
    const fail = () => active && setState({ kind: 'error' })
    loadLive().then(({ client }) => {
      if (active) unsubscribe = client.watch(id, (update) => setState({ kind: 'ready', ...update }), fail)
    }, fail)
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [id])
  return state
}
