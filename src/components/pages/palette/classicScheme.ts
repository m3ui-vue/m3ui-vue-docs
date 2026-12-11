// The Palette Builder's own color math: the classic HSL algorithm from before Google's (kept as an option: it keeps
// the colors closer to the ones picked, where Google's tonal spot evens out their chroma), and the token groups the
// builder edits. Moved here unchanged from the old PaletteBuilder.vue.

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16) / 255
  const g = parseInt(h.slice(2, 4), 16) / 255
  const b = parseInt(h.slice(4, 6), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let hue: number
  switch (max) {
    case r: hue = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
    case g: hue = ((b - r) / d + 2) / 6; break
    default: hue = ((r - g) / d + 4) / 6
  }
  return { h: Math.round(hue * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export function hslToHex(h: number, s: number, l: number): string {
  const sl = Math.max(0, Math.min(100, s)) / 100
  const ll = Math.max(0, Math.min(100, l)) / 100
  const a = sl * Math.min(ll, 1 - ll)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const c = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * c).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

export function keyTokens(h: number, s: number, dark: boolean) {
  const sat = Math.min(s, 85)
  if (!dark) return {
    color:       hslToHex(h, sat,        35),
    onColor:     hslToHex(h, 5,          99),
    container:   hslToHex(h, sat * 0.45, 90),
    onContainer: hslToHex(h, sat * 0.8,  12),
  }
  return {
    color:       hslToHex(h, sat * 0.72, 78),
    onColor:     hslToHex(h, sat * 0.8,  18),
    container:   hslToHex(h, sat * 0.6,  28),
    onContainer: hslToHex(h, sat * 0.45, 88),
  }
}

// The fixed roles (the same in light and dark) at M3's tones (90, 80, 10, 30), from the classic values at those
// lightnesses: the light container, the dark color, the light on-container, the dark container
export function fixedTokens(h: number, s: number) {
  const light = keyTokens(h, s, false)
  const dark = keyTokens(h, s, true)
  return { fixed: light.container, fixedDim: dark.color, onFixed: light.onContainer, onFixedVariant: dark.container }
}

export function surfaceTokens(h: number, dark: boolean): Record<string, string> {
  if (!dark) return {
    'surface':                   hslToHex(h, 4,  98),
    'on-surface':                hslToHex(h, 5,  10),
    'surface-variant':           hslToHex(h, 14, 90),
    'on-surface-variant':        hslToHex(h, 8,  27),
    'surface-dim':               hslToHex(h, 7,  86),
    'surface-bright':            hslToHex(h, 4,  98),
    'surface-container-lowest':  '#ffffff',
    'surface-container-low':     hslToHex(h, 4,  96),
    'surface-container':         hslToHex(h, 6,  93),
    'surface-container-high':    hslToHex(h, 6,  90),
    'surface-container-highest': hslToHex(h, 6,  87),
    'background':                hslToHex(h, 4,  98),
    'on-background':             hslToHex(h, 5,  10),
    'outline':                   hslToHex(h, 7,  45),
    'outline-variant':           hslToHex(h, 10, 78),
    'inverse-surface':           hslToHex(h, 5,  19),
    'inverse-on-surface':        hslToHex(h, 4,  95),
    'inverse-primary':           hslToHex(h, Math.min(85, 70), 78),
  }
  return {
    'surface':                   hslToHex(h, 5,  7),
    'on-surface':                hslToHex(h, 8,  89),
    'surface-variant':           hslToHex(h, 8,  27),
    'on-surface-variant':        hslToHex(h, 6,  77),
    'surface-dim':               hslToHex(h, 5,  7),
    'surface-bright':            hslToHex(h, 5,  22),
    'surface-container-lowest':  hslToHex(h, 5,  4),
    'surface-container-low':     hslToHex(h, 5,  10),
    'surface-container':         hslToHex(h, 5,  13),
    'surface-container-high':    hslToHex(h, 5,  17),
    'surface-container-highest': hslToHex(h, 5,  21),
    'background':                hslToHex(h, 5,  7),
    'on-background':             hslToHex(h, 8,  89),
    'outline':                   hslToHex(h, 6,  55),
    'outline-variant':           hslToHex(h, 8,  27),
    'inverse-surface':           hslToHex(h, 8,  89),
    'inverse-on-surface':        hslToHex(h, 5,  19),
    'inverse-primary':           hslToHex(h, Math.min(85, 70), 35),
  }
}

export const ERROR_LIGHT: Record<string, string> = {
  'error':              '#B3261E',
  'on-error':           '#ffffff',
  'error-container':    '#F9DEDC',
  'on-error-container': '#410E0B',
}
export const ERROR_DARK: Record<string, string> = {
  'error':              '#F2B8B5',
  'on-error':           '#601410',
  'error-container':    '#8C1D18',
  'on-error-container': '#F9DEDC',
}

// ── Token groups definition ───────────────────────────────────────────────────

export const TOKEN_GROUPS: { label: string; tokens: string[] }[] = [
  { label: 'Primary',   tokens: ['primary', 'on-primary', 'primary-container', 'on-primary-container'] },
  { label: 'Secondary', tokens: ['secondary', 'on-secondary', 'secondary-container', 'on-secondary-container'] },
  { label: 'Tertiary',  tokens: ['tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container'] },
  { label: 'Error',     tokens: ['error', 'on-error', 'error-container', 'on-error-container'] },
  {
    label: 'Surface',
    tokens: [
      'surface', 'on-surface', 'surface-variant', 'on-surface-variant',
      'surface-dim', 'surface-bright',
      'surface-container-lowest', 'surface-container-low', 'surface-container',
      'surface-container-high', 'surface-container-highest',
    ],
  },
  {
    label: 'Background & Outline',
    tokens: [
      'background', 'on-background',
      'outline', 'outline-variant',
      'inverse-surface', 'inverse-on-surface', 'inverse-primary',
    ],
  },
  {
    label: 'Fixed',
    tokens: [
      'primary-fixed', 'primary-fixed-dim', 'on-primary-fixed', 'on-primary-fixed-variant',
      'secondary-fixed', 'secondary-fixed-dim', 'on-secondary-fixed', 'on-secondary-fixed-variant',
      'tertiary-fixed', 'tertiary-fixed-dim', 'on-tertiary-fixed', 'on-tertiary-fixed-variant',
    ],
  },
]

/** The secondary key color the classic algorithm derives from the primary */
export function classicSecondary(primary: string) {
  const { h, s } = hexToHsl(primary)
  return hslToHex((h + 35) % 360, Math.max(s - 15, 20), 38)
}

/** The tertiary key color the classic algorithm derives from the primary */
export function classicTertiary(primary: string) {
  const { h, s } = hexToHsl(primary)
  return hslToHex((h - 55 + 360) % 360, Math.max(s - 10, 25), 42)
}

/** A classic scheme (every role but the status extensions) from its three key colors */
export function buildClassic(primary: string, secondary: string, tertiary: string, dark: boolean): Record<string, string> {
  const p = hexToHsl(primary)
  const keys = { primary: p, secondary: hexToHsl(secondary), tertiary: hexToHsl(tertiary) }
  const tokens: Record<string, string> = {}
  for (const [key, { h, s }] of Object.entries(keys)) {
    const k = keyTokens(h, s, dark)
    const f = fixedTokens(h, s)
    Object.assign(tokens, {
      [key]: k.color, [`on-${key}`]: k.onColor, [`${key}-container`]: k.container, [`on-${key}-container`]: k.onContainer,
      [`${key}-fixed`]: f.fixed, [`${key}-fixed-dim`]: f.fixedDim, [`on-${key}-fixed`]: f.onFixed, [`on-${key}-fixed-variant`]: f.onFixedVariant,
    })
  }
  return { ...tokens, ...(dark ? ERROR_DARK : ERROR_LIGHT), ...surfaceTokens(p.h, dark) }
}
