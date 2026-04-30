import { createRouter, createWebHistory } from 'vue-router'
import BlankLayout from '../layouts/BlankLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      meta: { title: '登录' },
      component: () => import('@/views/payment/login/index.vue'),
    },
    {
      path: '/',
      name: 'index',
      meta: { title: 'Home' },
      component: () => import('@/layouts/BasicLayout.vue'),
      redirect: () => ({ name: 'payment-application-project' }),
      children: [
        {
          path: '/payment',
          name: 'payment',
          meta: { title: '支付系统', icon: 'icon-tuijian', flat: true },
          component: BlankLayout,
          redirect: () => ({ name: 'payment-application-project' }),
          children: [
            {
              path: '/payment/application',
              name: 'payment-application',
              meta: { title: '应用管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'payment-application-project' }),
              children: [
                {
                  path: '/payment/application/project',
                  name: 'payment-application-project',
                  meta: { title: '项目管理' },
                  component: () => import('@/views/payment/application/project/list/index.vue'),
                },
                {
                  path: '/payment/application/config',
                  name: 'payment-application-config',
                  meta: { title: '应用管理' },
                  component: () => import('@/views/payment/application/config/list/index.vue'),
                },
              ],
            },
            {
              path: '/payment/order',
              name: 'payment-order',
              meta: { title: '交易管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'payment-order-pay' }),
              children: [
                {
                  path: '/payment/order/pay',
                  name: 'payment-order-pay',
                  meta: { title: '支付订单列表' },
                  component: () => import('@/views/payment/order/pay/list/index.vue'),
                },
                {
                  path: '/payment/order/refund',
                  name: 'payment-order-refund',
                  meta: { title: '退款订单列表' },
                  component: () => import('@/views/payment/order/refund/list/index.vue'),
                },
                {
                  path: '/payment/order/flow',
                  name: 'payment-order-flow',
                  meta: { title: '交易流水查询' },
                  component: () => import('@/views/payment/order/flow/list/index.vue'),
                },
              ],
            },
            {
              path: '/payment/reconciliation',
              name: 'payment-reconciliation',
              meta: { title: '对账管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'payment-reconciliation-file' }),
              children: [
                {
                  path: '/payment/reconciliation/batch',
                  name: 'payment-reconciliation-batch',
                  meta: { title: '对账批次管理' },
                  component: () => import('@/views/payment/reconciliation/batch/list/index.vue'),
                },
                {
                  path: '/payment/reconciliation/file',
                  name: 'payment-reconciliation-file',
                  meta: { title: '对账文件管理' },
                  component: () => import('@/views/payment/reconciliation/file/list/index.vue'),
                },
                {
                  path: '/payment/reconciliation/diff',
                  name: 'payment-reconciliation-diff',
                  meta: { title: '对账差异管理' },
                  component: () => import('@/views/payment/reconciliation/diff/list/index.vue'),
                },
              ],
            },
            {
              path: '/payment/system',
              name: 'payment-system',
              meta: { title: '系统管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'payment-system-channel-list' }),
              children: [
                {
                  path: '/payment/system/channel',
                  name: 'payment-system-channel-list',
                  meta: { title: '交易渠道配置' },
                  component: () => import('@/views/payment/system/channel/list/index.vue'),
                },
                {
                  path: '/payment/system/merchant',
                  name: 'payment-system-merchant-list',
                  meta: { title: '渠道商户配置' },
                  component: () => import('@/views/payment/system/merchant/list/index.vue'),
                },
                {
                  path: '/payment/system/currency-config',
                  name: 'payment-system-currency-config',
                  meta: { title: '货币规则配置' },
                  component: () => import('@/views/payment/system/currency-config/list/index.vue'),
                },
                {
                  path: '/payment/system/timezone-config',
                  name: 'payment-system-timezone-config',
                  meta: { title: '时区规则配置' },
                  component: () => import('@/views/payment/system/timezone-config/list/index.vue'),
                },
              ],
            },
            {
              path: '/payment/auth',
              name: 'payment-auth',
              meta: { title: '权限管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'payment-auth-menu' }),
              children: [
                {
                  path: '/payment/auth/account',
                  name: 'payment-auth-account',
                  meta: { title: '账号管理' },
                  component: () => import('@/views/payment/auth/account/list/index.vue'),
                },
                {
                  path: '/payment/auth/role',
                  name: 'payment-auth-role',
                  meta: { title: '角色管理' },
                  component: () => import('@/views/payment/auth/role/list/index.vue'),
                },
                {
                  path: '/payment/auth/menu',
                  name: 'payment-auth-menu',
                  meta: { title: '菜单管理' },
                  component: () => import('@/views/payment/auth/menu/list/index.vue'),
                },
              ],
            },
          ],
        },
      ],
    },
  ],
})

export default router