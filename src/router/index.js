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
          path: "/application",
          name: "application",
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
          path: "/order",
          name: "order",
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
          path: "/system",
          name: "system",
          meta: { title: "系统管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "system-channel-list" }),
          children: [
            {
              path: "/system/channel",
              name: "system-channel-list",
              meta: { title: "交易渠道配置" },
              component: () => import("@/views/system/channel/list/index.vue"),
            },
            {
              path: "/system/merchant",
              name: "system-merchant-list",
              meta: { title: "渠道商户配置" },
              component: () => import("@/views/system/merchant/list/index.vue"),
            },
            {
              path: "/system/currency-config",
              name: "system-currency-config",
              meta: { title: "货币规则配置" },
              component: () => import("@/views/system/currency-config/list/index.vue"),
            },
            {
              path: "/system/timezone-config",
              name: "system-timezone-config",
              meta: { title: "时区规则配置" },
              component: () => import("@/views/system/timezone-config/list/index.vue"),
            },
          ],
        },
        {
          path: "/permission",
          name: "permission",
          meta: { title: "权限管理", icon: "icon-tuijian", flat: true },
          component: BlankLayout,
          redirect: () => ({ name: "access-menu" }),
          children: [
            {
              path: "/permission/account",
              name: "permission-account",
              meta: { title: "账号管理" },
              component: () => import("@/views/permission/account/list/index.vue"),
            },
            {
              path: "/permission/role",
              name: "permission-role",
              meta: { title: "角色管理" },
              component: () => import("@/views/permission/role/list/index.vue"),
            },
            {
              path: "/permission/menu",
              name: "permission-menu",
              meta: { title: "菜单管理" },
              component: () => import("@/views/permission/menu/list/index.vue"),
            },
            {
              path: "/permission/list",
              name: "permission-list",
              meta: { title: "权限管理" },
              component: () => import("@/views/permission/permission/list/index.vue"),
            },
          ],
        },
      ],
    },
  ],
});

export default router;
