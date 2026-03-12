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
          redirect: () => ({ name: "order-list" }),
          children: [
            {
              path: "/order/list",
              name: "order-list",
              meta: { title: "订单列表" },
              component: () => import("@/views/order/list/index.vue"),
            },
          ],
        },
      ],
    },
  ],
});

export default router;
