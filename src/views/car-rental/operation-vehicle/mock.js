// 运营平台-车型列表 mock 数据（列表页与详情页共用）
// 定价结构：rentalPeriod 开放方案 + pricing 方案明细（租金 = Σ明细）+ versions 版本快照
import { attachMockDualPricing } from '@/views/car-rental/utils/pricing'

export const vehicleModelList = [
  {
    id: 1,
    shopId: '1',
    shopName: '雅迪中心店',
    modelName: '电动两轮-标准版',
    sort: 1,
    vehicleCount: 128,
    modelImage: 'https://placehold.co/454x454/1677ff/fff?text=Model-001',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/thumb-001',
    protocolType: 'HTTP',
    startMode: 'oneKey',
    startModeText: '一键启动',
    modelIntro: '标准版电动两轮车，适合城市日常通勤',
    rentalPeriod: ['hour', 'day', 'week', 'month'],
    pricing: {
      hour: {
        deposit: 200,
        items: [
          { id: 'v1-h-1', name: '基础租金', amount: 5 },
        ],
      },
      day: {
        deposit: 200,
        items: [
          { id: 'v1-d-1', name: '基础租金', amount: 30 },
          { id: 'v1-d-2', name: '手续费', amount: 5 },
        ],
      },
      week: {
        deposit: 200,
        days: 7,
        items: [
          { id: 'v1-w-1', name: '基础租金', amount: 180 },
          { id: 'v1-w-2', name: '手续费', amount: 20 },
        ],
      },
      month: {
        deposit: 200,
        days: 30,
        items: [
          { id: 'v1-m-1', name: '基础租金', amount: 750 },
          { id: 'v1-m-2', name: '手续费', amount: 50 },
        ],
      },
    },
    versions: [
      {
        id: 1,
        time: '2026-07-15 10:30:00',
        rentalPeriod: ['hour', 'day', 'week', 'month'],
        pricing: {
          hour: {
            deposit: 200,
            items: [{ id: 'v1-h-1', name: '基础租金', amount: 5 }],
          },
          day: {
            deposit: 200,
            items: [
              { id: 'v1-d-1', name: '基础租金', amount: 30 },
              { id: 'v1-d-2', name: '手续费', amount: 5 },
            ],
          },
          week: {
            deposit: 200,
            days: 7,
            items: [
              { id: 'v1-w-1', name: '基础租金', amount: 180 },
              { id: 'v1-w-2', name: '手续费', amount: 20 },
            ],
          },
          month: {
            deposit: 200,
            days: 30,
            items: [
              { id: 'v1-m-1', name: '基础租金', amount: 750 },
              { id: 'v1-m-2', name: '手续费', amount: 50 },
            ],
          },
        },
      },
    ],
    createTime: '2026-07-15 10:30:00',
    updateTime: '2026-07-28 09:15:00',
  },
  {
    id: 2,
    shopId: '1',
    shopName: '雅迪中心店',
    modelName: '电动两轮-高配版',
    sort: 2,
    vehicleCount: 86,
    modelImage: 'https://placehold.co/454x454/52c41a/fff?text=Model-002',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/thumb-002',
    protocolType: 'TCP',
    startMode: '',
    startModeText: '-',
    modelIntro: '高配版电动两轮车，续航更长，动力更强',
    rentalPeriod: ['day', 'week', 'month'],
    pricing: {
      day: {
        mode: 'unified',
        deposit: 400,
        price: 50,
        items: [{ id: 'v2-d-1', name: '基础租金', amount: 50 }],
      },
      week: {
        mode: 'unified',
        deposit: 400,
        days: 7,
        price: 300,
        items: [
          { id: 'v2-w-1', name: '基础租金', amount: 280 },
          { id: 'v2-w-2', name: '服务费', amount: 20 },
        ],
      },
      month: {
        mode: 'unified',
        deposit: 400,
        days: 30,
        price: 1200,
        items: [
          { id: 'v2-m-1', name: '基础租金', amount: 1150 },
          { id: 'v2-m-2', name: '服务费', amount: 50 },
        ],
      },
    },
    versions: [
      {
        id: 1,
        time: '2026-07-20 14:20:00',
        rentalPeriod: ['day', 'week', 'month'],
        pricing: {
          day: {
            deposit: 400,
            items: [{ id: 'v2-d-1', name: '基础租金', amount: 50 }],
          },
          week: {
            deposit: 400,
            days: 7,
            items: [
              { id: 'v2-w-1', name: '基础租金', amount: 280 },
              { id: 'v2-w-2', name: '服务费', amount: 20 },
            ],
          },
          month: {
            deposit: 400,
            days: 30,
            items: [
              { id: 'v2-m-1', name: '基础租金', amount: 1150 },
              { id: 'v2-m-2', name: '服务费', amount: 50 },
            ],
          },
        },
      },
    ],
    createTime: '2026-07-20 14:20:00',
    updateTime: '2026-07-30 16:40:00',
  },
]

// 原型 mock：为每个车型补齐「租赁 / 以租代购」两种业务模式，且每个周期都有固定租金与按项累加两种价格
vehicleModelList.forEach((item) => attachMockDualPricing(item))

export const operationList = [
  {
    key: '1',
    index: 1,
    type: '基础信息',
    operator: '李志函',
    operatorPhone: '15390846647',
    time: '2026-06-15 13:13:33',
    before: { 排序: '2' },
    after: { 排序: '1' },
  },
  {
    key: '2',
    index: 2,
    type: '基础信息',
    operator: '张三',
    operatorPhone: '13800138000',
    time: '2026-07-15 10:30:00',
    before: {},
    after: { 排序: '1' },
  },
  {
    key: '3',
    index: 3,
    type: '基础信息',
    operator: '王五',
    operatorPhone: '13900139000',
    time: '2026-07-30 16:40:00',
    before: { 排序: '2' },
    after: { 排序: '1' },
  },
  {
    key: '4',
    index: 4,
    type: '定价方案',
    operator: '张三',
    operatorPhone: '13800138000',
    time: '2026-08-05 11:20:00',
    before: {},
    after: {},
    beforePricing: {
      rentalPeriod: ['day', 'week'],
      pricing: {
        day: {
          mode: 'detail',
          deposit: 400,
          items: [{ id: 'vb-d-1', name: '基础租金', amount: 45 }],
        },
        week: {
          mode: 'detail',
          deposit: 400,
          days: 7,
          items: [{ id: 'vb-w-1', name: '基础租金', amount: 280 }],
        },
        rto: {
          periods: {
            day: {
              mode: 'detail',
              deposit: 600,
              items: [{ id: 'vb-d-1-rto', name: '基础租金', amount: 45 }],
              totalPeriods: 12,
            },
            week: {
              mode: 'detail',
              deposit: 600,
              days: 7,
              items: [{ id: 'vb-w-1-rto', name: '基础租金', amount: 280 }],
              totalPeriods: 12,
            },
          },
        },
      },
    },
    afterPricing: {
      rentalPeriod: ['day', 'week', 'month'],
      pricing: {
        day: {
          mode: 'unified',
          deposit: 400,
          price: 50,
          items: [{ id: 'va-d-1', name: '基础租金', amount: 45 }],
        },
        week: {
          mode: 'unified',
          deposit: 400,
          days: 7,
          price: 300,
          items: [{ id: 'va-w-1', name: '基础租金', amount: 280 }],
        },
        month: {
          mode: 'detail',
          deposit: 400,
          days: 30,
          items: [
            { id: 'va-m-1', name: '基础租金', amount: 1150 },
            { id: 'va-m-2', name: '服务费', amount: 50 },
          ],
        },
        rto: {
          periods: {
            day: {
              mode: 'unified',
              deposit: 600,
              price: 60,
              items: [{ id: 'va-d-1-rto', name: '基础租金', amount: 45 }],
              totalPeriods: 24,
            },
            week: {
              mode: 'unified',
              deposit: 600,
              days: 7,
              price: 360,
              items: [{ id: 'va-w-1-rto', name: '基础租金', amount: 280 }],
              totalPeriods: 24,
            },
            month: {
              mode: 'detail',
              deposit: 600,
              days: 30,
              items: [{ id: 'va-m-1-rto', name: '基础租金', amount: 1150 }],
              totalPeriods: 12,
            },
          },
        },
      },
    },
  },
]

export const vehicleFields = ['排序']
