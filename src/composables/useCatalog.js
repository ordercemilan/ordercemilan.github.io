import { ref } from 'vue'

const menuData = ref(null)
const qrisData = ref(null)
const loading = ref(false)
const error = ref(null)
let hasLoaded = false

async function fetchJson(path) {
  const res = await fetch(path, { cache: 'no-cache' })
  if (!res.ok) {
    throw new Error(`Gagal memuat ${path} (HTTP ${res.status})`)
  }
  return res.json()
}

export function useCatalog() {
  async function loadCatalog(force = false) {
    if (hasLoaded && !force && menuData.value && qrisData.value) return
    loading.value = true
    error.value = null
    try {
      const [menu, qris] = await Promise.all([
        fetchJson('./data/menu.json'),
        fetchJson('./data/qris.json'),
      ])
      menuData.value = menu
      qrisData.value = qris
      hasLoaded = true
    } catch (err) {
      error.value =
        err instanceof Error
          ? err.message
          : 'Terjadi kendala saat mengambil data menu.'
    } finally {
      loading.value = false
    }
  }

  return {
    menuData,
    qrisData,
    loading,
    error,
    loadCatalog,
  }
}
