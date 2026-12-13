<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MSpinWheel', description: 'A prize wheel that spins and stops on the slice you pass, or one picked by weight.' },
  { name: 'MRoulette', description: 'A European or American roulette wheel: the ball drops, bounces and lands on your number.' },
  { name: 'MRouletteTable', description: 'The betting layout: straight, split, corner, street, line and outside bets, with chips and payouts.' },
  { name: 'MSlotMachine', description: 'Reels of symbols that stop one after another on the result, with the winning line lit.' },
  { name: 'MDice', description: 'Six-sided dice in 3D that tumble and land on their values.' },
  { name: 'MCoinFlip', description: 'A coin tossed in 3D that lands heads or tails, with faces of your own.' },
  { name: 'MScratchCard', description: 'A scratch-off cover over any content, cleared by finger or mouse.' },
  { name: 'MPlayingCard', description: 'A French-suited playing card with real pip layouts, a flip to its back and selection.' },
  { name: 'MBetChip', description: 'A casino chip colored by denomination, single or stacked, selectable for a chip rack.' },
  { name: 'MHealthBar', description: 'A game health bar: a damage trail that drains, a heal flash, shield, segments and low / critical colors.' },
  { name: 'MExperienceBar', description: 'XP toward the next level, with a level badge that bursts on every level-up, several at once included.' },
  { name: 'MCooldown', description: 'An ability button with a radial cooldown sweep, the time left, charges and a hotkey.' },
  { name: 'MInventoryGrid', description: 'An RPG inventory: drag items between slots, swap, stack, multi-cell items, rarities, equipment rules.' },
  { name: 'MEquipmentPanel', description: 'A paper doll: equipment slots around a figure that trade items with an MInventoryGrid by drag and drop.' },
  { name: 'MCharacterStats', description: 'A character sheet: level and XP, attributes as bars or a radar with gear bonuses, points to spend, equipment.' },
  { name: 'MSkillTree', description: 'A talent tree: prerequisites with lines that light up, points to spend, ranks, unlock bursts, pan and zoom.' },
  { name: 'MQuestTracker', description: 'Quests with checkbox and counter objectives, progress, reward chips, collapse and a completion burst.' },
  { name: 'MAchievementCard', description: 'Locked, in-progress and unlocked achievements with rarity colors, secrets and an unlock celebration.' },
  { name: 'MLeaderboard', description: 'Ranked players with medals or a podium, the current player pinned, animated rank changes and period tabs.' },
  { name: 'MDialogueBox', description: 'Visual-novel dialogue: portrait, name plate, typewriter text, choices, skip and advance, a history log.' },
  { name: 'MChessboard', description: 'A playable chessboard on its own rules engine: drag or click, legal moves, promotion, FEN v-model, keyboard.' },
  { name: 'MVirtualGamepad', description: 'An on-screen multi-touch gamepad: joystick with dead zone, D-pad, ABXY, shoulders, analog values.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Games</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Wheels, roulette, slots, dice, coins, scratch cards, playing cards and chips for giveaways, gamification and
        casino-style apps. Each one animates to a result you give it (from your server, for anything with money on it)
        and only draws one itself, with crypto.getRandomValues, when you don't. Results are announced to screen readers
        in the app's language. Weights and payouts are yours to set; each page has a note on showing the odds and on keeping real-money results on the server. For RPG-style apps and gamified products there are health and XP bars, cooldowns, an inventory and a paper doll that trade items by drag and drop, a character sheet, a skill tree, quests, achievements, a leaderboard and visual-novel dialogue; plus a playable chessboard on its own rules engine and an on-screen touch gamepad. From the main entry point, with no dependencies.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/games" />
  </div>
</template>
