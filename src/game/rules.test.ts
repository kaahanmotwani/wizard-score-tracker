import { describe, expect, it } from 'vitest'
import { biddingOrder, dealerForRound, isGameOver, roundScore, runningTotals, standings, totalRounds, validateBids, validateTricks } from './rules'
import { createGame, phase, submitBids, submitTricks, undo } from './game'

describe('roundScore', () => {
  it('gives 20 plus 10 per trick for an exact bid', () => {
    expect(roundScore(0, 0)).toBe(20)
    expect(roundScore(3, 3)).toBe(50)
  })
  it('takes 10 per trick off when the bid is missed', () => {
    expect(roundScore(2, 0)).toBe(-20)
    expect(roundScore(1, 4)).toBe(-30)
  })
})

describe('round structure', () => {
  it('plays 60 / players rounds', () => {
    expect([3, 4, 5, 6].map(totalRounds)).toEqual([20, 15, 12, 10])
  })
  it('rotates the dealer each round', () => {
    const g = { players: ['A', 'B', 'C', 'D'], firstDealer: 2 }
    expect([1, 2, 3, 4, 5].map((r) => dealerForRound(g, r))).toEqual([2, 3, 0, 1, 2])
  })
  it('starts bidding left of the dealer and ends with the dealer', () => {
    expect(biddingOrder(4, 1)).toEqual([2, 3, 0, 1])
  })
})

describe('validation', () => {
  it('rejects out-of-range bids', () => {
    expect(validateBids([0, 1, 2], 2)).toBeNull()
    expect(validateBids([0, 3, 0], 2)).toMatch(/between 0 and 2/)
    expect(validateBids([0, null, 0], 2)).toMatch(/every player/)
  })
  it('requires tricks to add up to cards dealt', () => {
    expect(validateTricks([1, 1, 0], 2)).toBeNull()
    expect(validateTricks([1, 0, 0], 2)).toMatch(/add up to 1/)
  })
})

describe('a game', () => {
  it('rejects bad player lists', () => {
    expect(() => createGame(['A', 'B'], 0)).toThrow(/3 to 6/)
    expect(() => createGame(['A', 'a', 'C'], 0)).toThrow(/different/)
  })

  it('moves through bidding and tricks and keeps running totals', () => {
    let g = createGame(['Ann', 'Bob', 'Cy'], 0)
    expect(phase(g)).toBe('bidding')
    g = submitBids(g, [1, 0, 0])
    expect(phase(g)).toBe('tricks')
    g = submitTricks(g, [1, 0, 0])
    expect(g.rounds).toHaveLength(2)
    g = submitBids(g, [0, 1, 1])
    g = submitTricks(g, [1, 1, 0])
    expect(runningTotals(g)).toEqual([
      [30, 20, 20],
      [20, 50, 10],
    ])
    expect(standings(g).map((s) => [s.name, s.rank])).toEqual([
      ['Bob', 1],
      ['Ann', 2],
      ['Cy', 3],
    ])
  })

  it('shares a rank on ties', () => {
    let g = createGame(['A', 'B', 'C'], 0)
    g = submitTricks(submitBids(g, [0, 0, 1]), [0, 0, 1])
    expect(standings(g).map((s) => s.rank)).toEqual([1, 2, 2])
  })

  it('ends after the last round', () => {
    let g = createGame(['A', 'B', 'C', 'D', 'E', 'F'], 0)
    for (let r = 1; r <= 10; r++) {
      const bids = [r, 0, 0, 0, 0, 0]
      g = submitTricks(submitBids(g, bids), bids)
    }
    expect(isGameOver(g)).toBe(true)
    expect(phase(g)).toBe('finished')
    expect(g.rounds).toHaveLength(10)
  })

  it('undoes one step at a time', () => {
    let g = createGame(['A', 'B', 'C'], 0)
    g = submitTricks(submitBids(g, [1, 0, 0]), [1, 0, 0])
    g = submitBids(g, [1, 1, 0])
    g = undo(g)
    expect(phase(g)).toBe('bidding')
    expect(g.rounds).toHaveLength(2)
    g = undo(g)
    expect(g.rounds).toHaveLength(1)
    expect(phase(g)).toBe('tricks')
    expect(g.rounds[0].bids).toEqual([1, 0, 0])
  })
})
