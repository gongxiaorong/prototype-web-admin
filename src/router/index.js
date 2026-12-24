import { createRouter, createWebHistory } from 'vue-router'
import { createVNode } from 'vue'
import {
  HomeOutlined,
  DashboardOutlined,
  TeamOutlined,
  UserOutlined,
  AppstoreOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  DatabaseOutlined,
  DeploymentUnitOutlined,
  BarChartOutlined,
  ShoppingOutlined,
  ProfileOutlined,
  ShopOutlined,
  NotificationOutlined,
  ControlOutlined,
  AuditOutlined,
} from '@ant-design/icons-vue'
import BlankLayout from '../layouts/BlankLayout.vue'

// 菜单图标：antdv-pro-layout 支持 meta.icon 传 VNode（见其 typings：icon?: string | VNode）
const platformIcons = {
  home: createVNode(HomeOutlined),
  operationCenter: createVNode(DashboardOutlined),
  agent: createVNode(TeamOutlined),
  user: createVNode(UserOutlined),
  product: createVNode(AppstoreOutlined),
  auth: createVNode(SafetyCertificateOutlined),
  system: createVNode(SettingOutlined),
}

// 运营平台菜单图标
const rentalIcons = {
  home: createVNode(HomeOutlined),
  asset: createVNode(DatabaseOutlined),
  model: createVNode(ProfileOutlined),
  device: createVNode(DeploymentUnitOutlined),
  operation: createVNode(DashboardOutlined),
  statistics: createVNode(BarChartOutlined),
  user: createVNode(TeamOutlined),
  goods: createVNode(ShoppingOutlined),
  order: createVNode(ProfileOutlined),
  store: createVNode(ShopOutlined),
  insurance: createVNode(SafetyCertificateOutlined),
  config: createVNode(ControlOutlined),
  marketing: createVNode(NotificationOutlined),
  system: createVNode(SettingOutlined),
  log: createVNode(AuditOutlined),
}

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
      component: () => import('@/views/system-portal/index.vue'),
    },
    {
      path: '/system',
      component: () => import('@/layouts/BasicLayout.vue'),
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
                  meta: { title: '币种规则配置' },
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
          meta: { title: '换电系统-新', icon: 'icon-tuijian', flat: true },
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
                  path: '/battery-swap/platform/data-center',
                  name: 'battery-swap-platform-data-center',
                  meta: { title: '数据中心' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-dashboard' }),
                  children: [
                    {
                      path: '/battery-swap/platform/dashboard',
                      name: 'battery-swap-platform-dashboard',
                      meta: { title: '数据概览' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/dashboard/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/report/overview',
                      name: 'battery-swap-platform-report-overview',
                      meta: { title: '运营大屏' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/report/overview/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/operation',
                  name: 'battery-swap-platform-operation',
                  meta: { title: '运营管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-brand' }),
                  children: [
                    {
                      path: '/battery-swap/platform/brand',
                      name: 'battery-swap-platform-brand',
                      meta: { title: '品牌管理' },
                      component: () => import('@/views/battery-swap-new/platform/brand/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/franchise',
                      name: 'battery-swap-platform-franchise',
                      meta: { title: '加盟商管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/franchise/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/device',
                  name: 'battery-swap-platform-device',
                  meta: { title: '设备管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-device-register' }),
                  children: [
                    {
                      path: '/battery-swap/platform/device/register',
                      name: 'battery-swap-platform-device-register',
                      meta: { title: '设备录入' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/device/register/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/cabinet',
                      name: 'battery-swap-platform-device-cabinet',
                      meta: { title: '换电柜管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/device/cabinet/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/battery',
                      name: 'battery-swap-platform-device-battery',
                      meta: { title: '电池管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/device/battery/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/device/maintenance',
                      name: 'battery-swap-platform-device-maintenance',
                      meta: { title: '维护工单汇总' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/device/maintenance/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/marketing',
                  name: 'battery-swap-platform-marketing',
                  meta: { title: '运营营销' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-marketing-advertisement' }),
                  children: [
                    {
                      path: '/battery-swap/platform/marketing/advertisement',
                      name: 'battery-swap-platform-marketing-advertisement',
                      meta: { title: '广告管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/marketing/advertisement/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/marketing/notice',
                      name: 'battery-swap-platform-marketing-notice',
                      meta: { title: '公告管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/marketing/notice/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/user',
                  name: 'battery-swap-platform-user',
                  meta: { title: '用户总览' },
                  component: () => import('@/views/battery-swap-new/platform/user/index.vue'),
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
                      component: () =>
                        import('@/views/battery-swap-new/platform/order/list/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/order/exception',
                      name: 'battery-swap-platform-order-exception',
                      meta: { title: '异常订单' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/order/exception/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/order/settlement',
                      name: 'battery-swap-platform-order-settlement',
                      meta: { title: '跨品牌清算' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/order/settlement/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/order/complaint',
                      name: 'battery-swap-platform-order-complaint',
                      meta: { title: '投诉处理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/order/complaint/index.vue'),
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
                      component: () =>
                        import('@/views/battery-swap-new/platform/finance/withdraw/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/finance/flow',
                      name: 'battery-swap-platform-finance-flow',
                      meta: { title: '资金流水' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/finance/flow/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/finance/invoice',
                      name: 'battery-swap-platform-finance-invoice',
                      meta: { title: '发票管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/finance/invoice/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/finance/deposit',
                      name: 'battery-swap-platform-finance-deposit',
                      meta: { title: '押金监管' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/finance/deposit/index.vue'),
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
                      meta: { title: '风控模板' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/risk/rules/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/risk/alert',
                      name: 'battery-swap-platform-risk-alert',
                      meta: { title: '风控告警' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/risk/alert/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/risk/audit',
                      name: 'battery-swap-platform-risk-audit',
                      meta: { title: '安全审计' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/risk/audit/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/report',
                  name: 'battery-swap-platform-report',
                  meta: { title: '数据报表' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-report-custom' }),
                  children: [
                    {
                      path: '/battery-swap/platform/report/custom',
                      name: 'battery-swap-platform-report-custom',
                      meta: { title: '自定义报表' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/report/custom/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/config',
                  name: 'battery-swap-platform-config',
                  meta: { title: '基础配置' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-platform-config-city' }),
                  children: [
                    {
                      path: '/battery-swap/platform/config/city',
                      name: 'battery-swap-platform-config-city',
                      meta: { title: '城市管理' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/config/city/index.vue'),
                    },
                    {
                      path: '/battery-swap/platform/config/device-dict',
                      name: 'battery-swap-platform-config-device-dict',
                      meta: { title: '设备字典配置' },
                      component: () =>
                        import('@/views/battery-swap-new/platform/config/device-dict/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/platform/account',
                  name: 'battery-swap-platform-account',
                  meta: { title: '账号管理' },
                  component: () => import('@/views/battery-swap-new/platform/account/index.vue'),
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
                  path: '/battery-swap/brand/data-center',
                  name: 'battery-swap-brand-data-center',
                  meta: { title: '数据中心' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-brand-dashboard' }),
                  children: [
                    {
                      path: '/battery-swap/brand/dashboard',
                      name: 'battery-swap-brand-dashboard',
                      meta: { title: '数据概览' },
                      component: () => import('@/views/battery-swap-new/brand/dashboard/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/device',
                  name: 'battery-swap-brand-device',
                  meta: { title: '设备管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-brand-device-import' }),
                  children: [
                    {
                      path: '/battery-swap/brand/device/import',
                      name: 'battery-swap-brand-device-import',
                      meta: { title: '设备导入' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/device/import/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/device/monitor',
                      name: 'battery-swap-brand-device-monitor',
                      meta: { title: '设备监控' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/device/monitor/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/device/maintenance',
                      name: 'battery-swap-brand-device-maintenance',
                      meta: { title: '设备维护' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/device/maintenance/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/device/dispatch',
                      name: 'battery-swap-brand-device-dispatch',
                      meta: { title: '设备调度' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/device/dispatch/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/device/cabinet',
                      name: 'battery-swap-brand-device-cabinet',
                      meta: { title: '换电柜管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/device/cabinet/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/device/battery',
                      name: 'battery-swap-brand-device-battery',
                      meta: { title: '电池管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/device/battery/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/marketing',
                  name: 'battery-swap-brand-marketing',
                  meta: { title: '营销管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-brand-marketing-advertisement' }),
                  children: [
                    {
                      path: '/battery-swap/brand/marketing/advertisement',
                      name: 'battery-swap-brand-marketing-advertisement',
                      meta: { title: '广告管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/marketing/advertisement/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/marketing/notice',
                      name: 'battery-swap-brand-marketing-notice',
                      meta: { title: '公告管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/marketing/notice/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/user',
                  name: 'battery-swap-brand-user',
                  meta: { title: '用户管理' },
                  component: () => import('@/views/battery-swap-new/brand/user/index.vue'),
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
                      component: () => import('@/views/battery-swap-new/brand/franchise/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/station',
                      name: 'battery-swap-brand-station',
                      meta: { title: '换电站管理' },
                      component: () => import('@/views/battery-swap-new/brand/station/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/order',
                  name: 'battery-swap-brand-order',
                  meta: { title: '交易管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-brand-order-list' }),
                  children: [
                    {
                      path: '/battery-swap/brand/order/list',
                      name: 'battery-swap-brand-order-list',
                      meta: { title: '订单流水' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/order/list/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/order/complaint',
                      name: 'battery-swap-brand-order-complaint',
                      meta: { title: '投诉处理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/order/complaint/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/order/exception',
                      name: 'battery-swap-brand-order-exception',
                      meta: { title: '异常订单' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/order/exception/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/finance',
                  name: 'battery-swap-brand-finance',
                  meta: { title: '财务管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-brand-finance-flow' }),
                  children: [
                    {
                      path: '/battery-swap/brand/finance/flow',
                      name: 'battery-swap-brand-finance-flow',
                      meta: { title: '资金流水' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/finance/flow/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/finance/withdraw',
                      name: 'battery-swap-brand-finance-withdraw',
                      meta: { title: '提现管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/finance/withdraw/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/finance/invoice',
                      name: 'battery-swap-brand-finance-invoice',
                      meta: { title: '发票管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/finance/invoice/index.vue'),
                    },
                    {
                      path: '/battery-swap/brand/finance/deposit',
                      name: 'battery-swap-brand-finance-deposit',
                      meta: { title: '押金管理' },
                      component: () =>
                        import('@/views/battery-swap-new/brand/finance/deposit/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/brand/account',
                  name: 'battery-swap-brand-account',
                  meta: { title: '账号管理' },
                  component: () => import('@/views/battery-swap-new/brand/account/index.vue'),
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
                  path: '/battery-swap/franchise/data-center',
                  name: 'battery-swap-franchise-data-center',
                  meta: { title: '数据中心' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'battery-swap-franchise-dashboard' }),
                  children: [
                    {
                      path: '/battery-swap/franchise/dashboard',
                      name: 'battery-swap-franchise-dashboard',
                      meta: { title: '数据概览' },
                      component: () =>
                        import('@/views/battery-swap-new/franchise/dashboard/index.vue'),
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
                      component: () =>
                        import('@/views/battery-swap-new/franchise/device/cabinet/index.vue'),
                    },
                    {
                      path: '/battery-swap/franchise/battery',
                      name: 'battery-swap-franchise-battery',
                      meta: { title: '电池管理' },
                      component: () =>
                        import('@/views/battery-swap-new/franchise/device/battery/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/franchise/user',
                  name: 'battery-swap-franchise-user',
                  meta: { title: '用户管理' },
                  component: () => import('@/views/battery-swap-new/franchise/user/index.vue'),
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
                      component: () =>
                        import('@/views/battery-swap-new/franchise/station/index.vue'),
                    },
                    {
                      path: '/battery-swap/franchise/package',
                      name: 'battery-swap-franchise-package',
                      meta: { title: '套餐管理' },
                      component: () =>
                        import('@/views/battery-swap-new/franchise/package/index.vue'),
                    },
                  ],
                },
                {
                  path: '/battery-swap/franchise/order',
                  name: 'battery-swap-franchise-order',
                  meta: { title: '交易管理' },
                  component: () => import('@/views/battery-swap-new/franchise/order/index.vue'),
                },
              ],
            },
          ],
        },
        {
          path: '/battery-swap-old',
          name: 'battery-swap-old',
          meta: { title: '换电系统-旧-管理平台', icon: 'icon-tuijian', flat: true },
          component: BlankLayout,
          redirect: () => ({ name: 'battery-swap-old-device-cabinet' }),
          children: [
            {
              path: '/battery-swap-old/supplier',
              name: 'battery-swap-old-supplier',
              meta: { title: '供应商管理', icon: 'icon-tuijian' },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-old-supplier-info' }),
              children: [
                {
                  path: '/battery-swap-old/supplier/info',
                  name: 'battery-swap-old-supplier-info',
                  meta: { title: '厂家列表' },
                  component: () => import('@/views/battery-swap-old/supplier/info/list/index.vue'),
                },
                {
                  path: '/battery-swap-old/supplier/agreement',
                  name: 'battery-swap-old-supplier-agreement',
                  meta: { title: '协议列表' },
                  component: () =>
                    import('@/views/battery-swap-old/supplier/agreement/list/index.vue'),
                },
              ],
            },
            {
              path: '/battery-swap-old/device/cabinet',
              name: 'battery-swap-old-device-cabinet',
              meta: { title: '换电柜管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-old-device-cabinet-model' }),
              children: [
                {
                  path: '/battery-swap-old/device/cabinet/model',
                  name: 'battery-swap-old-device-cabinet-model',
                  meta: { title: '换电柜型号' },
                  component: () =>
                    import('@/views/battery-swap-old/device/cabinet-model/list/index.vue'),
                },
                {
                  path: '/battery-swap-old/device/cabinet/list',
                  name: 'battery-swap-old-device-cabinet-list',
                  meta: { title: '换电柜列表' },
                  component: () => import('@/views/battery-swap-old/device/cabinet/list/index.vue'),
                },
              ],
            },
            {
              path: '/battery-swap-old/device/battery',
              name: 'battery-swap-old-device-battery',
              meta: { title: '电池管理', icon: 'icon-tuijian', flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-old-device-battery-model' }),
              children: [
                {
                  path: '/battery-swap-old/device/battery/model',
                  name: 'battery-swap-old-device-battery-model',
                  meta: { title: '电池型号' },
                  component: () =>
                    import('@/views/battery-swap-old/device/battery-model/list/index.vue'),
                },
                {
                  path: '/battery-swap-old/device/battery/list',
                  name: 'battery-swap-old-device-battery-list',
                  meta: { title: '电池列表' },
                  component: () => import('@/views/battery-swap-old/device/battery/list/index.vue'),
                },
              ],
            },
            {
              path: '/battery-swap-old/franchise',
              name: 'battery-swap-old-franchise',
              meta: { title: '加盟商管理', icon: 'icon-tuijian' },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-old-franchise-list' }),
              children: [
                {
                  path: '/battery-swap-old/franchise/list',
                  name: 'battery-swap-old-franchise-list',
                  meta: { title: '加盟商列表' },
                  component: () => import('@/views/battery-swap-old/franchise/list/index.vue'),
                },
                {
                  path: '/battery-swap-old/franchise/detail',
                  name: 'battery-swap-old-franchise-detail',
                  meta: { title: '加盟商详情', hideInMenu: true },
                  component: () => import('@/views/battery-swap-old/franchise/detail/index.vue'),
                },
              ],
            },
            {
              path: '/battery-swap-old/system',
              name: 'battery-swap-old-system',
              meta: { title: '系统管理', icon: 'icon-tuijian' },
              component: BlankLayout,
              redirect: () => ({ name: 'battery-swap-old-system-role' }),
              children: [
                {
                  path: '/battery-swap-old/system/role',
                  name: 'battery-swap-old-system-role',
                  meta: { title: '角色管理' },
                  component: () => import('@/views/battery-swap-old/system/role/list/index.vue'),
                },
                {
                  path: '/battery-swap-old/system/account',
                  name: 'battery-swap-old-system-account',
                  meta: { title: '账号管理' },
                  component: () => import('@/views/battery-swap-old/system/account/list/index.vue'),
                },
              ],
            },
          ],
        },
        {
          path: '/car-rental-platform',
          name: 'car-rental-platform',
          meta: { title: '租车系统-平台端', icon: 'icon-tuijian', flat: true },
          component: BlankLayout,
          redirect: () => ({ name: 'car-rental-platform-home' }),
          children: [
            {
              path: '/car-rental-platform/home',
              name: 'car-rental-platform-home',
              meta: { title: '首页', icon: platformIcons.home },
              component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
            },
            {
              path: '/car-rental-platform/operation-center',
              name: 'car-rental-platform-operation-center',
              meta: { title: '运营中心', icon: platformIcons.operationCenter, flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-platform-operation-center-index' }),
              children: [
                {
                  path: '/car-rental-platform/operation-center/index',
                  name: 'car-rental-platform-operation-center-index',
                  meta: { title: '运营中心' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental-platform/agent',
              name: 'car-rental-platform-agent',
              meta: { title: '代理商管理', icon: platformIcons.agent, flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-platform-agent-index' }),
              children: [
                {
                  path: '/car-rental-platform/agent/index',
                  name: 'car-rental-platform-agent-index',
                  meta: { title: '代理商管理' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental-platform/user',
              name: 'car-rental-platform-user',
              meta: { title: '用户管理', icon: platformIcons.user, flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-platform-user-feedback' }),
              children: [
                {
                  path: '/car-rental-platform/user/list',
                  name: 'car-rental-platform-user-list',
                  meta: { title: '用户列表' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
                {
                  path: '/car-rental-platform/user/feedback',
                  name: 'car-rental-platform-user-feedback',
                  meta: { title: '意见反馈' },
                  component: () =>
                    import('@/views/car-rental/platform-user/feedback/list/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental-platform/product',
              name: 'car-rental-platform-product',
              meta: { title: '产品管理', icon: platformIcons.product },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-platform-vehicle-model-list' }),
              children: [
                {
                  path: '/car-rental-platform/product/model',
                  name: 'car-rental-platform-product-model',
                  meta: { title: '型号管理' },
                  component: BlankLayout,
                  redirect: () => ({ name: 'car-rental-platform-vehicle-model-list' }),
                  children: [
                    {
                      path: '/car-rental-platform/product/model/vehicle-model',
                      name: 'car-rental-platform-vehicle-model-list',
                      meta: { title: '车型管理' },
                      component: () =>
                        import('@/views/car-rental/platform-vehicle/model-list/index.vue'),
                    },
                    {
                      path: '/car-rental-platform/product/model/battery-model',
                      name: 'car-rental-platform-battery-model-list',
                      meta: { title: '电池型号管理' },
                      component: () =>
                        import('@/views/car-rental/platform-battery/model-list/index.vue'),
                    },
                  ],
                },
                {
                  path: '/car-rental-platform/product/device',
                  name: 'car-rental-platform-product-device',
                  meta: { title: '设备管理' },
                  component: BlankLayout,
                  redirect: () => ({
                    name: 'car-rental-platform-vehicle-model-vehicle-list',
                  }),
                  children: [
                    {
                      path: '/car-rental-platform/product/device/vehicle-list',
                      name: 'car-rental-platform-vehicle-model-vehicle-list',
                      meta: { title: '车辆列表' },
                      component: () =>
                        import('@/views/car-rental/platform-vehicle/vehicle-list/index.vue'),
                    },
                  ],
                },
              ],
            },
            {
              path: '/car-rental-platform/auth',
              name: 'car-rental-platform-auth',
              meta: { title: '权限管理', icon: platformIcons.auth, flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-platform-auth-index' }),
              children: [
                {
                  path: '/car-rental-platform/auth/index',
                  name: 'car-rental-platform-auth-index',
                  meta: { title: '权限管理' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental-platform/system',
              name: 'car-rental-platform-system',
              meta: { title: '系统管理', icon: platformIcons.system, flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-platform-system-menu' }),
              children: [
                {
                  path: '/car-rental-platform/system/menu',
                  name: 'car-rental-platform-system-menu',
                  meta: { title: '菜单管理' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
                {
                  path: '/car-rental-platform/system/app-publish',
                  name: 'car-rental-platform-system-app-publish',
                  meta: { title: 'APP发布管理' },
                  component: () => import('@/views/app-center/system/client/index.vue'),
                },
                {
                  path: '/car-rental-platform/system/midd-log',
                  name: 'car-rental-platform-system-midd-log',
                  meta: { title: '中控日志平台' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
              ],
            },
          ],
        },
        {
          path: '/car-rental',
          name: 'car-rental',
          meta: { title: '租车系统-运营平台', icon: 'icon-tuijian', flat: true },
          component: BlankLayout,
          redirect: () => ({ name: 'car-rental-config-operation' }),
          children: [
            {
              path: '/car-rental/home',
              name: 'car-rental-home',
              meta: { title: '首页', icon: rentalIcons.home, flat: true },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-welcome' }),
              children: [
                {
                  path: '/car-rental/home/welcome',
                  name: 'car-rental-welcome',
                  meta: { title: '欢迎页' },
                  component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/statistics',
              name: 'car-rental-statistics',
              meta: { title: '数据统计', icon: rentalIcons.statistics },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-statistics-revenue' }),
              children: [
                {
                  path: '/car-rental/statistics/revenue',
                  name: 'car-rental-statistics-revenue',
                  meta: { title: '营收统计' },
                  component: () => import('@/views/car-rental/statistics/revenue/list/index.vue'),
                },
                {
                  path: '/car-rental/statistics/vehicle-mileage',
                  name: 'car-rental-statistics-vehicle-mileage',
                  meta: { title: '车辆里程' },
                  component: () => import('@/views/car-rental/statistics/vehicle-mileage/list/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/basic-data',
              name: 'car-rental-basic-data',
              meta: { title: '型号管理', icon: rentalIcons.model },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-basic-data-vehicle-model-list' }),
              children: [
                {
                  path: '/car-rental/basic-data/vehicle-model',
                  name: 'car-rental-basic-data-vehicle-model-list',
                  meta: { title: '车型管理' },
                  component: () =>
                    import('@/views/car-rental/operation-vehicle/model-list/index.vue'),
                },
                {
                  path: '/car-rental/basic-data/vehicle-model/detail',
                  name: 'car-rental-basic-data-vehicle-model-detail',
                  meta: { title: '车型详情', hideInMenu: true },
                  component: () =>
                    import('@/views/car-rental/operation-vehicle/model-detail/index.vue'),
                },
                {
                  path: '/car-rental/basic-data/battery-model',
                  name: 'car-rental-basic-data-battery-model-list',
                  meta: { title: '电池型号管理' },
                  component: () => import('@/views/car-rental/battery/model/list/index.vue'),
                },
                {
                  path: '/car-rental/basic-data/battery-model/detail',
                  name: 'car-rental-basic-data-battery-model-detail',
                  meta: { title: '电池型号详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/battery/model/detail/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/device',
              name: 'car-rental-device',
              meta: { title: '设备管理', icon: rentalIcons.device },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-device-vehicle-list' }),
              children: [
                {
                  path: '/car-rental/device/vehicle',
                  name: 'car-rental-device-vehicle-list',
                  meta: { title: '车辆列表' },
                  component: () =>
                    import('@/views/car-rental/operation-vehicle/vehicle-list/index.vue'),
                },
                {
                  path: '/car-rental/device/vehicle/detail/:id',
                  name: 'car-rental-device-vehicle-detail',
                  meta: { title: '车辆详情', hideInMenu: true },
                  component: () =>
                    import('@/views/car-rental/operation-vehicle/vehicle-detail/index.vue'),
                },
                {
                  path: '/car-rental/device/battery',
                  name: 'car-rental-device-battery-list',
                  meta: { title: '电池列表' },
                  component: () => import('@/views/car-rental/battery/list/index.vue'),
                },
                {
                  path: '/car-rental/device/battery/detail/:id',
                  name: 'car-rental-device-battery-detail',
                  meta: { title: '电池详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/battery/list/detail/index.vue'),
                },
                {
                  path: '/car-rental/device/charging-pile',
                  name: 'car-rental-device-charging-pile-list',
                  meta: { title: '充电桩列表' },
                  component: () => import('@/views/car-rental/charging/list/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/insurance',
              name: 'car-rental-insurance',
              meta: { title: '保险管理', icon: rentalIcons.insurance },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-insurance-vehicle' }),
              children: [
                {
                  path: '/car-rental/insurance/vehicle',
                  name: 'car-rental-insurance-vehicle',
                  meta: { title: '车辆保险' },
                  component: () => import('@/views/car-rental/insurance/vehicle/list/index.vue'),
                },
                {
                  path: '/car-rental/insurance/vehicle/detail',
                  name: 'car-rental-insurance-vehicle-detail',
                  meta: { title: '车辆保险详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/insurance/vehicle/detail/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/user',
              name: 'car-rental-user',
              meta: { title: '用户管理', icon: rentalIcons.user },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-user-list' }),
              children: [
                {
                  path: '/car-rental/user/list',
                  name: 'car-rental-user-list',
                  meta: { title: '用户列表' },
                  component: () => import('@/views/car-rental/user/list/index.vue'),
                },
                {
                  path: '/car-rental/user/detail',
                  name: 'car-rental-user-detail',
                  meta: { title: '用户详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/user/detail/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/product',
              name: 'car-rental-product',
              meta: { title: '商品管理', icon: rentalIcons.goods },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-product-goods-list' }),
              children: [
                {
                  path: '/car-rental/product/goods',
                  name: 'car-rental-product-goods-list',
                  meta: { title: '租赁商品' },
                  component: () => import('@/views/car-rental/goods/list/index.vue'),
                },
                {
                  path: '/car-rental/product/goods/detail',
                  name: 'car-rental-product-goods-detail',
                  meta: { title: '商品详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/goods/detail/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/order',
              name: 'car-rental-order',
              meta: { title: '订单管理', icon: rentalIcons.order },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-order-lease-list' }),
              children: [
                {
                  path: '/car-rental/order/lease/list',
                  name: 'car-rental-order-lease-list',
                  meta: { title: '租赁订单' },
                  component: () => import('@/views/car-rental/order/lease/list/index.vue'),
                },
                {
                  path: '/car-rental/order/rto/list',
                  name: 'car-rental-order-rto-list',
                  meta: { title: '以租代购订单' },
                  component: () => import('@/views/car-rental/order/rto/list/index.vue'),
                },
                {
                  path: '/car-rental/order/detail',
                  name: 'car-rental-order-detail',
                  meta: { title: '订单详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/order/detail/index.vue'),
                },
                {
                  path: '/car-rental/order/charging/list',
                  name: 'car-rental-order-charging-list',
                  meta: { title: '充电订单' },
                  component: () => import('@/views/car-rental/order/charging/list/index.vue'),
                },
                {
                  path: '/car-rental/order/charging/detail',
                  name: 'car-rental-order-charging-detail',
                  meta: { title: '充电订单详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/order/charging/detail/index.vue'),
                },
                {
                  path: '/car-rental/order/recharge/list',
                  name: 'car-rental-order-recharge-list',
                  meta: { title: '充值订单' },
                  component: () => import('@/views/car-rental/order/recharge/list/index.vue'),
                },
                {
                  path: '/car-rental/order/recharge/detail',
                  name: 'car-rental-order-recharge-detail',
                  meta: { title: '充值订单详情', hideInMenu: true },
                  component: () => import('@/views/car-rental/order/recharge/detail/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/store',
              name: 'car-rental-store',
              meta: { title: '门店管理', icon: rentalIcons.store },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-store-config' }),
              children: [
                {
                  path: '/car-rental/store/config',
                  name: 'car-rental-store-config',
                  meta: { title: '门店列表' },
                  component: () => import('@/views/car-rental/store/config/index.vue'),
                },
              ],
            },
            {
              path: '/car-rental/config',
              name: 'car-rental-config',
              meta: { title: '运营配置', icon: rentalIcons.config },
              component: BlankLayout,
              redirect: () => ({ name: 'car-rental-config-operation' }),
              children: [
                {
                  path: '/car-rental/config/operation',
                  name: 'car-rental-config-operation',
                  meta: { title: '订单配置' },
                  component: () => import('@/views/car-rental/config/operation/index.vue'),
                },
                {
                  path: '/car-rental/config/recharge',
                  name: 'car-rental-config-recharge',
                  meta: { title: '充值配置' },
                  component: () => import('@/views/car-rental/config/recharge/index.vue'),
                },
                {
                  path: '/car-rental/config/notice',
                  name: 'car-rental-config-notice',
                  meta: { title: '消息推送' },
                  component: () => import('@/views/car-rental/config/notice/index.vue'),
                },
                {
                  path: '/car-rental/config/service',
                  name: 'car-rental-config-service',
                  meta: { title: '客服配置' },
                  component: () => import('@/views/car-rental/config/service/index.vue'),
                },
              ],
            },
            // 营销活动属后续版本，先整体隐藏（放开时取消注释即可）
            // {
            //   path: '/car-rental/marketing',
            //   name: 'car-rental-marketing',
            //   meta: { title: '营销活动', icon: rentalIcons.marketing },
            //   component: BlankLayout,
            //   redirect: () => ({ name: 'car-rental-marketing-overview' }),
            //   children: [
            //     {
            //       path: '/car-rental/marketing/overview',
            //       name: 'car-rental-marketing-overview',
            //       meta: { title: '活动总览', hideInMenu: true },
            //       component: () => import('@/views/car-rental/marketing/overview/index.vue'),
            //     },
            //     {
            //       path: '/car-rental/marketing/first-order',
            //       name: 'car-rental-marketing-first-order',
            //       meta: { title: '新客首单优惠' },
            //       component: () => import('@/views/car-rental/marketing/first-order/index.vue'),
            //     },
            //     {
            //       path: '/car-rental/marketing/invite',
            //       name: 'car-rental-marketing-invite',
            //       meta: { title: '邀请有礼' },
            //       component: () => import('@/views/car-rental/marketing/invite/index.vue'),
            //     },
            //     {
            //       path: '/car-rental/marketing/coupon',
            //       name: 'car-rental-marketing-coupon',
            //       meta: { title: '优惠券' },
            //       component: () => import('@/views/car-rental/marketing/coupon/index.vue'),
            //     },
            //     {
            //       path: '/car-rental/marketing/flash-sale',
            //       name: 'car-rental-marketing-flash-sale',
            //       meta: { title: '限时折扣' },
            //       component: () => import('@/views/car-rental/marketing/flash-sale/index.vue'),
            //     },
            //   ],
            // },
            {
              // 占位：菜单结构先落地，页面待产品定义后替换
              path: '/car-rental/system',
              name: 'car-rental-system',
              meta: { title: '系统管理', icon: rentalIcons.system },
              component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
            },
            {
              // 占位：菜单结构先落地，页面待产品定义后替换
              path: '/car-rental/log',
              name: 'car-rental-log',
              meta: { title: '日志管理', icon: rentalIcons.log },
              component: () => import('@/views/car-rental/platform-placeholder/index.vue'),
            },
            // {
            //   path: '/car-rental/strategy',
            //   name: 'car-rental-strategy',
            //   meta: { title: '定价管理', icon: 'icon-tuijian', flat: true },
            //   component: BlankLayout,
            //   redirect: () => ({ name: 'car-rental-strategy-list' }),
            //   children: [
            //     {
            //       path: '/car-rental/strategy/list',
            //       name: 'car-rental-strategy-list',
            //       meta: { title: '车型定价策略' },
            //       component: () => import('@/views/car-rental/strategy/list/index.vue'),
            //     },
            //   ],
            // },
          ],
        },
      ],
    },
  ],
})

export default router
