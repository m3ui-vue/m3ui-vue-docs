<script setup lang="ts">
// One order: the map with the courier riding real streets (MMapRoute), the stages and the arrival time
// (MTrackingTimeline), the courier with chat and call, the receipt, and the rating once it's delivered.
// Map over a panel on phones; side by side when the pane is wide (a container query, so it works in the two-pane
// layout too).
import 'maplibre-gl/dist/maplibre-gl.css'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  MAvatar, MBadge, MButton, MConfirmDialog, MDivider, MIcon, MIconButton, MRating, MTooltip, MTrackingTimeline, useToast,
} from '@m3ui-vue/m3ui-vue'
import { MMap, MMapRoute } from '@m3ui-vue/m3ui-vue/map'
import type { MapRouteStop } from '@m3ui-vue/m3ui-vue/map'
import { HOME, money } from '../data'
import { cancel, countOf, courierOf, deliver, isActive, reorder, restaurantOf, routeOf, secondsLeft, totalOf, useDelivery } from '../useDelivery'
import RestaurantBadge from '../components/RestaurantBadge.vue'
import ChatSheet from '../components/ChatSheet.vue'
import CallDialog from '../components/CallDialog.vue'
import RateCard from '../components/RateCard.vue'

defineProps<{ twoPane: boolean }>()
const emit = defineEmits<{ back: [] }>()

const { selected, chatOpen, open } = useDelivery()
const order = computed(() => selected.value!)
const restaurant = computed(() => restaurantOf(order.value))
const courier = computed(() => courierOf(order.value))
const first = computed(() => courier.value.name.split(' ')[0])
const route = computed(() => routeOf(order.value))
const toast = useToast()

// ── The map ──
// OpenFreeMap's light and dark basemaps (free, no key), following the app's theme
const dark = ref(document.documentElement.classList.contains('dark'))
let observer: MutationObserver | undefined
onMounted(() => {
  observer = new MutationObserver(() => (dark.value = document.documentElement.classList.contains('dark')))
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
})
onBeforeUnmount(() => observer?.disconnect())
const mapStyle = computed(() => `https://tiles.openfreemap.org/styles/${dark.value ? 'dark' : 'positron'}`)

const stops = computed<MapRouteStop[]>(() => [
  { lngLat: route.value.path[0]!, label: restaurant.value.name, icon: 'restaurant' },
  { lngLat: HOME.lngLat, label: `${HOME.label}, ${HOME.address}`, icon: 'home' },
])
const riding = computed(() => order.value.stage >= 2 && order.value.status !== 'canceled')
const follow = ref(false)
function onArrive() {
  if (order.value.stage === 2) deliver(order.value)
}

// ── The stages ──
const steps = computed(() => {
  const o = order.value
  return [
    { label: 'Order placed', icon: 'receipt_long', time: o.placedAt, description: `${countOf(o)} items · ${money(totalOf(o))}` },
    { label: 'Preparing', icon: 'skillet', time: o.acceptedAt, description: restaurant.value.name },
    { label: 'On the way', icon: courier.value.vehicle, time: o.pickedAt, description: `${first.value} is riding to you` },
    { label: 'Delivered', icon: 'home', time: o.deliveredAt, description: HOME.address },
  ]
})
const stepProgress = computed(() => (order.value.stage === 1 ? order.value.kitchen : order.value.stage === 2 ? order.value.progress : 0))
const eta = computed(() => (isActive(order.value) ? new Date(Date.now() + secondsLeft(order.value) * 1000) : undefined))
const message = computed(() => {
  const o = order.value
  if (o.status === 'canceled') return 'You canceled this order. You won\'t be charged.'
  if (o.stage === 0) return `Waiting for ${restaurant.value.name} to accept your order.`
  if (o.stage === 1) return o.kitchen > 0.75 ? `Almost ready: ${first.value} is heading to the restaurant.` : `${restaurant.value.name} is preparing your food.`
  if (o.stage === 2) {
    if (o.status === 'delayed') return 'Heavy traffic on the way: it\'s taking a little longer.'
    return o.progress > 0.85 ? `${first.value} is around the corner.` : `${first.value} picked up your order.`
  }
  return 'Enjoy your meal!'
})
const distanceLeft = computed(() => {
  const m = route.value.distance * (1 - order.value.progress)
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km away` : `${Math.round(m / 10) * 10} m away`
})

// ── Courier ──
const callOpen = ref(false)
const showCourier = computed(() => order.value.stage >= 1 && order.value.stage < 3 && order.value.status !== 'canceled')

// ── Cancel, order again ──
const confirmCancel = ref(false)
function onCancel() {
  cancel(order.value)
  toast.info('Order canceled', { icon: 'block' })
}
function again() {
  const fresh = reorder(order.value)
  open(fresh.id)
  toast.success(`Ordered again from ${restaurant.value.name}`, { icon: 'shopping_bag' })
}

const dateFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
</script>

<template>
  <div class="@container flex h-full flex-col bg-surface">
    <header class="flex h-16 shrink-0 items-center gap-2 px-2">
      <MTooltip v-if="!twoPane" text="Back to your orders" placement="bottom">
        <MIconButton icon="arrow_back" label="Back to your orders" @click="emit('back')" />
      </MTooltip>
      <RestaurantBadge :restaurant="restaurant" :size="36" :class="twoPane ? 'ms-2' : ''" />
      <div class="min-w-0 flex-1">
        <h2 class="truncate text-title-medium text-on-surface">{{ restaurant.name }}</h2>
        <p class="truncate text-body-small text-on-surface-variant">Order #{{ order.id }} · {{ restaurant.neighborhood }}</p>
      </div>
      <MTooltip text="Help with this order" placement="bottom">
        <MIconButton icon="help" label="Help with this order" @click="toast.info('A person from support will write to you in a minute', { icon: 'support_agent' })" />
      </MTooltip>
    </header>

    <div class="flex min-h-0 flex-1 flex-col @3xl:flex-row">
      <!-- The map -->
      <div class="relative h-[44%] shrink-0 @3xl:h-auto @3xl:min-w-0 @3xl:flex-1">
        <MMap :map-style="mapStyle" :center="HOME.lngLat" :zoom="14" :navigation="false" class="h-full w-full">
          <MMapRoute
            :key="order.id"
            :stops="stops"
            :path="route.path"
            :progress="riding ? order.progress : undefined"
            :show-vehicle="riding && order.stage === 2"
            :vehicle-icon="courier.vehicle"
            :follow="follow"
            :padding="48"
            @arrive="onArrive"
          />
        </MMap>
        <div v-if="riding && order.stage === 2" class="absolute end-3 top-3">
          <MTooltip :text="follow ? 'Stop following' : `Follow ${first}`" placement="start">
            <MIconButton
              :checked="follow"
              icon="location_searching"
              checked-icon="my_location"
              :label="follow ? 'Stop following' : `Follow ${first}`"
              variant="filled"
              color="secondary"
              @update:checked="follow = $event"
            />
          </MTooltip>
        </div>
        <span v-if="riding && order.stage === 2" class="pointer-events-none absolute start-3 top-3 rounded-full bg-surface px-3 py-1.5 text-label-large text-on-surface shadow-elevation-2">
          {{ distanceLeft }}
        </span>
      </div>

      <!-- The panel -->
      <div class="relative z-[1] -mt-7 min-h-0 flex-1 overflow-y-auto rounded-t-[28px] bg-surface shadow-elevation-1 @3xl:mt-0 @3xl:w-[26rem] @3xl:flex-none @3xl:rounded-none @3xl:shadow-none">
        <span class="mx-auto mb-1 mt-3 block h-1 w-8 rounded-full bg-on-surface-variant/40 @3xl:hidden" aria-hidden="true" />
        <div class="flex flex-col gap-4 p-4">
          <MTrackingTimeline
            :steps="steps"
            :current="order.stage"
            :step-progress="stepProgress"
            :eta="eta"
            :status="order.status"
            :message="message"
          >
            <template v-if="showCourier" #extra>
              <div class="flex items-center gap-3 rounded-[20px] bg-surface-container p-3">
                <MAvatar :name="courier.name" :size="44" />
                <div class="min-w-0 flex-1">
                  <p class="flex items-center gap-1 text-title-small text-on-surface">
                    {{ courier.name }}
                    <MIcon name="star" :size="14" filled class="text-primary" /><span class="text-label-medium text-on-surface-variant">{{ courier.rating.toFixed(1) }}</span>
                  </p>
                  <p class="truncate text-body-small text-on-surface-variant">{{ courier.vehicleName }}<template v-if="courier.plate"> · {{ courier.plate }}</template></p>
                </div>
                <MBadge :count="order.unread || undefined">
                  <MIconButton icon="chat" :label="`Message ${first}`" variant="tonal" @click="chatOpen = true" />
                </MBadge>
                <MIconButton icon="call" :label="`Call ${first}`" variant="tonal" :disabled="order.stage < 2" @click="callOpen = true" />
              </div>
            </template>
          </MTrackingTimeline>

          <RateCard v-if="order.stage === 3 && order.status !== 'canceled' && !order.rating" :key="order.id" :order="order" />
          <section v-else-if="order.rating" class="flex items-center gap-3 rounded-[20px] bg-surface-container p-4">
            <MIcon name="reviews" class="text-primary" />
            <div class="min-w-0 flex-1">
              <p class="text-title-small text-on-surface">You rated this order</p>
              <p v-if="order.rating.comment" class="truncate text-body-small text-on-surface-variant">“{{ order.rating.comment }}”</p>
            </div>
            <MRating :model-value="order.rating.food" readonly :size="18" />
          </section>

          <!-- Receipt -->
          <section class="flex flex-col gap-2 rounded-[20px] border border-outline-variant p-4" aria-labelledby="morsel-receipt">
            <h3 id="morsel-receipt" class="text-title-small text-on-surface">Your order</h3>
            <p v-for="i in order.items" :key="i.name" class="flex gap-3 text-body-medium text-on-surface">
              <span class="w-6 text-on-surface-variant tabular-nums">{{ i.qty }}×</span>
              <span class="min-w-0 flex-1">{{ i.name }}</span>
              <span class="tabular-nums">{{ money(i.qty * i.price) }}</span>
            </p>
            <MDivider class="my-1" />
            <p class="flex text-body-medium text-on-surface-variant"><span class="flex-1">Delivery</span><span class="tabular-nums">{{ money(order.fee) }}</span></p>
            <p v-if="order.rating?.tip" class="flex text-body-medium text-on-surface-variant"><span class="flex-1">Tip for {{ first }}</span><span class="tabular-nums">{{ money(order.rating.tip) }}</span></p>
            <p class="flex text-title-small text-on-surface"><span class="flex-1">Total</span><span class="tabular-nums">{{ money(totalOf(order)) }}</span></p>
            <p class="mt-1 flex items-center gap-2 text-body-small text-on-surface-variant"><MIcon name="credit_card" :size="16" /> Visa ending in 4242 · {{ dateFmt.format(order.placedAt) }}</p>
            <p class="flex items-center gap-2 text-body-small text-on-surface-variant"><MIcon name="location_on" :size="16" /> {{ HOME.address }} · {{ (route.distance / 1000).toFixed(1) }} km from the restaurant</p>
          </section>

          <div class="flex flex-wrap gap-2">
            <MButton v-if="order.stage <= 1 && order.status !== 'canceled'" variant="text" color="error" icon="block" @click="confirmCancel = true">Cancel order</MButton>
            <MButton v-if="!isActive(order)" variant="tonal" icon="replay" @click="again">Order again</MButton>
          </div>
        </div>
      </div>
    </div>

    <ChatSheet v-model="chatOpen" :order="order" />
    <CallDialog v-model="callOpen" :courier="courier" />
    <MConfirmDialog
      v-model="confirmCancel"
      title="Cancel this order?"
      :message="`${restaurant.name} ${order.stage === 0 ? 'hasn\'t started on it yet' : 'is already cooking'}. You won't be charged.`"
      confirm-label="Cancel order"
      cancel-label="Keep it"
      danger
      @confirm="onCancel"
    />
  </div>
</template>
