<script setup>
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useCart } from './composables/useCart'
import { useCatalog } from './composables/useCatalog'

const route = useRoute()
const { totalItems } = useCart()
const { loadCatalog } = useCatalog()

const navItems = [
  { name: 'home', path: '/', label: 'Utama' },
  { name: 'menu', path: '/menu', label: 'Menu' },
  { name: 'pre-order', path: '/pre-order', label: 'Pre-Order' },
  { name: 'order', path: '/order', label: 'Order' },
  { name: 'qris', path: '/qris', label: 'QRIS' },
]

onMounted(() => {
  loadCatalog()
})

function isActive(name) {
  return route.name === name
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[#FFFDF7] text-[#4B2810]">
    <a
      href="#konten-utama"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border-2 focus:border-[#4B2810] focus:bg-[#F5C742] focus:px-4 focus:py-2 focus:font-bold focus:text-[#4B2810]"
    >
      Lompat ke konten utama
    </a>

    <!-- Top Header -->
    <header class="sticky top-0 z-40 border-b-2 border-[#4B2810] bg-[#3B7D2A] text-white">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <RouterLink
          to="/"
          class="flex min-h-[44px] items-center gap-2.5 rounded-xl pr-2 transition-opacity hover:opacity-95"
        >
          <img
            src="/images/logo/cemal-cemil-logo-128.png"
            srcset="/images/logo/cemal-cemil-logo-128.png 1x, /images/logo/cemal-cemil-logo-192.png 2x"
            alt="Logo Cemal Cemil"
            width="44"
            height="44"
            class="h-10 w-10 shrink-0 rounded-full bg-white/95 p-0.5 sm:h-11 sm:w-11"
          />
          <div class="leading-tight">
            <span class="font-display block text-lg font-bold tracking-tight text-white sm:text-xl">
              Cemal Cemil
            </span>
            <span class="hidden text-xs font-medium text-[#EBF7E7] sm:block">
              Snack, Minuman Saset &amp; Mie Seduh
            </span>
          </div>
        </RouterLink>

        <!-- Desktop Navigation -->
        <nav aria-label="Navigasi utama" class="hidden items-center gap-1.5 md:flex">
          <RouterLink
            v-for="item in navItems"
            :key="item.name"
            :to="item.path"
            class="relative inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors"
            :class="
              isActive(item.name)
                ? 'border-2 border-[#4B2810] bg-[#F5C742] text-[#4B2810]'
                : 'border-2 border-transparent text-white hover:bg-[#2F6621]'
            "
            :aria-current="isActive(item.name) ? 'page' : undefined"
          >
            <span>{{ item.label }}</span>
            <span
              v-if="item.name === 'order' && totalItems > 0"
              class="tabular-nums inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border border-[#4B2810] px-1.5 text-xs font-extrabold"
              :class="
                isActive(item.name)
                  ? 'bg-[#4B2810] text-white'
                  : 'bg-[#F5C742] text-[#4B2810]'
              "
            >
              {{ totalItems }}
            </span>
          </RouterLink>
        </nav>

        <!-- Mobile Quick Order Link in Header -->
        <RouterLink
          to="/order"
          class="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#4B2810] bg-[#F5C742] px-3.5 text-sm font-bold text-[#4B2810] transition-colors hover:bg-[#eab82d] md:hidden"
          aria-label="Lihat keranjang order"
        >
          <span>Order</span>
          <span
            class="tabular-nums inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#4B2810] px-1.5 text-xs font-bold text-white"
          >
            {{ totalItems }}
          </span>
        </RouterLink>
      </div>
    </header>

    <!-- Main Content -->
    <main id="konten-utama" class="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <RouterView />
    </main>

    <!-- Footer -->
    <footer class="border-t-2 border-[#E8DEC8] bg-[#FAF3E3] pb-24 pt-7 md:pb-7">
      <div class="mx-auto flex max-w-5xl items-center gap-3 px-4 sm:px-6">
        <img
          src="/images/logo/cemal-cemil-logo-128.png"
          alt="Logo Cemal Cemil"
          width="40"
          height="40"
          loading="lazy"
          class="h-10 w-10 shrink-0"
        />
        <div>
          <p class="font-display text-base font-bold text-[#4B2810]">Cemal Cemil</p>
          <p class="text-xs text-[#5E3B22]">
            Snack ringan, minuman saset, dan mie seduh. Pembayaran via QRIS Nasional.
          </p>
        </div>
      </div>
    </footer>

    <!-- Mobile Bottom Navigation -->
    <nav
      aria-label="Navigasi mobile"
      class="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#4B2810] bg-[#FFFDF7] md:hidden"
    >
      <div class="grid grid-cols-5">
        <RouterLink
          v-for="item in navItems"
          :key="item.name"
          :to="item.path"
          class="relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 text-xs font-bold transition-colors"
          :class="
            isActive(item.name)
              ? 'bg-[#FAF3E3] text-[#4B2810]'
              : 'text-[#6E472B] hover:bg-[#FAF3E3]/60'
          "
          :aria-current="isActive(item.name) ? 'page' : undefined"
        >
          <span
            v-if="isActive(item.name)"
            aria-hidden="true"
            class="absolute inset-x-3 top-0 h-1 rounded-b bg-[#3B7D2A]"
          />
          <span class="relative inline-flex items-center gap-1">
            <span>{{ item.label }}</span>
            <span
              v-if="item.name === 'order' && totalItems > 0"
              class="tabular-nums inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#3B7D2A] px-1 text-[10px] font-bold text-white"
            >
              {{ totalItems }}
            </span>
          </span>
        </RouterLink>
      </div>
    </nav>
  </div>
</template>
