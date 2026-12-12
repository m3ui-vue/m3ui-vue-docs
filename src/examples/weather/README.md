# Weather example

A weather app, Nimbus, built only with [m3ui-vue](https://m3ui.dev) components, where the weather is the theme:
the whole app re-colors itself from the sky. Phone first, two columns on wide screens. Live at
[m3ui.dev/examples/weather](https://m3ui.dev/examples/weather). The weather is made up (seeded per city and day).

## Structure

```
weather/
├── WeatherExample.vue      the app inside an MScheme seeded by the condition; hero with a morphing MShape and the
│                           temperature (MAnimatedNumber), the hourly strip (MSparkline + a selectable MWeatherStrip
│                           that scrubs the hero), ten days of ranges (MWeatherStrip), detail tiles, MPullToRefresh, the cities MBottomSheet
├── data.ts                 conditions (icon, shape, seed color), cities and their climate, the seeded forecast
└── components/
    └── SunPath.vue         the day's arc from sunrise to sunset with the sun where it is now
```

## How it works

- **The sky is the theme.** `MScheme` builds a full M3 scheme (light and dark) from one seed color, and every
  condition has its own: golden sun, slate rain, violet storms, deep blue clear nights. Change the city or tap an
  hour in the strip, and the app re-colors itself for that weather.
- **Shapes that mean something.** The hero's `MShape` morphs between the condition's shapes (a very sunny burst,
  a puffy cloud, a burst for storms, a flower for snow), turning slowly when it's sunny or stormy.
- **Gauges fill their tiles.** The UV index, wind, pressure, air quality and feels-like tiles are `MGauge`s
  (semicircle with colored ranges, a compass with a needle, an arc, a bar, a thermometer) with `size="fill"`, so
  they follow the tile's width, and `hide-label`, so their name is read out without being shown twice.
- **Ten days on one scale.** `MWeatherStrip`'s daily list puts every day's range bar on the week's lowest and
  highest, so the days compare at a glance; today's bar has a dot for now. The same component draws the hourly
  strip, `selectable` so tapping an hour scrubs the app to it, and converts °C to °F with `display-unit`.
- **Cities in their own colors.** The cities sheet wraps each city's card in its own `MScheme`.
