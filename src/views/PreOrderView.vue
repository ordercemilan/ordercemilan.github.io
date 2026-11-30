<script setup>
import { computed, ref } from 'vue'
import { useCatalog } from '../composables/useCatalog'
import { formatRupiah } from '../core/qris'
import { CONTACT_NAME, openWhatsAppPreOrder } from '../core/contact'

const { menuData } = useCatalog()

const buyerName = ref('')
const selectedItems = ref([])
const customRequest = ref('')
const notes = ref('')
const formError = ref('')
const sentNotice = ref(false)

const menuItems = computed(() => menuData.value?.items || [])

function toggleQuickItem(itemName) {
  const idx = selectedItems.value.indexOf(itemName)
  if (idx === -1) {
    selectedItems.value.push(itemName)
  } else {
    selectedItems.value.splice(idx, 1)
  }
}

function isSelected(itemName) {
  return selectedItems.value.includes(itemName)
}

function handleWhatsAppSubmit() {
  formError.value = ''
  sentNotice.value = false

  const name = buyerName.value.trim()
  const requestText = customRequest.value.trim()

  if (!selectedItems.value.length && !requestText) {
    formError.value =
      'Pilih minimal satu menu atau tuliskan pesanan pre-order yang diinginkan.'
    return
  }

  const lines = ['Halo Cemal Cemil, saya mau Pre-Order:']
  if (name) {
    lines.push(`Nama: ${name}`)
  }
  if (selectedItems.value.length) {
    lines.push(`Pilihan menu: ${selectedItems.value.join(', ')}`)
  }
  if (requestText) {
    lines.push(`Detail pesanan: ${requestText}`)
  }
  if (notes.value.trim()) {
    lines.push(`Catatan: ${notes.value.trim()}`)
  }

  openWhatsAppPreOrder(lines.join('\n'))
  sentNotice.value = true
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="font-display text-3xl font-bold text-[#4B2810]">Pre-Order</h1>
      <p class="mt-1 text-sm text-[#5E3B22]">
        Ingin pesan dulu sebelum kehabisan atau request snack dan minuman tertentu? Kirim
        pre-order langsung lewat WhatsApp ke {{ CONTACT_NAME }}.
      </p>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.25fr_0.85fr] lg:items-start">
      <!-- Form Pre-Order -->
      <form
        class="space-y-5 rounded-2xl border-2 border-[#E8DEC8] bg-white p-5 sm:p-6"
        @submit.prevent="handleWhatsAppSubmit"
      >
        <div>
          <label for="po-nama" class="block text-sm font-bold text-[#4B2810]">
            Nama Pemesan (opsional)
          </label>
          <input
            id="po-nama"
            v-model="buyerName"
            type="text"
            placeholder="Tulis namamu"
            class="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#D7CBB4] bg-[#FFFDF7] px-3.5 text-sm text-[#4B2810] placeholder:text-[#8A684F] focus:border-[#4B2810]"
          />
        </div>

        <div v-if="menuItems.length">
          <p class="text-sm font-bold text-[#4B2810]">Pilih Cepat dari Menu</p>
          <p class="mt-0.5 text-xs text-[#5E3B22]">
            Klik menu yang ingin di-pre-order (boleh lebih dari satu).
          </p>
          <div class="mt-2.5 flex flex-wrap gap-2">
            <button
              v-for="item in menuItems"
              :key="item.id"
              type="button"
              :aria-pressed="isSelected(item.name)"
              class="inline-flex min-h-[42px] items-center gap-2 rounded-xl border-2 px-3.5 text-xs font-bold transition-colors"
              :class="
                isSelected(item.name)
                  ? 'border-[#4B2810] bg-[#4B2810] text-white'
                  : 'border-[#D7CBB4] bg-[#FAF3E3] text-[#4B2810] hover:border-[#4B2810]'
              "
              @click="toggleQuickItem(item.name)"
            >
              <span>{{ item.name }}</span>
              <span
                class="tabular-nums rounded px-1.5 py-0.5 text-[11px]"
                :class="
                  isSelected(item.name)
                    ? 'bg-[#F5C742] text-[#4B2810]'
                    : 'bg-white text-[#5E3B22]'
                "
              >
                {{ formatRupiah(item.price) }}
              </span>
            </button>
          </div>
        </div>

        <div>
          <label for="po-detail" class="block text-sm font-bold text-[#4B2810]">
            Detail Pesanan / Request Menu
          </label>
          <textarea
            id="po-detail"
            v-model="customRequest"
            rows="3"
            placeholder="Contoh: 2 Popmie rasa ayam, 1 Snack Pack, atau request snack lain..."
            class="mt-1.5 w-full rounded-xl border-2 border-[#D7CBB4] bg-[#FFFDF7] p-3 text-sm text-[#4B2810] placeholder:text-[#8A684F] focus:border-[#4B2810]"
          />
        </div>

        <div>
          <label for="po-catatan" class="block text-sm font-bold text-[#4B2810]">
            Catatan Tambahan (opsional)
          </label>
          <input
            id="po-catatan"
            v-model="notes"
            type="text"
            placeholder="Contoh: diambil jam 12.00 siang"
            class="mt-1.5 min-h-[44px] w-full rounded-xl border-2 border-[#D7CBB4] bg-[#FFFDF7] px-3.5 text-sm text-[#4B2810] placeholder:text-[#8A684F] focus:border-[#4B2810]"
          />
        </div>

        <p
          v-if="formError"
          role="alert"
          class="rounded-xl border-2 border-[#4B2810] bg-[#FAF3E3] px-4 py-3 text-sm font-bold text-[#4B2810]"
        >
          {{ formError }}
        </p>

        <p
          v-if="sentNotice"
          role="status"
          class="rounded-xl border-2 border-[#4B2810] bg-[#F5C742] px-4 py-3 text-sm font-bold text-[#4B2810]"
        >
          Jendela WhatsApp untuk {{ CONTACT_NAME }} telah dibuka dengan pesan pre-ordermu.
        </p>

        <button
          type="submit"
          class="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-base font-bold text-white transition-colors hover:bg-[#2F6621]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            width="22"
            height="22"
            class="h-5 w-5 shrink-0 fill-current"
          >
            <path
              d="M16.004 3C8.834 3 3 8.834 3 16.004c0 2.295.6 4.535 1.742 6.51L3 29l6.652-1.713a12.94 12.94 0 0 0 6.352 1.66h.005C23.175 28.947 29 23.112 29 15.942 29 8.772 23.175 3 16.004 3Zm7.575 18.274c-.317.893-1.856 1.71-2.557 1.815-.653.098-1.48.14-2.39-.15-.552-.175-1.26-.41-2.164-.8-3.805-1.644-6.29-5.48-6.48-5.734-.19-.253-1.547-2.06-1.547-3.93 0-1.87.98-2.79 1.328-3.17.348-.38.76-.475 1.013-.475.253 0 .506.002.728.013.233.012.546-.088.854.652.317.76 1.077 2.63 1.172 2.82.095.19.158.412.032.665-.127.253-.19.412-.38.634-.19.222-.4.496-.57.665-.19.19-.388.396-.167.776.222.38.985 1.625 2.115 2.632 1.453 1.295 2.678 1.697 3.058 1.887.38.19.602.158.823-.095.222-.253.95-1.11 1.203-1.49.253-.38.506-.317.854-.19.348.127 2.216 1.045 2.596 1.235.38.19.633.285.728.443.095.158.095.918-.222 1.81Z"
            />
          </svg>
          <span>Kirim Pre-Order via WhatsApp</span>
        </button>
      </form>

      <!-- Direct WhatsApp Contact Card -->
      <aside class="cemil-stamp rounded-2xl bg-[#FAF3E3] p-5">
        <h2 class="font-display text-xl font-bold text-[#4B2810]">Kontak Pre-Order</h2>
        <p class="mt-2 text-sm leading-relaxed text-[#5E3B22]">
          Mau langsung tanya stok atau titip pesanan tanpa isi form? Hubungi langsung pengelola
          Cemal Cemil melalui WhatsApp.
        </p>

        <div class="mt-4 rounded-xl border-2 border-[#4B2810] bg-white p-4">
          <p class="text-xs font-bold uppercase tracking-wide text-[#5E3B22]">Admin Cemal Cemil</p>
          <p class="font-display mt-0.5 text-lg font-bold text-[#4B2810]">
            {{ CONTACT_NAME }}
          </p>
          <button
            type="button"
            class="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
            @click="openWhatsAppPreOrder('Halo Fadhiil, saya mau pre-order di Cemal Cemil.')"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 32 32"
              width="20"
              height="20"
              class="h-5 w-5 shrink-0 fill-current"
            >
              <path
                d="M16.004 3C8.834 3 3 8.834 3 16.004c0 2.295.6 4.535 1.742 6.51L3 29l6.652-1.713a12.94 12.94 0 0 0 6.352 1.66h.005C23.175 28.947 29 23.112 29 15.942 29 8.772 23.175 3 16.004 3Zm7.575 18.274c-.317.893-1.856 1.71-2.557 1.815-.653.098-1.48.14-2.39-.15-.552-.175-1.26-.41-2.164-.8-3.805-1.644-6.29-5.48-6.48-5.734-.19-.253-1.547-2.06-1.547-3.93 0-1.87.98-2.79 1.328-3.17.348-.38.76-.475 1.013-.475.253 0 .506.002.728.013.233.012.546-.088.854.652.317.76 1.077 2.63 1.172 2.82.095.19.158.412.032.665-.127.253-.19.412-.38.634-.19.222-.4.496-.57.665-.19.19-.388.396-.167.776.222.38.985 1.625 2.115 2.632 1.453 1.295 2.678 1.697 3.058 1.887.38.19.602.158.823-.095.222-.253.95-1.11 1.203-1.49.253-.38.506-.317.854-.19.348.127 2.216 1.045 2.596 1.235.38.19.633.285.728.443.095.158.095.918-.222 1.81Z"
              />
            </svg>
            <span>Chat WhatsApp</span>
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>
