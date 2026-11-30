import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import MenuView from '../views/MenuView.vue'
import PreOrderView from '../views/PreOrderView.vue'
import OrderView from '../views/OrderView.vue'
import QrisView from '../views/QrisView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { title: 'Cemal Cemil | Menu Jajanan, Order & Bayar QRIS' },
    },
    {
      path: '/menu',
      name: 'menu',
      component: MenuView,
      meta: { title: 'Daftar Menu | Cemal Cemil' },
    },
    {
      path: '/pre-order',
      name: 'pre-order',
      component: PreOrderView,
      meta: { title: 'Pre-Order | Cemal Cemil' },
    },
    {
      path: '/order',
      name: 'order',
      component: OrderView,
      meta: { title: 'Order Pesanan | Cemal Cemil' },
    },
    {
      path: '/qris',
      name: 'qris',
      component: QrisView,
      meta: { title: 'Bayar QRIS | Cemal Cemil' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title
  }
})

export default router
