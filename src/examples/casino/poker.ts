/*
 * Video poker rules (Jacks or Better, the full-pay 9/6 table), with no Vue in them: a fresh
 * 52-card deck every hand, and the best paying hand among five cards. A pair needs to be jacks
 * or better to pay; the royal flush pays 800 for 1 as on a max-coin bet.
 */
import type { CardRank } from '@m3ui-vue/m3ui-vue'
import type { Card } from './blackjack'

export type PokerHand =
  | 'royal' | 'straight-flush' | 'four' | 'full-house' | 'flush' | 'straight' | 'three' | 'two-pair' | 'jacks'

/** Paytable, best hand first: what a hand returns for each chip bet, stake included */
export const PAYTABLE: { hand: PokerHand; name: string; pays: number }[] = [
  { hand: 'royal', name: 'Royal Flush', pays: 800 },
  { hand: 'straight-flush', name: 'Straight Flush', pays: 50 },
  { hand: 'four', name: 'Four of a Kind', pays: 25 },
  { hand: 'full-house', name: 'Full House', pays: 9 },
  { hand: 'flush', name: 'Flush', pays: 6 },
  { hand: 'straight', name: 'Straight', pays: 4 },
  { hand: 'three', name: 'Three of a Kind', pays: 3 },
  { hand: 'two-pair', name: 'Two Pair', pays: 2 },
  { hand: 'jacks', name: 'Jacks or Better', pays: 1 },
]

const VALUE: Record<string, number> = { J: 11, Q: 12, K: 13, A: 14 }
const value = (rank: CardRank) => VALUE[rank] ?? Number(rank)

/** The best paying hand among five cards, or null when it pays nothing */
export function evaluate(cards: Pick<Card, 'rank' | 'suit'>[]): PokerHand | null {
  const values = cards.map((c) => value(c.rank)).sort((a, b) => a - b)
  const counts = new Map<number, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  const groups = [...counts.values()].sort((a, b) => b - a)

  const flush = cards.every((c) => c.suit === cards[0]!.suit)
  const distinct = counts.size === 5
  // A-2-3-4-5 (the wheel) is a straight with the ace low
  const wheel = distinct && values.join() === '2,3,4,5,14'
  const straight = distinct && (values[4]! - values[0]! === 4 || wheel)

  if (straight && flush) return values[0] === 10 ? 'royal' : 'straight-flush'
  if (groups[0] === 4) return 'four'
  if (groups[0] === 3 && groups[1] === 2) return 'full-house'
  if (flush) return 'flush'
  if (straight) return 'straight'
  if (groups[0] === 3) return 'three'
  if (groups[0] === 2 && groups[1] === 2) return 'two-pair'
  if (groups[0] === 2) {
    const pair = [...counts].find(([, n]) => n === 2)![0]
    if (pair >= 11) return 'jacks'
  }
  return null
}

/** The cards that make the hand, to lift them once it's settled (the pair, the trips…; all five otherwise) */
export function winningCards(cards: Pick<Card, 'rank' | 'suit'>[], hand: PokerHand | null): boolean[] {
  if (!hand) return cards.map(() => false)
  if (['royal', 'straight-flush', 'full-house', 'flush', 'straight'].includes(hand)) return cards.map(() => true)
  const counts = new Map<number, number>()
  for (const c of cards) counts.set(value(c.rank), (counts.get(value(c.rank)) ?? 0) + 1)
  return cards.map((c) => counts.get(value(c.rank))! >= 2)
}

/** What a hand returns for a bet, stake included */
export const pokerPayout = (hand: PokerHand | null, bet: number) => (hand ? bet * PAYTABLE.find((p) => p.hand === hand)!.pays : 0)
