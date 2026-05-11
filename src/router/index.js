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
        {
          path: '/battery-swap',
          name: 'battery-swap',
          meta: { title: '换电系统', icon: 'icon-tuijian', flat: true },
          component: BlankLayout,
          redirect: () => ({ name: 'battery-swap-platform-dashboard' }),
          children: [
            {
              path: '/battery-swap/platform',
              name: 'battery-swap-platform',
              meta: { title: '平台系统', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-platform-dashboard' }),
              children: [
                {
                  path: '/battery-swap/platform/dashboard',
                  name: 'battery-swap-platform-dashboard',
                  meta: { title: '数据概览' },
                  component: () => import('@/views/battery-swap/platform/dashboard/index.vue'),
                },
                {
                  path: '/battery-swap/platform/brand',
                  name: 'battery-swap-platform-brand',
                  meta: { title: '品牌管理' },
                  component: () => import('@/views/battery-swap/platform/brand/index.vue'),
                },
                {
                  path: '/battery-swap/platform/franchise',
                  name: 'battery-swap-platform-franchise',
                  meta: { title: '加盟商管理' },
                  component: () => import('@/views/battery-swap/platform/franchise/index.vue'),
                },
                {
                  path: '/battery-swap/platform/city',
                  name: 'battery-swap-platform-city',
                  meta: { title: '城市管理' },
                  component: () => import('@/views/battery-swap/platform/city/index.vue'),
                },
                {
                  path: '/battery-swap/platform/device',
                  name: 'battery-swap-platform-device',
                  meta: { title: '设备管理' },
                  redirect: () => ({ name: 'battery-swap-platform-cabinet' }),
                  children: [
                    {
                      path: '/battery-swap/platform/cabinet',
                      name: 'battery-swap-platform-cabinet',
                      meta: { title: '换电柜管理' },
                      component: () => import('@/views/battery-swap/platform/cabinet/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/battery',
                      name: 'battery-swap-platform-battery',
                      meta: { title: '电池管理' },
                      component: () => import('@/views/battery-swap/platform/battery/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/device-dict',
                      name: 'battery-swap-platform-device-dict',
                      meta: { title: '设备字典配置' },
                      component: () => import('@/views/battery-swap/platform/device-dict/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/user',
                  name: 'battery-swap-platform-user',
                  meta: { title: '用户总览' },
                  component: () => import('@/views/battery-swap/platform/user/index.vue'),
                },
                {
                  path: '/battery-swap/platform/account',
                  name: 'battery-swap-platform-account',
                  meta: { title: '账号管理' },
                  component: () => import('@/views/battery-swap/platform/account/index.vue'),
                },
                {
                  path: '/battery-swap/platform/order',
                  name: 'battery-swap-platform-order',
                  meta: { title: '交易管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-order-list' }),
                  children: [
                    {
                      path: '/battery-swap/platform/order/list',
                      name: 'battery-swap-platform-order-list',
                      meta: { title: '订单流水' },
                      component: () => import('@/views/battery-swap/platform/order/list/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/order/exception',
                      name: 'battery-swap-platform-order-exception',
                      meta: { title: '异常订单' },
                      component: () => import('@/views/battery-swap/platform/order/exception/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/order/settlement',
                      name: 'battery-swap-platform-order-settlement',
                      meta: { title: '跨品牌清算' },
                      component: () => import('@/views/battery-swap/platform/order/settlement/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/order/complaint',
                      name: 'battery-swap-platform-order-complaint',
                      meta: { title: '投诉处理' },
                      component: () => import('@/views/battery-swap/platform/order/complaint/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/finance',
                  name: 'battery-swap-platform-finance',
                  meta: { title: '财务管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-finance-withdraw' }),
                  children: [
                    {
                      path: '/battery-swap/platform/finance/withdraw',
                      name: 'battery-swap-platform-finance-withdraw',
                      meta: { title: '提现审核' },
                      component: () => import('@/views/battery-swap/platform/finance/withdraw/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/finance/flow',
                      name: 'battery-swap-platform-finance-flow',
                      meta: { title: '资金流水' },
                      component: () => import('@/views/battery-swap/platform/finance/flow/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/finance/invoice',
                      name: 'battery-swap-platform-finance-invoice',
                      meta: { title: '发票管理' },
                      component: () => import('@/views/battery-swap/platform/finance/invoice/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/finance/deposit',
                      name: 'battery-swap-platform-finance-deposit',
                      meta: { title: '押金监管' },
                      component: () => import('@/views/battery-swap/platform/finance/deposit/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/risk',
                  name: 'battery-swap-platform-risk',
                  meta: { title: '风控合规' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-risk-rules' }),
                  children: [
                    {
                      path: '/battery-swap/platform/risk/rules',
                      name: 'battery-swap-platform-risk-rules',
                      meta: { title: '风控规则' },
                      component: () => import('@/views/battery-swap/platform/risk/rules/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/risk/alert',
                      name: 'battery-swap-platform-risk-alert',
                      meta: { title: '风控告警' },
                      component: () => import('@/views/battery-swap/platform/risk/alert/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/risk/audit',
                      name: 'battery-swap-platform-risk-audit',
                      meta: { title: '安全审计' },
                      component: () => import('@/views/battery-swap/platform/risk/audit/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/report',
                  name: 'battery-swap-platform-report',
                  meta: { title: '数据报表' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-report-overview' }),
                  children: [
                    {
                      path: '/battery-swap/platform/report/overview',
                      name: 'battery-swap-platform-report-overview',
                      meta: { title: '运营大屏' },
                      component: () => import('@/views/battery-swap/platform/report/overview/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/report/custom',
                      name: 'battery-swap-platform-report-custom',
                      meta: { title: '自定义报表' },
                      component: () => import('@/views/battery-swap/platform/report/custom/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/marketing',
                  name: 'battery-swap-platform-marketing',
                  meta: { title: '运营营销' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-marketing-activity' }),
                  children: [
                    {
                      path: '/battery-swap/platform/marketing/activity',
                      name: 'battery-swap-platform-marketing-activity',
                      meta: { title: '活动管理' },
                      component: () => import('@/views/battery-swap/platform/marketing/activity/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/marketing/advertisement',
                      name: 'battery-swap-platform-marketing-advertisement',
                      meta: { title: '广告管理' },
                      component: () => import('@/views/battery-swap/platform/marketing/advertisement/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/marketing/notice',
                      name: 'battery-swap-platform-marketing-notice',
                      meta: { title: '公告管理' },
                      component: () => import('@/views/battery-swap/platform/marketing/notice/index.vue'),
                    },
                  ],
                },
              ],
            },
            {
              path: '/battery-swap/brand',
              name: 'battery-swap-brand',
              meta: { title: '品牌系统', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-brand-dashboard' }),
              children: [
                {
                  path: '/battery-swap/brand/dashboard',
                  name: 'battery-swap-brand-dashboard',
                  meta: { title: '数据概览' },
                  component: () => import('@/views/battery-swap/brand/dashboard/index.vue'),
                },
                {
                  path: '/battery-swap/brand/operation',
                  name: 'battery-swap-brand-operation',
                  meta: { title: '运营管理' },
                  redirect: () => ({ name: 'battery-swap-brand-franchise' }),
                  children: [
                    {
                      path: '/battery-swap/brand/franchise',
                      name: 'battery-swap-brand-franchise',
                      meta: { title: '加盟商管理' },
                      component: () => import('@/views/battery-swap/brand/franchise/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/station',
                      name: 'battery-swap-brand-station',
                      meta: { title: '换电站管理' },
                      component: () => import('@/views/battery-swap/brand/station/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/device',
                  name: 'battery-swap-brand-device',
                  meta: { title: '设备管理' },
                  redirect: () => ({ name: 'battery-swap-brand-cabinet' }),
                  children: [
                    {
                      path: '/battery-swap/brand/cabinet',
                      name: 'battery-swap-brand-cabinet',
                      meta: { title: '换电柜管理' },
                      component: () => import('@/views/battery-swap/brand/cabinet/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/battery',
                      name: 'battery-swap-brand-battery',
                      meta: { title: '电池管理' },
                      component: () => import('@/views/battery-swap/brand/battery/index.vue'),
                    },
                  ],
                },
              ],
            },
            {
              path: '/battery-swap/franchise',
              name: 'battery-swap-franchise',
              meta: { title: '加盟系统', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-franchise-dashboard' }),
              children: [
                {
                  path: '/battery-swap/franchise/dashboard',
                  name: 'battery-swap-franchise-dashboard',
                  meta: { title: '数据概览' },
                  component: () => import('@/views/battery-swap/franchise/dashboard/index.vue'),
                },
                {
                  path: '/battery-swap/franchise/operation',
                  name: 'battery-swap-franchise-operation',
                  meta: { title: '运营管理' },
                  redirect: () => ({ name: 'battery-swap-franchise-station' }),
                  children: [
                    {
                      path: '/battery-swap/franchise/station',
                      name: 'battery-swap-franchise-station',
                      meta: { title: '换电站管理' },
                      component: () => import('@/views/battery-swap/franchise/station/index.vue'),
                    },
                    {
                      path: '/battery-swap/franchise/package',
                      name: 'battery-swap-franchise-package',
                      meta: { title: '套餐管理' },
                      component: () => import('@/views/battery-swap/franchise/package/index.vue'),
                    },
                    {
                      path: '/battery-swap/franchise/order',
                      name: 'battery-swap-franchise-order',
                      meta: { title: '订单管理' },
                      component: () => import('@/views/battery-swap/franchise/order/index.vue'),
                    },
                    {
                      path: '/battery-swap/franchise/user',
                      name: 'battery-swap-franchise-user',
                      meta: { title: '用户管理' },
                      component: () => import('@/views/battery-swap/franchise/user/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/franchise/device',
                  name: 'battery-swap-franchise-device',
                  meta: { title: '设备管理' },
                  redirect: () => ({ name: 'battery-swap-franchise-cabinet' }),
                  children: [
                    {
                      path: '/battery-swap/franchise/cabinet',
                      name: 'battery-swap-franchise-cabinet',
                      meta: { title: '换电柜管理' },
                      component: () => import('@/views/battery-swap/franchise/cabinet/index.vue'),
                    },
                    {
                      path: '/battery-swap/franchise/battery',
                      name: 'battery-swap-franchise-battery',
                      meta: { title: '电池管理' },
                      component: () => import('@/views/battery-swap/franchise/battery/index.vue'),
                    },
                  ],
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
