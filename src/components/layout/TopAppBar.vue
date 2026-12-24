<script setup lang="ts">
/*
 * The page's top bar: a large M3 search bar pill (opens MSpotlightSearch) and, from the expanded size class up,
 * the site settings as a floating MToolbar (theme, direction, palette, font, motion, language, GitHub). Narrower, the
 * settings collapse into one "Customize" button that opens them all in a bottom sheet.
 */
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  MBottomSheet,
  MColorPickerModal,
  MDivider,
  MIcon,
  MIconButton,
  MMenu,
  MMenuGroup,
  MMenuItem,
  MShape,
  MToolbar,
  MTooltip,
  useColorPalette,
  useReducedMotion,
  useTheme,
  useWindowSizeClass,
} from '@m3ui-vue/m3ui-vue'
import SettingsPanels from './SettingsPanels.vue'
import { spotlightOpen } from '@/composables/useSpotlightSearch'
import { logoClicked } from '@/composables/useBambo'
import { siteDirection, toggleSiteDirection } from '@/composables/useSiteDirection'
import {
  activeFontId,
  activeMonoFontId,
  fontOptions,
  fontStack,
  loadFontPreviews,
  monoFontOptions,
  setSiteFont,
  setSiteMonoFont,
} from '@/composables/useSiteFont'
import { activeLocaleId, localeOptions, setSiteLocale } from '@/composables/useSiteLocale'
import { siteMotionScheme, setSiteMotionScheme } from '@/composables/useSiteMotion'

const props = defineProps<{ layout: 'compact' | 'rail' | 'docked'; panelOpen: boolean }>()
defineEmits<{ menuClick: [] }>()

const router = useRouter()
const { widthClass } = useWindowSizeClass()
// The toolbar needs ~21rem beside the search bar: expanded (840px) and up
const wide = computed(() => widthClass.value !== 'compact' && widthClass.value !== 'medium')
const showMenu = computed(() => props.layout === 'compact' || (props.layout === 'docked' && !props.panelOpen))

const { theme, cycle } = useTheme()
const { seed, setSeed, palette, contrast, setContrast } = useColorPalette()
const contrastModel = computed(() => (contrast.value === 'system' ? 'standard' : contrast.value))
const themeIcon = computed(() => (theme.value === 'dark' ? 'dark_mode' : theme.value === 'light' ? 'light_mode' : 'brightness_auto'))
const themeLabel = computed(() => (theme.value === 'dark' ? 'Dark' : theme.value === 'light' ? 'Light' : 'System'))

// "Your own color": the whole site's scheme generated from a seed (dynamic color)
const seedPickerOpen = ref(false)
const seedDraft = ref('#0b57d0')
function openSeedPicker() {
  if (seed.value) seedDraft.value = seed.value.seed
  seedPickerOpen.value = true
}

// Motion: the scheme (docs-only, useSiteMotion) and the library's own reduced-motion choice
const { mode: motionMode } = useReducedMotion()
const setMotionMode = (v: unknown) => { motionMode.value = v as 'system' | 'always' }

const sheetOpen = ref(false)
function openSheet() {
  loadFontPreviews()
  sheetOpen.value = true
}

function onLogo() {
  logoClicked()
  router.push('/')
}

const GITHUB = 'https://github.com/m3ui-vue/m3ui-vue'
const githubPath =
  'M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.607.069-.607 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.337-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.6 9.6 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z'
</script>

<template>
  <header
    class="flex shrink-0 items-center gap-2 px-2 sm:gap-3 sm:px-4 lg:px-6"
    :class="layout === 'compact' ? 'h-16' : 'h-20'"
  >
    <MIconButton v-if="showMenu" icon="menu" label="Open navigation" @click="$emit('menuClick')" />

    <!-- Phones have no rail: the logo lives here (and still counts Bambo's nine clicks) -->
    <button
      v-if="layout === 'compact'"
      type="button"
      aria-label="M3UI Vue home"
      class="relative flex size-10 shrink-0 cursor-pointer select-none items-center justify-center rounded-xl text-primary focus-visible:outline-none"
      v-focus-ring
      @click="onLogo"
    >
      <span class="absolute inset-0" aria-hidden="true"><MShape shape="Cookie9Sided" class="size-full" /></span>
      <MIcon name="widgets" :size="20" class="relative text-on-primary" />
    </button>

    <!-- Search: M3's search bar look (56dp pill, surface-container-high); the search itself is MSpotlightSearch -->
    <button
      type="button"
      class="group relative flex min-w-0 max-w-[42rem] flex-1 cursor-pointer items-center gap-3 overflow-hidden rounded-full bg-surface-container-high pe-2 ps-4 text-start text-on-surface-variant focus-visible:outline-none"
      :class="layout === 'compact' ? 'h-12' : 'h-14'"
      v-state-layer
      v-ripple
      v-focus-ring
      aria-keyshortcuts="/"
      data-tour="docs-search"
      @click="spotlightOpen = true"
    >
      <MIcon name="search" :size="24" class="shrink-0 text-on-surface" />
      <span class="min-w-0 flex-1 truncate text-body-large">
        Search<span class="hidden sm:inline"> components, composables, pages…</span>
      </span>
      <kbd
        class="hidden h-8 min-w-8 shrink-0 items-center justify-center rounded-full bg-surface-container-highest px-2 font-mono text-label-large text-on-surface sm:flex"
        aria-hidden="true"
      >/</kbd>
    </button>

    <!-- On phones the search takes every free pixel; wider, it stops at 42rem and the actions go to the end -->
    <div v-if="layout !== 'compact'" class="flex-1" />

    <!-- Settings: a floating toolbar where it fits -->
    <MToolbar v-if="wide" variant="floating" class="shrink-0">
      <MTooltip :text="`Theme: ${themeLabel}`">
        <MIconButton :icon="themeIcon" label="Toggle theme" @click="cycle" />
      </MTooltip>
      <MTooltip :text="siteDirection === 'rtl' ? 'Direction: right to left' : 'Direction: left to right'">
        <MIconButton
          :icon="siteDirection === 'rtl' ? 'format_textdirection_r_to_l' : 'format_textdirection_l_to_r'"
          label="Toggle right-to-left layout"
          :checked="siteDirection === 'rtl'"
          morph
          @click="toggleSiteDirection"
        />
      </MTooltip>
      <!-- The settings menus are M3 Expressive menus: rounded groups split by gaps, selectable items -->
      <MMenu variant="expressive" align="end" :max-height="640">
        <template #trigger="{ open }">
          <MIconButton icon="palette" label="Color palette" morph :class="open && 'bg-on-surface/8'" />
        </template>
        <MMenuGroup title="Color palette">
          <div class="px-3 pb-2 pt-1">
            <SettingsPanels part="swatches" />
          </div>
        </MMenuGroup>
        <MMenuGroup>
          <MMenuItem
            icon="colorize"
            :selected="palette === 'seed'"
            :supporting-text="seed ? seed.seed : 'Generate a scheme from any color'"
            @click="openSeedPicker"
          >Your own color…</MMenuItem>
        </MMenuGroup>
        <MMenuGroup title="Contrast" :model-value="contrastModel" @update:model-value="(v: unknown) => setContrast(v as 'standard' | 'medium' | 'high')">
          <MMenuItem value="standard" icon="contrast" keep-open>Default</MMenuItem>
          <MMenuItem value="medium" icon="exposure" keep-open>Medium</MMenuItem>
          <MMenuItem value="high" icon="tonality" keep-open>High</MMenuItem>
        </MMenuGroup>
      </MMenu>
      <MMenu variant="expressive" align="end" :max-height="720">
        <template #trigger="{ open }">
          <MIconButton icon="text_fields" label="Font" morph :class="open && 'bg-on-surface/8'" @click="loadFontPreviews" />
        </template>
        <MMenuGroup title="Font" :model-value="activeFontId" @update:model-value="(v: unknown) => setSiteFont(v as string)">
          <!-- Several columns so every font fits without scrolling -->
          <div class="grid w-[30rem] max-w-[calc(100vw-3rem)] grid-cols-3">
            <MMenuItem v-for="f in fontOptions" :key="f.id" :value="f.id" keep-open>
              <span :style="{ fontFamily: fontStack(f) }">{{ f.label }}</span>
            </MMenuItem>
          </div>
        </MMenuGroup>
        <MMenuGroup title="Code font" :model-value="activeMonoFontId" @update:model-value="(v: unknown) => setSiteMonoFont(v as string)">
          <div class="grid w-[30rem] max-w-[calc(100vw-3rem)] grid-cols-3">
            <MMenuItem v-for="f in monoFontOptions" :key="f.id" :value="f.id" keep-open>
              <span :style="{ fontFamily: fontStack(f, 'mono') }">{{ f.label }}</span>
            </MMenuItem>
          </div>
        </MMenuGroup>
      </MMenu>
      <MMenu variant="expressive" align="end">
        <template #trigger="{ open }">
          <MIconButton icon="motion_mode" label="Motion" morph :class="open && 'bg-on-surface/8'" />
        </template>
        <MMenuGroup title="Motion scheme" :model-value="siteMotionScheme" @update:model-value="(v: unknown) => setSiteMotionScheme(v as 'standard' | 'expressive')">
          <MMenuItem value="standard" icon="animation" supporting-text="Calm springs, the M3 default" keep-open>Standard</MMenuItem>
          <MMenuItem value="expressive" icon="motion_mode" supporting-text="Bouncier springs, M3 Expressive" keep-open>Expressive</MMenuItem>
        </MMenuGroup>
        <MMenuGroup title="Reduce motion" :model-value="motionMode" @update:model-value="setMotionMode">
          <MMenuItem value="system" icon="devices" supporting-text="Follows the device's setting" keep-open>Follow device</MMenuItem>
          <MMenuItem value="always" icon="motion_photos_off" supporting-text="Cuts animations down" keep-open>Always</MMenuItem>
        </MMenuGroup>
      </MMenu>
      <MMenu variant="expressive" align="end" :max-height="560">
        <template #trigger="{ open }">
          <MIconButton icon="translate" label="Language" morph :class="open && 'bg-on-surface/8'" />
        </template>
        <MMenuGroup title="Components' language" :model-value="activeLocaleId" @update:model-value="(v: unknown) => setSiteLocale(v as string)">
          <MMenuItem v-for="l in localeOptions" :key="l.id" :value="l.id">{{ l.label }}</MMenuItem>
        </MMenuGroup>
        <MMenuGroup>
          <p class="max-w-56 px-3 py-2 text-body-small text-on-surface-variant">This site's own text stays in English for now</p>
        </MMenuGroup>
      </MMenu>
      <MDivider vertical class="mx-1 h-6 self-center" />
      <MTooltip text="GitHub">
        <a
          :href="GITHUB"
          target="_blank"
          rel="noopener"
          aria-label="GitHub"
          class="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-on-surface/8 focus-visible:outline-none"
          v-focus-ring
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path :d="githubPath" /></svg>
        </a>
      </MTooltip>
    </MToolbar>

    <!-- Narrower: one button for all of it -->
    <template v-else>
      <MIconButton
        v-if="layout !== 'compact'"
        :icon="themeIcon"
        label="Toggle theme"
        @click="cycle"
      />
      <MIconButton icon="tune" label="Customize" variant="tonal" morph @click="openSheet" />
    </template>
  </header>

  <MBottomSheet v-model="sheetOpen" title="Customize">
    <div class="px-6 pb-6">
      <SettingsPanels part="all" @seed="openSeedPicker" />
      <a
        :href="GITHUB"
        target="_blank"
        rel="noopener"
        class="mt-6 flex items-center gap-3 rounded-full bg-surface-container-high px-5 py-3 text-label-large font-medium text-on-surface transition-colors hover:bg-surface-container-highest"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path :d="githubPath" /></svg>
        <span class="flex-1">GitHub</span>
        <MIcon name="open_in_new" :size="18" class="text-on-surface-variant" />
      </a>
    </div>
  </MBottomSheet>

  <MColorPickerModal
    v-model="seedDraft"
    v-model:show="seedPickerOpen"
    title="Your own color"
    @update:model-value="setSeed($event)"
  />
</template>
