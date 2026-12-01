<script setup>
import { computed } from 'vue'
import { useCatalog } from '../composables/useCatalog'
import MenuCard from '../components/MenuCard.vue'

const { menuData, loading, error, loadCatalog } = useCatalog()

const categories = computed(() => {
  if (!menuData.value?.categories) return []
  const items = menuData.value.items || []
  return menuData.value.categories.map((cat) => ({
    ...cat,
    count: items.filter((item) => item.category === cat.id && item.available !== false).length,
  }))
})

const bestSellers = computed(() => {
  if (!menuData.value?.items) return []
  return menuData.value.items
    .filter((item) => item.bestSeller && item.available !== false)
    .slice(0, 4)
})
</script>

<template>
  <div class="space-y-10 sm:space-y-14">
    <!-- Hero Section -->
    <section
      class="cemil-stamp relative overflow-hidden rounded-2xl bg-[#FAF3E3] px-5 py-6 sm:px-8 sm:py-9"
    >
      <!-- Decorative Logo Background Overlay -->
      <img
        src="/images/logo/cemal-cemil-logo.png"
        srcset="/images/logo/cemal-cemil-logo-192.png 192w, /images/logo/cemal-cemil-logo.png 512w"
        sizes="(max-width: 640px) 220px, 300px"
        alt=""
        aria-hidden="true"
        width="280"
        height="280"
        fetchpriority="high"
        class="pointer-events-none absolute -bottom-8 -right-8 h-52 w-52 select-none object-contain opacity-[0.14] sm:-bottom-10 sm:-right-6 sm:h-68 sm:w-68 sm:opacity-[0.18]"
      />

      <div class="relative z-10 max-w-xl">
        <h1 class="font-display text-2xl font-bold leading-snug text-[#4B2810] sm:text-4xl sm:leading-tight">
          Snack ringan, minuman saset, dan mie seduh siap temani santaimu.
        </h1>
        <p class="mt-2.5 text-sm leading-relaxed text-[#4B2810] sm:mt-3 sm:text-base">
          Pilihan snack ringan, kopi saset, Popmie, dan Sedaap Cup yang praktis. Cek daftar menu
          yang tersedia, pilih pesananmu, lalu bayar pas pakai QRIS dinamis.
        </p>

        <div class="mt-5 sm:mt-6">
          <RouterLink
            to="/menu"
            class="inline-flex min-h-[46px] items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#2F6621] sm:min-h-[48px] sm:text-base"
          >
            Pesan Sekarang
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Category Overview -->
    <section aria-labelledby="judul-kategori">
      <div class="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="judul-kategori" class="font-display text-2xl font-bold text-[#4B2810]">
            Pilihan Kategori
          </h2>
          <p class="mt-1 text-sm text-[#5E3B22]">
            Klik kategori untuk langsung melihat menu yang tersedia.
          </p>
        </div>
        <RouterLink
          to="/menu"
          class="text-sm font-bold text-[#357325] underline-offset-4 hover:underline"
        >
          Lihat Semua
        </RouterLink>
      </div>

      <div v-if="loading && !categories.length" class="grid gap-4 sm:grid-cols-3">
        <div
          v-for="n in 3"
          :key="n"
          class="h-28 animate-pulse rounded-2xl border-2 border-[#E8DEC8] bg-[#FAF3E3]"
        />
      </div>

      <div v-else-if="error" class="rounded-2xl border-2 border-[#4B2810] bg-white p-5">
        <p class="font-bold text-[#4B2810]">Data menu belum berhasil dimuat.</p>
        <p class="mt-1 text-sm text-[#5E3B22]">{{ error }}</p>
        <button
          type="button"
          class="mt-3 min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-4 text-sm font-bold text-white hover:bg-[#2F6621]"
          @click="loadCatalog(true)"
        >
          Muat Ulang
        </button>
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-3">
        <RouterLink
          v-for="cat in categories"
          :key="cat.id"
          :to="{ path: '/menu', query: { kategori: cat.id } }"
          class="cemil-card flex flex-col justify-between p-5"
        >
          <div>
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-display text-xl font-bold text-[#4B2810]">
                {{ cat.name }}
              </h3>
              <span
                class="tabular-nums rounded-lg border border-[#4B2810] bg-[#F5C742] px-2.5 py-0.5 text-xs font-bold text-[#4B2810]"
              >
                {{ cat.count }} menu
              </span>
            </div>
            <p class="mt-2 text-sm leading-relaxed text-[#5E3B22]">
              {{ cat.description }}
            </p>
          </div>
          <span class="mt-4 inline-block text-sm font-bold text-[#357325]">
            Buka kategori
          </span>
        </RouterLink>
      </div>
    </section>

    <!-- Best Seller Section -->
    <section aria-labelledby="judul-favorit">
      <div class="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="judul-favorit" class="font-display text-2xl font-bold text-[#4B2810]">
            Menu Paling Sering Dicari
          </h2>
          <p class="mt-1 text-sm text-[#5E3B22]">
            Bisa langsung ditambahkan ke daftar order dari sini.
          </p>
        </div>
        <RouterLink
          to="/menu"
          class="text-sm font-bold text-[#357325] underline-offset-4 hover:underline"
        >
          Semua Menu
        </RouterLink>
      </div>

      <div v-if="loading && !bestSellers.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="n in 4"
          :key="n"
          class="h-72 animate-pulse rounded-2xl border-2 border-[#E8DEC8] bg-[#FAF3E3]"
        />
      </div>

      <div
        v-else-if="!loading && !error && !bestSellers.length"
        class="rounded-2xl border-2 border-[#E8DEC8] bg-white p-6 text-center"
      >
        <p class="font-semibold text-[#4B2810]">Belum ada menu unggulan yang ditandai.</p>
        <RouterLink
          to="/menu"
          class="mt-3 inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white"
        >
          Lihat Daftar Menu
        </RouterLink>
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MenuCard v-for="item in bestSellers" :key="item.id" :item="item" />
      </div>
    </section>

    <!-- Practical QRIS Info Strip -->
    <section
      aria-labelledby="judul-qris-info"
      class="rounded-2xl border-2 border-[#4B2810] bg-white p-5 sm:p-7"
    >
      <div class="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div class="max-w-xl">
          <h2 id="judul-qris-info" class="font-display text-2xl font-bold text-[#4B2810]">
            Bayar Pas Tanpa Ribet Pakai QRIS Dinamis
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-[#5E3B22]">
            Setelah memilih jajanan di halaman Menu dan mengecek total di halaman Keranjang, sistem
            otomatis membuatkan QRIS dinamis sesuai nominal pesananmu. Tinggal scan lewat GoPay,
            OVO, DANA, ShopeePay, atau mobile banking.
          </p>
        </div>
        <div class="flex shrink-0 flex-wrap gap-3">
          <RouterLink
            to="/qris"
            class="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
          >
            Buka Halaman QRIS
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
