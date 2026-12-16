import { dealerForRound, isRoundComplete, roundScore, runningTotals, type Game } from '../game/rules'

/** Round-by-round table: bid / tricks, points for the round, and running total. */
export function Scoresheet({ game }: { game: Game }) {
  const totals = runningTotals(game)
  return (
    <section className="card">
      <h2>Scoresheet</h2>
      <div className="table-wrap">
        <table className="scoresheet">
          <thead>
            <tr>
              <th scope="col">Rd</th>
              {game.players.map((p) => (
                <th scope="col" key={p}>
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {game.rounds.map((round, r) => {
              const done = isRoundComplete(round)
              const dealer = dealerForRound(game, r + 1)
              return (
                <tr key={r}>
                  <th scope="row">{r + 1}</th>
                  {game.players.map((_, p) => {
                    const bid = round.bids[p]
                    const tricks = round.tricks[p]
                    const points = done ? roundScore(bid!, tricks!) : null
                    return (
                      <td key={p} className={p === dealer ? 'dealer' : ''}>
                        {done ? (
                          <>
                            <span className="total">{totals[r][p]}</span>
                            <span className={`delta ${points! >= 0 ? 'pos' : 'neg'}`}>
                              {bid}/{tricks} · {points! > 0 ? '+' : ''}
                              {points}
                            </span>
                          </>
                        ) : (
                          <span className="delta">{bid === null ? '' : `bid ${bid}`}</span>
                        )}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="hint">Each cell shows the running total, then bid/tricks and points for that round. The dealer's cell is highlighted.</p>
    </section>
  )
}
