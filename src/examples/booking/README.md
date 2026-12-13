# Booking example

A barbershop's booking app, Notch, built only with [m3ui-vue](https://m3ui.dev) components: pick a service and
extras, a barber (or whoever is free first), a time from the barber's real availability, confirm, and manage your
visits afterwards (reschedule, cancel, rate, book again). Phone first; from tablets up the bottom bar becomes a
rail and the booking keeps a summary beside the steps. Live at
[m3ui.dev/examples/booking](https://m3ui.dev/examples/booking).

## Structure

```
booking/
├── BookingExample.vue           MNavigationSuite (bar on phones, rail when wide), page and step transitions
├── useBooking.ts                shared state: the booking in progress, your appointments, `availability` for
│                                MSlotPicker (async, per barber or any barber), who an "any" slot goes to
├── data.ts                      services, extras, barbers with generated SVG portraits, opening hours, each
│                                barber's busy blocks per day (seeded, so a day always looks the same)
├── components/
│   ├── TopBar.vue               the mark, the view's title, theme, back to the docs, source
│   ├── ShopHero.vue             the storefront drawn in SVG with a turning barber pole; open now or not
│   └── BookingSummary.vue       service, barber, time and total; each line jumps back to its step
└── views/
    ├── BookView.vue             MStepper: services (radio cards on MShapes, extras as filter chips), barbers,
    │                            MSlotPicker (month, struck-through booked times, end times, #footer Continue),
    │                            confirm (MTextField, MSwitch); MResult, confetti and an .ics calendar file
    └── VisitsView.vue           upcoming visits with an MCountdown, reschedule in an MDialog (MSlotPicker strip),
                                 cancel with MConfirmDialog (both with Undo), past visits with MRating, book again
```

## How it works

- **Availability like an API.** `availability(barber, minutes)` returns a function of the date that resolves after
  a short wait, so `MSlotPicker` shows its loading state. A slot is booked when the whole service (with extras)
  would overlap something already taken; your own appointments count too, except the one being moved.
- **Any barber.** A time is free when at least one barber is; once picked, `assign()` gives it to the first one
  free, and the summary shows who.
- **Changing your mind.** Changing the service, the extras or the barber clears the picked time (the length or the
  diary changed). The stepper only lets you go back to steps already done.
- **Nothing real.** The shop, barbers and clients are made up and nothing leaves the browser; the calendar file is
  built in the page.
