import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/order-details',
      name: 'order-details',
      component: () => import('../views/OrderDetailsView.vue'),
    },
  ],
})

export default router
