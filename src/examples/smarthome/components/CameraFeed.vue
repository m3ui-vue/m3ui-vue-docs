<script setup lang="ts">
// A pretend porch camera: a generated SVG scene (day or night by the clock), a ticking timestamp, a LIVE badge and a
// slow scan line. No video: the examples use generated images only. `motion` walks a parcel courier up the path.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(defineProps<{ off?: boolean; motion?: boolean; compact?: boolean }>(), { off: false, motion: false, compact: false })

const now = ref(new Date())
let t = 0
onMounted(() => { t = window.setInterval(() => (now.value = new Date()), 1000) })
onBeforeUnmount(() => clearInterval(t))

const night = computed(() => { const h = now.value.getHours(); return h < 7 || h >= 18 })
const stamp = computed(() => now.value.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }))
</script>

<template>
  <div class="hearth-cam relative isolate aspect-video w-full overflow-hidden bg-black text-white" :class="{ 'hearth-cam-night': night }">
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 h-full w-full" role="img" :aria-label="`Porch camera, ${night ? 'night vision' : 'daylight'}`">
      <defs>
        <linearGradient id="hearth-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="night ? '#1b2a2a' : '#9fc3d9'" />
          <stop offset="1" :stop-color="night ? '#2f4440' : '#d7e6ea'" />
        </linearGradient>
        <linearGradient id="hearth-path" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" :stop-color="night ? '#4a5f5a' : '#c9b9a2'" />
          <stop offset="1" :stop-color="night ? '#6d837d' : '#a8957c'" />
        </linearGradient>
        <radialGradient id="hearth-vignette" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stop-color="#000" stop-opacity="0" />
          <stop offset="1" stop-color="#000" stop-opacity="0.55" />
        </radialGradient>
      </defs>
      <!-- Sky, the street's houses, the lawn -->
      <rect width="320" height="180" fill="url(#hearth-sky)" />
      <path d="M0 78 L30 60 L60 78 V100 H0z M70 82 L105 58 L140 82 V100 H70z M210 80 L250 55 L290 80 V100 H210z" :fill="night ? '#24332f' : '#8ea4ad'" />
      <rect x="0" y="96" width="320" height="84" :fill="night ? '#2b3d36' : '#86a86a'" />
      <!-- The path to the door, in perspective -->
      <path d="M140 100 L180 100 L250 180 L70 180z" fill="url(#hearth-path)" />
      <!-- Shrubs and a planter -->
      <ellipse cx="40" cy="130" rx="40" ry="22" :fill="night ? '#1f2f29' : '#5e8a4a'" />
      <ellipse cx="290" cy="138" rx="46" ry="26" :fill="night ? '#1f2f29' : '#557e43'" />
      <rect x="252" y="110" width="22" height="20" rx="3" :fill="night ? '#3a4a46' : '#b5734e'" />
      <circle cx="263" cy="104" r="12" :fill="night ? '#2a3b34' : '#6f9d55'" />
      <!-- A parcel courier walking up, when there's motion -->
      <g v-if="props.motion" class="hearth-walker" transform="translate(165 140)">
        <rect x="-7" y="-26" width="14" height="22" rx="5" :fill="night ? '#9fb3ad' : '#3c5a7a'" />
        <circle cx="0" cy="-32" r="6" :fill="night ? '#c8d6d2' : '#e2b48f'" />
        <rect x="-10" y="-20" width="12" height="10" rx="1.5" :fill="night ? '#b9c7c3' : '#c99a62'" />
        <rect x="-6" y="-4" width="4" height="10" rx="2" :fill="night ? '#7e918b' : '#2c3e52'" />
        <rect x="2" y="-4" width="4" height="10" rx="2" :fill="night ? '#7e918b' : '#2c3e52'" />
      </g>
      <!-- The porch post and the lamp's glow at night -->
      <rect x="300" y="0" width="20" height="180" :fill="night ? '#11191a' : '#e8e2d8'" />
      <circle v-if="night" cx="300" cy="22" r="60" fill="#e8f2c0" opacity="0.08" />
      <rect width="320" height="180" fill="url(#hearth-vignette)" />
    </svg>

    <!-- Night vision tint + scan line -->
    <span class="hearth-scan pointer-events-none absolute inset-x-0 h-1/3" aria-hidden="true" />
    <span class="absolute start-3 top-3 flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-0.5 text-label-small font-semibold tracking-wide backdrop-blur" :class="{ 'opacity-0': props.off }">
      <span class="hearth-live h-2 w-2 rounded-full bg-[#ff5449]" aria-hidden="true" /> LIVE
    </span>
    <span v-if="!props.compact" class="absolute end-3 top-3 rounded bg-black/55 px-1.5 py-0.5 font-mono text-[11px] tabular-nums backdrop-blur">{{ stamp }}</span>
    <span v-if="props.motion" class="absolute bottom-3 start-3 flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-label-small backdrop-blur">
      <span class="material-symbols-outlined text-[14px]" aria-hidden="true">directions_walk</span> Person at the door
    </span>
    <div v-if="props.off" class="absolute inset-0 grid place-items-center bg-black/80">
      <span class="flex flex-col items-center gap-1 text-label-large">
        <span class="material-symbols-outlined text-[32px]" aria-hidden="true">videocam_off</span> Camera off
      </span>
    </div>
  </div>
</template>

<style>
.hearth-cam-night svg {
  filter: saturate(0.25) brightness(1.15) contrast(1.05);
}
.hearth-scan {
  background: linear-gradient(to bottom, transparent, rgb(255 255 255 / 0.06), transparent);
  animation: hearth-scan 6s linear infinite;
}
@keyframes hearth-scan {
  from { transform: translateY(-100%); }
  to { transform: translateY(300%); }
}
.hearth-live {
  animation: hearth-live 1.6s ease-in-out infinite;
}
@keyframes hearth-live {
  50% { opacity: 0.25; }
}
.hearth-walker {
  animation: hearth-walk 7s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes hearth-walk {
  from { transform: translate(160px, 104px) scale(0.55); }
  70% { transform: translate(168px, 160px) scale(1.25); }
  to { transform: translate(168px, 160px) scale(1.25); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .hearth-scan, .hearth-live, .hearth-walker { animation: none; }
}
</style>
