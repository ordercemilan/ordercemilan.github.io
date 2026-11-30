<script setup>
import { computed, ref } from 'vue'
import { useCart } from '../composables/useCart'
import { formatRupiah } from '../core/qris'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
})

const { getQty, addItem, decrementItem } = useCart()
const imgError = ref(false)

const qty = computed(() => getQty(props.item.id))

const badgeText = computed(() => {
  if (props.item.promoLabel) return props.item.promoLabel
  if (props.item.bestSeller) return 'Best Seller'
  return ''
})

const categoryLabel = computed(() => {
  const map = {
    snack: 'Snack Ringan',
    minuman: 'Minuman Saset',
    mie: 'Mie Seduh',
  }
  return map[props.item.category] || props.item.category
})
</script>

<template>
  <article
    class="cemil-card flex flex-col overflow-hidden"
    :class="{ 'opacity-70': !item.available }"
  >
    <div class="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF3E3]">
      <img
        v-if="!imgError && item.image"
        :src="item.image"
        :alt="item.name"
        width="320"
        height="240"
        loading="lazy"
        class="h-full w-full object-cover"
        @error="imgError = true"
      />
      <div
        v-else
        class="flex h-full w-full items-center justify-center p-4 text-center text-sm font-semibold text-[#6E472B]"
      >
        {{ item.name }}
      </div>

      <span
        v-if="badgeText && item.available"
        class="absolute left-3 top-3 rounded-lg border-2 border-[#4B2810] bg-[#F5C742] px-2.5 py-0.5 text-xs font-bold text-[#4B2810]"
      >
        {{ badgeText }}
      </span>

      <span
        v-if="!item.available"
        class="absolute right-3 top-3 rounded-lg border-2 border-[#4B2810] bg-[#FFFDF7] px-2.5 py-0.5 text-xs font-bold text-[#4B2810]"
      >
        Stok Habis
      </span>
    </div>

    <div class="flex flex-1 flex-col p-4">
      <div class="mb-1 flex items-center justify-between gap-2">
        <span class="text-xs font-semibold text-[#6E472B]">
          {{ categoryLabel }}
        </span>
        <span v-if="item.unit" class="text-xs text-[#6E472B]">
          {{ item.unit }}
        </span>
      </div>

      <h3 class="font-display text-lg font-semibold leading-snug text-[#4B2810]">
        {{ item.name }}
      </h3>

      <p v-if="item.description" class="mt-1.5 text-sm leading-relaxed text-[#5E3B22]">
        {{ item.description }}
      </p>

      <div class="mt-auto flex items-center justify-between gap-3 pt-4">
        <p class="tabular-nums text-lg font-extrabold text-[#4B2810]">
          {{ formatRupiah(item.price) }}
        </p>

        <button
          v-if="!item.available"
          type="button"
          disabled
          class="min-h-[44px] rounded-xl border-2 border-[#D7CBB4] bg-[#F4EFE4] px-4 text-sm font-bold text-[#6E472B]"
        >
          Habis
        </button>

        <button
          v-else-if="qty === 0"
          type="button"
          class="min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#2F6621] active:translate-y-px"
          @click="addItem(item)"
        >
          + Tambah
        </button>

        <div
          v-else
          class="inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#4B2810] bg-[#FFFDF7]"
          role="group"
          :aria-label="`Atur jumlah ${item.name}`"
        >
          <button
            type="button"
            class="flex h-[40px] w-[40px] items-center justify-center rounded-l-lg text-lg font-bold text-[#4B2810] transition-colors hover:bg-[#FAF3E3]"
            :aria-label="`Kurangi ${item.name}`"
            @click="decrementItem(item.id)"
          >
            -
          </button>
          <span class="tabular-nums min-w-[2rem] text-center text-sm font-extrabold text-[#4B2810]">
            {{ qty }}
          </span>
          <button
            type="button"
            class="flex h-[40px] w-[40px] items-center justify-center rounded-r-lg bg-[#3B7D2A] text-lg font-bold text-white transition-colors hover:bg-[#2F6621]"
            :aria-label="`Tambah ${item.name}`"
            @click="addItem(item)"
          >
            +
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
