// Sample sources shared by the AI kit's citation demos
import type { AiSource } from '@m3ui-vue/m3ui-vue'

export const colorSources: AiSource[] = [
  {
    title: 'Color roles',
    url: 'https://m3.material.io/styles/color/roles',
    site: 'Material Design',
    snippet: 'Color roles are like the "numbers" in a paint-by-number canvas: they are the connective tissue between elements of the UI and what color goes where.',
    date: 'Mar 2025',
  },
  {
    title: 'Static and dynamic color',
    url: 'https://m3.material.io/styles/color/system/overview',
    site: 'Material Design',
    snippet: 'Dynamic color takes a single color from a user\'s wallpaper or in-app content and creates an accessible color scheme.',
  },
  {
    title: 'Colors',
    url: 'https://m3ui.dev/colors',
    site: 'm3ui.dev',
    snippet: 'Every color role as a CSS variable and Tailwind classes, in light and dark, for each palette.',
  },
  {
    title: 'Web Content Accessibility Guidelines: contrast (minimum)',
    url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum',
    site: 'W3C',
    snippet: 'The visual presentation of text and images of text has a contrast ratio of at least 4.5:1.',
  },
]

export const colorAnswer = `Material 3 names colors by role rather than by hue [1]: primary, secondary and tertiary for accents, containers for softer fills, surfaces for backgrounds and an "on" color for whatever sits on each of them.

A whole scheme can come from one seed color, which is how dynamic color follows a user's wallpaper [2]. In m3ui-vue every role is a CSS variable and a Tailwind class, so a palette switch restyles everything at once [3].

The on-color pairing is what keeps text readable: each pair is chosen for at least a 4.5:1 contrast [1, 4].`
