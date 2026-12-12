# Delivery example

A food-delivery tracker, Morsel, built only with [m3ui-vue](https://m3ui.dev) components: your orders, a courier
riding real streets on the map, the stages and the arrival time, chat and call the courier, and a rating at the
end. Phone first; from 840px the orders and the open order sit side by side. Live at
[m3ui.dev/examples/delivery](https://m3ui.dev/examples/delivery).

## Structure

```
delivery/
├── DeliveryExample.vue      MListDetail: the orders, and one order (side by side from 840px)
├── useDelivery.ts           shared state: the orders, the story that moves them (the restaurant accepts, the
│                            kitchen cooks, the courier rides), the chat and its replies, rating, order again
├── data.ts                  made-up restaurants, couriers, menus and quick replies; the home address
├── routes.json              four real routes (restaurant → home), fetched once from the OSRM demo server
├── components/
│   ├── RestaurantBadge.vue  a restaurant's icon on its own MShape and color role
│   ├── ChatSheet.vue        the chat in an MBottomSheet: MChatBubble, typing, quick reply chips, a composer
│   ├── CallDialog.vue       a pretend call in an MDialog: ringing, a timer, mute / speaker / hang up
│   └── RateCard.vue         MRating for the food and the courier, a tip, a note; confetti for two fives
└── views/
    ├── OrdersView.vue       orders on their way (MProgressBar, wavy while riding), past orders, demo speed
    └── OrderView.vue        MMap + MMapRoute, MTrackingTimeline with the courier in its #extra slot, the
                             receipt, cancel / order again
```

## How it works

- **Real streets, no routing service.** `routes.json` holds what the public OSRM demo server
  (router.project-osrm.org, car profile) returned for four routes in Buenos Aires, fetched once with `curl`
  while building the example. `MMapRoute` gets the geometry through `path`, so the app makes no routing
  requests at run time. In your app, pass `provider: osrmRouteProvider({ url })` pointed at your own server, or
  your backend's geometry.
- **One number drives the ride.** The courier's `progress` (0–1 of the route) feeds `MMapRoute` (the vehicle
  moves along the road, the travelled part turns solid) and `MTrackingTimeline`'s `stepProgress` (the "On the
  way" leg fills). `MMapRoute`'s `arrive` event marks the order delivered.
- **The arrival time** comes from what's left: the kitchen's time plus OSRM's duration for the rest of the
  route, longer while the courier is stuck in traffic (the longer rides have a slow stretch, which shows as the
  timeline's `delayed` status).
- **Faster than real time.** Everything runs on one tick a second, multiplied by the demo speed (10× by
  default) at the bottom of the orders list. Order a past order again to watch a whole delivery from the start.
- **Basemap.** OpenFreeMap's Positron and Dark styles (free, no key), swapped with the app's theme; the route,
  stops and vehicle take the theme's colors by themselves.
- **Layout.** On phones the map sits over a panel that scrolls; when the order's pane is wide (a container
  query, so it also works beside the list) the map and the panel sit side by side.
