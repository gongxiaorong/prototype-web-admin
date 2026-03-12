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
        {
          path: "/system",
          name: "system",
          meta: { title: "系统管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "system-account" }),
          children: [
            {
              path: "/system/account",
              name: "system-account",
              meta: { title: "账号管理" },
              component: () => import("@/views/order/list/index.vue"),
            },
            {
              path: "/system/role",
              name: "system-role",
              meta: { title: "角色管理" },
              component: () => import("@/views/order/list/index.vue"),
            },
            {
              path: "/system/menu",
              name: "system-menu",
              meta: { title: "菜单管理" },
              component: () => import("@/views/order/list/index.vue"),
            },
          ],
        },
      ],
    },
  ],
});

export default router;
