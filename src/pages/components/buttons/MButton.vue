<script setup lang="ts">
import { MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const buttonProps: PropDef[] = [
  { name: 'variant', type: "'filled' | 'tonal' | 'outlined' | 'text' | 'elevated'", default: "'filled'", description: 'Visual style of the button' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | CSS color", default: "'primary'", description: "A color role or any CSS color string. A role paints every variant with its own tokens: filled uses the role and its on-color, tonal its container (tertiary → tertiary-container; primary keeps the spec's secondary-container), elevated/outlined/text the role as the label color. Roles other than primary and error are a plus over Compose, whose buttons take colors only through ButtonColors" },
  { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'HTML button type' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a spinner and disables the button' },
  { name: 'icon', type: 'string', description: 'Material Symbol icon name shown next to the label' },
  { name: 'iconPos', type: "'leading' | 'trailing'", default: "'leading'", description: 'Which side of the label the icon renders on' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'sm'", description: "M3's 5-tier expressive button sizing (xs: 32px, sm: 40px, md: 56px, lg: 96px, xl: 136px) — lg/xl are meant for hero-style prominent buttons, not everyday UI" },
  { name: 'shape', type: "'rounded' | 'squared'", default: "'rounded'", description: 'Button shape — rounded (pill, always) or squared (corner radius scales with size: 12px xs/sm, 16px md, 28px lg/xl)' },
  { name: 'morph', type: 'boolean', default: 'false', description: "M3 Expressive's press morph (Compose's shapes = ButtonDefaults.shapes()): the corners close to the tier's pressed shape while pressed (8px xs/sm, 12px md, 16px lg/xl) and open back, on a spring without bounce. Can be set for the whole app with createM3UI's defaults or expressive (Setup › Global defaults)." },
  { name: 'to', type: 'string | RouteLocationRaw', description: 'Vue Router destination — renders as RouterLink instead of button' },
  { name: 'href', type: 'string', description: 'A URL: renders an <a href> with the same look and state layer, for external links. Disabled, it is a disabled button with no href. A web plus, not in Compose' },
  { name: 'target', type: 'string', description: "With href: the link's target ('_blank' for a new tab)" },
  { name: 'rel', type: 'string', description: "With href: the link's rel. Defaults to 'noopener noreferrer' when target is '_blank'" },
  { name: 'contentColor', type: 'string', description: "Label and icon color, over what the variant and color give: an M3 role (on-surface for a neutral text button, on-primary-container…) or any CSS color (#000 on a white filled button). Disabled buttons keep their own" },
  { name: 'rippleColor', type: 'string', description: "Any CSS color for the press ripple; defaults to the button's content color. Same ripple as the v-ripple directive" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MButton</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The standard M3 button — five variants, five expressive size tiers, and either color.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Variants"
      description="Five button variants following the M3 specification."
      :code="`<template>
  <MButton variant=&quot;filled&quot;>Filled</MButton>
  <MButton variant=&quot;tonal&quot;>Tonal</MButton>
  <MButton variant=&quot;elevated&quot;>Elevated</MButton>
  <MButton variant=&quot;outlined&quot;>Outlined</MButton>
  <MButton variant=&quot;text&quot;>Text</MButton>
</template>`"
    >
      <MButton variant="filled">Filled</MButton>
      <MButton variant="tonal">Tonal</MButton>
      <MButton variant="elevated">Elevated</MButton>
      <MButton variant="outlined">Outlined</MButton>
      <MButton variant="text">Text</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="With Icons"
      description="Buttons with a leading Material Symbol icon."
      :code="`<template>
  <MButton icon=&quot;add&quot;>Create</MButton>
  <MButton variant=&quot;tonal&quot; icon=&quot;edit&quot;>Edit</MButton>
  <MButton variant=&quot;outlined&quot; icon=&quot;delete&quot;>Delete</MButton>
</template>`"
    >
      <MButton icon="add">Create</MButton>
      <MButton variant="tonal" icon="edit">Edit</MButton>
      <MButton variant="outlined" icon="delete">Delete</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Trailing Icon"
      description="iconPos='trailing' puts the icon after the label instead of before it — useful for a 'Next' or 'Open' style button."
      :code="`<template>
  <MButton icon=&quot;arrow_forward&quot; icon-pos=&quot;trailing&quot;>Next</MButton>
  <MButton variant=&quot;outlined&quot; icon=&quot;open_in_new&quot; icon-pos=&quot;trailing&quot;>Open</MButton>
</template>`"
    >
      <MButton icon="arrow_forward" icon-pos="trailing">Next</MButton>
      <MButton variant="outlined" icon="open_in_new" icon-pos="trailing">Open</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Color Roles"
      description="color='secondary' or 'tertiary' paints every variant with that role's own tokens: tonal buttons use the role's container. Not in Compose (a plus): there you'd pass ButtonColors."
      :code="`<template>
  <MButton color=&quot;secondary&quot;>Secondary</MButton>
  <MButton color=&quot;secondary&quot; variant=&quot;tonal&quot;>Tonal</MButton>
  <MButton color=&quot;secondary&quot; variant=&quot;outlined&quot;>Outlined</MButton>
  <MButton color=&quot;tertiary&quot;>Tertiary</MButton>
  <MButton color=&quot;tertiary&quot; variant=&quot;tonal&quot;>Tonal</MButton>
  <MButton color=&quot;tertiary&quot; variant=&quot;elevated&quot;>Elevated</MButton>
  <MButton color=&quot;tertiary&quot; variant=&quot;text&quot;>Text</MButton>
</template>`"
    >
      <MButton color="secondary">Secondary</MButton>
      <MButton color="secondary" variant="tonal">Tonal</MButton>
      <MButton color="secondary" variant="outlined">Outlined</MButton>
      <MButton color="tertiary">Tertiary</MButton>
      <MButton color="tertiary" variant="tonal">Tonal</MButton>
      <MButton color="tertiary" variant="elevated">Elevated</MButton>
      <MButton color="tertiary" variant="text">Text</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Error Color"
      description="Use color='error' for destructive actions."
      :code="`<template>
  <MButton color=&quot;error&quot;>Delete</MButton>
  <MButton color=&quot;error&quot; variant=&quot;tonal&quot;>Remove</MButton>
  <MButton color=&quot;error&quot; variant=&quot;outlined&quot;>Cancel</MButton>
  <MButton color=&quot;error&quot; variant=&quot;text&quot;>Discard</MButton>
</template>`"
    >
      <MButton color="error">Delete</MButton>
      <MButton color="error" variant="tonal">Remove</MButton>
      <MButton color="error" variant="outlined">Cancel</MButton>
      <MButton color="error" variant="text">Discard</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Colors"
      description="Pass any CSS color (hex, rgb(), a name, var(--x)) to override the button's primary color. With a hex color the label turns black or white, whichever reads better (contentColor overrides it)."
      :code="`<template>
  <MButton color=&quot;#e91e63&quot;>Pink</MButton>
  <MButton color=&quot;#ffeb3b&quot;>Yellow</MButton>
  <MButton color=&quot;#ff9800&quot; variant=&quot;tonal&quot;>Orange</MButton>
  <MButton color=&quot;teal&quot; variant=&quot;tonal&quot;>Teal</MButton>
  <MButton color=&quot;teal&quot; variant=&quot;elevated&quot;>Teal</MButton>
</template>`"
    >
      <MButton color="#e91e63">Pink</MButton>
      <MButton color="#ffeb3b">Yellow</MButton>
      <MButton color="#ff9800" variant="tonal">Orange</MButton>
      <MButton color="teal" variant="tonal">Teal</MButton>
      <MButton color="teal" variant="elevated">Teal</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Content Color"
      description="contentColor sets the label and icon color over what the variant gives: on-surface for neutral text buttons (a menu bar, a toolbar), or a dark label on a light custom color, which otherwise gets white."
      :code="`<div class=&quot;flex flex-wrap items-center gap-6&quot;>
  <div class=&quot;flex rounded-lg bg-surface-container px-1&quot;>
    <MButton variant=&quot;text&quot; size=&quot;xs&quot; content-color=&quot;on-surface&quot;>File</MButton>
    <MButton variant=&quot;text&quot; size=&quot;xs&quot; content-color=&quot;on-surface&quot;>Edit</MButton>
    <MButton variant=&quot;text&quot; size=&quot;xs&quot; content-color=&quot;on-surface&quot;>View</MButton>
  </div>
  <div class=&quot;flex items-center gap-3 rounded-2xl bg-neutral-900 p-3&quot;>
    <MButton size=&quot;xs&quot; color=&quot;#fff&quot; content-color=&quot;#000&quot;>Subscribe</MButton>
    <MButton size=&quot;xs&quot; color=&quot;#ffd54f&quot; content-color=&quot;#3e2723&quot; icon=&quot;bolt&quot;>Boost</MButton>
  </div>
</div>`"
    >
      <div class="flex flex-wrap items-center gap-6">
        <div class="flex rounded-lg bg-surface-container px-1">
          <MButton variant="text" size="xs" content-color="on-surface">File</MButton>
          <MButton variant="text" size="xs" content-color="on-surface">Edit</MButton>
          <MButton variant="text" size="xs" content-color="on-surface">View</MButton>
        </div>
        <div class="flex items-center gap-3 rounded-2xl bg-neutral-900 p-3">
          <MButton size="xs" color="#fff" content-color="#000">Subscribe</MButton>
          <MButton size="xs" color="#ffd54f" content-color="#3e2723" icon="bolt">Boost</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="States"
      description="Loading and disabled states."
      :code="`<template>
  <MButton :loading=&quot;true&quot;>Saving...</MButton>
  <MButton :disabled=&quot;true&quot;>Disabled</MButton>
  <MButton variant=&quot;outlined&quot; :disabled=&quot;true&quot;>Disabled</MButton>
</template>`"
    >
      <MButton :loading="true">Saving...</MButton>
      <MButton :disabled="true">Disabled</MButton>
      <MButton variant="outlined" :disabled="true">Disabled</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="Five sizes following M3 spec. Default is sm (40px). xs and sm still take 48px of height in the layout, the button centered in it (M3's minimum interactive size, Compose's minimumInteractiveComponentSize); on a touch screen that box takes the tap. A margin utility on the button, or --m3-min-interactive-size: 0px on a container, turns it off."
      :code="`<div class=&quot;flex flex-col items-start gap-3&quot;>
  <MButton size=&quot;xs&quot; icon=&quot;add&quot;>Extra Small</MButton>
  <MButton size=&quot;sm&quot; icon=&quot;add&quot;>Small</MButton>
  <MButton size=&quot;md&quot; icon=&quot;add&quot;>Medium</MButton>
  <MButton size=&quot;lg&quot; icon=&quot;add&quot;>Large</MButton>
  <MButton size=&quot;xl&quot; icon=&quot;add&quot;>Extra Large</MButton>
</div>`"
    >
      <div class="flex flex-col items-start gap-3">
        <MButton size="xs" icon="add">Extra Small</MButton>
        <MButton size="sm" icon="add">Small</MButton>
        <MButton size="md" icon="add">Medium</MButton>
        <MButton size="lg" icon="add">Large</MButton>
        <MButton size="xl" icon="add">Extra Large</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shape"
      description="Rounded (pill, default) or squared shape — the squared corner radius scales with size (12px xs/sm, 16px md, 28px lg/xl), matching each M3 size tier's own ContainerShapeSquare token."
      :code="`<div class=&quot;flex flex-wrap items-center gap-3&quot;>
  <MButton shape=&quot;rounded&quot; icon=&quot;add&quot;>Rounded</MButton>
  <MButton shape=&quot;squared&quot; icon=&quot;add&quot;>Squared</MButton>
  <MButton shape=&quot;rounded&quot; variant=&quot;outlined&quot; icon=&quot;edit&quot;>Rounded</MButton>
  <MButton shape=&quot;squared&quot; variant=&quot;outlined&quot; icon=&quot;edit&quot;>Squared</MButton>
  <MButton shape=&quot;rounded&quot; variant=&quot;tonal&quot; icon=&quot;star&quot;>Rounded</MButton>
  <MButton shape=&quot;squared&quot; variant=&quot;tonal&quot; icon=&quot;star&quot;>Squared</MButton>
</div>`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MButton shape="rounded" icon="add">Rounded</MButton>
        <MButton shape="squared" icon="add">Squared</MButton>
        <MButton shape="rounded" variant="outlined" icon="edit">Rounded</MButton>
        <MButton shape="squared" variant="outlined" icon="edit">Squared</MButton>
        <MButton shape="rounded" variant="tonal" icon="star">Rounded</MButton>
        <MButton shape="squared" variant="tonal" icon="star">Squared</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Press morph (Expressive)"
      description="With morph, the corners close to the size tier's pressed shape while the button is held (mouse, touch, or Enter / Space) and open back when released, as Compose's Button with shapes = ButtonDefaults.shapes(). Hold one to see it."
      :code="`<div class=&quot;flex flex-wrap items-center gap-3&quot;>
  <MButton morph size=&quot;xs&quot;>Extra small</MButton>
  <MButton morph icon=&quot;add&quot;>Small</MButton>
  <MButton morph size=&quot;md&quot; shape=&quot;squared&quot; variant=&quot;tonal&quot;>Medium</MButton>
  <MButton morph size=&quot;lg&quot; variant=&quot;outlined&quot;>Large</MButton>
</div>`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MButton morph size="xs">Extra small</MButton>
        <MButton morph icon="add">Small</MButton>
        <MButton morph size="md" shape="squared" variant="tonal">Medium</MButton>
        <MButton morph size="lg" variant="outlined">Large</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="buttonProps" />

    <ComponentPager current="MButton" />
  </div>
</template>
