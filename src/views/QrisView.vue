<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'
import { useCatalog } from '../composables/useCatalog'
import { useCart } from '../composables/useCart'
import { convertStaticToDynamic, formatRupiah, parseQris } from '../core/qris'

const { qrisData, loading, error, loadCatalog } = useCatalog()
const { items, totalItems, totalPrice, clearCart } = useCart()

const activeTab = ref('dinamis')
const useOrderAmount = ref(totalPrice.value > 0)
const manualAmount = ref(totalPrice.value > 0 ? String(totalPrice.value) : '10000')

const qrCanvas = ref(null)
const qrisCardSection = ref(null)
const dynamicPayload = ref('')
const generationError = ref('')
const paidFeedback = ref(false)
const showGuideModal = ref(false)
const showScrollToQris = ref(true)

let observer = null

const quickAmounts = [5000, 10000, 15000, 20000, 25000]

const effectiveAmount = computed(() => {
  if (useOrderAmount.value && totalPrice.value > 0) {
    return totalPrice.value
  }
  const cleaned = String(manualAmount.value).replace(/[^\d]/g, '')
  return cleaned ? Number.parseInt(cleaned, 10) : 0
})

const parsedDynamic = computed(() => {
  if (!dynamicPayload.value) return null
  return parseQris(dynamicPayload.value)
})

let templateImgPromise = null

function loadStaticTemplateImage(src) {
  if (!templateImgPromise) {
    templateImgPromise = new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => resolve(img)
      img.onerror = () => {
        templateImgPromise = null
        reject(new Error('Gagal memuat template gambar QRIS.'))
      }
      img.src = src
    })
  }
  return templateImgPromise
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

async function generateDynamicQr() {
  generationError.value = ''
  dynamicPayload.value = ''

  if (!qrisData.value?.staticQrisString) return

  if (!effectiveAmount.value || effectiveAmount.value < 100) {
    generationError.value = 'Masukkan nominal pembayaran minimal Rp 100.'
    return
  }

  try {
    const payload = convertStaticToDynamic(qrisData.value.staticQrisString, {
      amount: effectiveAmount.value,
    })
    dynamicPayload.value = payload

    await nextTick()
    if (!qrCanvas.value) return

    const canvas = qrCanvas.value
    const W = 722
    const H = 1024
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    // 1. Draw official static QRIS poster template (includes BI QRIS logo, GPN logo & background)
    const templateImg = await loadStaticTemplateImage(
      qrisData.value.staticQrisImage || './images/qris/qris-cemal-cemil.png'
    )
    ctx.drawImage(templateImg, 0, 0, W, H)

    // 2. Replace "A01" area with dynamic nominal badge
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(210, 326, 302, 42)
    drawRoundedRect(ctx, 218, 328, 286, 38, 10)
    ctx.fillStyle = '#F5C742'
    ctx.fill()
    ctx.lineWidth = 2.5
    ctx.strokeStyle = '#4B2810'
    ctx.stroke()

    ctx.fillStyle = '#4B2810'
    ctx.font = 'bold 22px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(formatRupiah(effectiveAmount.value), W / 2, 355)

    // 3. Replace static QR square with newly generated Dynamic QRIS
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(151, 370, 432, 432)

    const qrTemp = document.createElement('canvas')
    await QRCode.toCanvas(qrTemp, payload, {
      width: 416,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
    ctx.drawImage(qrTemp, 159, 378, 416, 416)
  } catch (err) {
    generationError.value =
      err instanceof Error ? err.message : 'Gagal membuat QRIS dinamis.'
  }
}

function setupObserver() {
  if (observer) {
    observer.disconnect()
    observer = null
  }
  if (!qrisCardSection.value || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      showScrollToQris.value = !entry.isIntersecting
    },
    { threshold: 0.65 }
  )
  observer.observe(qrisCardSection.value)
}

function handleKeydown(event) {
  if (event.key === 'Escape' && showGuideModal.value) {
    showGuideModal.value = false
  }
}

watch(
  [qrisData, effectiveAmount, activeTab],
  async () => {
    if (activeTab.value === 'dinamis') {
      await generateDynamicQr()
      await nextTick()
      setupObserver()
    } else if (observer) {
      observer.disconnect()
    }
  },
  { immediate: true }
)

watch(totalPrice, (val) => {
  if (val > 0 && useOrderAmount.value) {
    manualAmount.value = String(val)
  }
})

onMounted(() => {
  if (totalPrice.value > 0) {
    useOrderAmount.value = true
  }
  generateDynamicQr().then(() => nextTick().then(setupObserver))
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (observer) observer.disconnect()
  window.removeEventListener('keydown', handleKeydown)
})

function setQuickAmount(val) {
  useOrderAmount.value = false
  manualAmount.value = String(val)
}

function scrollToQrisCard() {
  qrisCardSection.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function downloadDynamicPng() {
  if (!qrCanvas.value || !dynamicPayload.value) return

  const link = document.createElement('a')
  link.download = `qris-cemal-cemil-${effectiveAmount.value}.png`
  link.href = qrCanvas.value.toDataURL('image/png')
  link.click()

  showGuideModal.value = true
}

function handleStaticDownloadClick() {
  showGuideModal.value = true
}

function finishOrderPayment() {
  clearCart()
  useOrderAmount.value = false
  paidFeedback.value = true
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-display text-3xl font-bold text-[#4B2810]">Bayar QRIS</h1>
      <p class="mt-1 text-sm text-[#5E3B22]">
        Gunakan QRIS dinamis agar nominal terisi otomatis, atau scan QRIS statis Cemal Cemil.
      </p>
    </div>

    <!-- Mode Switcher Tabs -->
    <div
      role="tablist"
      aria-label="Pilih mode QRIS"
      class="inline-flex rounded-2xl border-2 border-[#4B2810] bg-[#FAF3E3] p-1"
    >
      <button
        id="tab-statis"
        type="button"
        role="tab"
        :aria-selected="activeTab === 'statis'"
        aria-controls="panel-statis"
        class="min-h-[44px] rounded-xl px-5 text-sm font-bold transition-colors"
        :class="
          activeTab === 'statis'
            ? 'bg-[#3B7D2A] text-white'
            : 'text-[#4B2810] hover:bg-white/70'
        "
        @click="activeTab = 'statis'"
      >
        QRIS Statis
      </button>
      <button
        id="tab-dinamis"
        type="button"
        role="tab"
        :aria-selected="activeTab === 'dinamis'"
        aria-controls="panel-dinamis"
        class="min-h-[44px] rounded-xl px-5 text-sm font-bold transition-colors"
        :class="
          activeTab === 'dinamis'
            ? 'bg-[#3B7D2A] text-white'
            : 'text-[#4B2810] hover:bg-white/70'
        "
        @click="activeTab = 'dinamis'"
      >
        QRIS Dinamis
      </button>
    </div>

    <!-- Loading / Error -->
    <div
      v-if="loading && !qrisData"
      class="h-80 animate-pulse rounded-2xl border-2 border-[#E8DEC8] bg-[#FAF3E3]"
    />

    <div v-else-if="error" class="rounded-2xl border-2 border-[#4B2810] bg-white p-6">
      <h2 class="font-display text-xl font-bold text-[#4B2810]">Data QRIS Gagal Dimuat</h2>
      <p class="mt-1 text-sm text-[#5E3B22]">{{ error }}</p>
      <button
        type="button"
        class="mt-4 min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white"
        @click="loadCatalog(true)"
      >
        Muat Ulang
      </button>
    </div>

    <!-- Payment Completed Notice -->
    <div
      v-if="paidFeedback"
      role="status"
      class="rounded-2xl border-2 border-[#4B2810] bg-[#F5C742] p-4 text-sm font-bold text-[#4B2810]"
    >
      Terima kasih sudah jajan di Cemal Cemil. Keranjang telah dikosongkan.
    </div>

    <!-- TAB 1: DYNAMIC QRIS -->
    <div
      v-if="qrisData && activeTab === 'dinamis'"
      id="panel-dinamis"
      role="tabpanel"
      aria-labelledby="tab-dinamis"
      class="grid gap-6 lg:grid-cols-[1fr_1.05fr] lg:items-start"
    >
      <!-- Left: Controls & Order Summary -->
      <section class="space-y-5 rounded-2xl border-2 border-[#E8DEC8] bg-white p-5">
        <div v-if="totalItems > 0" class="rounded-xl border-2 border-[#4B2810] bg-[#FAF3E3] p-4">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-display text-lg font-bold text-[#4B2810]">
              Dari Keranjang ({{ totalItems }} item)
            </h2>
            <RouterLink
              to="/order"
              class="text-xs font-bold text-[#357325] underline underline-offset-2"
            >
              Ubah Keranjang
            </RouterLink>
          </div>

          <ul class="mt-2 space-y-1 text-sm text-[#5E3B22]">
            <li v-for="item in items" :key="item.id" class="flex justify-between gap-2">
              <span>{{ item.qty }}x {{ item.name }}</span>
              <span class="tabular-nums font-semibold text-[#4B2810]">
                {{ formatRupiah(item.price * item.qty) }}
              </span>
            </li>
          </ul>

          <div class="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              class="min-h-[40px] rounded-lg border-2 px-3 text-xs font-bold"
              :class="
                useOrderAmount
                  ? 'border-[#4B2810] bg-[#4B2810] text-white'
                  : 'border-[#D7CBB4] bg-white text-[#4B2810]'
              "
              @click="useOrderAmount = true"
            >
              Pakai Total Keranjang ({{ formatRupiah(totalPrice) }})
            </button>
            <button
              type="button"
              class="min-h-[40px] rounded-lg border-2 px-3 text-xs font-bold"
              :class="
                !useOrderAmount
                  ? 'border-[#4B2810] bg-[#4B2810] text-white'
                  : 'border-[#D7CBB4] bg-white text-[#4B2810]'
              "
              @click="useOrderAmount = false"
            >
              Input Nominal Manual
            </button>
          </div>
        </div>

        <!-- Manual Nominal Input -->
        <div>
          <label for="input-nominal" class="block text-sm font-bold text-[#4B2810]">
            Nominal Pembayaran (Rp)
          </label>
          <input
            id="input-nominal"
            v-model="manualAmount"
            type="text"
            inputmode="numeric"
            :disabled="useOrderAmount && totalPrice > 0"
            placeholder="Contoh: 15000"
            class="tabular-nums mt-1.5 min-h-[48px] w-full rounded-xl border-2 border-[#4B2810] bg-[#FFFDF7] px-4 text-lg font-extrabold text-[#4B2810] disabled:border-[#D7CBB4] disabled:bg-[#F4EFE4] disabled:text-[#6E472B]"
            @input="useOrderAmount = false"
          />

          <div class="mt-2.5 flex flex-wrap gap-2">
            <button
              v-for="preset in quickAmounts"
              :key="preset"
              type="button"
              class="tabular-nums min-h-[38px] rounded-lg border border-[#D7CBB4] bg-[#FAF3E3] px-3 text-xs font-bold text-[#4B2810] transition-colors hover:border-[#4B2810] hover:bg-[#F5C742]"
              @click="setQuickAmount(preset)"
            >
              {{ formatRupiah(preset) }}
            </button>
          </div>
        </div>

        <p class="text-xs leading-relaxed text-[#5E3B22]">
          {{ qrisData.note }}
        </p>
      </section>

      <!-- Right: Rendered Dynamic QRIS -->
      <section
        ref="qrisCardSection"
        class="cemil-stamp scroll-mt-20 rounded-2xl bg-white p-5 sm:p-6"
      >
        <div class="border-b-2 border-[#E8DEC8] pb-3">
          <p class="font-display text-xl font-bold text-[#4B2810]">
            {{ parsedDynamic?.merchantName || qrisData.merchantName }}
          </p>
          <p class="text-xs font-semibold text-[#5E3B22]">
            NMID: {{ parsedDynamic?.nmid || qrisData.nmid }}
          </p>
        </div>

        <div
          v-if="generationError"
          class="my-6 rounded-xl border-2 border-[#4B2810] bg-[#FAF3E3] p-4 text-sm font-semibold text-[#4B2810]"
        >
          {{ generationError }}
        </div>

        <div v-else class="mt-4 flex flex-col items-center">
          <div class="overflow-hidden rounded-xl border-2 border-[#E8DEC8] bg-white">
            <canvas
              ref="qrCanvas"
              width="722"
              height="1024"
              aria-label="Poster QRIS Dinamis Cemal Cemil dengan Logo QRIS Bank Indonesia dan GPN"
              class="block h-auto w-full max-w-[320px] sm:max-w-[340px]"
            />
          </div>

          <div class="mt-4 text-center">
            <p class="text-xs font-bold uppercase tracking-wide text-[#5E3B22]">
              Total yang harus dibayar
            </p>
            <p class="tabular-nums font-display text-3xl font-bold text-[#4B2810]">
              {{ formatRupiah(effectiveAmount) }}
            </p>
          </div>

          <div class="mt-5 w-full">
            <button
              type="button"
              class="min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
              @click="downloadDynamicPng"
            >
              Download Gambar QRIS
            </button>
          </div>

          <button
            v-if="totalItems > 0"
            type="button"
            class="mt-3 min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-[#F5C742] px-4 text-sm font-bold text-[#4B2810] transition-colors hover:bg-[#eab82d]"
            @click="finishOrderPayment"
          >
            Selesai Bayar &amp; Kosongkan Keranjang
          </button>
        </div>
      </section>
    </div>

    <!-- TAB 2: STATIC QRIS IMAGE -->
    <div
      v-if="qrisData && activeTab === 'statis'"
      id="panel-statis"
      role="tabpanel"
      aria-labelledby="tab-statis"
      class="mx-auto max-w-md rounded-2xl border-2 border-[#4B2810] bg-white p-5 text-center"
    >
      <h2 class="font-display text-xl font-bold text-[#4B2810]">
        QRIS Statis {{ qrisData.merchantName }}
      </h2>
      <p class="mt-1 text-sm text-[#5E3B22]">
        Scan gambar QRIS di bawah lalu masukkan nominal pembayaran secara manual di aplikasi
        pembayaranmu.
      </p>

      <div class="mt-4 overflow-hidden rounded-xl border-2 border-[#E8DEC8]">
        <img
          :src="qrisData.staticQrisImage"
          :alt="`QRIS Statis ${qrisData.merchantName}`"
          width="722"
          height="1024"
          class="mx-auto h-auto w-full max-w-[340px]"
        />
      </div>

      <a
        :href="qrisData.staticQrisImage"
        download="qris-cemal-cemil.png"
        class="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
        @click="handleStaticDownloadClick"
      >
        Download Gambar QRIS
      </a>
    </div>

    <!-- Mobile Floating Scroll-to-QRIS Button -->
    <button
      v-if="qrisData && activeTab === 'dinamis' && showScrollToQris"
      type="button"
      class="cemil-stamp fixed bottom-24 right-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F5C742] px-4 text-xs font-extrabold text-[#4B2810] transition-colors hover:bg-[#eab82d] md:hidden"
      @click="scrollToQrisCard"
    >
      <span>Lihat QRIS</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="h-4 w-4"
      >
        <path d="M12 5v14M5 12l7 7 7-7" />
      </svg>
    </button>

    <!-- Cemal Cemil Payment Guide Modal -->
    <div
      v-if="showGuideModal"
      class="fixed inset-0 z-50 flex items-center justify-center bg-[#4B2810]/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="judul-panduan-qris"
      @click.self="showGuideModal = false"
    >
      <div class="cemil-stamp w-full max-w-md overflow-hidden rounded-2xl bg-[#FFFDF7]">
        <!-- Modal Header -->
        <div class="flex items-center justify-between gap-3 border-b-2 border-[#4B2810] bg-[#3B7D2A] px-5 py-4 text-white">
          <div class="flex items-center gap-2.5">
            <img
              src="/images/logo/cemal-cemil-logo-128.png"
              alt=""
              aria-hidden="true"
              width="34"
              height="34"
              class="h-8 w-8 rounded-full bg-white p-0.5"
            />
            <h2 id="judul-panduan-qris" class="font-display text-lg font-bold leading-tight">
              Cara Bayar Pakai Gambar QRIS
            </h2>
          </div>
          <button
            type="button"
            aria-label="Tutup panduan"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-white/40 text-lg font-bold text-white transition-colors hover:bg-[#2F6621]"
            @click="showGuideModal = false"
          >
            &times;
          </button>
        </div>

        <!-- Modal Body -->
        <div class="space-y-4 p-5">
          <p class="rounded-xl border-2 border-[#4B2810] bg-[#F5C742] px-3.5 py-2 text-xs font-bold text-[#4B2810]">
            Gambar QRIS sudah tersimpan di galeri perangkatmu.
          </p>

          <ol class="space-y-3 text-sm leading-relaxed text-[#4B2810]">
            <li class="flex gap-3">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#4B2810] bg-[#FAF3E3] text-xs font-extrabold">
                1
              </span>
              <span>
                Buka aplikasi <strong>Livin' by Mandiri, BRImo, BCA mobile, GoPay, OVO, DANA, ShopeePay</strong>, atau m-banking lainnya.
              </span>
            </li>
            <li class="flex gap-3">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#4B2810] bg-[#FAF3E3] text-xs font-extrabold">
                2
              </span>
              <span>
                Pilih menu <strong>QRIS / Scan QR</strong> di halaman utama aplikasi.
              </span>
            </li>
            <li class="flex gap-3">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#4B2810] bg-[#FAF3E3] text-xs font-extrabold">
                3
              </span>
              <span>
                Ketuk ikon <strong>Galeri / Upload Gambar</strong> di layar scan, lalu pilih gambar QRIS Cemal Cemil yang baru diunduh.
              </span>
            </li>
            <li class="flex gap-3">
              <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-[#4B2810] bg-[#FAF3E3] text-xs font-extrabold">
                4
              </span>
              <span>
                Pastikan nama penerima <strong>Cemal Cemil</strong> dan nominal sudah sesuai, lalu selesaikan pembayaran.
              </span>
            </li>
          </ol>

          <button
            type="button"
            class="min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
            @click="showGuideModal = false"
          >
            Siap, Mengerti
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
