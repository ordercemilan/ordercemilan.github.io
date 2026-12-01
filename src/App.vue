<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useCart } from './composables/useCart'
import { useCatalog } from './composables/useCatalog'

const route = useRoute()
const { totalItems } = useCart()
const { loadCatalog } = useCatalog()

const isOffline = ref(typeof navigator !== 'undefined' ? !navigator.onLine : false)
const deferredInstallPrompt = ref(null)

const navItems = [
  { name: 'home', path: '/', label: 'Beranda', mobileLabel: 'Beranda' },
  { name: 'menu', path: '/menu', label: 'Menu', mobileLabel: 'Menu' },
  { name: 'order', path: '/order', label: 'Keranjang', mobileLabel: 'Keranjang' },
  { name: 'qris', path: '/qris', label: 'Bayar QRIS', mobileLabel: 'Bayar QRIS' },
  { name: 'pre-order', path: '/pre-order', label: 'Pre-Order', mobileLabel: 'Pre-Order' },
]

function handleOnline() {
  isOffline.value = false
  loadCatalog(true)
}

function handleOffline() {
  isOffline.value = true
}

function handleBeforeInstallPrompt(event) {
  event.preventDefault()
  deferredInstallPrompt.value = event
}

async function triggerInstall() {
  if (!deferredInstallPrompt.value) return
  deferredInstallPrompt.value.prompt()
  await deferredInstallPrompt.value.userChoice
  deferredInstallPrompt.value = null
}

onMounted(() => {
  loadCatalog()
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
})

onBeforeUnmount(() => {
  window.removeEventListener('online', handleOnline)
  window.removeEventListener('offline', handleOffline)
  window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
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
      <div class="mx-auto flex max-w-5xl items-center justify-center gap-4 px-4 py-2.5 sm:px-6 md:justify-between">
        <RouterLink
          to="/"
          class="flex min-h-[44px] items-center gap-2.5 rounded-xl transition-opacity hover:opacity-95 md:pr-2"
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
            class="relative inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 text-sm font-bold transition-colors"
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
      </div>

      <!-- Offline Indicator Banner -->
      <div
        v-if="isOffline"
        role="status"
        class="border-t border-[#4B2810] bg-[#F5C742] px-4 py-1.5 text-center text-xs font-bold text-[#4B2810]"
      >
        Mode Offline aktif. Menu, keranjang, dan QRIS tetap bisa digunakan.
      </div>
    </header>

    <!-- Main Content -->
    <main id="konten-utama" class="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-12 md:pt-8">
      <RouterView />
    </main>

    <!-- Footer -->
    <footer class="border-t-2 border-[#E8DEC8] bg-[#FAF3E3] pb-24 pt-7 md:pb-7">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div class="flex items-center gap-3">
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
              Snack ringan, minuman saset, dan mie seduh.
            </p>
          </div>
        </div>

        <button
          v-if="deferredInstallPrompt"
          type="button"
          class="min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#F5C742] px-4 text-xs font-bold text-[#4B2810] transition-colors hover:bg-[#eab82d]"
          @click="triggerInstall"
        >
          Install Aplikasi
        </button>
      </div>
    </footer>

    <!-- Mobile Bottom Navigation (App-style with floating center Keranjang squircle) -->
    <nav
      aria-label="Navigasi mobile"
      class="fixed inset-x-0 bottom-0 z-40 rounded-t-2xl border-t-2 border-[#E8DEC8] bg-[#FFFDF7] shadow-[0_-4px_18px_rgba(75,40,16,0.12)] md:hidden"
    >
      <div class="grid grid-cols-5 items-end px-1 pb-2 pt-1.5">
        <template v-for="item in navItems" :key="item.name">
          <!-- Center Floating Squircle Button: Keranjang -->
          <RouterLink
            v-if="item.name === 'order'"
            :to="item.path"
            class="group flex flex-col items-center justify-end gap-1 px-1"
            :aria-current="isActive(item.name) ? 'page' : undefined"
          >
            <span
              class="relative -mt-8 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#4B2810] ring-4 ring-[#FFFDF7] shadow-[0_4px_10px_rgba(75,40,16,0.22)] transition-transform group-active:scale-95"
              :class="
                isActive(item.name)
                  ? 'bg-[#F5C742] text-[#4B2810]'
                  : 'bg-[#3B7D2A] text-white group-hover:bg-[#2F6621]'
              "
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="26"
                height="26"
                fill="none"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-6 w-6"
              >
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="17" cy="20" r="1.5" />
                <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 8H7" />
              </svg>
              <span
                v-if="totalItems > 0"
                class="tabular-nums absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-[#4B2810] px-1 text-[10px] font-extrabold"
                :class="
                  isActive(item.name)
                    ? 'bg-[#4B2810] text-white'
                    : 'bg-[#F5C742] text-[#4B2810]'
                "
              >
                {{ totalItems }}
              </span>
            </span>
            <span
              class="text-[11px] leading-none"
              :class="
                isActive(item.name)
                  ? 'font-extrabold text-[#357325]'
                  : 'font-bold text-[#4B2810]'
              "
            >
              {{ item.mobileLabel }}
            </span>
          </RouterLink>

          <!-- Standard Side Tabs with Icon + Bottom-Aligned Label -->
          <RouterLink
            v-else
            :to="item.path"
            class="flex min-h-[48px] flex-col items-center justify-end gap-1 rounded-xl px-1 py-0.5 text-center transition-colors"
            :class="
              isActive(item.name)
                ? 'font-extrabold text-[#357325]'
                : 'font-semibold text-[#6E472B] hover:text-[#4B2810]'
            "
            :aria-current="isActive(item.name) ? 'page' : undefined"
          >
            <!-- Beranda Icon -->
            <svg
              v-if="item.name === 'home'"
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              :fill="isActive(item.name) ? 'currentColor' : 'none'"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-[22px] w-[22px]"
            >
              <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" />
            </svg>

            <!-- Menu Icon -->
            <svg
              v-else-if="item.name === 'menu'"
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-[22px] w-[22px]"
            >
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <path d="M8 9h8M8 13h8M8 17h5" />
            </svg>

            <!-- Pre-Order Icon -->
            <svg
              v-else-if="item.name === 'pre-order'"
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-[22px] w-[22px]"
            >
              <path d="M6 7h12l1 13H5L6 7Z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>

            <!-- Bayar QRIS Icon -->
            <svg
              v-else-if="item.name === 'qris'"
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="h-[22px] w-[22px]"
            >
              <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
              <path d="M7 12h10" />
            </svg>

            <span class="text-[11px] leading-none">{{ item.mobileLabel }}</span>
          </RouterLink>
        </template>
      </div>
    </nav>
  </div>
</template>
