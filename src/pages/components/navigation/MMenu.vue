<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MMenu, MMenuItem, MMenuDivider, MMenuGroup, MButton, MIconButton, MIcon, MAvatar, useToast } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { MenuItemData } from '@m3ui-vue/m3ui-vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(`Clicked: ${label}`)
}

const filters = reactive({
  electronics: true,
  clothing: false,
  books: false,
  under25: false,
  mid: true,
  over100: false,
})
const sortBy = ref('date')
const sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'date', label: 'Date modified' },
  { value: 'size', label: 'Size' },
]
const vibrantView = ref('grid')
const vibrantViews = [
  { id: 'list', label: 'List', icon: 'view_list' },
  { id: 'grid', label: 'Grid', icon: 'grid_view' },
  { id: 'gallery', label: 'Gallery', icon: 'photo_library' },
]
const showHidden = ref(false)
const showExtensions = ref(true)
const showPreview = ref(true)
const groupSort = ref('name')
const dataItems: MenuItemData[] = [
  { label: 'New file', icon: 'note_add', shortcut: 'Ctrl+N', id: 'new' },
  { label: 'Open recent', icon: 'history', children: [{ label: 'report.pdf', id: 'r1' }, { label: 'notes.md', id: 'r2' }] },
  {
    title: 'More',
    group: [
      { label: 'Documentation', icon: 'menu_book', trailingIcon: 'open_in_new', href: 'https://m3ui.dev', target: '_blank' },
      { label: 'Delete', icon: 'delete', danger: true, id: 'delete' },
    ],
  },
]
const groupStyle = ref<string[]>(['bold'])
const groupZoom = ref(100)

function toggleFilter(key: keyof typeof filters) {
  filters[key] = !filters[key]
}

const menuProps: PropDef[] = [
  { name: 'choiceGap', type: 'boolean', default: 'false', description: "2dp between consecutive selectable / checkable items, so several on ones don't touch. Not M3: Compose stacks them flush." },
  { name: 'disabled', type: 'boolean', default: 'false', description: "Neither the trigger nor v-model opens it, and it closes if open. Disable the trigger's own button too for its look." },
  { name: 'items', type: 'MenuItemData[]', description: "The entries as data instead of slot content: { label, icon, trailingIcon, supportingText, shortcut, disabled, danger, checked, selected, keepOpen, to, href, target, children, divider (true, or 'gap' for an expressive group split), group + title (an MMenuGroup of these entries under that title, its own box in an expressive menu), onSelect, id }. Choosing one calls its onSelect and emits select. The same entries as MMenuBar's." },
  { name: 'modelValue', type: 'boolean', description: "Whether it's open (v-model, Compose's expanded): set it to open or close the menu from outside. Leave it unbound and the trigger alone opens it." },
  { name: 'align', type: "'start' | 'end' | 'left' | 'right'", default: "'end'", description: 'Which edge of the trigger the dropdown aligns to. start/end follow the reading direction (end is the right edge, or the left one right to left); left/right are always that edge' },
  { name: 'offset', type: '[number, number]', description: "[x, y] px added to the panel's position (Compose's DropdownMenu offset): x toward the reading direction's end (subtracted right to left), y downward, whichever side it opens on. It still stays inside the window" },
  { name: 'submenuMode', type: "'flyout' | 'push'", default: "'flyout'", description: "How items with #children behave. 'flyout' opens a side panel next to the item (desktop, mouse hover). 'push' replaces the menu's own content with the submenu plus a back header — no hover, no positioning math, works reliably with touch. Use 'push' for mobile-oriented menus." },
  { name: 'color', type: "'standard' | 'vibrant'", default: "'standard'", description: "Color scheme. 'standard' is surface based; 'vibrant' (Compose's MenuDefaults.itemVibrantColors) is tertiary based: tertiary-container panel, selected/checked items on solid tertiary, leading icons turning tertiary on hover. More prominent, so use it sparingly." },
  { name: 'speed', type: 'number', default: '1', description: "How fast the panel opens and closes, as a multiple of M3's spring: the same curve, played faster or slower. Desktop-style menus feel right around 1.5 (MMenuBar's default)" },
  { name: 'maxHeight', type: 'number', default: '400', description: "Tallest the panel gets before it scrolls, in px (Compose's 400dp); it also stays inside the window. Raise it for custom content like an emoji picker" },
  { name: 'variant', type: "'standard' | 'expressive'", default: "'standard'", description: "'standard' is M3's baseline menu (4dp corners). 'expressive' is M3's rounder 'vertical menu' styling (16dp corners) — combine with <MMenuDivider gap /> to split the panel into independently-rounded groups with a visible gap, instead of a plain divider line. Can be set for the whole app with createM3UI's defaults or expressive (Setup › Global defaults)." },
]

const menuDividerProps: PropDef[] = [
  { name: 'gap', type: 'boolean', default: 'false', description: "Only meaningful inside an expressive-variant menu: instead of rendering a plain line, splits the panel here into two independently-rounded group boxes with a small gap between them. Renders as a normal divider anywhere else (standard variant, or no effect)." },
]

const menuItemProps: PropDef[] = [
  { name: 'icon', type: 'string', description: 'Material Symbol icon name' },
  { name: 'shortcut', type: 'string', description: "Keyboard shortcut hint at the end (e.g. \"Ctrl+C\"), as Compose's DropdownMenuItemTrailingLabel: labelLarge in on-surface-variant. Hidden when the item has #children" },
  { name: 'to', type: 'string | Record<string, any>', description: 'Where it leads: a vue-router location (a RouterLink) or, without vue-router, a URL (a plain link), so middle-click and open in a new tab work.' },
  { name: 'href', type: 'string', description: 'A plain URL to open (an <a href>), with or without vue-router.' },
  { name: 'target', type: 'string', description: "The link's target with href; '_blank' also gets rel=\"noopener noreferrer\"." },
  { name: 'trailingIcon', type: 'string', description: "Material Symbol at the end (Compose's trailingIcon). The #trailing slot takes anything instead." },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the item' },
  { name: 'danger', type: 'boolean', default: 'false', description: 'Danger/destructive styling (error color)' },
  { name: 'keepOpen', type: 'boolean', default: 'true with checked, false otherwise', description: 'Keep the menu open after this item is clicked, instead of the default close-on-click. Useful for toggle items where the user picks several without the menu closing on every tap.' },
  { name: 'selected', type: 'boolean', description: "Makes it one choice of several (M3's SelectableDropdownMenuItem, radio-like): tertiary container, rounder corners and a check while true. Leave unset for a plain item." },
  { name: 'checked', type: 'boolean', description: "Makes it an on/off setting (v-model:checked, M3's CheckableDropdownMenuItem, checkbox-like): same look as selected while true. Leave unset for a plain item." },
  { name: 'value', type: 'unknown', description: 'Its value inside an MMenuGroup with v-model: the group makes it one choice of several, or with multiple an on/off setting, from that model (no selected / v-model:checked needed).' },
  { name: 'supportingText', type: 'string', description: "A second line under the label (Compose's supportingText), in bodyMedium." },
  { name: 'selectedIcon', type: 'string', default: "'check'", description: 'Icon shown while selected or checked. Without an icon, a check slides in beside the label; with an icon, that icon stays and turns filled unless you set this.' },
]

const menuEvents = [
  { name: 'update:modelValue', description: 'The menu opened or closed — powers v-model.' },
  { name: 'open', description: 'It opened.' },
  { name: 'close', description: 'It closed: an item was chosen, Escape, Tab, a click outside, or v-model.' },
  { name: 'select', description: 'An entry of items was chosen, with that entry.' },
]

const menuGroupProps: PropDef[] = [
  { name: 'title', type: 'string', description: "Text over the group, with a divider under it (Compose's DropdownMenuGroupLabel). Also names the group for screen readers. The #title slot replaces it." },
  { name: 'modelValue', type: 'unknown', description: 'The value of the chosen item, or with multiple the array of the checked ones. Drives the items that have a value. Leave unset and the items work on their own.' },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Each item with a value is an on/off setting and modelValue an array; the menu stays open while toggling.' },
]

const menuItemEvents = [
  { name: 'update:checked', description: 'Emitted on click when checked is set, with the new value — powers v-model:checked.' },
  { name: 'click', description: 'Emitted when a leaf item (no #children) is clicked. Not emitted for disabled items or for items with #children, since clicking those just opens/toggles the submenu instead.' },
]

const menuItemSlots: SlotDef[] = [
  { name: '#default', description: 'Item label text.' },
  { name: '#icon', description: 'Replaces the leading icon (an MIcon with a class, an image, an avatar…), { on } while selected or checked. It gets the icon\'s box (24px, 20px on selectable items and in expressive menus) and color' },
  { name: '#trailing', description: 'Content at the end, replacing trailingIcon and shortcut (a badge, a counter…), { on } while selected or checked.' },
  { name: '#children', description: "Nested submenu items. In the parent MMenu's default 'flyout' mode, clicking or hovering (mouse only) the item opens a side panel — supports unlimited nesting depth. In 'push' mode, clicking the item instead swaps the whole menu panel to the submenu with a back header; hover does nothing." },
]
// Keyboard (WAI-ARIA APG menu)
const menuKeys: [string, string][] = [
  ['Enter / Space / ↓ on the trigger', 'Opens the menu with the focus on its first item'],
  ['↓ / ↑', 'Next / previous item, wrapping around'],
  ['Home / End', 'First / last item'],
  ['Letters', 'Next item starting with what was typed (a repeated letter cycles)'],
  ['→ (← right to left) / Enter / Space', 'On an item with a submenu: opens it with the focus on its first item'],
  ['← (→ right to left) / Escape', 'Leaves a submenu, back to its item (push mode: the previous level)'],
  ['Enter / Space', 'Chooses the focused item'],
  ['Escape / Tab', 'Closes the menu; the focus goes back to where it was (Tab then moves on)'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMenu</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A trigger-based dropdown menu, composed with <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">MMenuItem</code>
        and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">MMenuDivider</code>. Items support unlimited-depth nested submenus via the
        <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">#children</code> slot.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Dropdown Menu"
      description="Trigger-based dropdown with menu items. Uses slots for trigger and content."
      :code="`<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot; icon=&quot;expand_more&quot;>Options</MButton>
  </template>
  <MMenuItem icon=&quot;edit&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot;>Duplicate</MMenuItem>
  <MMenuItem icon=&quot;share&quot;>Share</MMenuItem>
  <MMenuItem icon=&quot;delete&quot;>Delete</MMenuItem>
</MMenu>

<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; variant=&quot;tonal&quot; />
  </template>
  <MMenuItem icon=&quot;person&quot;>Profile</MMenuItem>
  <MMenuItem icon=&quot;settings&quot;>Settings</MMenuItem>
  <MMenuItem icon=&quot;logout&quot;>Log out</MMenuItem>
</MMenu>`"
    >
      <MMenu align="start">
        <template #trigger>
          <MButton variant="outlined" icon="expand_more">Options</MButton>
        </template>
        <MMenuItem icon="edit">Edit</MMenuItem>
        <MMenuItem icon="content_copy">Duplicate</MMenuItem>
        <MMenuItem icon="share">Share</MMenuItem>
        <MMenuItem icon="delete">Delete</MMenuItem>
      </MMenu>

      <MMenu align="start">
        <template #trigger>
          <MIconButton icon="more_vert" label="More" variant="tonal" />
        </template>
        <MMenuItem icon="person">Profile</MMenuItem>
        <MMenuItem icon="settings">Settings</MMenuItem>
        <MMenuItem icon="logout">Log out</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Offset"
      description="offset moves the panel from its usual place by [x, y] px, like Compose's DropdownMenu(offset = DpOffset(x, y)): here 16px toward the end and 8px down. x follows the reading direction."
      :code="`<MMenu align=&quot;start&quot; :offset=&quot;[16, 8]&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot; icon=&quot;expand_more&quot;>Offset menu</MButton>
  </template>
  <MMenuItem icon=&quot;edit&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot;>Duplicate</MMenuItem>
  <MMenuItem icon=&quot;delete&quot;>Delete</MMenuItem>
</MMenu>`"
    >
      <MMenu align="start" :offset="[16, 8]">
        <template #trigger>
          <MButton variant="outlined" icon="expand_more">Offset menu</MButton>
        </template>
        <MMenuItem icon="edit">Edit</MMenuItem>
        <MMenuItem icon="content_copy">Duplicate</MMenuItem>
        <MMenuItem icon="delete">Delete</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Submenus"
      description="Menu items can have nested children via the #children slot. Hover (or tap — every leaf item here fires a toast on click, so you can confirm the click actually landed) to expand — supports unlimited nesting depth."
      :code="`<MMenu>
  <template #trigger>
    <MButton variant=&quot;tonal&quot; icon=&quot;menu&quot;>Menu with subs</MButton>
  </template>
  <MMenuItem icon=&quot;file_open&quot; @click=&quot;notifyClick('Open')&quot;>Open</MMenuItem>
  <MMenuItem icon=&quot;edit&quot; @click=&quot;notifyClick('Edit')&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;share&quot;>
    Share
    <template #children>
      <MMenuItem icon=&quot;email&quot; @click=&quot;notifyClick('Email')&quot;>Email</MMenuItem>
      <MMenuItem icon=&quot;link&quot; @click=&quot;notifyClick('Copy link')&quot;>Copy link</MMenuItem>
      <MMenuItem icon=&quot;chat&quot;>
        Social
        <template #children>
          <MMenuItem icon=&quot;flutter_dash&quot; @click=&quot;notifyClick('Twitter')&quot;>Twitter</MMenuItem>
          <MMenuItem icon=&quot;public&quot; @click=&quot;notifyClick('Facebook')&quot;>Facebook</MMenuItem>
          <MMenuItem icon=&quot;code&quot; @click=&quot;notifyClick('LinkedIn')&quot;>LinkedIn</MMenuItem>
        </template>
      </MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;drive_file_move&quot;>
    Move to
    <template #children>
      <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Documents')&quot;>Documents</MMenuItem>
      <MMenuItem icon=&quot;folder&quot;>
        Projects
        <template #children>
          <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Frontend')&quot;>Frontend</MMenuItem>
          <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Backend')&quot;>Backend</MMenuItem>
          <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Design')&quot;>Design</MMenuItem>
        </template>
      </MMenuItem>
      <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Archive')&quot;>Archive</MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;delete&quot; danger @click=&quot;notifyClick('Delete')&quot;>Delete</MMenuItem>
</MMenu>`"
      :script="`import { MMenu, MButton, MMenuItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(\`Clicked: \${label}\`)
}`"
    >
      <MMenu>
        <template #trigger>
          <MButton variant="tonal" icon="menu">Menu with subs</MButton>
        </template>
        <MMenuItem icon="file_open" @click="notifyClick('Open')">Open</MMenuItem>
        <MMenuItem icon="edit" @click="notifyClick('Edit')">Edit</MMenuItem>
        <MMenuItem icon="share">
          Share
          <template #children>
            <MMenuItem icon="email" @click="notifyClick('Email')">Email</MMenuItem>
            <MMenuItem icon="link" @click="notifyClick('Copy link')">Copy link</MMenuItem>
            <MMenuItem icon="chat">
              Social
              <template #children>
                <MMenuItem icon="flutter_dash" @click="notifyClick('Twitter')">Twitter</MMenuItem>
                <MMenuItem icon="public" @click="notifyClick('Facebook')">Facebook</MMenuItem>
                <MMenuItem icon="code" @click="notifyClick('LinkedIn')">LinkedIn</MMenuItem>
              </template>
            </MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="drive_file_move">
          Move to
          <template #children>
            <MMenuItem icon="folder" @click="notifyClick('Documents')">Documents</MMenuItem>
            <MMenuItem icon="folder">
              Projects
              <template #children>
                <MMenuItem icon="folder" @click="notifyClick('Frontend')">Frontend</MMenuItem>
                <MMenuItem icon="folder" @click="notifyClick('Backend')">Backend</MMenuItem>
                <MMenuItem icon="folder" @click="notifyClick('Design')">Design</MMenuItem>
              </template>
            </MMenuItem>
            <MMenuItem icon="folder" @click="notifyClick('Archive')">Archive</MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="delete" danger @click="notifyClick('Delete')">Delete</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Keyboard Shortcuts and Danger Items"
      description="MMenuItem's shortcut prop shows a right-aligned hint; danger switches to error-colored text for destructive actions."
      :code="`<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot; icon=&quot;edit&quot;>Edit</MButton>
  </template>
  <MMenuItem icon=&quot;content_cut&quot; shortcut=&quot;Ctrl+X&quot;>Cut</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot; shortcut=&quot;Ctrl+C&quot;>Copy</MMenuItem>
  <MMenuItem icon=&quot;content_paste&quot; shortcut=&quot;Ctrl+V&quot;>Paste</MMenuItem>
  <MMenuDivider />
  <MMenuItem icon=&quot;delete&quot; shortcut=&quot;Del&quot; danger>Delete</MMenuItem>
</MMenu>`"
    >
      <MMenu align="start">
        <template #trigger>
          <MButton variant="outlined" icon="edit">Edit</MButton>
        </template>
        <MMenuItem icon="content_cut" shortcut="Ctrl+X">Cut</MMenuItem>
        <MMenuItem icon="content_copy" shortcut="Ctrl+C">Copy</MMenuItem>
        <MMenuItem icon="content_paste" shortcut="Ctrl+V">Paste</MMenuItem>
        <MMenuDivider />
        <MMenuItem icon="delete" shortcut="Del" danger>Delete</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Icons"
      description="The #icon slot replaces the leading icon with anything that fits its 20px box, keeping the icon's color: a rotated MIcon, a color swatch, an avatar."
      :code="`<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot; icon=&quot;palette&quot;>Format</MButton>
  </template>
  <MMenuItem icon=&quot;flip&quot;>Flip horizontal</MMenuItem>
  <MMenuItem>
    <template #icon><MIcon name=&quot;flip&quot; :size=&quot;20&quot; class=&quot;rotate-90&quot; /></template>
    Flip vertical
  </MMenuItem>
  <MMenuDivider />
  <MMenuItem v-for=&quot;c in [{ name: 'Tomato', value: '#e5533d' }, { name: 'Sage', value: '#7fa37a' }, { name: 'Ocean', value: '#2f7fc1' }]&quot; :key=&quot;c.name&quot;>
    <template #icon><span class=&quot;size-4 rounded-full&quot; :style=&quot;{ background: c.value }&quot; /></template>
    {{ c.name }}
  </MMenuItem>
  <MMenuDivider />
  <MMenuItem>
    <template #icon><MAvatar name=&quot;Ana Torres&quot; :size=&quot;20&quot; /></template>
    Share with Ana
  </MMenuItem>
</MMenu>`"
    >
      <MMenu align="start">
        <template #trigger>
          <MButton variant="outlined" icon="palette">Format</MButton>
        </template>
        <MMenuItem icon="flip">Flip horizontal</MMenuItem>
        <MMenuItem>
          <template #icon><MIcon name="flip" :size="20" class="rotate-90" /></template>
          Flip vertical
        </MMenuItem>
        <MMenuDivider />
        <MMenuItem v-for="c in [{ name: 'Tomato', value: '#e5533d' }, { name: 'Sage', value: '#7fa37a' }, { name: 'Ocean', value: '#2f7fc1' }]" :key="c.name">
          <template #icon><span class="size-4 rounded-full" :style="{ background: c.value }" /></template>
          {{ c.name }}
        </MMenuItem>
        <MMenuDivider />
        <MMenuItem>
          <template #icon><MAvatar name="Ana Torres" :size="20" /></template>
          Share with Ana
        </MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Standard vs. Expressive"
      description="variant=&quot;expressive&quot; switches M3's baseline square-ish 4dp corners for its rounder 16dp 'vertical menu' styling. Combine with &lt;MMenuDivider gap /&gt; (instead of a plain &lt;MMenuDivider /&gt;) to split the panel into independently-rounded group boxes with a visible gap, rather than an in-line divider line. Flyout submenus take the same variant, gap groups included (hover Share)."
      :code="`<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot;>Standard</MButton>
  </template>
  <MMenuItem icon=&quot;edit&quot; @click=&quot;notifyClick('Edit')&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot; @click=&quot;notifyClick('Duplicate')&quot;>Duplicate</MMenuItem>
  <MMenuItem icon=&quot;share&quot; @click=&quot;notifyClick('Share')&quot;>Share</MMenuItem>
  <MMenuDivider />
  <MMenuItem icon=&quot;delete&quot; danger @click=&quot;notifyClick('Delete')&quot;>Delete</MMenuItem>
</MMenu>

<MMenu align=&quot;start&quot; variant=&quot;expressive&quot;>
  <template #trigger>
    <MButton variant=&quot;tonal&quot;>Expressive</MButton>
  </template>
  <MMenuItem icon=&quot;edit&quot; @click=&quot;notifyClick('Edit')&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot; @click=&quot;notifyClick('Duplicate')&quot;>Duplicate</MMenuItem>
  <MMenuItem icon=&quot;share&quot; @click=&quot;notifyClick('Share')&quot;>Share</MMenuItem>
  <MMenuDivider />
  <MMenuItem icon=&quot;delete&quot; danger @click=&quot;notifyClick('Delete')&quot;>Delete</MMenuItem>
</MMenu>

<MMenu align=&quot;start&quot; variant=&quot;expressive&quot;>
  <template #trigger>
    <MButton variant=&quot;tonal&quot; icon=&quot;dashboard&quot;>Expressive (grouped)</MButton>
  </template>
  <MMenuItem icon=&quot;edit&quot; @click=&quot;notifyClick('Edit')&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot; @click=&quot;notifyClick('Duplicate')&quot;>Duplicate</MMenuItem>
  <MMenuDivider gap />
  <MMenuItem icon=&quot;share&quot;>
    Share
    <template #children>
      <MMenuItem icon=&quot;link&quot; @click=&quot;notifyClick('Copy link')&quot;>Copy link</MMenuItem>
      <MMenuItem icon=&quot;mail&quot; @click=&quot;notifyClick('Email')&quot;>Email</MMenuItem>
      <MMenuDivider gap />
      <MMenuItem icon=&quot;qr_code&quot; @click=&quot;notifyClick('QR code')&quot;>QR code</MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;download&quot; @click=&quot;notifyClick('Download')&quot;>Download</MMenuItem>
  <MMenuDivider gap />
  <MMenuItem icon=&quot;delete&quot; danger @click=&quot;notifyClick('Delete')&quot;>Delete</MMenuItem>
</MMenu>`"
      :script="`import { MMenu, MButton, MMenuItem, MMenuDivider, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(\`Clicked: \${label}\`)
}`"
    >
      <MMenu align="start">
        <template #trigger>
          <MButton variant="outlined">Standard</MButton>
        </template>
        <MMenuItem icon="edit" @click="notifyClick('Edit')">Edit</MMenuItem>
        <MMenuItem icon="content_copy" @click="notifyClick('Duplicate')">Duplicate</MMenuItem>
        <MMenuItem icon="share" @click="notifyClick('Share')">Share</MMenuItem>
        <MMenuDivider />
        <MMenuItem icon="delete" danger @click="notifyClick('Delete')">Delete</MMenuItem>
      </MMenu>

      <MMenu align="start" variant="expressive">
        <template #trigger>
          <MButton variant="tonal">Expressive</MButton>
        </template>
        <MMenuItem icon="edit" @click="notifyClick('Edit')">Edit</MMenuItem>
        <MMenuItem icon="content_copy" @click="notifyClick('Duplicate')">Duplicate</MMenuItem>
        <MMenuItem icon="share" @click="notifyClick('Share')">Share</MMenuItem>
        <MMenuDivider />
        <MMenuItem icon="delete" danger @click="notifyClick('Delete')">Delete</MMenuItem>
      </MMenu>

      <MMenu align="start" variant="expressive">
        <template #trigger>
          <MButton variant="tonal" icon="dashboard">Expressive (grouped)</MButton>
        </template>
        <MMenuItem icon="edit" @click="notifyClick('Edit')">Edit</MMenuItem>
        <MMenuItem icon="content_copy" @click="notifyClick('Duplicate')">Duplicate</MMenuItem>
        <MMenuDivider gap />
        <MMenuItem icon="share">
          Share
          <template #children>
            <MMenuItem icon="link" @click="notifyClick('Copy link')">Copy link</MMenuItem>
            <MMenuItem icon="mail" @click="notifyClick('Email')">Email</MMenuItem>
            <MMenuDivider gap />
            <MMenuItem icon="qr_code" @click="notifyClick('QR code')">QR code</MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="download" @click="notifyClick('Download')">Download</MMenuItem>
        <MMenuDivider gap />
        <MMenuItem icon="delete" danger @click="notifyClick('Delete')">Delete</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Vibrant"
      description="color=&quot;vibrant&quot; is M3's tertiary-based menu color scheme: a tertiary-container panel, the selected or checked item on solid tertiary, and the leading icon turning tertiary on hover. Vibrant menus stand out more, so use them sparingly. Works with both variants, grouped panels and submenus."
      :code="`<MMenu align=&quot;start&quot; color=&quot;vibrant&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot;>Vibrant</MButton>
  </template>
  <MMenuItem icon=&quot;edit&quot; @click=&quot;notifyClick('Edit')&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;content_copy&quot; shortcut=&quot;Ctrl+D&quot; @click=&quot;notifyClick('Duplicate')&quot;>Duplicate</MMenuItem>
  <MMenuItem icon=&quot;lock&quot; disabled>Locked</MMenuItem>
  <MMenuDivider />
  <MMenuItem icon=&quot;delete&quot; danger @click=&quot;notifyClick('Delete')&quot;>Delete</MMenuItem>
</MMenu>

<MMenu align=&quot;start&quot; variant=&quot;expressive&quot; color=&quot;vibrant&quot;>
  <template #trigger>
    <MButton variant=&quot;tonal&quot; icon=&quot;tune&quot;>Vibrant (grouped)</MButton>
  </template>
  <MMenuItem
    v-for=&quot;v in vibrantViews&quot;
    :key=&quot;v.id&quot;
    :icon=&quot;v.icon&quot;
    :selected=&quot;vibrantView === v.id&quot;
    @click=&quot;vibrantView = v.id&quot;
  >{{ v.label }}</MMenuItem>
  <MMenuDivider gap />
  <MMenuItem icon=&quot;sort&quot;>
    Sort by
    <template #children>
      <MMenuItem @click=&quot;notifyClick('Name')&quot;>Name</MMenuItem>
      <MMenuItem @click=&quot;notifyClick('Date')&quot;>Date</MMenuItem>
      <MMenuDivider gap />
      <MMenuItem icon=&quot;arrow_upward&quot; @click=&quot;notifyClick('Ascending')&quot;>Ascending</MMenuItem>
      <MMenuItem icon=&quot;arrow_downward&quot; @click=&quot;notifyClick('Descending')&quot;>Descending</MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;settings&quot; shortcut=&quot;Ctrl+,&quot; @click=&quot;notifyClick('Settings')&quot;>Settings</MMenuItem>
  <MMenuItem icon=&quot;lock&quot; disabled>Locked</MMenuItem>
</MMenu>`"
      :script="`import { ref } from 'vue'
import { MMenu, MButton, MMenuItem, MMenuDivider, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(\`Clicked: \${label}\`)
}
const vibrantView = ref('grid')
const vibrantViews = [
  { id: 'list', label: 'List', icon: 'view_list' },
  { id: 'grid', label: 'Grid', icon: 'grid_view' },
  { id: 'gallery', label: 'Gallery', icon: 'photo_library' },
]`"
    >
      <MMenu align="start" color="vibrant">
        <template #trigger>
          <MButton variant="outlined">Vibrant</MButton>
        </template>
        <MMenuItem icon="edit" @click="notifyClick('Edit')">Edit</MMenuItem>
        <MMenuItem icon="content_copy" shortcut="Ctrl+D" @click="notifyClick('Duplicate')">Duplicate</MMenuItem>
        <MMenuItem icon="lock" disabled>Locked</MMenuItem>
        <MMenuDivider />
        <MMenuItem icon="delete" danger @click="notifyClick('Delete')">Delete</MMenuItem>
      </MMenu>

      <MMenu align="start" variant="expressive" color="vibrant">
        <template #trigger>
          <MButton variant="tonal" icon="tune">Vibrant (grouped)</MButton>
        </template>
        <MMenuItem
          v-for="v in vibrantViews"
          :key="v.id"
          :icon="v.icon"
          :selected="vibrantView === v.id"
          @click="vibrantView = v.id"
        >{{ v.label }}</MMenuItem>
        <MMenuDivider gap />
        <MMenuItem icon="sort">
          Sort by
          <template #children>
            <MMenuItem @click="notifyClick('Name')">Name</MMenuItem>
            <MMenuItem @click="notifyClick('Date')">Date</MMenuItem>
            <MMenuDivider gap />
            <MMenuItem icon="arrow_upward" @click="notifyClick('Ascending')">Ascending</MMenuItem>
            <MMenuItem icon="arrow_downward" @click="notifyClick('Descending')">Descending</MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="settings" shortcut="Ctrl+," @click="notifyClick('Settings')">Settings</MMenuItem>
        <MMenuItem icon="lock" disabled>Locked</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Push Submenus (mobile)"
      description="submenuMode=&quot;push&quot; replaces the menu's own content with the submenu plus a back header instead of a hover flyout — no positioning math, no hover required, so it works reliably with touch. Tap an item with children to drill in, tap the back row (or Escape) to go up one level. Every leaf item fires a toast on click, so you can confirm the click actually landed."
      :code="`<MMenu submenu-mode=&quot;push&quot;>
  <template #trigger>
    <MButton variant=&quot;tonal&quot; icon=&quot;menu&quot;>Menu with subs</MButton>
  </template>
  <MMenuItem icon=&quot;file_open&quot; @click=&quot;notifyClick('Open')&quot;>Open</MMenuItem>
  <MMenuItem icon=&quot;edit&quot; @click=&quot;notifyClick('Edit')&quot;>Edit</MMenuItem>
  <MMenuItem icon=&quot;share&quot;>
    Share
    <template #children>
      <MMenuItem icon=&quot;email&quot; @click=&quot;notifyClick('Email')&quot;>Email</MMenuItem>
      <MMenuItem icon=&quot;link&quot; @click=&quot;notifyClick('Copy link')&quot;>Copy link</MMenuItem>
      <MMenuItem icon=&quot;chat&quot;>
        Social
        <template #children>
          <MMenuItem icon=&quot;flutter_dash&quot; @click=&quot;notifyClick('Twitter')&quot;>Twitter</MMenuItem>
          <MMenuItem icon=&quot;public&quot; @click=&quot;notifyClick('Facebook')&quot;>Facebook</MMenuItem>
          <MMenuItem icon=&quot;code&quot; @click=&quot;notifyClick('LinkedIn')&quot;>LinkedIn</MMenuItem>
        </template>
      </MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;drive_file_move&quot;>
    Move to
    <template #children>
      <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Documents')&quot;>Documents</MMenuItem>
      <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Projects')&quot;>Projects</MMenuItem>
      <MMenuItem icon=&quot;folder&quot; @click=&quot;notifyClick('Archive')&quot;>Archive</MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;delete&quot; danger @click=&quot;notifyClick('Delete')&quot;>Delete</MMenuItem>
</MMenu>`"
      :script="`import { MMenu, MButton, MMenuItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(\`Clicked: \${label}\`)
}`"
    >
      <MMenu submenu-mode="push">
        <template #trigger>
          <MButton variant="tonal" icon="menu">Menu with subs</MButton>
        </template>
        <MMenuItem icon="file_open" @click="notifyClick('Open')">Open</MMenuItem>
        <MMenuItem icon="edit" @click="notifyClick('Edit')">Edit</MMenuItem>
        <MMenuItem icon="share">
          Share
          <template #children>
            <MMenuItem icon="email" @click="notifyClick('Email')">Email</MMenuItem>
            <MMenuItem icon="link" @click="notifyClick('Copy link')">Copy link</MMenuItem>
            <MMenuItem icon="chat">
              Social
              <template #children>
                <MMenuItem icon="flutter_dash" @click="notifyClick('Twitter')">Twitter</MMenuItem>
                <MMenuItem icon="public" @click="notifyClick('Facebook')">Facebook</MMenuItem>
                <MMenuItem icon="code" @click="notifyClick('LinkedIn')">LinkedIn</MMenuItem>
              </template>
            </MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="drive_file_move">
          Move to
          <template #children>
            <MMenuItem icon="folder" @click="notifyClick('Documents')">Documents</MMenuItem>
            <MMenuItem icon="folder" @click="notifyClick('Projects')">Projects</MMenuItem>
            <MMenuItem icon="folder" @click="notifyClick('Archive')">Archive</MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="delete" danger @click="notifyClick('Delete')">Delete</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="From data"
      description="items builds the menu from an array instead of slot content: items, submenus (children), links (to, href), dividers (divider: 'gap' splits an expressive menu into groups) and groups ({ title, group: [...] }, an MMenuGroup: a title over a divider, its own box in an expressive menu). Choosing an entry calls its onSelect and emits select with it."
      :code="`<MMenu variant=&quot;expressive&quot; :items=&quot;items&quot; @select=&quot;(item) => notifyClick(item.label ?? '')&quot;>
  <template #trigger>
    <MButton variant=&quot;tonal&quot; icon=&quot;folder&quot;>File</MButton>
  </template>
</MMenu>`"
      :script="`import { MMenu, MButton, type MenuItemData, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(\`Clicked: \${label}\`)
}
const items: MenuItemData[] = [
  { label: 'New file', icon: 'note_add', shortcut: 'Ctrl+N', id: 'new' },
  { label: 'Open recent', icon: 'history', children: [{ label: 'report.pdf', id: 'r1' }, { label: 'notes.md', id: 'r2' }] },
  {
    title: 'More',
    group: [
      { label: 'Documentation', icon: 'menu_book', trailingIcon: 'open_in_new', href: 'https://m3ui.dev', target: '_blank' },
      { label: 'Delete', icon: 'delete', danger: true, id: 'delete' },
    ],
  },
]`"
    >
      <MMenu variant="expressive" :items="dataItems" @select="(item) => notifyClick(item.label ?? '')">
        <template #trigger>
          <MButton variant="tonal" icon="folder">File</MButton>
        </template>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Groups"
      description="MMenuGroup is Compose's DropdownMenuGroup: a title over a divider, then its items; in an expressive menu each group is its own rounded box. With v-model the items that have a value become one choice, or with multiple on/off settings kept in an array. A group can also hold any other content, like the zoom row of icon buttons here (a group without a title). Items take supportingText for a second line."
      :code="`<MMenu variant=&quot;expressive&quot;>
  <template #trigger>
    <MButton variant=&quot;tonal&quot; icon=&quot;tune&quot;>View</MButton>
  </template>
  <MMenuGroup v-model=&quot;sort&quot; title=&quot;Sort by&quot;>
    <MMenuItem value=&quot;name&quot;>Name</MMenuItem>
    <MMenuItem value=&quot;date&quot; supporting-text=&quot;Newest first&quot;>Date modified</MMenuItem>
    <MMenuItem value=&quot;size&quot;>Size</MMenuItem>
  </MMenuGroup>
  <MMenuGroup v-model=&quot;style&quot; title=&quot;Text&quot; multiple>
    <MMenuItem value=&quot;bold&quot; icon=&quot;format_bold&quot;>Bold</MMenuItem>
    <MMenuItem value=&quot;italic&quot; icon=&quot;format_italic&quot;>Italic</MMenuItem>
  </MMenuGroup>
  <MMenuGroup>
    <div class=&quot;flex items-center justify-center gap-1 px-3 py-1&quot;>
      <MIconButton icon=&quot;remove&quot; variant=&quot;tonal&quot; label=&quot;Zoom out&quot; @click=&quot;zoom -= 10&quot; />
      <span class=&quot;w-14 text-center text-label-large&quot;>{{ zoom }}%</span>
      <MIconButton icon=&quot;add&quot; variant=&quot;tonal&quot; label=&quot;Zoom in&quot; @click=&quot;zoom += 10&quot; />
    </div>
  </MMenuGroup>
</MMenu>
<span class=&quot;ms-3 text-body-small text-on-surface-variant&quot;>sort: {{ sort }} · text: {{ style.join(', ') || 'none' }} · zoom: {{ zoom }}%</span>`"
      :script="`import { ref } from 'vue'
import { MMenu, MButton, MMenuGroup, MMenuItem, MIconButton } from '@m3ui-vue/m3ui-vue'

const sort = ref('name')
const style = ref<string[]>(['bold'])
const zoom = ref(100)`"
    >
      <MMenu variant="expressive">
        <template #trigger>
          <MButton variant="tonal" icon="tune">View</MButton>
        </template>
        <MMenuGroup v-model="groupSort" title="Sort by">
          <MMenuItem value="name">Name</MMenuItem>
          <MMenuItem value="date" supporting-text="Newest first">Date modified</MMenuItem>
          <MMenuItem value="size">Size</MMenuItem>
        </MMenuGroup>
        <MMenuGroup v-model="groupStyle" title="Text" multiple>
          <MMenuItem value="bold" icon="format_bold">Bold</MMenuItem>
          <MMenuItem value="italic" icon="format_italic">Italic</MMenuItem>
        </MMenuGroup>
        <MMenuGroup>
          <div class="flex items-center justify-center gap-1 px-3 py-1">
            <MIconButton icon="remove" variant="tonal" label="Zoom out" @click="groupZoom -= 10" />
            <span class="w-14 text-center text-label-large">{{ groupZoom }}%</span>
            <MIconButton icon="add" variant="tonal" label="Zoom in" @click="groupZoom += 10" />
          </div>
        </MMenuGroup>
      </MMenu>
      <span class="ms-3 text-body-small text-on-surface-variant">sort: {{ groupSort }} · text: {{ groupStyle.join(', ') || 'none' }} · zoom: {{ groupZoom }}%</span>
    </ComponentDemo>

    <ComponentDemo
      title="Selectable and Checkable Items"
      description="selected makes an item one choice of several, checked (v-model:checked) an on/off setting, as M3 Expressive's SelectableDropdownMenuItem and CheckableDropdownMenuItem: the item takes the tertiary container, rounds its corners and slides a check in. Checked items keep the menu open; selected ones close it."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MMenu align=&quot;start&quot; variant=&quot;expressive&quot;>
    <template #trigger>
      <MButton variant=&quot;outlined&quot; icon=&quot;tune&quot;>View</MButton>
    </template>
    <MMenuItem
      v-for=&quot;o in sortOptions&quot;
      :key=&quot;o.value&quot;
      :selected=&quot;sortBy === o.value&quot;
      @click=&quot;sortBy = o.value&quot;
    >
      {{ o.label }}
    </MMenuItem>
    <MMenuDivider gap />
    <MMenuItem v-model:checked=&quot;showHidden&quot;>Hidden files</MMenuItem>
    <MMenuItem v-model:checked=&quot;showExtensions&quot;>File extensions</MMenuItem>
    <MMenuItem v-model:checked=&quot;showPreview&quot; icon=&quot;view_sidebar&quot;>Preview pane</MMenuItem>
  </MMenu>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>
    Sort: {{ sortBy }} · hidden {{ showHidden ? 'on' : 'off' }} · extensions {{ showExtensions ? 'on' : 'off' }} · preview {{ showPreview ? 'on' : 'off' }}
  </span>
</div>`"
      :script="`import { ref } from 'vue'
import { MMenu, MButton, MMenuItem, MMenuDivider } from '@m3ui-vue/m3ui-vue'

const sortBy = ref('date')
const sortOptions = [
  { value: 'name', label: 'Name' },
  { value: 'date', label: 'Date modified' },
  { value: 'size', label: 'Size' },
]
const showHidden = ref(false)
const showExtensions = ref(true)
const showPreview = ref(true)`"
    >
      <div class="flex items-center gap-4">
        <MMenu align="start" variant="expressive">
          <template #trigger>
            <MButton variant="outlined" icon="tune">View</MButton>
          </template>
          <MMenuItem
            v-for="o in sortOptions"
            :key="o.value"
            :selected="sortBy === o.value"
            @click="sortBy = o.value"
          >
            {{ o.label }}
          </MMenuItem>
          <MMenuDivider gap />
          <MMenuItem v-model:checked="showHidden">Hidden files</MMenuItem>
          <MMenuItem v-model:checked="showExtensions">File extensions</MMenuItem>
          <MMenuItem v-model:checked="showPreview" icon="view_sidebar">Preview pane</MMenuItem>
        </MMenu>
        <span class="text-body-medium text-on-surface-variant">
          Sort: {{ sortBy }} · hidden {{ showHidden ? 'on' : 'off' }} · extensions {{ showExtensions ? 'on' : 'off' }} · preview {{ showPreview ? 'on' : 'off' }}
        </span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Persistent Items (keepOpen)"
      description="Set keepOpen on a checkable/toggle item so the menu stays open after it's clicked — useful for multi-select pickers like column visibility."
      :code="`<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot; icon=&quot;view_column&quot;>Columns</MButton>
  </template>
  <MMenuItem icon=&quot;check_box&quot; keep-open>Name</MMenuItem>
  <MMenuItem icon=&quot;check_box&quot; keep-open>Email</MMenuItem>
  <MMenuItem icon=&quot;check_box_outline_blank&quot; keep-open>Phone</MMenuItem>
  <MMenuItem icon=&quot;check_box&quot; keep-open>Status</MMenuItem>
</MMenu>`"
    >
      <MMenu align="start">
        <template #trigger>
          <MButton variant="outlined" icon="view_column">Columns</MButton>
        </template>
        <MMenuItem icon="check_box" keep-open>Name</MMenuItem>
        <MMenuItem icon="check_box" keep-open>Email</MMenuItem>
        <MMenuItem icon="check_box_outline_blank" keep-open>Phone</MMenuItem>
        <MMenuItem icon="check_box" keep-open>Status</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <ComponentDemo
      title="Persistent Items inside Submenus"
      description="keepOpen works the same way inside a #children submenu — picking several options across different categories doesn't close the menu (or collapse the submenu) after each tap, so you can filter across multiple groups in one go."
      :code="`<MMenu align=&quot;start&quot;>
  <template #trigger>
    <MButton variant=&quot;outlined&quot; icon=&quot;filter_list&quot;>Filters</MButton>
  </template>
  <MMenuItem icon=&quot;category&quot;>
    Category
    <template #children>
      <MMenuItem
        :icon=&quot;filters.electronics ? 'check_box' : 'check_box_outline_blank'&quot;
        keep-open
        @click=&quot;toggleFilter('electronics')&quot;
      >
        Electronics
      </MMenuItem>
      <MMenuItem
        :icon=&quot;filters.clothing ? 'check_box' : 'check_box_outline_blank'&quot;
        keep-open
        @click=&quot;toggleFilter('clothing')&quot;
      >
        Clothing
      </MMenuItem>
      <MMenuItem
        :icon=&quot;filters.books ? 'check_box' : 'check_box_outline_blank'&quot;
        keep-open
        @click=&quot;toggleFilter('books')&quot;
      >
        Books
      </MMenuItem>
    </template>
  </MMenuItem>
  <MMenuItem icon=&quot;attach_money&quot;>
    Price range
    <template #children>
      <MMenuItem
        :icon=&quot;filters.under25 ? 'check_box' : 'check_box_outline_blank'&quot;
        keep-open
        @click=&quot;toggleFilter('under25')&quot;
      >
        Under $25
      </MMenuItem>
      <MMenuItem
        :icon=&quot;filters.mid ? 'check_box' : 'check_box_outline_blank'&quot;
        keep-open
        @click=&quot;toggleFilter('mid')&quot;
      >
        $25 - $100
      </MMenuItem>
      <MMenuItem
        :icon=&quot;filters.over100 ? 'check_box' : 'check_box_outline_blank'&quot;
        keep-open
        @click=&quot;toggleFilter('over100')&quot;
      >
        Over $100
      </MMenuItem>
    </template>
  </MMenuItem>
  <MMenuDivider />
  <MMenuItem icon=&quot;clear&quot; @click=&quot;notifyClick('Clear filters')&quot;>Clear filters</MMenuItem>
</MMenu>`"
      :script="`import { reactive } from 'vue'
import { MMenu, MButton, MMenuItem, MMenuDivider, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
function notifyClick(label: string) {
  toast.success(\`Clicked: \${label}\`)
}
const filters = reactive({
  electronics: true,
  clothing: false,
  books: false,
  under25: false,
  mid: true,
  over100: false,
})
function toggleFilter(key: keyof typeof filters) {
  filters[key] = !filters[key]
}`"
    >
      <MMenu align="start">
        <template #trigger>
          <MButton variant="outlined" icon="filter_list">Filters</MButton>
        </template>
        <MMenuItem icon="category">
          Category
          <template #children>
            <MMenuItem
              :icon="filters.electronics ? 'check_box' : 'check_box_outline_blank'"
              keep-open
              @click="toggleFilter('electronics')"
            >
              Electronics
            </MMenuItem>
            <MMenuItem
              :icon="filters.clothing ? 'check_box' : 'check_box_outline_blank'"
              keep-open
              @click="toggleFilter('clothing')"
            >
              Clothing
            </MMenuItem>
            <MMenuItem
              :icon="filters.books ? 'check_box' : 'check_box_outline_blank'"
              keep-open
              @click="toggleFilter('books')"
            >
              Books
            </MMenuItem>
          </template>
        </MMenuItem>
        <MMenuItem icon="attach_money">
          Price range
          <template #children>
            <MMenuItem
              :icon="filters.under25 ? 'check_box' : 'check_box_outline_blank'"
              keep-open
              @click="toggleFilter('under25')"
            >
              Under $25
            </MMenuItem>
            <MMenuItem
              :icon="filters.mid ? 'check_box' : 'check_box_outline_blank'"
              keep-open
              @click="toggleFilter('mid')"
            >
              $25 - $100
            </MMenuItem>
            <MMenuItem
              :icon="filters.over100 ? 'check_box' : 'check_box_outline_blank'"
              keep-open
              @click="toggleFilter('over100')"
            >
              Over $100
            </MMenuItem>
          </template>
        </MMenuItem>
        <MMenuDivider />
        <MMenuItem icon="clear" @click="notifyClick('Clear filters')">Clear filters</MMenuItem>
      </MMenu>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <div class="overflow-hidden rounded-lg border border-outline-variant">
      <table class="w-full text-body-medium">
        <tbody>
          <tr v-for="[k, what] in menuKeys" :key="k" class="border-b border-outline-variant last:border-0">
            <td class="w-72 px-4 py-2 font-mono text-label-large">{{ k }}</td>
            <td class="px-4 py-2 text-on-surface-variant">{{ what }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenu Props</h3>
    <PropsTable :props="menuProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenu Events</h3>
    <EventsTable :events="menuEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenuItem Props</h3>
    <PropsTable :props="menuItemProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenuItem Events</h3>
    <EventsTable :events="menuItemEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenuItem Slots</h3>
    <SlotsTable :slots="menuItemSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenuGroup Props</h3>
    <PropsTable :props="menuGroupProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MMenuDivider Props</h3>
    <PropsTable :props="menuDividerProps" />

    <ComponentPager current="MMenu" />
  </div>
</template>
