# Cemal Cemil

Website sederhana berbasis **Vue 3** dan **Tailwind CSS** untuk melihat daftar menu **Cemal Cemil** (snack ringan, minuman saset, Pop Mie, dan Mie Sedaap), membuat daftar order, serta menghasilkan **QRIS Dinamis** (berbasis algoritma [verssache/qris-dinamis](https://github.com/verssache/qris-dinamis)) dari QRIS statis Cemal Cemil.

## Struktur Folder Data & Gambar

Agar mudah dikelola dan di-commit langsung ke GitHub setiap ada menu baru atau perubahan harga:

- `public/data/menu.json` : Daftar kategori, nama menu, harga, stok (`available`), badge (`bestSeller`, `promoLabel`), dan path gambar.
- `public/data/qris.json` : Payload QRIS statis Cemal Cemil dan info merchant untuk generator QRIS dinamis.
- `public/images/menu/` : Tempat menyimpan foto atau gambar produk menu (`.jpg`, `.png`, `.webp`, `.svg`).
- `public/images/logo/` : Logo Cemal Cemil versi PNG transparan (`512px`, `192px`, `128px`).
- `public/images/qris/` : Gambar QRIS statis asli Cemal Cemil.

## Cara Menambah atau Mengubah Menu

1. Taruh foto menu baru di folder `public/images/menu/` (misalnya `chitato-lite.jpg`).
2. Buka `public/data/menu.json` lalu tambahkan objek baru di dalam `"items"`:
   ```json
   {
     "id": "snack-chitato-lite",
     "name": "Chitato Lite Nori",
     "category": "snack",
     "price": 5000,
     "unit": "1 bungkus",
     "description": "Keripik kentang tipis rasa rumput laut.",
     "image": "./images/menu/chitato-lite.jpg",
     "bestSeller": false,
     "promoLabel": "",
     "available": true
   }
   ```
3. Commit dan push ke branch `main`. GitHub Actions (`.github/workflows/deploy.yml`) akan otomatis membangun dan mempublikasikan ke GitHub Pages.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```
