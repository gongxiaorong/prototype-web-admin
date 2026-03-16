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
      redirect: () => ({ name: "merchant-list" }),
      children: [
        {
          path: "/application",
          name: "application",
          meta: { title: "应用管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "merchant-list" }),
          children: [
            {
              path: "/merchant/list",
              name: "merchant-list",
              meta: { title: "商户管理" },
              component: () => import("@/views/merchant/list/index.vue"),
            },
            {
              path: "/application/list",
              name: "application-list",
              meta: { title: "应用管理" },
              component: () => import("@/views/application/list/index.vue"),
            },
          ],
        },
        {
          path: "/transaction",
          name: "transaction",
          meta: { title: "交易管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "order-pay" }),
          children: [
            {
              path: "/order/pay",
              name: "order-pay",
              meta: { title: "支付订单列表" },
              component: () => import("@/views/order/pay/index.vue"),
            },
            {
              path: "/order/refund",
              name: "order-refund",
              meta: { title: "退款订单列表" },
              component: () => import("@/views/order/refund/index.vue"),
            },
            {
              path: "/order/transaction-flow",
              name: "order-transaction-flow",
              meta: { title: "交易流水查询" },
              component: () => import("@/views/order/transaction-flow/index.vue"),
            },
          ],
        },
        {
          path: "/reconciliation",
          name: "reconciliation",
          meta: { title: "对账管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "reconciliation-file" }),
          children: [
            {
              path: "/reconciliation/file",
              name: "reconciliation-file",
              meta: { title: "对账文件管理" },
              component: () => import("@/views/reconciliation/file/index.vue"),
            },
            {
              path: "/reconciliation/batch",
              name: "reconciliation-batch",
              meta: { title: "对账结果管理" },
              component: () => import("@/views/reconciliation/batch/index.vue"),
            },
            {
              path: "/reconciliation/diff",
              name: "reconciliation-diff",
              meta: { title: "对账差异管理" },
              component: () => import("@/views/reconciliation/diff/index.vue"),
            },
          ],
        },
        {
          path: "/channel",
          name: "channel",
          meta: { title: "渠道管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "channel-list" }),
          children: [
            {
              path: "/channel/list",
              name: "channel-list",
              meta: { title: "渠道列表" },
              component: () => import("@/views/channel/list/index.vue"),
            },
            {
              path: "/channel/currency-config",
              name: "channel-currency-config",
              meta: { title: "货币配置" },
              component: () => import("@/views/channel/currency-config/index.vue"),
            },
          ],
        },
        // {
        //   path: "/system",
        //   name: "system",
        //   meta: { title: "系统管理", icon: "icon-tuijian", flat: true },
        //   component: BlankLayout,
        //   redirect: () => ({ name: "system-account" }),
        //   children: [
        //     {
        //       path: "/system/account",
        //       name: "system-account",
        //       meta: { title: "账号管理" },
        //       component: () => import("@/views/order/list/index.vue"),
        //     },
        //     {
        //       path: "/system/role",
        //       name: "system-role",
        //       meta: { title: "角色管理" },
        //       component: () => import("@/views/order/list/index.vue"),
        //     },
        //     {
        //       path: "/system/menu",
        //       name: "system-menu",
        //       meta: { title: "菜单管理" },
        //       component: () => import("@/views/order/list/index.vue"),
        //     },
        //   ],
        // },
      ],
    },
  ],
});

export default router;
