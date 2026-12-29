import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import './assets/css/global.css'
import './assets/css/portfolio.css'
import './assets/css/motion.css'
import { followCursor } from './motion'

followCursor()

createApp(App).use(router).mount('#app')
