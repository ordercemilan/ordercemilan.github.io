<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import { useCatalog } from '../composables/useCatalog'
import { renderPamphletCanvas } from '../core/pamphlet'

const { menuData, qrisData, loading, error, loadCatalog } = useCatalog()

const defaultSiteUrl =
  typeof window !== 'undefined' &&
  window.location.origin &&
  !window.location.hostname.includes('localhost') &&
  !window.location.hostname.includes('127.0.0.1')
    ? `${window.location.origin}/`
    : 'https://ordercemilan.github.io/'

const menuUrl = ref(defaultSiteUrl)
const includeQris = ref(true)
const onlyAvailable = ref(true)
const rendering = ref(false)
const renderError = ref('')
const pamphletCanvas = ref(null)

async function updatePamphlet() {
  if (!menuData.value || !pamphletCanvas.value) return
  rendering.value = true
  renderError.value = ''
  try {
    await nextTick()
    await renderPamphletCanvas(pamphletCanvas.value, {
      menuData: menuData.value,
      qrisData: qrisData.value,
      menuUrl: menuUrl.value || 'https://ordercemilan.github.io/',
      includeQris: includeQris.value,
      onlyAvailable: onlyAvailable.value,
    })
  } catch (err) {
    renderError.value =
      err instanceof Error ? err.message : 'Gagal membuat gambar pamflet.'
  } finally {
    rendering.value = false
  }
}

watch([menuData, qrisData, menuUrl, includeQris, onlyAvailable], () => {
  updatePamphlet()
})

onMounted(() => {
  loadCatalog().then(() => {
    updatePamphlet()
  })
})

function downloadPamphlet() {
  if (!pamphletCanvas.value) return
  const link = document.createElement('a')
  link.download = 'pamflet-menu-cemal-cemil.png'
  link.href = pamphletCanvas.value.toDataURL('image/png')
  link.click()
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-bold text-[#4B2810]">Pamflet Menu</h1>
        <p class="mt-1 text-sm text-[#5E3B22]">
          Generate gambar pamflet daftar menu otomatis lengkap dengan QR Scan Menu ke website dan
          QRIS pembayaran.
        </p>
      </div>
      <RouterLink
        to="/menu"
        class="inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#4B2810] bg-white px-4 text-sm font-bold text-[#4B2810] transition-colors hover:bg-[#FAF3E3]"
      >
        Kembali ke Menu
      </RouterLink>
    </div>

    <!-- Loading / Error -->
    <div v-if="loading && !menuData" class="h-96 animate-pulse rounded-2xl border-2 border-[#E8DEC8] bg-[#FAF3E3]" />

    <div v-else-if="error" class="rounded-2xl border-2 border-[#4B2810] bg-white p-6">
      <h2 class="font-display text-xl font-bold text-[#4B2810]">Data Menu Gagal Dimuat</h2>
      <p class="mt-1 text-sm text-[#5E3B22]">{{ error }}</p>
      <button
        type="button"
        class="mt-4 min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white"
        @click="loadCatalog(true)"
      >
        Muat Ulang
      </button>
    </div>

    <div v-else class="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
      <!-- Settings Panel -->
      <section class="space-y-5 rounded-2xl border-2 border-[#E8DEC8] bg-white p-5">
        <div>
          <label for="pamflet-url" class="block text-sm font-bold text-[#4B2810]">
            Alamat Website (QR Scan Menu)
          </label>
          <p class="mt-0.5 text-xs text-[#5E3B22]">
            QR Scan Menu pada pamflet akan diarahkan ke alamat ini.
          </p>
          <input
            id="pamflet-url"
            v-model="menuUrl"
            type="url"
            placeholder="https://ordercemilan.github.io/"
            class="mt-2 min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-[#FFFDF7] px-3.5 text-sm font-semibold text-[#4B2810]"
          />
        </div>

        <div class="space-y-3 border-t-2 border-[#E8DEC8] pt-4">
          <label class="flex min-h-[44px] items-center gap-3 text-sm font-bold text-[#4B2810]">
            <input
              v-model="includeQris"
              type="checkbox"
              class="h-5 w-5 rounded border-2 border-[#4B2810] accent-[#3B7D2A]"
            />
            <span>Sertakan QRIS Pembayaran di pamflet</span>
          </label>

          <label class="flex min-h-[44px] items-center gap-3 text-sm font-bold text-[#4B2810]">
            <input
              v-model="onlyAvailable"
              type="checkbox"
              class="h-5 w-5 rounded border-2 border-[#4B2810] accent-[#3B7D2A]"
            />
            <span>Tampilkan hanya menu yang tersedia</span>
          </label>
        </div>

        <button
          type="button"
          :disabled="rendering || !menuData"
          class="flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-base font-bold text-white transition-colors hover:bg-[#2F6621] disabled:opacity-60"
          @click="downloadPamphlet"
        >
          {{ rendering ? 'Membuat Pamflet...' : 'Download Pamflet' }}
        </button>

        <p class="text-xs leading-relaxed text-[#5E3B22]">
          Ukuran gambar 1080 x 1528 px (rasio A4 portrait), siap dicetak atau dibagikan langsung ke
          WhatsApp.
        </p>
      </section>

      <!-- Live Pamphlet Preview -->
      <section class="cemil-stamp rounded-2xl bg-[#FAF3E3] p-4 sm:p-5">
        <p class="mb-3 text-xs font-bold uppercase tracking-wide text-[#5E3B22]">
          Pratinjau Pamflet
        </p>

        <p
          v-if="renderError"
          role="alert"
          class="rounded-xl border-2 border-[#4B2810] bg-white p-4 text-sm font-bold text-[#4B2810]"
        >
          {{ renderError }}
        </p>

        <div class="overflow-hidden rounded-xl border-2 border-[#E8DEC8] bg-white">
          <canvas
            ref="pamphletCanvas"
            width="1080"
            height="1528"
            aria-label="Pratinjau Pamflet Daftar Menu Cemal Cemil"
            class="block h-auto w-full"
          />
        </div>
      </section>
    </div>
  </div>
</template>
