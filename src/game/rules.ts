// Core Wizard rules and scoring. Everything here is pure so it can be
// unit-tested and later shared between devices.

export const DECK_SIZE = 60 // 52 standard cards + 4 Wizards + 4 Jesters
export const MIN_PLAYERS = 3
export const MAX_PLAYERS = 6

export interface Round {
  /** One entry per player, in seating order. null = not entered yet. */
  bids: (number | null)[]
  tricks: (number | null)[]
}

export interface Game {
  id: string
  players: string[]
  /** Seat index of the player who deals round 1. */
  firstDealer: number
  rounds: Round[]
  createdAt: number
}

/** 3 players → 20 rounds, 4 → 15, 5 → 12, 6 → 10. */
export function totalRounds(playerCount: number): number {
  return Math.floor(DECK_SIZE / playerCount)
}

/** Round numbers are 1-based; round N deals N cards to each player. */
export function cardsInRound(roundNumber: number): number {
  return roundNumber
}

export function dealerForRound(game: Pick<Game, 'players' | 'firstDealer'>, roundNumber: number): number {
  return (game.firstDealer + roundNumber - 1) % game.players.length
}

/** Seat indexes in bidding order: starts left of the dealer, dealer bids last. */
export function biddingOrder(playerCount: number, dealer: number): number[] {
  return Array.from({ length: playerCount }, (_, i) => (dealer + 1 + i) % playerCount)
}

/** Standard scoring: +20 for hitting your bid plus 10 per trick, otherwise -10 per trick off. */
export function roundScore(bid: number, tricks: number): number {
  if (bid === tricks) return 20 + 10 * tricks
  return -10 * Math.abs(bid - tricks)
}

export function isRoundComplete(round: Round): boolean {
  return round.bids.every((b) => b !== null) && round.tricks.every((t) => t !== null)
}

export function validateBids(bids: (number | null)[], roundNumber: number): string | null {
  const max = cardsInRound(roundNumber)
  for (const b of bids) {
    if (b === null) return 'Enter a bid for every player.'
    if (!Number.isInteger(b) || b < 0 || b > max) return `Bids must be between 0 and ${max}.`
  }
  return null
}

export function validateTricks(tricks: (number | null)[], roundNumber: number): string | null {
  const max = cardsInRound(roundNumber)
  let sum = 0
  for (const t of tricks) {
    if (t === null) return 'Enter tricks taken for every player.'
    if (!Number.isInteger(t) || t < 0 || t > max) return `Tricks must be between 0 and ${max}.`
    sum += t
  }
  if (sum !== max) return `Tricks taken add up to ${sum}, but ${max} ${max === 1 ? 'trick was' : 'tricks were'} played.`
  return null
}

/** Running totals: totals[r][p] is player p's score after round r (completed rounds only). */
export function runningTotals(game: Game): number[][] {
  const totals: number[][] = []
  let current = game.players.map(() => 0)
  for (const round of game.rounds) {
    if (!isRoundComplete(round)) break
    current = current.map((sum, p) => sum + roundScore(round.bids[p]!, round.tricks[p]!))
    totals.push(current)
  }
  return totals
}

export interface Standing {
  player: number
  name: string
  score: number
  rank: number
}

/** Players sorted by score, highest first. Tied players share a rank. */
export function standings(game: Game): Standing[] {
  const totals = runningTotals(game)
  const last = totals.at(-1) ?? game.players.map(() => 0)
  const sorted = game.players
    .map((name, player) => ({ player, name, score: last[player] }))
    .sort((a, b) => b.score - a.score)
  return sorted.map((s) => ({ ...s, rank: sorted.findIndex((o) => o.score === s.score) + 1 }))
}

export function completedRounds(game: Game): number {
  return runningTotals(game).length
}

export function isGameOver(game: Game): boolean {
  return completedRounds(game) >= totalRounds(game.players.length)
}
