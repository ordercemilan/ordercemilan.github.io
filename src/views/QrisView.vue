<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'
import { useCatalog } from '../composables/useCatalog'
import { useCart } from '../composables/useCart'
import { convertStaticToDynamic, formatRupiah, parseQris } from '../core/qris'

const { qrisData, loading, error, loadCatalog } = useCatalog()
const { items, orderNote, totalItems, totalPrice, clearCart } = useCart()

const activeTab = ref('dinamis')
const useOrderAmount = ref(totalPrice.value > 0)
const manualAmount = ref(totalPrice.value > 0 ? String(totalPrice.value) : '10000')
const feeType = ref('none')
const feeValue = ref('')

const qrCanvas = ref(null)
const dynamicPayload = ref('')
const generationError = ref('')
const paidFeedback = ref(false)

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

const computedFeeAmount = computed(() => {
  const val = Number(feeValue.value) || 0
  if (feeType.value === 'fixed' && val > 0) return Math.round(val)
  if (feeType.value === 'percentage' && val > 0) {
    return Math.round((effectiveAmount.value * val) / 100)
  }
  return 0
})

const grandTotal = computed(() => effectiveAmount.value + computedFeeAmount.value)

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
      feeType: feeType.value,
      feeValue: Number(feeValue.value) || 0,
    })
    dynamicPayload.value = payload

    await nextTick()
    if (qrCanvas.value) {
      await QRCode.toCanvas(qrCanvas.value, payload, {
        width: 280,
        margin: 3,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      })
    }
  } catch (err) {
    generationError.value =
      err instanceof Error ? err.message : 'Gagal membuat QRIS dinamis.'
  }
}

watch(
  [qrisData, effectiveAmount, feeType, feeValue, activeTab],
  () => {
    if (activeTab.value === 'dinamis') {
      generateDynamicQr()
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
  generateDynamicQr()
})

function setQuickAmount(val) {
  useOrderAmount.value = false
  manualAmount.value = String(val)
}

function downloadDynamicPng() {
  if (!qrCanvas.value || !dynamicPayload.value) return

  const cardWidth = 420
  const cardHeight = 540
  const exportCanvas = document.createElement('canvas')
  exportCanvas.width = cardWidth
  exportCanvas.height = cardHeight
  const ctx = exportCanvas.getContext('2d')

  // Background
  ctx.fillStyle = '#FFFDF7'
  ctx.fillRect(0, 0, cardWidth, cardHeight)

  // Header band
  ctx.fillStyle = '#3B7D2A'
  ctx.fillRect(0, 0, cardWidth, 88)

  ctx.fillStyle = '#FFFFFF'
  ctx.font = 'bold 26px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(qrisData.value?.merchantName || 'CEMAL CEMIL', cardWidth / 2, 44)

  ctx.font = '14px sans-serif'
  ctx.fillStyle = '#EBF7E7'
  ctx.fillText(`QRIS Dinamis | NMID: ${qrisData.value?.nmid || ''}`, cardWidth / 2, 68)

  // Nominal badge
  ctx.fillStyle = '#F5C742'
  ctx.fillRect(60, 108, 300, 44)
  ctx.strokeStyle = '#4B2810'
  ctx.lineWidth = 2
  ctx.strokeRect(60, 108, 300, 44)

  ctx.fillStyle = '#4B2810'
  ctx.font = 'bold 22px sans-serif'
  ctx.fillText(formatRupiah(grandTotal.value), cardWidth / 2, 138)

  // QR image
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(70, 170, 280, 280)
  ctx.drawImage(qrCanvas.value, 70, 170, 280, 280)

  // Footer note
  ctx.fillStyle = '#5E3B22'
  ctx.font = '13px sans-serif'
  ctx.fillText('Scan via GoPay, OVO, DANA, ShopeePay, atau Mobile Banking', cardWidth / 2, 488)
  ctx.fillText(qrisData.value?.merchantCity || 'JAKARTA PUSAT', cardWidth / 2, 512)

  const link = document.createElement('a')
  link.download = `qris-cemal-cemil-${effectiveAmount.value}.png`
  link.href = exportCanvas.toDataURL('image/png')
  link.click()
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
        QRIS Statis Asli
      </button>
    </div>

    <!-- Loading / Error -->
    <div v-if="loading && !qrisData" class="h-80 animate-pulse rounded-2xl border-2 border-[#E8DEC8] bg-[#FAF3E3]" />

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
      Terima kasih sudah jajan di Cemal Cemil. Daftar order telah dikosongkan.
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
              Dari Daftar Order ({{ totalItems }} item)
            </h2>
            <RouterLink
              to="/order"
              class="text-xs font-bold text-[#357325] underline underline-offset-2"
            >
              Ubah Order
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

          <p v-if="orderNote" class="mt-2 rounded-lg bg-white px-3 py-1.5 text-xs text-[#5E3B22]">
            Catatan: {{ orderNote }}
          </p>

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
              Pakai Total Order ({{ formatRupiah(totalPrice) }})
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

        <!-- Optional Service Fee (qris-dinamis feature) -->
        <div class="border-t-2 border-[#E8DEC8] pt-4">
          <label for="tipe-biaya" class="block text-sm font-bold text-[#4B2810]">
            Biaya Tambahan / Tip (opsional)
          </label>
          <div class="mt-1.5 grid gap-2 sm:grid-cols-2">
            <select
              id="tipe-biaya"
              v-model="feeType"
              class="min-h-[44px] rounded-xl border-2 border-[#D7CBB4] bg-[#FFFDF7] px-3 text-sm font-semibold text-[#4B2810] focus:border-[#4B2810]"
            >
              <option value="none">Tanpa biaya tambahan</option>
              <option value="fixed">Nominal tetap (Rp)</option>
              <option value="percentage">Persentase (%)</option>
            </select>

            <input
              v-if="feeType !== 'none'"
              v-model="feeValue"
              type="number"
              min="0"
              :max="feeType === 'percentage' ? 100 : 100000"
              :placeholder="feeType === 'percentage' ? 'Contoh: 5' : 'Contoh: 1000'"
              aria-label="Nilai biaya tambahan"
              class="tabular-nums min-h-[44px] rounded-xl border-2 border-[#4B2810] bg-[#FFFDF7] px-3 text-sm font-bold text-[#4B2810]"
            />
          </div>
        </div>

        <p class="text-xs leading-relaxed text-[#5E3B22]">
          {{ qrisData.note }}
        </p>
      </section>

      <!-- Right: Rendered Dynamic QRIS -->
      <section class="cemil-stamp rounded-2xl bg-white p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#E8DEC8] pb-3">
          <div>
            <p class="font-display text-xl font-bold text-[#4B2810]">
              {{ parsedDynamic?.merchantName || qrisData.merchantName }}
            </p>
            <p class="text-xs font-semibold text-[#5E3B22]">
              NMID: {{ parsedDynamic?.nmid || qrisData.nmid }}
            </p>
          </div>
          <span
            v-if="parsedDynamic?.valid"
            class="rounded-lg border-2 border-[#4B2810] bg-[#F5C742] px-2.5 py-1 text-xs font-bold text-[#4B2810]"
          >
            QRIS Dinamis Valid
          </span>
        </div>

        <div v-if="generationError" class="my-6 rounded-xl border-2 border-[#4B2810] bg-[#FAF3E3] p-4 text-sm font-semibold text-[#4B2810]">
          {{ generationError }}
        </div>

        <div v-else class="mt-5 flex flex-col items-center">
          <div class="rounded-2xl border-2 border-[#4B2810] bg-white p-3">
            <canvas
              ref="qrCanvas"
              width="280"
              height="280"
              aria-label="Kode QRIS Dinamis Cemal Cemil"
              class="block h-[240px] w-[240px] sm:h-[280px] sm:w-[280px]"
            />
          </div>

          <div class="mt-4 text-center">
            <p class="text-xs font-bold uppercase tracking-wide text-[#5E3B22]">
              Total yang harus dibayar
            </p>
            <p class="tabular-nums font-display text-3xl font-bold text-[#4B2810]">
              {{ formatRupiah(grandTotal) }}
            </p>
            <p v-if="computedFeeAmount > 0" class="tabular-nums text-xs text-[#5E3B22]">
              Termasuk biaya tambahan {{ formatRupiah(computedFeeAmount) }}
            </p>
          </div>

          <div class="mt-5 w-full">
            <button
              type="button"
              class="min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
              @click="downloadDynamicPng"
            >
              Download QRIS (PNG)
            </button>
          </div>

          <button
            v-if="totalItems > 0"
            type="button"
            class="mt-3 min-h-[44px] w-full rounded-xl border-2 border-[#4B2810] bg-[#F5C742] px-4 text-sm font-bold text-[#4B2810] transition-colors hover:bg-[#eab82d]"
            @click="finishOrderPayment"
          >
            Selesai Bayar &amp; Kosongkan Order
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
      >
        Download Gambar QRIS Statis
      </a>
    </div>
  </div>
</template>
