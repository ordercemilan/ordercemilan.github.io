<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '../composables/useCart'
import { formatRupiah } from '../core/qris'

const router = useRouter()
const {
  items,
  orderNote,
  totalItems,
  totalPrice,
  addItem,
  decrementItem,
  removeItem,
  clearCart,
} = useCart()

const confirmClear = ref(false)

function proceedToQris() {
  router.push({ path: '/qris', query: { source: 'order' } })
}

function handleClear() {
  clearCart()
  confirmClear.value = false
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="font-display text-3xl font-bold text-[#4B2810]">Order Pesanan</h1>
        <p class="mt-1 text-sm text-[#5E3B22]">
          Periksa kembali jajanan yang dipilih sebelum membuat QRIS dinamis.
        </p>
      </div>
      <RouterLink
        v-if="items.length"
        to="/menu"
        class="inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#4B2810] bg-white px-4 text-sm font-bold text-[#4B2810] transition-colors hover:bg-[#FAF3E3]"
      >
        + Tambah Menu Lain
      </RouterLink>
    </div>

    <!-- Empty State -->
    <div
      v-if="!items.length"
      class="rounded-2xl border-2 border-[#E8DEC8] bg-white px-6 py-12 text-center"
    >
      <h2 class="font-display text-2xl font-bold text-[#4B2810]">Daftar Order Masih Kosong</h2>
      <p class="mx-auto mt-2 max-w-md text-sm text-[#5E3B22]">
        Belum ada snack, minuman saset, atau mie seduh yang dipilih. Buka halaman Menu untuk mulai
        memilih pesanan.
      </p>
      <div class="mt-6 flex flex-wrap justify-center gap-3">
        <RouterLink
          to="/menu"
          class="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-6 text-sm font-bold text-white transition-colors hover:bg-[#2F6621]"
        >
          Lihat Daftar Menu
        </RouterLink>
        <RouterLink
          to="/qris"
          class="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#FAF3E3] px-5 text-sm font-bold text-[#4B2810] transition-colors hover:bg-[#F5C742]"
        >
          Bayar QRIS Nominal Manual
        </RouterLink>
      </div>
    </div>

    <!-- Active Order Content -->
    <div v-else class="grid gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-start">
      <!-- Item List -->
      <section aria-label="Daftar item pesanan" class="space-y-3">
        <article
          v-for="item in items"
          :key="item.id"
          class="cemil-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex items-center gap-3.5">
            <img
              :src="item.image"
              :alt="item.name"
              width="72"
              height="54"
              class="h-[54px] w-[72px] shrink-0 rounded-xl border border-[#E8DEC8] bg-[#FAF3E3] object-cover"
            />
            <div>
              <h2 class="font-display text-lg font-semibold text-[#4B2810]">
                {{ item.name }}
              </h2>
              <p class="tabular-nums text-sm font-medium text-[#5E3B22]">
                {{ formatRupiah(item.price) }} / pcs
              </p>
            </div>
          </div>

          <div class="flex items-center justify-between gap-3 sm:justify-end">
            <div
              class="inline-flex min-h-[44px] items-center rounded-xl border-2 border-[#4B2810] bg-[#FFFDF7]"
              role="group"
              :aria-label="`Atur jumlah ${item.name}`"
            >
              <button
                type="button"
                class="flex h-[40px] w-[40px] items-center justify-center rounded-l-lg text-lg font-bold text-[#4B2810] hover:bg-[#FAF3E3]"
                :aria-label="`Kurangi ${item.name}`"
                @click="decrementItem(item.id)"
              >
                -
              </button>
              <span class="tabular-nums min-w-[2rem] text-center text-sm font-extrabold text-[#4B2810]">
                {{ item.qty }}
              </span>
              <button
                type="button"
                class="flex h-[40px] w-[40px] items-center justify-center rounded-r-lg bg-[#3B7D2A] text-lg font-bold text-white hover:bg-[#2F6621]"
                :aria-label="`Tambah ${item.name}`"
                @click="addItem(item)"
              >
                +
              </button>
            </div>

            <div class="min-w-[84px] text-right">
              <p class="tabular-nums text-base font-extrabold text-[#4B2810]">
                {{ formatRupiah(item.price * item.qty) }}
              </p>
              <button
                type="button"
                class="mt-0.5 text-xs font-bold text-[#6E472B] underline-offset-2 hover:text-[#4B2810] hover:underline"
                :aria-label="`Hapus ${item.name} dari order`"
                @click="removeItem(item.id)"
              >
                Hapus
              </button>
            </div>
          </div>
        </article>

        <!-- Order Note -->
        <div class="rounded-2xl border-2 border-[#E8DEC8] bg-white p-4">
          <label for="catatan-order" class="block text-sm font-bold text-[#4B2810]">
            Catatan Pesanan (opsional)
          </label>
          <p class="mt-0.5 text-xs text-[#5E3B22]">
            Misal: minta seduh panas, pakai es batu, atau catatan rasa.
          </p>
          <textarea
            id="catatan-order"
            v-model="orderNote"
            rows="2"
            placeholder="Tulis catatan tambahan di sini..."
            class="mt-2 w-full rounded-xl border-2 border-[#D7CBB4] bg-[#FFFDF7] p-3 text-sm text-[#4B2810] placeholder:text-[#8A684F] focus:border-[#4B2810]"
          />
        </div>
      </section>

      <!-- Summary Panel -->
      <aside class="cemil-stamp rounded-2xl bg-[#FAF3E3] p-5">
        <h2 class="font-display text-xl font-bold text-[#4B2810]">Ringkasan Pembayaran</h2>

        <dl class="mt-4 space-y-2.5 border-b-2 border-[#E8DEC8] pb-4 text-sm">
          <div class="flex items-center justify-between">
            <dt class="text-[#5E3B22]">Jumlah Item</dt>
            <dd class="tabular-nums font-bold text-[#4B2810]">{{ totalItems }} pcs</dd>
          </div>
          <div class="flex items-center justify-between">
            <dt class="text-[#5E3B22]">Metode Bayar</dt>
            <dd class="font-bold text-[#4B2810]">QRIS Dinamis</dd>
          </div>
        </dl>

        <div class="mt-4 flex items-baseline justify-between">
          <span class="text-base font-bold text-[#4B2810]">Total Bayar</span>
          <span class="tabular-nums text-2xl font-extrabold text-[#4B2810]">
            {{ formatRupiah(totalPrice) }}
          </span>
        </div>

        <button
          type="button"
          class="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-[#4B2810] bg-[#3B7D2A] px-5 text-base font-bold text-white transition-colors hover:bg-[#2F6621]"
          @click="proceedToQris"
        >
          Buat QRIS Dinamis &amp; Bayar
        </button>

        <div class="mt-3">
          <button
            v-if="!confirmClear"
            type="button"
            class="flex min-h-[44px] w-full items-center justify-center rounded-xl border-2 border-[#D7CBB4] bg-white px-4 text-sm font-bold text-[#6E472B] transition-colors hover:border-[#4B2810] hover:text-[#4B2810]"
            @click="confirmClear = true"
          >
            Kosongkan Order
          </button>

          <div
            v-else
            class="rounded-xl border-2 border-[#4B2810] bg-white p-3 text-center"
          >
            <p class="text-xs font-bold text-[#4B2810]">Hapus semua item di order?</p>
            <div class="mt-2 flex gap-2">
              <button
                type="button"
                class="min-h-[40px] flex-1 rounded-lg border-2 border-[#4B2810] bg-[#4B2810] text-xs font-bold text-white"
                @click="handleClear"
              >
                Ya, Hapus
              </button>
              <button
                type="button"
                class="min-h-[40px] flex-1 rounded-lg border-2 border-[#D7CBB4] bg-[#FFFDF7] text-xs font-bold text-[#4B2810]"
                @click="confirmClear = false"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>
