import { ref, computed, watch } from 'vue'

const STORAGE_KEY = 'cemal-cemil-cart-v1'
const NOTE_KEY = 'cemal-cemil-note-v1'

function loadInitialCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadInitialNote() {
  try {
    return localStorage.getItem(NOTE_KEY) || ''
  } catch {
    return ''
  }
}

const items = ref(loadInitialCart())
const orderNote = ref(loadInitialNote())

watch(
  items,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // Ignore storage quota errors
    }
  },
  { deep: true }
)

watch(orderNote, (val) => {
  try {
    localStorage.setItem(NOTE_KEY, val)
  } catch {
    // Ignore storage quota errors
  }
})

export function useCart() {
  const totalItems = computed(() =>
    items.value.reduce((sum, item) => sum + item.qty, 0)
  )

  const totalPrice = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.qty, 0)
  )

  function getQty(menuId) {
    const found = items.value.find((i) => i.id === menuId)
    return found ? found.qty : 0
  }

  function addItem(menuItem) {
    if (!menuItem || menuItem.available === false) return
    const existing = items.value.find((i) => i.id === menuItem.id)
    if (existing) {
      existing.qty += 1
      existing.price = menuItem.price
      existing.name = menuItem.name
      existing.image = menuItem.image
    } else {
      items.value.push({
        id: menuItem.id,
        name: menuItem.name,
        category: menuItem.category,
        price: menuItem.price,
        image: menuItem.image,
        qty: 1,
      })
    }
  }

  function decrementItem(menuId) {
    const idx = items.value.findIndex((i) => i.id === menuId)
    if (idx === -1) return
    if (items.value[idx].qty <= 1) {
      items.value.splice(idx, 1)
    } else {
      items.value[idx].qty -= 1
    }
  }

  function removeItem(menuId) {
    const idx = items.value.findIndex((i) => i.id === menuId)
    if (idx !== -1) {
      items.value.splice(idx, 1)
    }
  }

  function clearCart() {
    items.value = []
    orderNote.value = ''
  }

  return {
    items,
    orderNote,
    totalItems,
    totalPrice,
    getQty,
    addItem,
    decrementItem,
    removeItem,
    clearCart,
  }
}
