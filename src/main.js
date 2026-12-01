import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'
import App from './App.vue'
import router from './router'
import './style.css'

if (window.location.pathname === '/pamflet' && !window.location.hash) {
  window.location.replace('/#/pamflet')
}

registerSW({ immediate: true })

createApp(App).use(router).mount('#app')
