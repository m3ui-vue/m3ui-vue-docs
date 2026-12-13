# Bank example

A personal banking app, Kestrel, built only with [m3ui-vue](https://m3ui.dev) components: the total balance as a
hero number, accounts and a savings goal, a wallet of cards, three months of activity, budgets per category and a
three-step transfer. Phone first; from tablets up the bottom bar becomes a rail and the views lay out in two
columns. Live at [m3ui.dev/examples/bank](https://m3ui.dev/examples/bank).

## Structure

```
bank/
├── BankExample.vue            MNavigationSuite (bar on phones, rail when wide), the Send FAB, page transition
├── useBank.ts                 shared state: accounts, cards, the history, this month by category, the balance
│                              curve, sending money, changing a category, hiding a movement
├── data.ts                    made-up accounts, cards, contacts, categories and budgets; a seeded history that
│                              always ends today; generated SVG avatars
├── components/
│   ├── TopBar.vue             the mark, the view's title, hide balances, theme, back to the docs, source
│   ├── TransferDialog.vue     MDialog (full screen on phones): who, how much (keypad or keyboard), review,
│   │                          sending, MResult with confetti
│   └── TransactionSheet.vue   one movement in an MBottomSheet: details, re-categorize with filter chips, split,
│                              hide (with Undo), report
└── views/
    ├── HomeView.vue           MHeroStat (rolling total, trend, 30-day sparkline), quick actions on MShapes,
    │                          account cards, send again, MBudgetBar for the month, recent MTransactionList
    ├── CardsView.vue          MCardWallet (swipe, flip, a frozen card turns grey), limit as MBudgetBar + MSlider,
    │                          freeze / online / contactless / abroad switches, replace (MConfirmDialog)
    ├── ActivityView.vue       MSearchField, direction and grouping MSegmentedButtons, category filter chips,
    │                          a virtual MTransactionList with swipe actions (split, hide) and full swipe
    └── BudgetsView.vue        MStatCards, MMeterGroup "where it went", an MBudgetBar per category, six months
                               on an MSparkline with the budget as baseline, MHistogram of purchase sizes
```

## How it works

- **One history, many views.** Every number is derived from the same list of movements in `useBank.ts`:
  hide a movement or move it to another category and the month's budget bars, the meter and the histogram
  follow.
- **Swipe actions.** `MTransactionList`'s `swipe-actions` takes a function, so only expenses can be split;
  `full-swipe` commits the first action of a side with a long swipe. Hiding offers Undo in the toast.
- **Hide balances.** The eye in the top bar swaps every amount for dots through each component's slots
  (`MHeroStat`'s `#value`, `MBudgetBar`'s `#summary`, `MTransactionList`'s `#trailing`).
- **Nothing real.** The bank, merchants and people are made up, and nothing leaves the browser. The history
  comes from a seeded random generator, so it's the same on every visit.
