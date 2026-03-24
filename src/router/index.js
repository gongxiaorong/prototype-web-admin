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
      redirect: () => ({ name: "project-list" }),
      children: [
        {
          path: "/project",
          name: "project",
          meta: { title: "应用管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "project-list" }),
          children: [
            {
              path: "/project/list",
              name: "project-list",
              meta: { title: "项目管理" },
              component: () => import("@/views/application/project/list/index.vue"),
            },
            {
              path: "/application/list",
              name: "application-list",
              meta: { title: "应用管理" },
              component: () => import("@/views/application/application/list/index.vue"),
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
              component: () => import("@/views/order/pay/list/index.vue"),
            },
            {
              path: "/order/refund",
              name: "order-refund",
              meta: { title: "退款订单列表" },
              component: () => import("@/views/order/refund/list/index.vue"),
            },
            {
              path: "/order/transaction-flow",
              name: "order-transaction-flow",
              meta: { title: "交易流水查询" },
              component: () => import("@/views/order/transaction-flow/list/index.vue"),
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
              component: () => import("@/views/reconciliation/file/list/index.vue"),
            },
            {
              path: "/reconciliation/batch",
              name: "reconciliation-batch",
              meta: { title: "对账结果管理" },
              component: () => import("@/views/reconciliation/batch/list/index.vue"),
            },
            {
              path: "/reconciliation/diff",
              name: "reconciliation-diff",
              meta: { title: "对账差异管理" },
              component: () => import("@/views/reconciliation/diff/list/index.vue"),
            },
          ],
        },
        {
          path: "/transaction-rules",
          name: "transaction-rules",
          meta: { title: "交易规则", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "system-timezone-config" }),
          children: [
            {
              path: "/transaction-rules/channel",
              name: "transaction-rules-channel-list",
              meta: { title: "交易渠道配置" },
              component: () => import("@/views/transaction-rules/channel/list/index.vue"),
            },
            {
              path: "/transaction-rules/merchant",
              name: "transaction-rules-merchant-list",
              meta: { title: "渠道商户配置" },
              component: () => import("@/views/transaction-rules/merchant/list/index.vue"),
            },
            {
              path: "/transaction-rules/currency-config",
              name: "transaction-rules-currency-config",
              meta: { title: "货币规则配置" },
              component: () => import("@/views/transaction-rules/currency-config/list/index.vue"),
            },
            {
              path: "/transaction-rules/timezone-config",
              name: "transaction-rules-timezone-config",
              meta: { title: "时区规则配置" },
              component: () => import("@/views/transaction-rules/timezone-config/list/index.vue"),
            },
          ],
        },
        {
          path: "/access-control",
          name: "access-control",
          meta: { title: "权限管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "access-menu" }),
          children: [
            // {
            //   path: "/access/account",
            //   name: "access-account",
            //   meta: { title: "账号管理" },
            //   component: () => import("@/views/access/account/list/index.vue"),
            // },
            // {
            //   path: "/access/role",
            //   name: "access-role",
            //   meta: { title: "角色管理" },
            //   component: () => import("@/views/access/role/list/index.vue"),
            // },
            {
              path: "/access-control/menu",
              name: "access-control-menu",
              meta: { title: "菜单管理" },
              component: () => import("@/views/access-control/menu/list/index.vue"),
            },
          ],
        },
      ],
    },
  ],
});

export default router;
