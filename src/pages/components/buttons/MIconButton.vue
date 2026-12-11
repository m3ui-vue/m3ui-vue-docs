<script setup lang="ts">
import { ref } from 'vue'
import { MIconButton, MToolbar } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const toggles = ref({ standard: true, filled: true, tonal: false, outlined: true })
const playing = ref(false)
const bookmarked = ref(false)
const squared = ref({ filled: false, tonal: true })

const iconButtonProps: PropDef[] = [
  { name: 'icon', type: 'string', description: 'Material Symbol icon name' },
  { name: 'label', type: 'string', description: 'Accessible label (aria-label and title)' },
  { name: 'variant', type: "'standard' | 'filled' | 'tonal' | 'outlined'", default: "'standard'", description: 'Visual style' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | string", description: 'An M3 role or any CSS color (#fff over a photo, rgb(0 0 0 / 0.3) for a scrim-like filled button, currentColor to follow the surrounding text). Standard and outlined use it for the icon; filled for the container with white (or the role\'s on-color) on it; tonal for a 20% container with the color on it. Disabled buttons and toggles keep their own colors' },
  { name: 'contentColor', type: 'string', description: 'Icon color over what the variant and color give: an M3 role (on-surface…) or any CSS color (#000 on a white filled button). Disabled buttons and toggles keep their own' },
  { name: 'shape', type: "'rounded' | 'squared'", default: "'rounded'", description: 'Button shape — rounded (pill, always) or squared (corner radius scales with size: 12px xs/sm, 16px md, 28px lg/xl)' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | number", default: "'sm'", description: "M3's 5-tier icon button sizing (xs:32, sm:40, md:56, lg:96, xl:136), or a custom pixel value" },
  { name: 'width', type: "'narrow' | 'default' | 'uniform' | 'wide'", default: "'default'", description: "M3 Expressive width option: narrow and wide keep the height and change only the width (sm: 32 / 40 / 52px). 'uniform' (Compose's name) is the same as 'default'. Ignored with a numeric size" },
  { name: 'vibrant', type: 'boolean', default: 'false', description: "The spec's vibrant colors (Compose's *VibrantColors / outlinedIconButtonVibrantBorder): a standard or outlined button's icon is on-surface-variant whatever container it sits in (by default it follows the container's content color, --m3-content-color), and an outlined button's border is outline-variant instead of following the icon color. A toggle with morph gets them by default" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction' },
  { name: 'to', type: 'string | RouteLocationRaw', description: 'Vue Router destination — renders as RouterLink instead of button' },
  { name: 'rippleColor', type: 'string', description: "Any CSS color for the press ripple; defaults to the button's content color. Same ripple as the v-ripple directive" },
  { name: 'morph', type: 'boolean', default: 'false', description: "M3 Expressive's shape morph (Compose's shapes overloads; the default shape ones keep a static shape): the corners close to the tier's pressed shape while pressed (8px xs/sm, 12px md, 16px lg/xl), and a toggle also squares off when checked (a squared one turns round). A standard or outlined toggle with morph takes the vibrant colors, as Compose's shapes overloads do" },
  { name: 'checked', type: 'boolean', description: 'Makes it a toggle button (v-model:checked): selected colors and a filled icon; its shape changes only with morph. Leave it unset for a plain icon button' },
  { name: 'checkedIcon', type: 'string', description: "Icon shown while checked, when it differs from icon (e.g. 'pause' for 'play_arrow')" },
  { name: 'iconFilled', type: 'boolean', default: 'false', description: "Draws the icon filled (Material Symbols' FILL axis) without making it a toggle, e.g. a player's skip buttons" },
]

const iconButtonEvents: EventDef[] = [
  { name: 'update:checked', payload: 'boolean', description: 'Emitted on click when checked is set — powers v-model:checked' },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">MIconButton</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A button that shows only an icon — four visual styles, the same 5-tier expressive sizing as MButton.
    </p>

    <ComponentDemo
      title="Variants"
      description="Four icon button styles."
      :code="`<template>
  <MIconButton icon=&quot;settings&quot; label=&quot;Settings&quot; variant=&quot;standard&quot; />
  <MIconButton icon=&quot;settings&quot; label=&quot;Settings&quot; variant=&quot;filled&quot; />
  <MIconButton icon=&quot;settings&quot; label=&quot;Settings&quot; variant=&quot;tonal&quot; />
  <MIconButton icon=&quot;settings&quot; label=&quot;Settings&quot; variant=&quot;outlined&quot; />
</template>`"
    >
      <MIconButton icon="settings" label="Settings" variant="standard" />
      <MIconButton icon="settings" label="Settings" variant="filled" />
      <MIconButton icon="settings" label="Settings" variant="tonal" />
      <MIconButton icon="settings" label="Settings" variant="outlined" />
    </ComponentDemo>

    <ComponentDemo
      title="Width"
      description="M3 Expressive icon buttons come in three widths at every size: narrow, default (square) and wide. The height stays, so they line up in a row; wide gives a primary action more weight, narrow fits a dense toolbar."
      :code="`<MIconButton icon=&quot;edit&quot; label=&quot;Edit&quot; variant=&quot;tonal&quot; width=&quot;narrow&quot; />
<MIconButton icon=&quot;edit&quot; label=&quot;Edit&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;edit&quot; label=&quot;Edit&quot; variant=&quot;tonal&quot; width=&quot;wide&quot; />
<MIconButton icon=&quot;send&quot; label=&quot;Send&quot; variant=&quot;filled&quot; size=&quot;md&quot; width=&quot;wide&quot; />`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MIconButton icon="edit" label="Edit" variant="tonal" width="narrow" />
        <MIconButton icon="edit" label="Edit" variant="tonal" />
        <MIconButton icon="edit" label="Edit" variant="tonal" width="wide" />
        <MIconButton icon="send" label="Send" variant="filled" size="md" width="narrow" />
        <MIconButton icon="send" label="Send" variant="filled" size="md" />
        <MIconButton icon="send" label="Send" variant="filled" size="md" width="wide" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="Five preset sizes or a custom pixel value. The smaller ones still take 48x48 in the layout, their container centered in it (M3's minimum interactive size, Compose's minimumInteractiveComponentSize), so icon buttons side by side sit 48px apart; on a touch screen that whole box takes the tap. A margin utility on the button, or --m3-min-interactive-size: 0px on a container (Compose's LocalMinimumInteractiveComponentSize), turns it off."
      :code="`<MIconButton icon=&quot;favorite&quot; size=&quot;xs&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;favorite&quot; size=&quot;sm&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;favorite&quot; size=&quot;md&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;favorite&quot; size=&quot;lg&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;favorite&quot; size=&quot;xl&quot; variant=&quot;tonal&quot; />`"
    >
      <div class="flex flex-col items-start gap-3">
        <MIconButton icon="favorite" label="XS" size="xs" variant="tonal" />
        <MIconButton icon="favorite" label="SM" size="sm" variant="tonal" />
        <MIconButton icon="favorite" label="MD" size="md" variant="tonal" />
        <MIconButton icon="favorite" label="LG" size="lg" variant="tonal" />
        <MIconButton icon="favorite" label="XL" size="xl" variant="tonal" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shape"
      description="Rounded (default) or squared."
      :code="`<MIconButton icon=&quot;settings&quot; shape=&quot;rounded&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;settings&quot; shape=&quot;squared&quot; variant=&quot;tonal&quot; />`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MIconButton icon="settings" label="Rounded" shape="rounded" variant="filled" />
        <MIconButton icon="settings" label="Squared" shape="squared" variant="filled" />
        <MIconButton icon="settings" label="Rounded" shape="rounded" variant="tonal" />
        <MIconButton icon="settings" label="Squared" shape="squared" variant="tonal" />
        <MIconButton icon="settings" label="Rounded" shape="rounded" variant="outlined" />
        <MIconButton icon="settings" label="Squared" shape="squared" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vibrant outline"
      description="By default an outlined icon button's border follows its icon color, like Compose's outlinedIconButtonBorder. vibrant switches to the spec's outline-variant border (outlinedIconButtonVibrantBorder), lighter next to the icon."
      :code="`<MIconButton icon=&quot;bookmark&quot; variant=&quot;outlined&quot; />
<MIconButton icon=&quot;bookmark&quot; variant=&quot;outlined&quot; vibrant />
<MIconButton icon=&quot;bookmark&quot; variant=&quot;outlined&quot; vibrant disabled />`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MIconButton icon="bookmark" label="Default outline" variant="outlined" />
        <MIconButton icon="bookmark" label="Vibrant outline" variant="outlined" vibrant />
        <MIconButton icon="bookmark" label="Vibrant outline" variant="outlined" size="md" vibrant />
        <MIconButton icon="bookmark" label="Vibrant outline, disabled" variant="outlined" vibrant disabled />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Press morph (Expressive)"
      description="With morph, an icon button closes its corners to the tier's pressed shape while held, as Compose's IconButton with shapes = IconButtonDefaults.shapes(). Without it the shape is static, like Compose's default overloads; toggles morph only with it too (see Toggle)."
      :code="`<MIconButton icon=&quot;edit&quot; variant=&quot;filled&quot; morph />
<MIconButton icon=&quot;edit&quot; variant=&quot;tonal&quot; size=&quot;md&quot; morph />`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MIconButton icon="edit" label="Edit" variant="filled" morph />
        <MIconButton icon="share" label="Share" variant="tonal" size="md" morph />
        <MIconButton icon="favorite" label="Favorite" variant="outlined" size="lg" shape="squared" morph />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Container content color"
      description="Like Compose's IconButton, which takes LocalContentColor, standard and outlined buttons (and an unchecked standard or outlined toggle) take their icon color from the container: --m3-content-color, set as Compose's containers provide it: MToolbar, MBottomAppBar, MAppBar and MCard pass their own content color (on-primary-container on a vibrant toolbar or bar), sheets, rails, drawers and the search bar's leading icon and results give on-surface, and a dialog's actions primary. Put --m3-content-color: currentColor on any element to make the buttons inside follow its text color. Without one they use on-surface-variant, the spec's color, which vibrant fixes whatever the container."
      :code="`<!-- Follows the vibrant toolbar's on-primary-container -->
<MToolbar variant=&quot;floating&quot; color=&quot;primary&quot;>
  <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; />
  <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; variant=&quot;outlined&quot; />
  <MIconButton icon=&quot;format_underlined&quot; label=&quot;Underline&quot; vibrant />
</MToolbar>

<!-- Any container: follow its text color -->
<div class=&quot;text-tertiary [--m3-content-color:currentColor]&quot;>
  <MIconButton icon=&quot;star&quot; label=&quot;Star&quot; />
  <MIconButton icon=&quot;star&quot; label=&quot;Star&quot; disabled />
</div>`"
    >
      <div class="flex flex-wrap items-center gap-6">
        <MToolbar variant="floating" color="primary">
          <MIconButton icon="format_bold" label="Bold" />
          <MIconButton icon="format_italic" label="Italic" variant="outlined" />
          <MIconButton icon="format_underlined" label="Underline (vibrant)" vibrant />
        </MToolbar>
        <div class="flex items-center text-tertiary [--m3-content-color:currentColor]">
          <MIconButton icon="star" label="Star" />
          <MIconButton icon="star" label="Star (disabled)" disabled />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Color"
      description="color takes an M3 role or any CSS color. Standard and outlined buttons use it for the icon, filled ones for the container (white on a CSS color, the role's on-color on a role), tonal ones for a light container. Over media, a white standard button or a translucent black filled one stays readable on any frame."
      :code="`<MIconButton icon=&quot;send&quot; label=&quot;Send&quot; color=&quot;primary&quot; />
<MIconButton icon=&quot;delete&quot; label=&quot;Delete&quot; color=&quot;error&quot; variant=&quot;outlined&quot; />
<MIconButton icon=&quot;favorite&quot; label=&quot;Like&quot; color=&quot;#e5533d&quot; variant=&quot;tonal&quot; />
<MIconButton icon=&quot;bolt&quot; label=&quot;Boost&quot; color=&quot;tertiary&quot; variant=&quot;filled&quot; />

<!-- Over a video or a photo -->
<MIconButton icon=&quot;close&quot; label=&quot;Close&quot; color=&quot;#fff&quot; />
<MIconButton icon=&quot;play_arrow&quot; label=&quot;Play&quot; variant=&quot;filled&quot; color=&quot;rgb(0 0 0 / 0.3)&quot; size=&quot;md&quot; icon-filled />`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <MIconButton icon="send" label="Send" color="primary" />
          <MIconButton icon="delete" label="Delete" color="error" variant="outlined" />
          <MIconButton icon="favorite" label="Like" color="#e5533d" variant="tonal" />
          <MIconButton icon="bolt" label="Boost" color="tertiary" variant="filled" />
          <MIconButton icon="send" label="Send (disabled)" color="primary" disabled />
        </div>
        <div class="relative flex h-40 items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-amber-300 via-rose-400 to-indigo-700">
          <MIconButton icon="close" label="Close" color="#fff" class="absolute top-2 end-2" />
          <div class="flex items-center gap-4">
            <MIconButton icon="replay_10" label="Back 10 seconds" variant="filled" color="rgb(0 0 0 / 0.3)" />
            <MIconButton icon="play_arrow" label="Play" variant="filled" color="rgb(0 0 0 / 0.3)" size="md" icon-filled />
            <MIconButton icon="forward_10" label="Forward 10 seconds" variant="filled" color="rgb(0 0 0 / 0.3)" />
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Toggle"
      description="Give it checked (v-model:checked) and it becomes an icon toggle button: it fills its icon and takes the selected colors when checked, keeping its shape (Compose's default IconToggleButton overload). With morph (Compose's shapes overload) a round button squares off while checked and a squared one turns round, both squeeze a little while pressed, and a standard or outlined one takes the vibrant colors."
      :code="`<MIconButton v-model:checked=&quot;favorite&quot; icon=&quot;favorite&quot; label=&quot;Favorite&quot; />
<MIconButton v-model:checked=&quot;favorite&quot; icon=&quot;favorite&quot; label=&quot;Favorite&quot; variant=&quot;filled&quot; />
<MIconButton v-model:checked=&quot;favorite&quot; icon=&quot;favorite&quot; label=&quot;Favorite&quot; variant=&quot;tonal&quot; />
<MIconButton v-model:checked=&quot;favorite&quot; icon=&quot;favorite&quot; label=&quot;Favorite&quot; variant=&quot;outlined&quot; />

<!-- morph: squares off while checked (a squared one turns round) -->
<MIconButton v-model:checked=&quot;favorite&quot; icon=&quot;favorite&quot; label=&quot;Favorite&quot; variant=&quot;filled&quot; morph />
<MIconButton v-model:checked=&quot;pinned&quot; icon=&quot;push_pin&quot; label=&quot;Pin&quot; variant=&quot;filled&quot; shape=&quot;squared&quot; morph />`"
      :script="`import { ref } from 'vue'

const favorite = ref(true)
const pinned = ref(false)`"
    >
      <div class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <MIconButton v-model:checked="toggles.standard" icon="favorite" label="Favorite" />
          <MIconButton v-model:checked="toggles.filled" icon="favorite" label="Favorite" variant="filled" />
          <MIconButton v-model:checked="toggles.tonal" icon="favorite" label="Favorite" variant="tonal" />
          <MIconButton v-model:checked="toggles.outlined" icon="favorite" label="Favorite" variant="outlined" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <MIconButton v-model:checked="toggles.standard" icon="favorite" label="Favorite" morph />
          <MIconButton v-model:checked="toggles.filled" icon="favorite" label="Favorite" variant="filled" morph />
          <MIconButton v-model:checked="squared.filled" icon="push_pin" label="Pin" variant="filled" shape="squared" morph />
          <MIconButton v-model:checked="squared.tonal" icon="push_pin" label="Pin" variant="tonal" shape="squared" morph />
          <MIconButton v-model:checked="squared.filled" icon="push_pin" label="Pin" variant="filled" shape="squared" size="md" morph />
          <MIconButton v-model:checked="squared.tonal" icon="push_pin" label="Pin" variant="tonal" size="md" morph />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Different icon when checked"
      description="checkedIcon swaps the glyph while checked, for pairs like play and pause."
      :code="`<MIconButton v-model:checked=&quot;playing&quot; icon=&quot;play_arrow&quot; checked-icon=&quot;pause&quot; label=&quot;Play&quot; variant=&quot;filled&quot; size=&quot;md&quot; />
<MIconButton v-model:checked=&quot;bookmarked&quot; icon=&quot;bookmark&quot; checked-icon=&quot;bookmark_added&quot; label=&quot;Bookmark&quot; />`"
      :script="`import { ref } from 'vue'

const playing = ref(false)
const bookmarked = ref(false)`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MIconButton v-model:checked="playing" icon="play_arrow" checked-icon="pause" label="Play" variant="filled" size="md" />
        <MIconButton v-model:checked="bookmarked" icon="bookmark" checked-icon="bookmark_added" label="Bookmark" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="iconButtonProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="iconButtonEvents" />

    <ComponentPager current="MIconButton" />
  </div>
</template>
