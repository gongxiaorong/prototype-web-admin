// 商品列表 mock 数据（列表页与详情页共用）
// 定价结构：rentalPeriod 开放档位 + pricing 档位明细（租金 = Σ明细）+ versions 版本快照
import { attachMockDualPricing } from '@/views/car-rental/utils/pricing'

export const mockData = [
  {
    id: 1,
    shopId: '1',
    packageName: '标准商品',
    goodsType: 'package',
    mainImage: 'https://placehold.co/454x454/1677ff/fff?text=Package-01',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/fff?text=Package-01',
    vehicleId: [1, 2, 3],
    batteryId: [1, 2],
    status: 'ENABLE',
    rentalPeriod: ['hour', 'day', 'week', 'month'],
    pricing: {
      hour: {
        deposit: 350,
        items: [{ id: 'p1-h-1', name: '基础租金', amount: 8 }],
      },
      day: {
        deposit: 350,
        items: [
          { id: 'p1-d-1', name: '基础租金', amount: 45 },
          { id: 'p1-d-2', name: '服务费', amount: 5 },
        ],
      },
      week: {
        deposit: 350,
        days: 7,
        items: [
          { id: 'p1-w-1', name: '基础租金', amount: 280 },
          { id: 'p1-w-2', name: '服务费', amount: 20 },
        ],
      },
      month: {
        deposit: 350,
        days: 30,
        items: [
          { id: 'p1-m-1', name: '基础租金', amount: 950 },
          { id: 'p1-m-2', name: '服务费', amount: 50 },
        ],
      },
    },
    versions: [
      {
        id: 1,
        time: '2024-03-01 10:00:00',
        rentalPeriod: ['hour', 'day', 'week', 'month'],
        pricing: {
          hour: {
            deposit: 350,
            items: [{ id: 'p1-h-1', name: '基础租金', amount: 8 }],
          },
          day: {
            deposit: 350,
            items: [
              { id: 'p1-d-1', name: '基础租金', amount: 45 },
              { id: 'p1-d-2', name: '服务费', amount: 5 },
            ],
          },
          week: {
            deposit: 350,
            days: 7,
            items: [
              { id: 'p1-w-1', name: '基础租金', amount: 280 },
              { id: 'p1-w-2', name: '服务费', amount: 20 },
            ],
          },
          month: {
            deposit: 350,
            days: 30,
            items: [
              { id: 'p1-m-1', name: '基础租金', amount: 950 },
              { id: 'p1-m-2', name: '服务费', amount: 50 },
            ],
          },
        },
      },
    ],
    remark: '标准车型+标准电池组合',
    createTime: '2024-03-01 10:00:00',
    updateTime: '2024-03-12 16:48:05',
  },
  {
    id: 2,
    shopId: '2',
    packageName: '高配商品',
    goodsType: 'vehicle',
    mainImage: 'https://placehold.co/454x454/52c41a/fff?text=Package-02',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/fff?text=Package-02',
    vehicleId: 2,
    batteryId: null,
    status: 'ENABLE',
    rentalPeriod: ['day', 'week', 'month'],
    pricing: {
      day: {
        mode: 'unified',
        deposit: 800,
        price: 80,
        items: [{ id: 'p2-d-1', name: '基础租金', amount: 80 }],
      },
      week: {
        mode: 'unified',
        deposit: 800,
        days: 7,
        price: 460,
        items: [
          { id: 'p2-w-1', name: '基础租金', amount: 440 },
          { id: 'p2-w-2', name: '服务费', amount: 20 },
        ],
      },
      month: {
        mode: 'unified',
        deposit: 800,
        days: 30,
        price: 1500,
        items: [
          { id: 'p2-m-1', name: '基础租金', amount: 1450 },
          { id: 'p2-m-2', name: '服务费', amount: 50 },
        ],
      },
    },
    versions: [
      {
        id: 1,
        time: '2024-03-05 14:30:00',
        rentalPeriod: ['day', 'week', 'month'],
        pricing: {
          day: {
            deposit: 800,
            items: [{ id: 'p2-d-1', name: '基础租金', amount: 80 }],
          },
          week: {
            deposit: 800,
            days: 7,
            items: [
              { id: 'p2-w-1', name: '基础租金', amount: 440 },
              { id: 'p2-w-2', name: '服务费', amount: 20 },
            ],
          },
          month: {
            deposit: 800,
            days: 30,
            items: [
              { id: 'p2-m-1', name: '基础租金', amount: 1450 },
              { id: 'p2-m-2', name: '服务费', amount: 50 },
            ],
          },
        },
      },
    ],
    remark: '高配车型+高配电池组合',
    createTime: '2024-03-05 14:30:00',
    updateTime: '2024-03-12 16:50:20',
  },
]

// 原型 mock：为每个商品补齐「租赁 / 以租代购」两种业务模式，且每个周期都有固定租金与按项累加两种价格
mockData.forEach((item) => attachMockDualPricing(item))

// 原型 mock：给部分定价补自定义名称，用于验证「自定义名称 + 租金」两行展示
const CUSTOM_ENTRY_NAMES = {
  '1-hour-fixed': '标准时租卡',
  '1-week-itemized': '周末畅骑卡',
  '2-day-fixed': '高配日租卡',
  '1-day-rto-fixed': '标准分期日租',
  '2-week-rto-itemized': '高配分期周租',
}
mockData.forEach((item) => {
  ;['lease', 'rentToOwn'].forEach((mode) => {
    item.pricing[mode].entries.forEach((entry) => {
      const custom = CUSTOM_ENTRY_NAMES[entry.id]
      if (custom) entry.name = custom
    })
  })
})
