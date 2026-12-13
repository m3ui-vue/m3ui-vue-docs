<script setup lang="ts">
// Cards: the wallet (swipe between cards, tap to see the back), the selected card's controls, its monthly limit
// as an MBudgetBar, and what was paid with it
import { computed, ref } from 'vue'
import { MBudgetBar, MButton, MCardWallet, MChip, MConfirmDialog, MList, MListItem, MSlider, MTransactionList, useToast } from '@m3ui-vue/m3ui-vue'
import type { WalletCard } from '@m3ui-vue/m3ui-vue'
import { categories, CURRENCY, iso, money } from '../data'
import type { Card } from '../data'
import { useBank } from '../useBank'
import TopBar from '../components/TopBar.vue'

const toast = useToast()
const { cards, selectedCard, history, toList, openTx, hideBalances } = useBank()

const flipped = ref(false)
const card = computed<Card>(() => cards.find((c) => c.id === selectedCard.value) ?? cards[0]!)
// A frozen card goes grey in the wallet
const wallet = computed<WalletCard[]>(() => cards.map((c) => ({ ...c, color: c.frozen ? 'surface-container-highest' : c.color })))

const monthKey = iso(new Date()).slice(0, 7)
const onCard = computed(() => history.value.filter((t) => t.card === card.value.id && !t.hidden))
const spentMonth = computed(() => onCard.value.filter((t) => t.date.startsWith(monthKey) && t.amount < 0).reduce((s, t) => s - t.amount, 0))
const recent = computed(() => toList(onCard.value.slice(-8).reverse()))

function toggle(key: 'frozen' | 'online' | 'contactless' | 'abroad', v: boolean) {
  card.value[key] = v
  const words = { frozen: v ? 'frozen' : 'unfrozen', online: v ? 'can pay online' : "won't pay online", contactless: v ? 'pays contactless' : 'no longer pays contactless', abroad: v ? 'works abroad' : 'works at home only' }
  toast.info(`${card.value.label} ${words[key]}`, { icon: key === 'frozen' ? 'ac_unit' : 'check' })
}

const replacing = ref(false)
const replaceLoading = ref(false)
function replace() {
  replaceLoading.value = true
  setTimeout(() => {
    replaceLoading.value = false
    replacing.value = false
    card.value.last4 = String(1000 + Math.floor(Math.random() * 9000))
    toast.success('New card on its way: 3 to 5 days', { icon: 'local_shipping' })
  }, 900)
}

function addVirtual() {
  const id = `v${Date.now()}`
  cards.push({ id, label: 'Subscriptions', last4: String(1000 + Math.floor(Math.random() * 9000)), brand: 'mastercard', holder: 'ALEX MORGAN', expiry: '12/28', color: 'primary', shape: 'Flower', account: 'everyday', frozen: false, online: true, contactless: false, abroad: false, limit: 150, virtual: true })
  selectedCard.value = id
  toast.success('Virtual card ready to use', { icon: 'add_card' })
}
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Cards" />
    <main class="@container mx-auto w-full max-w-6xl flex-1 px-4 pb-28">
      <div class="grid gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div class="flex min-w-0 flex-col gap-3">
          <div class="mx-auto w-full max-w-md pt-2">
            <MCardWallet v-model="selectedCard" v-model:flipped="flipped" :cards="wallet" label="Your cards" />
          </div>
          <div class="flex flex-wrap justify-center gap-2">
            <MChip v-if="card.frozen" icon="ac_unit" tone="info">Frozen</MChip>
            <MChip v-if="card.virtual" icon="cloud" tone="secondary">Virtual</MChip>
            <MChip icon="account_balance_wallet">From Everyday</MChip>
          </div>
          <div class="flex flex-wrap justify-center gap-2">
            <MButton variant="tonal" :icon="flipped ? 'flip_to_front' : 'flip_to_back'" @click="flipped = !flipped">{{ flipped ? 'Front' : 'Card details' }}</MButton>
            <MButton variant="outlined" icon="autorenew" @click="replacing = true">Replace</MButton>
            <MButton variant="text" icon="add" @click="addVirtual">Virtual card</MButton>
          </div>
        </div>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="rounded-[28px] bg-surface-container p-5">
            <MBudgetBar
              label="Spent this month"
              :budget="card.limit"
              :spent="Math.round(spentMonth * 100) / 100"
              :currency="CURRENCY"
              :legend="false"
              locale="en-US"
            >
              <template v-if="hideBalances" #summary>••••</template>
            </MBudgetBar>
            <MSlider
              v-model="card.limit"
              :min="100"
              :max="5000"
              :step="50"
              label="Monthly limit"
              show-value
              class="mt-4"
              @change="toast.info(`Limit set to ${money(card.limit, { maximumFractionDigits: 0 })}`, { icon: 'tune' })"
            />
          </section>

          <MList class="rounded-[28px] bg-surface-container-low py-2">
            <MListItem title="Freeze card" subtitle="Block every payment until you unfreeze it" icon="ac_unit" trailing="switch" toggleable :trailing-value="card.frozen" @update:trailing-value="(v) => toggle('frozen', v)" />
            <MListItem title="Online payments" icon="language" trailing="switch" toggleable :disabled="card.frozen" :trailing-value="card.online" @update:trailing-value="(v) => toggle('online', v)" />
            <MListItem title="Contactless" icon="contactless" trailing="switch" toggleable :disabled="card.frozen || card.virtual" :trailing-value="card.contactless" @update:trailing-value="(v) => toggle('contactless', v)" />
            <MListItem title="Use abroad" subtitle="Payments and cash outside the US" icon="travel_explore" trailing="switch" toggleable :disabled="card.frozen" :trailing-value="card.abroad" @update:trailing-value="(v) => toggle('abroad', v)" />
          </MList>

          <section class="rounded-[28px] bg-surface-container-low py-3">
            <h2 class="px-5 pb-1 text-title-medium">Paid with this card</h2>
            <MTransactionList
              :transactions="recent"
              :categories="categories"
              :currency="CURRENCY"
              :sticky="false"
              clickable
              locale="en-US"
              @select="(t) => (openTx = String(t.id))"
            >
              <template #empty><p class="px-5 py-6 text-body-medium text-on-surface-variant">Nothing paid with this card yet.</p></template>
              <template v-if="hideBalances" #trailing><span class="text-body-large text-on-surface-variant">••••</span></template>
            </MTransactionList>
          </section>
        </div>
      </div>
    </main>

    <MConfirmDialog
      v-model="replacing"
      icon="credit_card_off"
      title="Replace this card?"
      :message="`The card ending in ${card.last4} stops working now, and a new one with a new number is sent to your home address.`"
      confirm-label="Replace card"
      danger
      :loading="replaceLoading"
      @confirm="replace"
    />
  </div>
</template>
