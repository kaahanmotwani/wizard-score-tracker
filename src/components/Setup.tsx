import { useState } from 'react'
import { createGame } from '../game/game'
import { MAX_PLAYERS, MIN_PLAYERS, totalRounds, type Game } from '../game/rules'

export function Setup({ onStart }: { onStart: (game: Game) => void }) {
  const [names, setNames] = useState<string[]>(['', '', '', ''])
  const [dealer, setDealer] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const setName = (i: number, name: string) => setNames(names.map((n, j) => (j === i ? name : n)))
  const remove = (i: number) => {
    setNames(names.filter((_, j) => j !== i))
    // Keep the same person as dealer; if the dealer was removed, fall back to the first player.
    if (i === dealer) setDealer(0)
    else if (i < dealer) setDealer(dealer - 1)
  }

  const start = (e: React.FormEvent) => {
    e.preventDefault()
    try {
      onStart(createGame(names, dealer))
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <form className="card" onSubmit={start}>
      <h2>New game</h2>
      <p className="hint">Enter players in seating order, going clockwise. Pick who deals first.</p>
      <ol className="player-list">
        {names.map((name, i) => (
          <li key={i}>
            <input
              value={name}
              placeholder={`Player ${i + 1}`}
              aria-label={`Player ${i + 1} name`}
              onChange={(e) => setName(i, e.target.value)}
              maxLength={20}
            />
            <label className="dealer-pick">
              <input type="radio" name="dealer" checked={dealer === i} onChange={() => setDealer(i)} />
              Deals first
            </label>
            {names.length > MIN_PLAYERS && (
              <button type="button" className="link" aria-label={`Remove player ${i + 1}`} onClick={() => remove(i)}>
                ✕
              </button>
            )}
          </li>
        ))}
      </ol>
      {names.length < MAX_PLAYERS && (
        <button type="button" className="secondary" onClick={() => setNames([...names, ''])}>
          + Add player
        </button>
      )}
      <p className="hint">
        {names.length} players → {totalRounds(names.length)} rounds.
      </p>
      {error && <p className="error">{error}</p>}
      <button type="submit" className="primary">
        Start game
      </button>
    </form>
  )
}
