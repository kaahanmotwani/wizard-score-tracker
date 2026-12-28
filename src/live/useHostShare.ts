import { useCallback, useEffect, useState } from 'react'
import type { Game } from '../game/rules'
import { newLiveId } from './link'
import { loadLive } from './load'

const KEY = 'wizard-score-tracker:live'

/**
 * idle: there's a link but no game to send yet.
 * denied: the link was made by a browser identity we no longer have, so only a new link will work.
 */
export type ShareStatus = 'idle' | 'sending' | 'live' | 'error' | 'denied' | 'stopping'

export interface HostShare {
  id: string | null
  status: ShareStatus
  start: () => void
  retry: () => void
  stop: () => void
}

function savedId(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

/**
 * Sends the host's game to the live link whenever it changes. The link belongs to
 * the host rather than to one game, so friends stay connected for the next game.
 */
export function useHostShare(game: Game | null): HostShare {
  const [id, setId] = useState(savedId)
  // How the last send went. It only counts while `id` and `game` are still the ones it was for.
  const [result, setResult] = useState<{ id: string; game: Game; status: 'live' | 'error' | 'denied' } | null>(null)
  const [stopping, setStopping] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (id) localStorage.setItem(KEY, id)
    else localStorage.removeItem(KEY)
  }, [id])

  useEffect(() => {
    if (!id || !game || stopping) return
    let current = true
    const finish = (status: 'live' | 'error' | 'denied') => current && setResult({ id, game, status })
    loadLive()
      .then(async ({ client, isPermissionDenied }) => {
        // Skip games that were replaced while Firebase was still loading.
        if (!current) return
        try {
          await client.publish(id, game)
          finish('live')
        } catch (e) {
          console.error('Live sharing failed', e)
          finish(isPermissionDenied(e) ? 'denied' : 'error')
        }
      })
      .catch(() => finish('error'))
    return () => {
      current = false
    }
  }, [id, game, stopping, attempt])

  let status: ShareStatus = 'sending'
  if (stopping) status = 'stopping'
  else if (!game) status = 'idle'
  else if (result && result.id === id && result.game === game) status = result.status

  const retry = useCallback(() => {
    setResult(null)
    setAttempt((a) => a + 1)
  }, [])

  const failed = status === 'error'
  useEffect(() => {
    if (!failed) return
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [failed, retry])

  const stop = async () => {
    if (!id) return
    setStopping(true)
    try {
      const { client, isPermissionDenied } = await loadLive()
      await client.remove(id).catch((e) => {
        // Not ours or already gone: nothing more we can do but forget it.
        if (!isPermissionDenied(e)) throw e
      })
      setId(null)
    } catch (e) {
      // The link is still up, so the panel stays and says so.
      console.error('Could not remove the live link', e)
    }
    setStopping(false)
  }

  return {
    id,
    status,
    start: () => setId(newLiveId()),
    retry,
    stop,
  }
}
