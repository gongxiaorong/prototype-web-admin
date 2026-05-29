import 'ant-design-vue/dist/reset.css'
import 'antdv-pro-layout/dist/style.css'
import 'virtual:windi.css'
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import Antd from 'ant-design-vue'
import { ProLayout } from 'antdv-pro-layout'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(Antd)
app.use(ProLayout)

app.mount('#app')
