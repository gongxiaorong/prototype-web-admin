// 电池型号列表 mock 数据（列表页与详情页共用）
// 定价结构：rentalPeriod 开放档位 + pricing 档位明细（租金 = Σ明细）+ versions 版本快照
import { attachMockDualPricing } from '@/views/car-rental/utils/pricing'

export const batteryModelList = [
  {
    id: 1,
    modelName: 'YD-BAT-001',
    mainImage: 'https://placehold.co/454x454/1677ff/fff?text=YD-BAT-001',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/fff?text=YD-BAT-001',
    voltage: 48,
    capacity: 20,
    batteryCount: 100,
    sort: 1,
    rentalPeriod: ['hour', 'day', 'week', 'month'],
    pricing: {
      hour: {
        deposit: 150,
        items: [{ id: 'b1-h-1', name: '基础租金', amount: 3 }],
      },
      day: {
        deposit: 150,
        items: [
          { id: 'b1-d-1', name: '基础租金', amount: 18 },
          { id: 'b1-d-2', name: '手续费', amount: 2 },
        ],
      },
      week: {
        deposit: 150,
        days: 7,
        items: [
          { id: 'b1-w-1', name: '基础租金', amount: 110 },
          { id: 'b1-w-2', name: '手续费', amount: 10 },
        ],
      },
      month: {
        deposit: 150,
        days: 30,
        items: [
          { id: 'b1-m-1', name: '基础租金', amount: 380 },
          { id: 'b1-m-2', name: '手续费', amount: 20 },
        ],
      },
    },
    versions: [
      {
        id: 1,
        time: '2024-01-10 09:00:00',
        rentalPeriod: ['hour', 'day', 'week', 'month'],
        pricing: {
          hour: {
            deposit: 150,
            items: [{ id: 'b1-h-1', name: '基础租金', amount: 3 }],
          },
          day: {
            deposit: 150,
            items: [
              { id: 'b1-d-1', name: '基础租金', amount: 18 },
              { id: 'b1-d-2', name: '手续费', amount: 2 },
            ],
          },
          week: {
            deposit: 150,
            days: 7,
            items: [
              { id: 'b1-w-1', name: '基础租金', amount: 110 },
              { id: 'b1-w-2', name: '手续费', amount: 10 },
            ],
          },
          month: {
            deposit: 150,
            days: 30,
            items: [
              { id: 'b1-m-1', name: '基础租金', amount: 380 },
              { id: 'b1-m-2', name: '手续费', amount: 20 },
            ],
          },
        },
      },
    ],
    remark: '标准电池型号，适配大多数车型',
    createTime: '2024-01-10 09:00:00',
    updateTime: '2024-03-20 11:20:00',
  },
  {
    id: 2,
    modelName: 'YD-BAT-002',
    mainImage: 'https://placehold.co/454x454/52c41a/fff?text=YD-BAT-002',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/fff?text=YD-BAT-002',
    voltage: 60,
    capacity: 24,
    batteryCount: 50,
    sort: 2,
    rentalPeriod: ['day', 'week', 'month'],
    pricing: {
      day: {
        mode: 'unified',
        deposit: 300,
        price: 30,
        items: [{ id: 'b2-d-1', name: '基础租金', amount: 30 }],
      },
      week: {
        mode: 'unified',
        deposit: 300,
        days: 7,
        price: 180,
        items: [
          { id: 'b2-w-1', name: '基础租金', amount: 170 },
          { id: 'b2-w-2', name: '服务费', amount: 10 },
        ],
      },
      month: {
        mode: 'unified',
        deposit: 300,
        days: 30,
        price: 600,
        items: [
          { id: 'b2-m-1', name: '基础租金', amount: 570 },
          { id: 'b2-m-2', name: '服务费', amount: 30 },
        ],
      },
    },
    versions: [
      {
        id: 1,
        time: '2024-02-15 14:30:00',
        rentalPeriod: ['day', 'week', 'month'],
        pricing: {
          day: {
            deposit: 300,
            items: [{ id: 'b2-d-1', name: '基础租金', amount: 30 }],
          },
          week: {
            deposit: 300,
            days: 7,
            items: [
              { id: 'b2-w-1', name: '基础租金', amount: 170 },
              { id: 'b2-w-2', name: '服务费', amount: 10 },
            ],
          },
          month: {
            deposit: 300,
            days: 30,
            items: [
              { id: 'b2-m-1', name: '基础租金', amount: 570 },
              { id: 'b2-m-2', name: '服务费', amount: 30 },
            ],
          },
        },
      },
    ],
    remark: '高容量长续航电池',
    createTime: '2024-02-15 14:30:00',
    updateTime: '2024-04-18 16:45:00',
  },
]

// 原型 mock：为每个电池型号补齐「租赁 / 以租代购」两种业务模式，且每个周期都有固定租金与按项累加两种价格
batteryModelList.forEach((item) => attachMockDualPricing(item))

export const operationList = [
  {
    key: '1',
    index: 1,
    type: '基础信息',
    operator: '李志函',
    operatorPhone: '15390846647',
    time: '2024-03-20 11:20:00',
    before: { 排序: '2' },
    after: { 排序: '1' },
  },
  {
    key: '2',
    index: 2,
    type: '基础信息',
    operator: '张三',
    operatorPhone: '13800138000',
    time: '2024-01-10 09:00:00',
    before: {},
    after: { 排序: '1' },
  },
  {
    key: '3',
    index: 3,
    type: '基础信息',
    operator: '王五',
    operatorPhone: '13900139000',
    time: '2024-04-18 16:45:00',
    before: { 排序: '1' },
    after: { 排序: '2' },
  },
  {
    key: '4',
    index: 4,
    type: '定价方案',
    operator: '张三',
    operatorPhone: '13800138000',
    time: '2024-05-06 10:12:00',
    before: {},
    after: {},
    beforePricing: {
      rentalPeriod: ['day', 'week'],
      pricing: {
        day: {
          mode: 'detail',
          deposit: 300,
          items: [{ id: 'bb-d-1', name: '基础租金', amount: 28 }],
        },
        week: {
          mode: 'detail',
          deposit: 300,
          days: 7,
          items: [{ id: 'bb-w-1', name: '基础租金', amount: 170 }],
        },
        rto: {
          periods: {
            day: {
              mode: 'detail',
              deposit: 450,
              items: [{ id: 'bb-d-1-rto', name: '基础租金', amount: 28 }],
              totalPeriods: 12,
            },
            week: {
              mode: 'detail',
              deposit: 450,
              days: 7,
              items: [{ id: 'bb-w-1-rto', name: '基础租金', amount: 170 }],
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
          deposit: 300,
          price: 30,
          items: [{ id: 'ba-d-1', name: '基础租金', amount: 28 }],
        },
        week: {
          mode: 'unified',
          deposit: 300,
          days: 7,
          price: 180,
          items: [{ id: 'ba-w-1', name: '基础租金', amount: 170 }],
        },
        month: {
          mode: 'detail',
          deposit: 300,
          days: 30,
          items: [
            { id: 'ba-m-1', name: '基础租金', amount: 570 },
            { id: 'ba-m-2', name: '服务费', amount: 30 },
          ],
        },
        rto: {
          periods: {
            day: {
              mode: 'unified',
              deposit: 450,
              price: 36,
              items: [{ id: 'ba-d-1-rto', name: '基础租金', amount: 28 }],
              totalPeriods: 24,
            },
            week: {
              mode: 'unified',
              deposit: 450,
              days: 7,
              price: 216,
              items: [{ id: 'ba-w-1-rto', name: '基础租金', amount: 170 }],
              totalPeriods: 24,
            },
            month: {
              mode: 'detail',
              deposit: 450,
              days: 30,
              items: [{ id: 'ba-m-1-rto', name: '基础租金', amount: 570 }],
              totalPeriods: 12,
            },
          },
        },
      },
    },
  },
]

export const batteryFields = ['排序']
