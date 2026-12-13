# Smart home example

A home app, Hearth, built only with [m3ui-vue](https://m3ui.dev) components: every device as a tile you tap or
slide, scenes that set many at once, a thermostat per zone, the porch camera, the weather outside and a live
energy meter. Phone first; from tablets up the bottom bar becomes a rail and the views lay out in two columns.
Live at [m3ui.dev/examples/smarthome](https://m3ui.dev/examples/smarthome).

## Structure

```
smarthome/
├── SmartHomeExample.vue       MNavigationSuite (bar on phones, rail when wide), page transition, the energy meter
├── useHome.ts                 shared state: rooms, devices, scenes, thermostat zones, the weather (generated around
│                              the current hour), the live draw and today's energy
├── components/
│   ├── TopBar.vue             the mark, the view's title, theme, back to the docs, source
│   ├── CameraFeed.vue         a porch scene drawn in SVG (night vision after dark), LIVE badge, ticking timestamp,
│   │                          a courier walking up when there's motion
│   └── CameraDialog.vue       the camera in an MDialog (full screen on phones): talk, lock / unlock, siren, events
└── views/
    ├── HomeView.vue           status line, outside now + MWeatherStrip hours, scenes (MButtonGroup), the camera
    │                          card, room filter chips, MDeviceTile grids (large tiles with a level slider)
    ├── ClimateView.vue        zones (MSegmentedButton), MThermostatDial, modes (connected MButtonGroup), what the
    │                          system is doing, a schedule, the week outside (MWeatherStrip days)
    └── EnergyView.vue         MHeroStat "using now" with a live sparkline, MStatCards, today by the hour (MSparkline
                               bars), MMeterGroup by room, the hungriest devices
```

## How it works

- **One list of devices.** Tiles, scenes, the status line and the energy view all read the same `devices` in
  `useHome.ts`. Switch the dishwasher on and the live draw jumps; pick a scene and its tiles follow (touching a
  tile afterwards clears the scene).
- **Levels.** Devices with a level (lights, the speaker, the fan, blinds) use `MDeviceTile`'s large size with
  `v-model:level`; a light's draw scales with its brightness.
- **The thermostat.** Each zone's target is `MThermostatDial`'s v-model; the room drifts toward it every couple of
  seconds (much faster than real life), and the dial's dot for the current temperature follows.
- **Nothing real.** No devices, no video, no network: the camera is an SVG scene and someone walks up to the door
  every 45 seconds.
