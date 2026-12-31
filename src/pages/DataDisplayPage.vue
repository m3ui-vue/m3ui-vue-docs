<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MCard', description: 'A flexible surface for grouping content — elevated, filled, or outlined.' },
  { name: 'MChip', description: 'Compact elements for filters, input, or actions.' },
  { name: 'MBadge', description: 'A small numeric or dot indicator overlaid on another element.' },
  { name: 'MAvatar', description: 'A circular initials avatar.' },
  { name: 'MAvatarGroup', description: 'Overlapping avatars with presence dots and "+N", spreading out on hover.' },
  { name: 'MIcon', description: 'Renders a Material Symbols Outlined glyph by name.' },
  { name: 'MDivider', description: 'A thin separator line, horizontal or vertical, with an optional label.' },
  { name: 'MShapeIcon', description: 'An icon on an expressive shape, in a color role, that morphs on hover and when selected.' },
  { name: 'MStatCard', description: 'A compact metric card with a trend indicator and loading skeleton.' },
  { name: 'MHeroStat', description: 'The headline number, big: a rolling amount, trend chip, sparkline and expressive shapes on a tonal container.' },
  { name: 'MStatStrip', description: 'A few numbers in one low, connected strip that rearranges by its width; each can be a button.' },
  { name: 'MGauge', description: 'A meter for dashboards: arc, semicircle, ring, linear and signal, with ranges and a needle.' },
  { name: 'MSparkline', description: 'A small line, area or bar trend chart for next to a number, with no chart library.' },
  { name: 'MSankey', description: 'Flows between nodes, each link as wide as its value, with paths that light up on hover.' },
  { name: 'MFunnel', description: 'Conversion funnel: tapered, smooth or bars, with drop-off, segments and a previous period.' },
  { name: 'MActivityRings', description: 'Concentric progress rings, one per goal, that lap past 100%, with icons and a legend.' },
  { name: 'MTreemap', description: 'A hierarchy as nested rectangles sized by value, with zoom, breadcrumbs and color by branch or change.' },
  { name: 'MSunburst', description: 'A hierarchy as rings: click an arc to zoom in, the middle to go back, with labels that fit.' },
  { name: 'MHeatmap', description: 'A matrix of values on a color scale, with totals, missing cells and headers that stay while it scrolls.' },
  { name: 'MAnimatedNumber', description: 'A number whose digits roll to their new value on a spring, formatted for your locale.' },
  { name: 'MCountdown', description: 'A countdown to a date with rolling digits, in boxes or inline, with unit names in your language.' },
  { name: 'MTypewriter', description: 'Text that types itself out and cycles through phrases behind a blinking caret.' },
  { name: 'MMeterGroup', description: 'Several values sharing one bar with a legend, like a phone\'s storage screen.' },
  { name: 'MTransactionList', description: 'Bank movements grouped by day under sticky headers with daily totals, categories, swipe actions and a virtual mode.' },
  { name: 'MBudgetBar', description: 'Spending against a budget: category segments, a warning near the limit and an over-budget state.' },
  { name: 'MCardWallet', description: 'Payment cards in a swipeable stack or carousel, masked numbers on tonal colors, turning over on tap.' },
  { name: 'MCalendarHeatmap', description: 'Activity per day as a grid of weeks tinted by how much happened, like a contributions graph.' },
  { name: 'MTimeline', description: 'An event timeline, vertical or horizontal, with icon dots, dates and custom content.' },
  { name: 'MTrackingTimeline', description: 'An order\'s progress: stages, arrival time, delayed and canceled states.' },
  { name: 'MSkeleton', description: 'A loading placeholder shape with pulse or wave animation.' },
  { name: 'MEmptyState', description: 'A placeholder for empty views with optional action buttons.' },
  { name: 'MResult', description: 'Pre-built result screens for success, errors, and HTTP status codes.' },
  { name: 'MTree', description: 'A hierarchical tree view with expand/collapse and selection.' },
  { name: 'MList', description: 'A list container with rich rows and optional section headers.' },
  { name: 'MVirtualList', description: 'An MList that renders only the rows on screen, for thousands of items, with load-more.' },
  { name: 'MVirtualGrid', description: 'A virtualized grid for very large collections, with keyboard navigation and selection.' },
  { name: 'MEmoji', description: 'Renders a single emoji character at a fixed size.' },
  { name: 'MEmojiButton', description: 'A single emoji button that cycles a random pool on hover.' },
  { name: 'MEmojiSelector', description: 'An emoji picker with recent emoji, skin tones and search by name in your language.' },
  { name: 'MReactions', description: 'Emoji reaction chips with counts, quick reactions and the emoji picker.' },
  { name: 'MCarousel', description: 'The M3 carousel: multi-browse, uncontained, hero and full-screen layouts, with items that resize as you scroll.' },
  { name: 'MSimpleCarousel', description: 'A scroll-snap image carousel with fixed-width hero, multi-browse, and uncontained layouts.' },
  { name: 'MLightbox', description: 'Beta. A full-screen image viewer with swipe, zoom and drag to close, that finds your images by itself.' },
  { name: 'MBeforeAfter', description: 'Two images or any two pieces of content split by a draggable handle.' },
  { name: 'MOrderTicket', description: 'Kitchen ticket with an aging timer, modifiers and lines you tick off.' },
  { name: 'MReceipt', description: 'Thermal-printer style receipt with discounts, taxes, change and print().' },
  { name: 'MTicket', description: 'Boarding pass or event ticket with a perforated tear-off stub.' },
  { name: 'MCertificate', description: 'Printable certificate or diploma with signatures and a seal, scaled to any width.' },
  { name: 'MChatBubble', description: 'A chat message bubble with sender, avatar, and read status.' },
  { name: 'MCommentThread', description: 'Comments with nested replies, reactions, mentions, edit and delete.' },
  { name: 'MRelativeTime', description: 'A self-updating "5 minutes ago"-style relative timestamp.' },
  { name: 'MTextClamp', description: 'Cuts text to a few lines, with Show more only when it\'s really cut; middle ellipsis for file names.' },
  { name: 'MWeatherStrip', description: 'A forecast: an hourly strip and a daily list whose low-high bars share one scale.' },
  { name: 'MMascot', description: 'An animated MShape character: moods, eyes that follow the pointer and blink, a speech bubble.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Data Display</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for presenting content, status indicators, and visual elements.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/data-display" />
  </div>
</template>
