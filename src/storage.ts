import { useEffect, useState } from 'react'
import type { Game } from './game/rules'

const KEY = 'wizard-score-tracker:game'

function load(): Game | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Game) : null
  } catch {
    return null
  }
}

/** The current game, saved to this device so a refresh doesn't lose it. */
export function useSavedGame() {
  const [game, setGame] = useState<Game | null>(load)
  useEffect(() => {
    if (game) localStorage.setItem(KEY, JSON.stringify(game))
    else localStorage.removeItem(KEY)
  }, [game])
  return [game, setGame] as const
}
