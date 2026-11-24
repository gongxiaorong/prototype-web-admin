// 电池型号列表 mock 数据（列表页与详情页共用）
// 电池型号为纯基础数据，不承载定价（ADR 0011）

export const batteryModelList = [
  {
    id: 1,
    agentId: '1',
    agentName: '雅迪代理商A',
    modelName: 'YD-BAT-001',
    mainImage: 'https://placehold.co/454x454/1677ff/fff?text=YD-BAT-001',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/fff?text=YD-BAT-001',
    voltage: 48,
    capacity: 20,
    batteryCount: 100,
    sort: 1,
    remark: '标准电池型号，适配大多数车型',
    createTime: '2024-01-10 09:00:00',
    updateTime: '2024-03-20 11:20:00',
  },
  {
    id: 2,
    agentId: '1',
    agentName: '雅迪代理商A',
    modelName: 'YD-BAT-002',
    mainImage: 'https://placehold.co/454x454/52c41a/fff?text=YD-BAT-002',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/fff?text=YD-BAT-002',
    voltage: 60,
    capacity: 24,
    batteryCount: 50,
    sort: 2,
    remark: '高容量长续航电池',
    createTime: '2024-02-15 14:30:00',
    updateTime: '2024-04-18 16:45:00',
  },
]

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
]

export const batteryFields = ['排序']
