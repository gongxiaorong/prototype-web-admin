import { createRouter, createWebHistory } from "vue-router";
import BlankLayout from "../layouts/BlankLayout.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "index",
      meta: { title: "Home" },
      component: () => import("@/layouts/BasicLayout.vue"),
      redirect: "/welcome",
      children: [
        {
          path: "/welcome",
          name: "welcome",
          meta: { title: "欢迎", icon: "icon-icon-test" },
          component: () => import("@/views/welcome.vue"),
        },
        {
          path: "/order",
          name: "order",
          meta: { title: "订单管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "order-details" }),
          children: [
            {
              path: "/order/details",
              name: "order-details",
              meta: { title: "订单详情" },
              component: () => import("@/views/order/detail/index.vue"),
            },
          ],
        },
      ],
    },
  ],
});

export default router;
