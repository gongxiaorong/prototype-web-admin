/**
 * 营收统计的展示选项与文案映射
 * 与数据层（mock.js）分离，后续接真实接口时只需替换 mock，无需改动此处
 */

export const STORE_OPTIONS = ['旗舰店', '体验店', '直营店']

export const PRODUCT_TYPE_OPTIONS = [
  { label: '车辆', value: 'vehicle' },
  { label: '电池', value: 'battery' },
  { label: '套餐', value: 'package' },
]

export const BUSINESS_TYPE_OPTIONS = [
  { label: '租赁', value: 'lease' },
  { label: '以租代购', value: 'rentToOwn' },
]

// 资金口径：平台收款 = 2C2P + 钱包充值；赠送 = 钱包赠送余额
export const FUND_SOURCE_OPTIONS = [
  { label: '平台收款', value: 'platform' },
  { label: '线下', value: 'offline' },
  { label: '赠送', value: 'gift' },
]

export const DIMENSION_OPTIONS = [
  { label: '门店', value: 'store' },
  { label: '产品类型', value: 'product' },
  { label: '支付渠道', value: 'channel' },
  { label: '业务类型', value: 'business' },
]

export const CHANNEL_LABELS = {
  '2C2P': '2C2P',
  WALLET: '钱包',
  OFFLINE: '线下支付',
}

export const PRODUCT_TYPE_LABELS = Object.fromEntries(
  PRODUCT_TYPE_OPTIONS.map((item) => [item.value, item.label]),
)

export const BUSINESS_TYPE_LABELS = Object.fromEntries(
  BUSINESS_TYPE_OPTIONS.map((item) => [item.value, item.label]),
)
