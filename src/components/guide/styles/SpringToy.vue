<script setup lang="ts">
/**
 * The Motion page's hero art: press it and a shape springs to the next corner on the Expressive fastSpatial spring
 * (useSpring) while MShape morphs it into the next shape. Nothing moves until pressed.
 */
import { ref } from 'vue'
import { MShape, motionSprings, useSpring, type ShapeName } from '@m3ui-vue/m3ui-vue'

const corners: [number, number][] = [[0, 0], [100, 0], [100, 100], [0, 100]]
const shapes: ShapeName[] = ['Cookie9Sided', 'Sunny', 'Clover4Leaf', 'Puffy']
const at = ref(0)
const ball = ref<HTMLElement>()

useSpring(
  () => corners[at.value]!,
  ([x, y]) => {
    if (!ball.value) return
    ball.value.style.left = `calc(${x}% - ${x! * 0.01}* var(--toy-size))`
    ball.value.style.top = `calc(${y}% - ${y! * 0.01}* var(--toy-size))`
  },
  motionSprings.expressive.fastSpatial,
)

function hop() {
  at.value = (at.value + 1) % corners.length
}
</script>

<template>
  <button
    type="button"
    class="spring-toy relative mx-auto block aspect-square w-full max-w-80 cursor-pointer overflow-hidden rounded-[2.5rem] bg-tertiary text-start text-on-tertiary"
    aria-label="Spring the shape to the next corner"
    @click="hop"
  >
    <span class="absolute inset-x-5 bottom-14 top-5">
      <span ref="ball" class="absolute block" style="width: var(--toy-size); height: var(--toy-size)">
        <MShape :shape="shapes[at]!" fill="var(--color-on-tertiary)" class="h-full w-full" />
      </span>
    </span>
    <span class="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-6 pb-5 text-label-large">
      <span>Press me</span>
      <span class="font-mono text-label-medium opacity-80">expressive.fastSpatial</span>
    </span>
  </button>
</template>

<style scoped>
.spring-toy {
  --toy-size: 5.5rem;
}
.spring-toy:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 3px;
}
</style>
