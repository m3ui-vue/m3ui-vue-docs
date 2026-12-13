# Tutor example

Margin, a study notebook built only with [m3ui-vue](https://m3ui.dev) components: lessons with typeset formulas
and interactive figures, practice exercises that check themselves, flashcards on a spaced-repetition schedule and a
periodic table, with a calculator always one tap away. Live at [m3ui.dev/examples/tutor](https://m3ui.dev/examples/tutor).

## Structure

```
tutor/
├── TutorExample.vue      MNavigationSuite (bar on phones, rail on wide screens), the top bar, the current view, and
│                         MCalculator docked beside it on wide screens or in an MBottomSheet on phones
├── useStudy.ts           progress, each card's SM-2 memory and minutes studied per day, saved in localStorage
├── data.ts               the lessons (paragraphs, TeX, which interactive figure), the √2 proof, the decks, the
│                         automata exercise's test words
└── views/
    ├── TodayView.vue     streak, progress rings (MCircleProgressBar), study time (MSparkline, MCalendarHeatmap),
    │                     decks with cards due, the unit plan
    ├── LessonsView.vue   lesson list and reader: MMath formulas on ruled paper, plus MFunctionPlot with sliders,
    │                     MUnitCircle, MProofSteps (stepwise) or MPeriodicTable, depending on the lesson
    ├── PracticeView.vue  a construction on MGeometryBoard checked with solveGeometry, and an automaton built with
    │                     MAutomaton (editable) checked against test words with acceptsAutomaton
    ├── CardsView.vue     MFlashcardDeck over three decks, due cards only or all; hints show each answer's next
    │                     interval, answers go to useStudy's SM-2
    └── ElementsView.vue  MPeriodicTable
```

## How it works

- **Spaced repetition.** `MFlashcardDeck` doesn't schedule: its `rate` event hands every answer to `useStudy`, which
  keeps an SM-2 memory per card (ease, interval, due date). `hint` asks the same scheduler what each button would do,
  so the buttons read "10 min", "1 day", "6 days"…
- **Exercises that check themselves.** The geometry task solves the construction with `solveGeometry` and looks for
  any line perpendicular to AB through its midpoint, however it was built. The automaton task runs the student's
  automaton on test words with `acceptsAutomaton` and marks each one.
- **Formulas.** `MMath` (KaTeX, from `/math-tex`) typesets lesson formulas, proof steps and the trig deck's answers.
- Headings use Fraunces, loaded by the example itself: fonts are the app's business, not the library's.
