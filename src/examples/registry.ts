import type { Component } from 'vue'

/**
 * Full-screen example apps. Each one lives in its own folder under src/examples/<id>/ and is
 * self-contained (its own components, state and README), so it can be read on GitHub on its
 * own. They render outside the docs layout (see `meta.fullscreen` in router.ts / App.vue).
 */
export interface ExampleApp {
  id: string
  title: string
  description: string
  icon: string
  /** Components it showcases, for the gallery card. */
  uses: string[]
  component: () => Promise<{ default: Component }>
}

export const SOURCE_BASE = 'https://github.com/m3ui-vue/m3ui-vue-docs/tree/main/src/examples'

export const examples: ExampleApp[] = [
  {
    id: 'desktop',
    title: 'Desktop',
    description:
      'A desktop environment in the browser: icons, a taskbar with a start menu and clock, and real apps in windows you can drag, snap to the edges, maximize and minimize.',
    icon: 'desktop_windows',
    uses: ['MWindow', 'MKanban', 'MCalendar', 'MSlider', 'MSegmentedButton', 'MShape', 'useTheme', 'useColorPalette'],
    component: () => import('./desktop/DesktopExample.vue'),
  },
  {
    id: 'clock',
    title: 'Clock',
    description:
      'Material 3 Expressive\'s classic showcase: alarms with repeat days and Undo, a world clock with Pixel-style dials, a timer on scroll wheels with a wavy progress ring, and a stopwatch whose shape turns and morphs. Rings with a chime made live. Phone first.',
    icon: 'alarm',
    uses: ['MScaffold', 'MShape', 'MScrollField', 'MCircleProgressBar', 'MToggleButton', 'MButtonGroup', 'MTimePickerModal', 'MShortNavigationBar', 'useUndo'],
    component: () => import('./clock/ClockExample.vue'),
  },
  {
    id: 'tutor',
    title: 'Tutor',
    description:
      'Margin, a study notebook: lessons with typeset formulas and live figures (a parabola you shape, the unit circle, a proof revealed step by step), exercises that check themselves (a geometry construction, an automaton to build), flashcards on a spaced-repetition schedule, the periodic table and a calculator one tap away.',
    icon: 'school',
    uses: ['MFlashcardDeck', 'MFlashcard', 'MAutomaton', 'MPeriodicTable', 'MGeometryBoard', 'MFunctionPlot', 'MUnitCircle', 'MProofSteps', 'MMath', 'MCalculator', 'MNavigationSuite', 'MCalendarHeatmap'],
    component: () => import('./tutor/TutorExample.vue'),
  },
  {
    id: 'weather',
    title: 'Weather',
    description:
      'Nimbus, a weather app where the weather is the theme: the whole app re-colors itself from the sky (golden sun, slate rain, violet storms, deep blue nights), the hero shape morphs with it, and scrubbing the hours re-themes it hour by hour. Gauges for UV, wind, pressure and air, a sun path, ten days of ranges, pull to refresh, cities each in their own colors.',
    icon: 'partly_cloudy_day',
    uses: ['MScheme', 'MShape', 'MGauge', 'MWeatherStrip', 'MCircleProgressBar', 'MAnimatedNumber', 'MSparkline', 'MPullToRefresh', 'MBottomSheet', 'MButtonGroup', 'useToast'],
    component: () => import('./weather/WeatherExample.vue'),
  },
  {
    id: 'habits',
    title: 'Habits',
    description:
      'Pulse, a habit and fitness tracker in Material 3 Expressive: wavy activity rings, habits whose shapes burst when done, swipe to complete or skip, a habit that grows into its own page, live workouts on a turning shape, streaks with confetti and a year of heatmaps. Phone first.',
    icon: 'ecg_heart',
    uses: ['MGauge', 'MSwipeActions', 'MContainerTransform', 'MFabMenu', 'MShape', 'MLoadingIndicator', 'MAnimatedNumber', 'MCalendarHeatmap', 'MButtonGroup', 'useConfetti'],
    component: () => import('./habits/HabitsExample.vue'),
  },
  {
    id: 'chat',
    title: 'Chat',
    description:
      'A messaging app: chats with unread counts and search, conversations with photos and voice notes, and contacts that read, type and record audio back. Phone-first, side by side on wide screens.',
    icon: 'forum',
    uses: ['MListDetail', 'MChatBubble', 'MEmojiSelector', 'MLightbox', 'MMenu', 'MRelativeTime', 'MChip', 'useToast'],
    component: () => import('./chat/ChatExample.vue'),
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    description:
      'Store analytics: key numbers with trends, revenue over time against the previous period, sales by channel and country, and full order and customer tables with search, sorting, selection and CSV export. Ctrl+K opens a command palette.',
    icon: 'monitoring',
    uses: ['MChart', 'MDataTable', 'MStatCard', 'MNavigationSuite', 'MDateRangePicker', 'MCommandPalette', 'MExportButton', 'MSegmentedButton'],
    component: () => import('./dashboard/DashboardExample.vue'),
  },
  {
    id: 'music',
    title: 'Music',
    description:
      'A music streaming app whose songs really play, generated live with the Web Audio API: home shelves, search, albums, artists, your library and playlists, a queue you reorder by dragging, and a full-screen player with a visualizer.',
    icon: 'headphones',
    uses: ['MShortNavigationBar', 'MSeekBar', 'MSlider', 'MDragDropList', 'MBottomSheet', 'MContextMenu', 'MMenu', 'MList', 'MChip', 'MDialog', 'MEmptyState', 'useToast'],
    component: () => import('./music/MusicExample.vue'),
  },
  {
    id: 'mail',
    title: 'Mail',
    description:
      'An email client: folders, labels and search, conversations with attachments, bulk actions with undo, snooze, swipe to archive and pull to refresh on phones, a rich-text composer with scheduled send, contacts that write back, and Gmail-style keyboard shortcuts.',
    icon: 'mail',
    uses: ['MRichTextEditor', 'MNavigationDrawer', 'MPullToRefresh', 'MMultiAutocomplete', 'MSplitButton', 'MDatePicker', 'MTimePicker', 'MLightbox', 'MKbd', 'useToast'],
    component: () => import('./mail/MailExample.vue'),
  },
  {
    id: 'forge',
    title: 'Forge',
    description:
      'A code hosting site that browses the real source of these examples: a file tree beside the code, rendered READMEs, edits you commit or propose as pull requests with a diff, issues with labels and comments, a merge box, and CI runs with live logs in a terminal.',
    icon: 'deployed_code',
    uses: ['MTree', 'MCodeEditor', 'MMarkdown', 'MSplitter', 'MTabs', 'MTimeline', 'MTerminal', 'MJsonViewer', 'MSpotlightSearch', 'MMultiSelect', 'MSplitButton', 'MCopyButton'],
    component: () => import('./forge/ForgeExample.vue'),
  },
  {
    id: 'feed',
    title: 'Plaza',
    description:
      'A social feed: a timeline that refreshes when you pull and loads more as you scroll, stories, posts with photos and polls, likes with a double tap, an endless photo wall, profiles, replies, notifications and a composer with a character ring.',
    icon: 'forum',
    uses: ['MInfiniteScroll', 'MPullToRefresh', 'MMasonry', 'MNavigationSuite', 'MCircleProgressBar', 'MProgressBar', 'MToggleButton', 'MSkeleton', 'MLightbox', 'MEmojiButton', 'MTabs', 'useToast'],
    component: () => import('./feed/PlazaExample.vue'),
  },
  {
    id: 'travel',
    title: 'Travel',
    description:
      'A travel app for finding places and planning trips: full-screen stories, a hero carousel and rows of destinations to swipe through, destination pages, a trip planner with dates and interests, a day-by-day itinerary, and a boarding pass you check in to.',
    icon: 'travel_explore',
    uses: ['MCarousel', 'MSearchBar', 'MTopAppBar', 'MNavigationBar', 'MNavigationRail', 'MFabMenu', 'MScheduler', 'MDateRangePickerModal', 'MTagInput', 'MPinInput', 'MTour', 'MConfirmDialog'],
    component: () => import('./travel/TravelExample.vue'),
  },
  {
    id: 'photo',
    title: 'Photo editor',
    description:
      'A photo editor with a menu bar, right-click menus and toolbars: light and color adjustments with a histogram, filters, crop and straighten, layers you paint, write and put stickers on, an undo history and export. Phone-first modes on small screens.',
    icon: 'photo_filter',
    uses: ['MMenu', 'MContextMenu', 'MToolbar', 'MSlider', 'MTabs', 'MDragDropList', 'MSplitButton', 'MSegmentedButton', 'MColorPickerModal', 'MEmojiSelector', 'MFileUpload', 'MHotkeys', 'MKbd'],
    component: () => import('./photo/PhotoExample.vue'),
  },
  {
    id: 'store',
    title: 'Store',
    description:
      'A home-goods shop from browsing to checkout: a hero carousel, filters beside the grid (in a sheet on phones), product pages with a gallery and reviews, a cart with coupons, and a four-step checkout with validated forms.',
    icon: 'storefront',
    uses: ['MStepper', 'MTextField', 'MMaskField', 'MSelect', 'MRadioGroup', 'MSimpleCarousel', 'MSupportingPane', 'MSideSheet', 'MLightbox', 'MRating', 'MResult'],
    component: () => import('./store/StoreExample.vue'),
  },
  {
    id: 'flick',
    title: 'Flick',
    description:
      'A video site whose videos really play, each one a live shader: a home grid with topics and Shorts, a player with seek previews, speed, quality, theater and full screen, comments, a mini player you swipe away, vertical Shorts, channels, search and your playlists.',
    icon: 'smart_display',
    uses: ['MShader', 'MNavigationDrawer', 'MShortNavigationBar', 'MSearchBar', 'MSeekBar', 'MSlider', 'MMenu', 'MButtonGroup', 'MCarousel', 'MSwipeToDismiss', 'MAspectRatio', 'MBottomSheet', 'MQRCode', 'usePageProgress'],
    component: () => import('./flick/FlickExample.vue'),
  },
  {
    id: 'orvian',
    title: 'Orvian',
    description:
      'A public map viewer for an MVT Server, rebuilt on MMap: the style\'s layers in groups with legends and opacity, base maps, click for a lot\'s data, hover summaries, place search, measuring and a remembered view, over a made-up town.',
    icon: 'public',
    uses: ['MMap', 'MMapLayers', 'MMapBaseLayers', 'MMapIdentify', 'MMapHover', 'MMapMeasure', 'MMapSearch', 'MWindow', 'MFab'],
    component: () => import('./orvian/OrvianExample.vue'),
  },
  {
    id: 'delivery',
    title: 'Delivery',
    description:
      'Morsel, a food-delivery tracker: orders on their way with live progress, a courier riding real streets on the map, the stages and arrival time as the kitchen cooks and the ride goes on, chat and call the courier, then rate the food and leave a tip. Phone first, side by side on wide screens.',
    icon: 'takeout_dining',
    uses: ['MMapRoute', 'MMap', 'MTrackingTimeline', 'MListDetail', 'MChatBubble', 'MBottomSheet', 'MRating', 'MProgressBar', 'MConfirmDialog', 'MShape', 'useConfetti', 'useToast'],
    component: () => import('./delivery/DeliveryExample.vue'),
  },
  {
    id: 'bank',
    title: 'Bank',
    description:
      'Kestrel, a personal banking app: the total balance as a hero number, accounts and a savings goal, a wallet of cards you swipe and flip (freeze, limits, contactless), three months of activity to search, filter and swipe (split or hide), budgets per category that warn and go hatched past the limit, and money sent in three steps.',
    icon: 'account_balance',
    uses: ['MHeroStat', 'MCardWallet', 'MTransactionList', 'MBudgetBar', 'MMeterGroup', 'MHistogram', 'MStatCard', 'MSparkline', 'MNavigationSuite', 'MBottomSheet', 'MDialog', 'MResult', 'useConfetti'],
    component: () => import('./bank/BankExample.vue'),
  },
  {
    id: 'smarthome',
    title: 'Smart home',
    description:
      'Hearth, a smart-home app: every light, plug, lock and blind as a tile you tap or slide, scenes that set the whole house at once, a thermostat dial per room that the room slowly follows, a porch camera with someone at the door, the weather outside and a live energy meter that jumps when you switch things on.',
    icon: 'home_iot_device',
    uses: ['MDeviceTile', 'MThermostatDial', 'MWeatherStrip', 'MHeroStat', 'MButtonGroup', 'MStatCard', 'MSparkline', 'MMeterGroup', 'MNavigationSuite', 'MDialog', 'MChip', 'useToast'],
    component: () => import('./smarthome/SmartHomeExample.vue'),
  },
  {
    id: 'booking',
    title: 'Booking',
    description:
      'Notch, a barbershop\'s booking app: services with extras, a barber or whoever is free first, a time from each barber\'s real diary (booked times struck through, loaded like an API), a summary beside the steps, then your visits with a countdown, reschedule, cancel with Undo, ratings and book again.',
    icon: 'content_cut',
    uses: ['MSlotPicker', 'MStepper', 'MCountdown', 'MRating', 'MShape', 'MChip', 'MTextField', 'MConfirmDialog', 'MDialog', 'MResult', 'MNavigationSuite', 'useConfetti'],
    component: () => import('./booking/BookingExample.vue'),
  },
  {
    id: 'recipes',
    title: 'Recipes',
    description:
      'A cooking app that shows off Material You\'s content color: every dish builds its own color scheme, so cards and pages wear the food\'s colors. Shelves of dishes cut into expressive shapes, recipes that scale with servings, a full-screen cook mode with timers, saved dishes and a merged grocery list.',
    icon: 'skillet',
    uses: ['generateScheme', 'MShape', 'MCarousel', 'MList', 'MCircleProgressBar', 'MLoadingIndicator', 'MSwipeToDismiss', 'MBottomSheet', 'MNavigationRail', 'MShortNavigationBar', 'MProgressBar', 'useToast'],
    component: () => import('./recipes/RecipesExample.vue'),
  },
  {
    id: 'automations',
    title: 'Automations',
    description:
      'A workflow builder in the style of n8n or Zapier: drag triggers, actions and conditions onto a canvas, connect them, set each one up, and test run the workflow as every step lights up in turn down the branch it takes. Undo, copy and paste, tidy up.',
    icon: 'cable',
    uses: ['MFlow', 'MFlowNode', 'MFlowHandle', 'MFlowControls', 'MFlowMinimap', 'layoutLayered', 'MSideSheet', 'MBottomSheet', 'MSelect', 'MTextField', 'useToast'],
    component: () => import('./automations/AutomationsExample.vue'),
  },
  {
    id: 'roadmap',
    title: 'Roadmap',
    description:
      'A project planner: phases, tasks and milestones on a Gantt chart. Drag to reschedule as everything that depends on a task follows it, link tasks, see the critical path and how far the plan slipped from its baseline, and import or export CSV, JSON or Microsoft Project.',
    icon: 'view_timeline',
    uses: ['MGantt', 'MGanttControls', 'criticalPath', 'toMsProjectXml', 'MSideSheet', 'MDatePicker', 'MSlider', 'MMenu', 'MAvatar', 'useToast'],
    component: () => import('./roadmap/RoadmapExample.vue'),
  },
  {
    id: 'circuits',
    title: 'Circuits',
    description:
      'A digital logic simulator: wire gates, multiplexers, adders, flip-flops, registers, a program counter, ROM and RAM into anything up to a small CPU, and watch every wire show its value as the clock ticks. Starts on Tiny8, an 8-bit CPU running Fibonacci from its ROM.',
    icon: 'memory',
    uses: ['MFlow', 'MFlowHandle', 'MFlowControls', 'MFlowMinimap', 'MSwitch', 'MSegmentedButton', 'MSelect', 'MMenu', 'MSideSheet', 'useToast'],
    component: () => import('./circuits/CircuitsExample.vue'),
  },
  {
    id: 'sketchbook',
    title: 'Sketchbook',
    description:
      'Boards and notebooks to draw and write in: pens that follow a stylus\' pressure, an eraser that cuts strokes (and the pen\'s eraser end), shapes, text, a lasso, layers, ruled or squared paper, a photo to trace, PNG and SVG export. Kept in your browser.',
    icon: 'draw',
    uses: ['MDrawCanvas', 'MDrawToolbar', 'MDrawLayers', 'MMenu', 'MSideSheet', 'useToast'],
    component: () => import('./sketchbook/SketchbookExample.vue'),
  },
  {
    id: 'floor',
    title: 'Floor',
    description:
      'A restaurant host stand on a floor plan: every table colored by what\'s happening there, minutes seated, a waitlist that points at the table that fits each party, bills, joined tables; then switch to Layout and move tables, add new ones, draw walls and zones.',
    icon: 'table_restaurant',
    uses: ['MFloorPlan', 'MSegmentedButton', 'MChip', 'MNumberField', 'MSlider', 'MBottomSheet', 'MMenu', 'useToast'],
    component: () => import('./floor/FloorExample.vue'),
  },
  {
    id: 'casino',
    title: 'Casino',
    description:
      'A play-chip casino around the games family: blackjack on a felt table, Jacks or Better video poker, European roulette with every bet on the layout, a slot machine whose paytable shows the real odds, dice, a coin toss, scratch tickets and a daily bonus wheel.',
    icon: 'playing_cards',
    uses: ['MPlayingCard', 'MBetChip', 'MRoulette', 'MRouletteTable', 'MSlotMachine', 'MDice', 'MCoinFlip', 'MScratchCard', 'MSpinWheel', 'MScheme', 'MAnimatedNumber', 'MConfirmDialog', 'useConfetti'],
    component: () => import('./casino/CasinoExample.vue'),
  },
]

export const exampleSource = (id: string) => `${SOURCE_BASE}/${id}`
