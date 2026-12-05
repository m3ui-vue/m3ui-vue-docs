# Casino example

A play-chip casino, Fortuna, built only with [m3ui-vue](https://m3ui.dev) components around its games family.
Live at [m3ui.dev/examples/casino](https://m3ui.dev/examples/casino).

Play chips only: nothing here is money, and every result is drawn in the browser. A real-money game draws its
results on the server and passes them to the components (`spin(17)`, `roll([3, 4])`, `flip('tails')`).

## Structure

```
casino/
├── CasinoExample.vue        layout: MNavigationRail on wide screens, MShortNavigationBar on phones, top bar, pages;
│                            an emerald scheme from MScheme; felt, tile and deal styles; loads DM Serif Display
├── useCasino.ts             screen, play-chip balance (localStorage), chip value, results log, daily bonus, start over
├── blackjack.ts             six-deck shoe (crypto shuffle), hand values, dealer rule and payouts, no Vue
├── poker.ts                 Jacks or Better hand ranking, the 9/6 paytable, the winning cards, no Vue
├── components/
│   ├── TopBar.vue           gem logo, the balance on MAnimatedNumber, start over (MConfirmDialog), theme, docs and source
│   └── ChipRack.vue         MBetChip values as a radio group
└── views/
    ├── LobbyView.vue        greeting, the daily bonus MSpinWheel (slices sized by their odds), table cards, results
    ├── BlackjackView.vue    a felt table: cards dealt from the shoe, the hole card flipping, Hit / Stand / Double
    ├── PokerView.vue        video poker: tap cards to hold (`selected`), Draw flips the rest over, a lit paytable
    ├── RouletteView.vue     MRoulette + MRouletteTable, settleRoulette() payouts, last numbers, Rebet
    ├── SlotsView.vue        MSlotMachine with weighted symbols and a paytable with each line's real odds
    └── QuickView.vue        Over / Under with two MDice, a coin toss with MCoinFlip, scratch tickets with MScratchCard
```

## How it works

- **Results come from the components, payouts from the app.** `MRoulette.spin()`, `MSlotMachine.spin()`,
  `MDice.roll()` and `MCoinFlip.flip()` draw with `crypto.getRandomValues` when given nothing and resolve with the
  result; each view pays from it (`settleRoulette()` for roulette, its own table for the others).
- **The odds are visible.** The bonus wheel uses `sizeByWeight`, and the slots paytable computes each line's chance
  from the symbols' weights.
- **Blackjack** keeps its rules in `blackjack.ts` (dealer stands on all 17s, blackjack pays 3 to 2; no split or
  insurance). Cards enter through a `TransitionGroup` from the shoe's corner, and the hole card turns over by
  switching `faceDown`.
- **Video poker** deals a fresh 52-card deck each hand. Held cards are `selected`; the rest turn face down,
  change while hidden and turn back over, so every card change is one of MPlayingCard's own 3D flips. The
  paytable is the full-pay 9/6 Jacks or Better one, with the royal at its max-coin 800 for 1.
- **Start over** (top bar) puts the balance back at 1,000 chips, clears the results and readies the daily bonus.
- **Colors**: the whole app sits inside `MScheme` with an emerald seed, so every `--color-*` role (and the felt,
  mixed from `--color-primary`) follows light and dark.
