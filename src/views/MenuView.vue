<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useCatalog } from '../composables/useCatalog'
import { useCart } from '../composables/useCart'
import { formatRupiah } from '../core/qris'
import MenuCard from '../components/MenuCard.vue'

const route = useRoute()
const router = useRouter()
const { menuData, loading, error, loadCatalog } = useCatalog()
const { totalItems, totalPrice } = useCart()

const selectedCategory = ref(
  typeof route.query.kategori === 'string' ? route.query.kategori : 'semua'
)
const searchQuery = ref('')

watch(
  () => route.query.kategori,
  (val) => {
    selectedCategory.value = typeof val === 'string' && val ? val : 'semua'
  }
)

function selectCategory(catId) {
  selectedCategory.value = catId
  router.replace({
    path: '/menu',
    query: catId === 'semua' ? {} : { kategori: catId },
  })
}

const categories = computed(() => {
  const items = menuData.value?.items || []
  const base = [{ id: 'semua', name: 'Semua', count: items.length }]
  const list = (menuData.value?.categories || []).map((cat) => ({
    id: cat.id,
    name: cat.name,
    count: items.filter((item) => item.category === cat.id).length,
  }))
  return [...base, ...list]
})

const filteredItems = computed(() => {
  const items = menuData.value?.items || []
  const query = searchQuery.value.trim().toLowerCase()
  return items.filter((item) => {
    const matchCategory =
      selectedCategory.value === 'semua' || item.category === selectedCategory.value
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query)
    return matchCategory && matchQuery
  })
})

function resetFilter() {
  searchQuery.value = ''
  selectCategory('semua')
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="font-display text-3xl font-bold text-[#4B2810]">Daftar Menu</h1>
        <p class="mt-1 text-sm text-[#5E3B22]">
          Pilih snack ringan, minuman saset, atau mie seduh yang tersedia.
        </p>
      </div>

      <div class="w-full sm:w-72">
        <label for="cari-menu" class="mb-1 block text-xs font-bold text-[#4B2810]">
          Cari Menu
        </label>
        <input
          id="cari-menu"
          v-model="searchQuery"
          type="search"
          placeholder="Cari Pop Mie, Chitato, kopi..."
          class="min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-white px-3.5 text-sm text-[#4B2810] placeholder:text-[#8A684F]"
        />
      </div>
    </div>

    <!-- Category Filter Buttons -->
    <div class="flex flex-wrap gap-2" role="group" aria-label="Filter kategori menu">
      <button
        v-for="cat in categories"
        :key="cat.id"
        type="button"
        :aria-pressed="selectedCategory === cat.id"
        class="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 px-4 text-sm font-bold transition-colors"
        :class="
          selectedCategory === cat.id
            ? 'border-[#4B2810] bg-[#4B2810] text-white'
            : 'border-[#D7CBB4] bg-white text-[#4B2810] hover:border-[#4B2810] hover:bg-[#FAF3E3]'
        "
        @click="selectCategory(cat.id)"
      >
        <span>{{ cat.name }}</span>
        <span
          class="tabular-nums rounded-md px-1.5 py-0.5 text-xs"
          :class="
            selectedCategory === cat.id
              ? 'bg-[#F5C742] text-[#4B2810]'
              : 'bg-[#FAF3E3] text-[#5E3B22]'
          "
        >
          {{ cat.count }}
        </span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && !menuData" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="n in 6"
        :key="n"
        class="h-80 animate-pulse rounded-2xl border-2 border-[#E8DEC8] bg-[#FAF3E3]"
      />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="rounded-2xl border-2 border-[#4B2810] bg-white p-6">
      <h2 class="font-display text-xl font-bold text-[#4B2810]">Gagal Memuat Daftar Menu</h2>
      <p class="mt-1 text-sm text-[#5E3B22]">{{ error }}</p>
      <button
        type="button"
        class="mt-4 min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white hover:bg-[#2F6621]"
        @click="loadCatalog(true)"
      >
        Coba Muat Ulang
      </button>
    </div>

    <!-- Empty Filtered State -->
    <div
      v-else-if="!filteredItems.length"
      class="rounded-2xl border-2 border-[#E8DEC8] bg-white p-8 text-center"
    >
      <h2 class="font-display text-xl font-bold text-[#4B2810]">Menu Tidak Ditemukan</h2>
      <p class="mt-1 text-sm text-[#5E3B22]">
        Tidak ada menu yang cocok dengan pencarian atau kategori yang dipilih.
      </p>
      <button
        type="button"
        class="mt-4 min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white hover:bg-[#2F6621]"
        @click="resetFilter"
      >
        Tampilkan Semua Menu
      </button>
    </div>

    <!-- Menu Grid -->
    <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <MenuCard v-for="item in filteredItems" :key="item.id" :item="item" />
    </div>

    <!-- Floating Order Summary Bar when cart has items -->
    <div
      v-if="totalItems > 0"
      class="sticky bottom-16 z-30 md:bottom-4"
    >
      <div
        class="cemil-stamp flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF3E3] px-4 py-3 sm:px-5"
      >
        <div>
          <p class="text-xs font-bold text-[#5E3B22]">
            {{ totalItems }} item di daftar order
          </p>
          <p class="tabular-nums text-lg font-extrabold text-[#4B2810]">
            {{ formatRupiah(totalPrice) }}
          </p>
        </div>

        <RouterLink
          to="/order"
          class="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
        >
          Lanjut ke Order
        </RouterLink>
      </div>
    </div>
  </div>
</template>
