<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MForm', description: 'Form validation: field rules, server errors, schemas (zod, valibot) and validation libraries.' },
  { name: 'MFormRenderer', description: 'A form from a JSON schema: fields, rules, widths and conditional fields.' },
  { name: 'MFormBuilder', description: 'Design forms without code: palette, drag to reorder, inspector, preview, JSON.' },
  { name: 'MTextField', description: 'Single- or multi-line text input, filled or outlined.' },
  { name: 'MNumberField', description: 'Numeric input with +/- stepper buttons and min/max clamping.' },
  { name: 'MMaskField', description: 'Text input with formatting masks — card, phone, date, and more.' },
  { name: 'MDurationField', description: 'A length of time typed as you like, 1h 30m, 90 min or 1:30, with limits and quick options.' },
  { name: 'MInlineEdit', description: 'Text that turns into an editor in place, with rules, async saving and your own editors.' },
  { name: 'MPinInput', description: 'Boxed OTP/PIN code input with paste and auto-advance support.' },
  { name: 'MPosKeypad', description: 'Large touch keypad for amounts, quantities and PINs, with change due and quick amounts.' },
  { name: 'MProductConfigurator', description: 'Variant and extras picker with a live price: sizes, colors, sides, combos.' },
  { name: 'MAvailabilityCalendar', description: 'Booking calendar with nightly prices, booked nights and minimum stays.' },
  { name: 'MSlotPicker', description: 'Appointment picker: a calendar or a strip of days and the free times of the chosen day, with time zone and booked slots.' },
  { name: 'MCreditCardInput', description: 'Card number, expiry and security code with network detection, validation and a flipping card preview.' },
  { name: 'MPhoneInput', description: 'A phone number with a searchable country selector, formatted as typed and bound as E.164.' },
  { name: 'MPasswordMeter', description: 'A password strength bar that scores length and variety.' },
  { name: 'MSignaturePad', description: 'A canvas that captures pointer strokes for signature capture.' },
  { name: 'MSelect', description: 'Single-value dropdown select, docked or as a modal.' },
  { name: 'MMultiSelect', description: 'Multi-value select with removable chips and search.' },
  { name: 'MAutocomplete', description: 'Searchable single-value select with keyboard navigation.' },
  { name: 'MMultiAutocomplete', description: 'Searchable multi-value select with inline chips.' },
  { name: 'MTreeSelect', description: 'A select over a tree: single or multiple with tri-state checkboxes, search and lazy branches.' },
  { name: 'MCascader', description: 'A cascading select, one column per level: the value is the path, with search and lazy levels.' },
  { name: 'MTagInput', description: 'Free-form tag entry — type and press Enter or comma.' },
  { name: 'MMentionField', description: 'A text field with @mentions and #tags, from your items or a search of yours.' },
  { name: 'MCronField', description: 'A cron expression editor with schedule controls, a sentence in the app\'s language and the next runs.' },
  { name: 'MCountrySelect', description: 'Every country, named in the app\'s language with its flag; the v-model is the ISO code.' },
  { name: 'MTimezoneSelect', description: 'Every IANA time zone by UTC offset and city; detect starts on the user\'s own.' },
  { name: 'MSearchField', description: 'A pill-shaped search input that filters a list or grid in place.' },
  { name: 'MQueryField', description: 'A search field with a small query language: fields, operators and values completed at the caret.' },
  { name: 'MCheckbox', description: 'Checkbox with checked, indeterminate, and disabled states.' },
  { name: 'MSwitch', description: 'A toggle switch with both M3 icon variants.' },
  { name: 'MRadioGroup', description: 'A group of radio buttons sharing a single selection.' },
  { name: 'MSlider', description: 'Standard, centered, or range slider — horizontal or vertical.' },
  { name: 'MKnob', description: 'A rotary knob: straight or circular drag, ticks, detents, centered fill and endless turning.' },
  { name: 'MSeekBar', description: 'Media seek bar with buffered part, chapters, time labels and a scrub preview.' },
  { name: 'MScrollField', description: 'An endless wheel to pick a number or option by scrolling, like a time.' },
  { name: 'MRating', description: 'Star rating input with half-increment support.' },
  { name: 'MDatePicker', description: 'Inline calendar date picker with locale support.' },
  { name: 'MDatePickerModal', description: 'Modal calendar date picker with calendar and keyboard modes.' },
  { name: 'MDateRangePicker', description: 'Inline calendar picker for selecting a start and end date.' },
  { name: 'MDateRangePickerModal', description: 'Modal date range picker with range highlighting.' },
  { name: 'MDatePickerInline', description: 'The date picker laid out in the page, with header and a typed-date mode.' },
  { name: 'MDateRangePickerInline', description: 'The date range picker laid out in the page, with header and typed dates.' },
  { name: 'MTimePicker', description: 'Inline hour/minute picker with 12h/24h format support.' },
  { name: 'MTimePickerModal', description: 'Modal clock-dial time picker with AM/PM toggle.' },
  { name: 'MTimePickerInline', description: 'Inline time picker: clock dial, keyboard input or scroll wheels on the page.' },
  { name: 'MTimeScroll', description: 'Pick a time on two scrolling wheels, hours and minutes, with an AM/PM toggle.' },
  { name: 'MColorPicker', description: 'Inline hue/saturation color picker with preset swatches.' },
  { name: 'MColorPickerModal', description: 'Modal color picker with hex input and preset swatches.' },
  { name: 'MThermostatDial', description: 'A thermostat dial: drag the ring, wheel or keys; heat, cool, auto and off with their own colors.' },
  { name: 'MDeviceTile', description: 'A smart-home device tile: the whole tile toggles, with status, icon, a level slider and a shape morph.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Inputs</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Form controls for capturing user input.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/inputs" />
  </div>
</template>
