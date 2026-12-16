import { useState } from 'react'
import { phase, submitBids, submitTricks } from '../game/game'
import { biddingOrder, cardsInRound, dealerForRound, validateBids, validateTricks, type Game } from '../game/rules'
import { Stepper } from './Stepper'

interface Props {
  game: Game
  onChange: (game: Game) => void
}

export function RoundEntry({ game, onChange }: Props) {
  const roundNumber = game.rounds.length
  const stage = phase(game) === 'bidding' ? 'bids' : 'tricks'
  // Remount when the round or stage changes so the inputs reset.
  return <RoundForm key={`${roundNumber}-${stage}`} game={game} stage={stage} onChange={onChange} />
}

function RoundForm({ game, stage, onChange }: Props & { stage: 'bids' | 'tricks' }) {
  const roundNumber = game.rounds.length
  const cards = cardsInRound(roundNumber)
  const dealer = dealerForRound(game, roundNumber)
  const order = biddingOrder(game.players.length, dealer)
  const round = game.rounds[roundNumber - 1]
  const [values, setValues] = useState<(number | null)[]>(game.players.map(() => null))
  const [error, setError] = useState<string | null>(null)

  const total = values.reduce<number>((s, v) => s + (v ?? 0), 0)
  const setValue = (p: number, v: number) => setValues(values.map((x, i) => (i === p ? v : x)))

  const submit = () => {
    const problem = stage === 'bids' ? validateBids(values, roundNumber) : validateTricks(values, roundNumber)
    if (problem) {
      setError(problem)
      return
    }
    onChange(stage === 'bids' ? submitBids(game, values as number[]) : submitTricks(game, values as number[]))
  }

  let summary: string
  if (stage === 'bids') {
    const diff = total - cards
    summary = `Bids total ${total} for ${cards} ${cards === 1 ? 'trick' : 'tricks'}` + (diff === 0 ? ' (even)' : diff > 0 ? ` (over by ${diff})` : ` (under by ${-diff})`)
  } else {
    summary = `Tricks entered: ${total} of ${cards}`
  }

  return (
    <section className="card">
      <h2>{stage === 'bids' ? 'Enter bids' : 'Enter tricks taken'}</h2>
      <ul className="entry-list">
        {order.map((p) => (
          <li key={p}>
            <span className="name">
              {game.players[p]}
              {p === dealer && <span className="badge">Dealer</span>}
              {stage === 'tricks' && <span className="sub">bid {round.bids[p]}</span>}
            </span>
            <Stepper label={`${game.players[p]} ${stage === 'bids' ? 'bid' : 'tricks'}`} value={values[p]} max={cards} onChange={(v) => setValue(p, v)} />
          </li>
        ))}
      </ul>
      <p className="hint">{summary}</p>
      {error && <p className="error">{error}</p>}
      <button type="button" className="primary" onClick={submit}>
        {stage === 'bids' ? 'Lock in bids' : 'Score round'}
      </button>
    </section>
  )
}
