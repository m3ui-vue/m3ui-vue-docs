# Habits example

A habit and activity tracker, Pulse, built only with [m3ui-vue](https://m3ui.dev) components: Material 3
Expressive at its loudest, with wavy activity rings, shapes that morph when a habit is done, swipeable rows and
springy numbers. Phone first, with a navigation rail on wide screens. Live at
[m3ui.dev/examples/habits](https://m3ui.dev/examples/habits).

## Structure

```
habits/
├── HabitsExample.vue        MScaffold (short navigation bar, FAB menu on Today, snackbars) or a rail on wide
│                            screens, the views in a shared-axis MTransition, the habit detail in an
│                            MContainerTransform (full screen on phones, a dialog on wide screens), the
│                            new-habit bottom sheet; loads Roboto Flex for the big numbers
├── useHabits.ts             shared state, saved in localStorage: habits and their history, today's activity,
│                            streaks, logging, workouts
├── data.ts                  types, goals, workouts, the first habits and their seeded history
├── tones.ts                 the color classes of each habit color
├── snackbar.ts              the scaffold's snackbar, provided to the views
├── components/
│   ├── ActivityRings.vue    three concentric wavy MGauges (move, exercise, steps) around a beating MShape
│   ├── HabitRow.vue         MSwipeActions row (swipe to finish, skip or clear) with a shape badge that morphs
│   │                        into a burst when done and a progress ring around the log button
│   └── HabitDetail.vue      streak hero, today's count, 20-week MCalendarHeatmap, MSparkline, goal MSlider,
│                            reminder MSwitch, delete with Undo
└── views/
    ├── TodayView.vue        greeting, the rings, today's workouts, the habits list with an MLoadingIndicator
    │                        that fills as habits are done; confetti when they all are
    ├── MoveView.vue         pick a workout (MShape buttons), a live workout with a turning shape, or log a past one
    └── StatsView.vue        week / month / 3 months (connected MButtonGroup), streaks, goal gauge, sparklines,
                             per-habit rates, a six-month heatmap
```

## How it works

- **Rings.** Each ring is an `MGauge` with `variant="full"`, `wavy` and the expressive motion scheme, so a new
  reading springs into place. Their sizes leave room for the wave: a thick wavy stroke needs more space than its
  thickness.
- **Done feels done.** A finished habit's badge morphs from its own shape into a soft burst, the row's progress
  ring closes, and the list's `MLoadingIndicator` (determinate, `progress`) grows. Finishing the last one fires
  `useConfetti` and a snackbar with the streak.
- **Swipe or tap.** Rows are `MSwipeActions`: a full swipe to the end marks the habit done, the other side
  offers Skip and Clear. The actions are real buttons, so the keyboard reaches them without swiping.
- **Detail from the row.** `useContainerTransform()` opens the detail from the tapped row: it grows out of the
  row on phones and becomes a dialog on wide screens.
- **Streaks are honest.** A day counts as met when every habit that existed that day was done or skipped, so
  adding a habit doesn't break the streak.
