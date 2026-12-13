<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MChessboard, MButton, MChip, MTextField, MIcon,
  START_FEN, parseFen, legalMoves, gameStatus, isValidFen, type ChessMove,
} from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Play both sides ──
const fen = ref(START_FEN)
const orientation = ref<'white' | 'black'>('white')
const history = ref<{ fen: string; san: string }[]>([])
const status = computed(() => gameStatus(parseFen(fen.value)))

function onMove(e: { move: ChessMove; fen: string }) {
  history.value.push({ fen: e.fen, san: e.move.san })
}
function undo() {
  history.value.pop()
  fen.value = history.value.at(-1)?.fen ?? START_FEN
}
function newGame() {
  history.value = []
  fen.value = START_FEN
}
const pairs = computed(() => {
  const out: string[] = []
  history.value.forEach((h, i) => {
    if (i % 2 === 0) out.push(`${i / 2 + 1}. ${h.san}`)
    else out[out.length - 1] += ` ${h.san}`
  })
  return out
})

// ── Against the house ──
const houseFen = ref(START_FEN)
const houseBoard = ref<InstanceType<typeof MChessboard> | null>(null)
const houseLog = ref<string[]>([])
const thinking = ref(false)

function onHouseMove(e: { move: ChessMove; fen: string }) {
  houseLog.value.unshift(`${e.move.color === 'w' ? 'You' : 'House'}: ${e.move.san}`)
  if (e.move.color !== 'w') return
  const moves = legalMoves(parseFen(e.fen))
  if (!moves.length) return
  thinking.value = true
  // A very lazy opponent: captures when it can, otherwise anything
  setTimeout(() => {
    const captures = moves.filter((m) => m.captured)
    const pool = captures.length ? captures : moves
    houseBoard.value?.move(pool[Math.floor(Math.random() * pool.length)]!.san)
    thinking.value = false
  }, 600)
}
function resetHouse() {
  houseFen.value = START_FEN
  houseLog.value = []
}

// ── Puzzle ──
const PUZZLE = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'
const puzzleFen = ref(PUZZLE)
const puzzleState = ref<'idle' | 'solved' | 'wrong'>('idle')
function onPuzzleMove(e: { move: ChessMove; fen: string }) {
  if (gameStatus(parseFen(e.fen)) === 'checkmate') {
    puzzleState.value = 'solved'
    return
  }
  puzzleState.value = 'wrong'
  setTimeout(() => {
    puzzleFen.value = PUZZLE
    puzzleState.value = 'idle'
  }, 900)
}

// ── Engine only ──
const engineFen = ref('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4')
const engineMoves = computed(() => (isValidFen(engineFen.value) ? legalMoves(parseFen(engineFen.value)) : []))
const engineStatus = computed(() => (isValidFen(engineFen.value) ? gameStatus(parseFen(engineFen.value)) : 'invalid'))

const props: PropDef[] = [
  { name: 'modelValue', type: 'string', default: 'START_FEN', description: 'The position as FEN (v-model). Setting a FEN one legal move away animates that move' },
  { name: 'orientation', type: "'white' | 'black'", default: "'white'", description: 'Which side is at the bottom' },
  { name: 'playable', type: "'both' | 'white' | 'black' | 'none'", default: "'both'", description: 'Which side the user may move; your code can always move with the move() method' },
  { name: 'showLegalMoves', type: 'boolean', default: 'true', description: 'Dots on the legal targets of the picked piece (rings on captures)' },
  { name: 'coordinates', type: 'boolean', default: 'true', description: 'File letters and rank numbers along the edges' },
  { name: 'lastMove', type: '{ from, to } | null', description: 'Last-move highlight. Default: the last move made on this board' },
  { name: 'autoQueen', type: 'boolean', default: 'false', description: 'Promote straight to a queen instead of asking' },
  { name: 'lightColor', type: 'string', description: 'Light squares: an M3 role or any CSS color (default: a primary-container tint)' },
  { name: 'darkColor', type: 'string', description: 'Dark squares: an M3 role or any CSS color (default: a primary tint)' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Chessboard")' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'fen: string', description: 'The FEN after a move (v-model)' },
  { name: 'move', payload: '{ move: ChessMove, fen: string }', description: 'After every move, with its SAN, captured piece, castling / en passant / promotion flags' },
  { name: 'game-over', payload: "'checkmate' | 'stalemate' | 'draw'", description: 'A move ended the game (draws: fifty-move rule, insufficient material)' },
  { name: 'select', payload: 'square: string | null', description: 'The user picked a piece up, or put it back' },
]
const slots: SlotDef[] = [
  { name: 'piece', scope: '{ type, color, square }', description: 'Your own piece art instead of the built-in drawings (also used in the promotion picker)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MChessboard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A playable chessboard on the library's own rules engine (<code>chess.ts</code>, also exported: legal moves, check,
        checkmate, stalemate, castling, en passant, promotion, SAN, FEN). Drag a piece with a mouse, pen or finger, or click it
        and then a target; legal targets show as dots, captures as rings, the last move and a king in check are highlighted,
        and a pawn on the last rank asks what to become. Keyboard: arrows move between squares, Enter or Space picks up and
        drops, Escape cancels, and each move is announced in algebraic notation. The position is a FEN <code>v-model</code>;
        pieces glide on the Standard DefaultSpatial spring. It fills its container's width (up to 640px) and stays
        left-to-right in RTL pages. The pieces are the library's own simple drawings. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Play Both Sides" description="Pass and play: the move list comes from the move event, Undo sets an earlier FEN, Flip swaps the orientation." :code="`<div class=&quot;flex w-full flex-col gap-4 md:flex-row&quot;>
  <MChessboard v-model=&quot;fen&quot; :orientation=&quot;orientation&quot; class=&quot;md:max-w-md&quot; @move=&quot;onMove&quot; />
  <div class=&quot;flex min-w-0 flex-1 flex-col gap-3&quot;>
    <div class=&quot;flex flex-wrap gap-2&quot;>
      <MButton variant=&quot;tonal&quot; icon=&quot;swap_vert&quot; @click=&quot;orientation = orientation === 'white' ? 'black' : 'white'&quot;>Flip</MButton>
      <MButton variant=&quot;tonal&quot; icon=&quot;undo&quot; :disabled=&quot;!history.length&quot; @click=&quot;undo&quot;>Undo</MButton>
      <MButton variant=&quot;text&quot; icon=&quot;restart_alt&quot; @click=&quot;newGame&quot;>New game</MButton>
    </div>
    <MChip v-if=&quot;status !== 'playing'&quot; :tone=&quot;status === 'check' ? 'warning' : 'error'&quot; icon=&quot;flag&quot;>{{ status }}</MChip>
    <ol class=&quot;flex flex-wrap gap-x-3 gap-y-1 text-body-medium tabular-nums&quot;>
      <li v-for=&quot;p in pairs&quot; :key=&quot;p&quot;>{{ p }}</li>
    </ol>
    <code class=&quot;break-all text-body-small text-on-surface-variant&quot;>{{ fen }}</code>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MChessboard, MButton, MChip, START_FEN, parseFen, gameStatus, type ChessMove } from '@m3ui-vue/m3ui-vue'

const fen = ref(START_FEN)
const orientation = ref<'white' | 'black'>('white')
const history = ref<{ fen: string; san: string }[]>([])
const status = computed(() => gameStatus(parseFen(fen.value)))

function onMove(e: { move: ChessMove; fen: string }) {
  history.value.push({ fen: e.fen, san: e.move.san })
}
function undo() {
  history.value.pop()
  fen.value = history.value.at(-1)?.fen ?? START_FEN
}
function newGame() {
  history.value = []
  fen.value = START_FEN
}
const pairs = computed(() => {
  const out: string[] = []
  history.value.forEach((h, i) => {
    if (i % 2 === 0) out.push(\`\${i / 2 + 1}. \${h.san}\`)
    else out[out.length - 1] += \` \${h.san}\`
  })
  return out
})`">
      <div class="flex w-full flex-col gap-4 md:flex-row">
        <MChessboard v-model="fen" :orientation="orientation" class="md:max-w-md" @move="onMove" />
        <div class="flex min-w-0 flex-1 flex-col gap-3">
          <div class="flex flex-wrap gap-2">
            <MButton variant="tonal" icon="swap_vert" @click="orientation = orientation === 'white' ? 'black' : 'white'">Flip</MButton>
            <MButton variant="tonal" icon="undo" :disabled="!history.length" @click="undo">Undo</MButton>
            <MButton variant="text" icon="restart_alt" @click="newGame">New game</MButton>
          </div>
          <MChip v-if="status !== 'playing'" :tone="status === 'check' ? 'warning' : 'error'" icon="flag">{{ status }}</MChip>
          <ol class="flex flex-wrap gap-x-3 gap-y-1 text-body-medium tabular-nums">
            <li v-for="p in pairs" :key="p">{{ p }}</li>
          </ol>
          <code class="break-all text-body-small text-on-surface-variant">{{ fen }}</code>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Against the House" description="playable=&quot;white&quot;: you move White, and the page answers through the move() method with a legal move from the exported engine (a capture when there is one). The house's move animates like yours." :code="`<div class=&quot;flex w-full flex-col gap-3 sm:flex-row&quot;>
  <MChessboard ref=&quot;houseBoard&quot; v-model=&quot;houseFen&quot; playable=&quot;white&quot; class=&quot;sm:max-w-sm&quot; @move=&quot;onHouseMove&quot; />
  <div class=&quot;flex min-w-0 flex-1 flex-col gap-2&quot;>
    <p class=&quot;flex items-center gap-2 text-title-small&quot;>
      <MIcon :name=&quot;thinking ? 'hourglass_top' : 'person'&quot; :size=&quot;20&quot; />{{ thinking ? 'The house is thinking…' : 'Your move' }}
    </p>
    <ul class=&quot;max-h-48 overflow-y-auto text-body-medium&quot;>
      <li v-for=&quot;(l, i) in houseLog&quot; :key=&quot;i&quot;>{{ l }}</li>
    </ul>
    <MButton variant=&quot;text&quot; icon=&quot;restart_alt&quot; class=&quot;self-start&quot; @click=&quot;resetHouse&quot;>Rematch</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MChessboard, MButton, MIcon, START_FEN, parseFen, legalMoves, type ChessMove } from '@m3ui-vue/m3ui-vue'

const houseFen = ref(START_FEN)
const houseBoard = ref<InstanceType<typeof MChessboard> | null>(null)
const houseLog = ref<string[]>([])
const thinking = ref(false)

function onHouseMove(e: { move: ChessMove; fen: string }) {
  houseLog.value.unshift(\`\${e.move.color === 'w' ? 'You' : 'House'}: \${e.move.san}\`)
  if (e.move.color !== 'w') return
  const moves = legalMoves(parseFen(e.fen))
  if (!moves.length) return
  thinking.value = true
  // A very lazy opponent: captures when it can, otherwise anything
  setTimeout(() => {
    const captures = moves.filter((m) => m.captured)
    const pool = captures.length ? captures : moves
    houseBoard.value?.move(pool[Math.floor(Math.random() * pool.length)]!.san)
    thinking.value = false
  }, 600)
}
function resetHouse() {
  houseFen.value = START_FEN
  houseLog.value = []
}`">
      <div class="flex w-full flex-col gap-3 sm:flex-row">
        <MChessboard ref="houseBoard" v-model="houseFen" playable="white" class="sm:max-w-sm" @move="onHouseMove" />
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <p class="flex items-center gap-2 text-title-small">
            <MIcon :name="thinking ? 'hourglass_top' : 'person'" :size="20" />{{ thinking ? 'The house is thinking…' : 'Your move' }}
          </p>
          <ul class="max-h-48 overflow-y-auto text-body-medium">
            <li v-for="(l, i) in houseLog" :key="i">{{ l }}</li>
          </ul>
          <MButton variant="text" icon="restart_alt" class="self-start" @click="resetHouse">Rematch</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Mate in One" description="A puzzle: the page checks each move with gameStatus() and puts the position back after a wrong one. Custom square colors through lightColor / darkColor." :code="`<div class=&quot;flex w-full max-w-sm flex-col gap-3&quot;>
  <p class=&quot;text-title-medium&quot;>White to move and mate</p>
  <MChessboard v-model=&quot;puzzleFen&quot; playable=&quot;white&quot; light-color=&quot;#eef0e2&quot; dark-color=&quot;#6f8f5a&quot; @move=&quot;onPuzzleMove&quot; />
  <p class=&quot;text-body-large&quot; :class=&quot;puzzleState === 'solved' ? 'text-success' : puzzleState === 'wrong' ? 'text-error' : 'text-on-surface-variant'&quot;>
    {{ puzzleState === 'solved' ? 'Checkmate, well played.' : puzzleState === 'wrong' ? 'Not mate. Try again.' : 'Find the back-rank mate.' }}
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MChessboard, parseFen, gameStatus, type ChessMove } from '@m3ui-vue/m3ui-vue'

const PUZZLE = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'
const puzzleFen = ref(PUZZLE)
const puzzleState = ref<'idle' | 'solved' | 'wrong'>('idle')

function onPuzzleMove(e: { move: ChessMove; fen: string }) {
  if (gameStatus(parseFen(e.fen)) === 'checkmate') {
    puzzleState.value = 'solved'
    return
  }
  puzzleState.value = 'wrong'
  setTimeout(() => {
    puzzleFen.value = PUZZLE
    puzzleState.value = 'idle'
  }, 900)
}`">
      <div class="flex w-full max-w-sm flex-col gap-3">
        <p class="text-title-medium">White to move and mate</p>
        <MChessboard v-model="puzzleFen" playable="white" light-color="#eef0e2" dark-color="#6f8f5a" @move="onPuzzleMove" />
        <p class="text-body-large" :class="puzzleState === 'solved' ? 'text-success' : puzzleState === 'wrong' ? 'text-error' : 'text-on-surface-variant'">
          {{ puzzleState === 'solved' ? 'Checkmate, well played.' : puzzleState === 'wrong' ? 'Not mate. Try again.' : 'Find the back-rank mate.' }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo title="The Engine on Its Own" description="chess.ts works without the board: paste a FEN and list its legal moves in SAN. Also exported: makeMove, findMove (SAN or UCI), toFen, isCheck, perft…" :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <MTextField v-model=&quot;engineFen&quot; label=&quot;FEN&quot; />
  <p class=&quot;text-title-small&quot;>{{ engineMoves.length }} legal moves · {{ engineStatus }}</p>
  <div class=&quot;flex flex-wrap gap-1.5&quot;>
    <MChip v-for=&quot;m in engineMoves&quot; :key=&quot;m.san&quot; :tone=&quot;m.san.endsWith('#') ? 'error' : m.captured ? 'tertiary' : undefined&quot;>{{ m.san }}</MChip>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MTextField, MChip, parseFen, legalMoves, gameStatus, isValidFen } from '@m3ui-vue/m3ui-vue'

const engineFen = ref('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4')
const engineMoves = computed(() => (isValidFen(engineFen.value) ? legalMoves(parseFen(engineFen.value)) : []))
const engineStatus = computed(() => (isValidFen(engineFen.value) ? gameStatus(parseFen(engineFen.value)) : 'invalid'))`">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <MTextField v-model="engineFen" label="FEN" />
        <p class="text-title-small">{{ engineMoves.length }} legal moves · {{ engineStatus }}</p>
        <div class="flex flex-wrap gap-1.5">
          <MChip v-for="m in engineMoves" :key="m.san" :tone="m.san.endsWith('#') ? 'error' : m.captured ? 'tertiary' : undefined">{{ m.san }}</MChip>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Methods</h3>
    <p class="mb-4 text-body-medium text-on-surface-variant">
      Through a template ref: <code>move(input)</code> plays a move (<code>{ from, to, promotion? }</code>, SAN like
      <code>'Nf3'</code> or UCI like <code>'e7e8q'</code>) whatever <code>playable</code> says, returning it or null;
      <code>legalMoves(from?)</code>, <code>reset(fen?)</code>, <code>status()</code>.
    </p>

    <ComponentPager current="MChessboard" />
  </div>
</template>
