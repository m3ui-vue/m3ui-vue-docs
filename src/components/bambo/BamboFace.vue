<script setup lang="ts">
// Bambo's face, drawn over his MShape body: eyes and mouth by mood, a look direction (-1…1 each axis; the eyes move a
// little further than the face, which gives the look some depth), blush, and the on-color of his body's tone.
import { computed } from 'vue'

export type Eyes = 'open' | 'wide' | 'happy' | 'closed' | 'wink' | 'dizzy' | 'side' | 'star'
export type Mouth = 'smile' | 'grin' | 'o' | 'flat' | 'sleep' | 'wavy' | 'tongue'

const props = defineProps<{ eyes: Eyes; mouth: Mouth; x: number; y: number; blush: boolean; ink: string }>()

const faceShift = computed(() => `translate(${props.x * 3}px, ${props.y * 3}px)`)
const eyeShift = computed(() => `translate(${props.x * 4}px, ${props.y * 3}px)`)
const star = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const d = i % 2 ? r * 0.45 : r
    return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * d).toFixed(2)} ${(cy + Math.sin(a) * d).toFixed(2)}`
  }).join(' ') + 'Z'
</script>

<template>
  <svg class="pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" aria-hidden="true">
    <g :style="{ transform: faceShift }" class="bambo-move" :fill="ink" :stroke="ink" stroke-width="3.5" stroke-linecap="round">
      <g v-if="blush" fill="#ff7a9a" stroke="none" opacity="0.55">
        <ellipse cx="29" cy="57" rx="6" ry="3.5" />
        <ellipse cx="71" cy="57" rx="6" ry="3.5" />
      </g>
      <g :style="{ transform: eyeShift }" class="bambo-move">
        <template v-for="(cx, i) in [39, 61]" :key="cx">
          <ellipse v-if="eyes === 'open' || (eyes === 'wink' && i === 0)" class="bambo-eye" :cx="cx" cy="44" rx="4.5" ry="6.5" stroke="none" />
          <ellipse v-else-if="eyes === 'side'" :cx="cx" cy="45" rx="4.5" ry="5" stroke="none" />
          <ellipse v-else-if="eyes === 'wide'" :cx="cx" cy="43" rx="5.5" ry="8" stroke="none" />
          <path v-else-if="eyes === 'happy' || eyes === 'wink'" :d="`M${cx - 6} 46 Q${cx} 38 ${cx + 6} 46`" fill="none" />
          <path v-else-if="eyes === 'closed'" :d="`M${cx - 6} 44 Q${cx} 49 ${cx + 6} 44`" fill="none" />
          <path v-else-if="eyes === 'dizzy'" :d="`M${cx - 4.5} 39.5 L${cx + 4.5} 48.5 M${cx + 4.5} 39.5 L${cx - 4.5} 48.5`" fill="none" />
          <path v-else-if="eyes === 'star'" class="bambo-star" :d="star(cx, 44, 7.5)" stroke="none" />
        </template>
      </g>
      <path v-if="mouth === 'smile'" d="M41 59 Q50 68 59 59" fill="none" />
      <path v-else-if="mouth === 'grin'" d="M39 58 Q50 73 61 58 Z" stroke-linejoin="round" />
      <ellipse v-else-if="mouth === 'o'" cx="50" cy="62" rx="4" ry="5" stroke="none" />
      <path v-else-if="mouth === 'flat'" d="M44 62 L56 62" fill="none" />
      <ellipse v-else-if="mouth === 'sleep'" cx="50" cy="62" rx="2.5" ry="2" stroke="none" />
      <path v-else-if="mouth === 'wavy'" d="M40 62 Q45 57 50 62 Q55 67 60 62" fill="none" />
      <g v-else-if="mouth === 'tongue'">
        <path d="M39 58 Q50 73 61 58 Z" stroke-linejoin="round" />
        <ellipse cx="53" cy="66" rx="4" ry="3.2" fill="#ff7a9a" stroke="none" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.bambo-move {
  transition: transform 260ms cubic-bezier(0.2, 0, 0, 1);
}
.bambo-eye {
  transform-box: fill-box;
  transform-origin: center;
  animation: bambo-blink 4.2s infinite;
}
.bambo-star {
  transform-box: fill-box;
  transform-origin: center;
  animation: bambo-twinkle 600ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes bambo-blink {
  0%, 92%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.1); }
}
@keyframes bambo-twinkle {
  from { transform: scale(0.2) rotate(-90deg); }
  to { transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .bambo-eye, .bambo-star { animation: none; }
  .bambo-move { transition: none; }
}
</style>
