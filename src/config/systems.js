// 系统清单：用于门户首页卡片墙与布局内「系统切换」下拉
// path 为各系统根路由，进入后会自动 redirect 到该系统默认子页
export const systems = [
  {
    key: 'payment',
    title: '支付系统',
    path: '/payment',
    description: '应用管理、交易处理、对账与渠道配置',
    icon: 'CreditCardOutlined',
  },
  {
    key: 'battery-swap',
    title: '换电系统-新',
    path: '/battery-swap',
    description: '平台、品牌与加盟商换电业务运营',
    icon: 'ThunderboltOutlined',
  },
  {
    key: 'battery-swap-old',
    title: '换电系统-旧-管理平台',
    path: '/battery-swap-old',
    description: '旧版平台端换电业务管理',
    icon: 'ThunderboltOutlined',
  },
  {
    key: 'car-rental-platform',
    title: '租车系统-平台端',
    path: '/car-rental-platform',
    description: '平台端车辆与车型管理',
    icon: 'CarOutlined',
  },
  {
    key: 'car-rental',
    title: '租车系统-运营平台',
    path: '/car-rental',
    description: '车型、车辆、电池与套餐运营管理',
    icon: 'CarOutlined',
  },
  {
    key: 'app-center',
    title: 'APP发布管理',
    path: '/app-center',
    description: '客户端与系统版本发布管理',
    icon: 'AppstoreOutlined',
  },
]

export default systems
