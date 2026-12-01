import { ref } from 'vue'

const MENU_CACHE_KEY = 'cemal-cemil-menu-cache-v1'
const QRIS_CACHE_KEY = 'cemal-cemil-qris-cache-v1'

const menuData = ref(readCache(MENU_CACHE_KEY))
const qrisData = ref(readCache(QRIS_CACHE_KEY))
const loading = ref(false)
const error = ref(null)
let hasLoaded = false

function readCache(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors
  }
}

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
      writeCache(MENU_CACHE_KEY, menu)
      writeCache(QRIS_CACHE_KEY, qris)
      hasLoaded = true
    } catch (err) {
      if (menuData.value && qrisData.value) {
        hasLoaded = true
      } else {
        error.value =
          err instanceof Error
            ? err.message
            : 'Terjadi kendala saat mengambil data menu.'
      }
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
