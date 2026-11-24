// 运营平台-车型列表 mock 数据（列表页与详情页共用）
// 车型为纯基础数据，不承载定价（ADR 0011）

export const vehicleModelList = [
  {
    id: 1,
    brandId: '1',
    brandName: '雅迪',
    agentId: '1',
    agentName: '雅迪代理商A',
    modelName: '电动两轮-标准版',
    sort: 1,
    vehicleCount: 128,
    modelImage: 'https://placehold.co/454x454/1677ff/fff?text=Model-001',
    thumbnailImage: 'https://placehold.co/170x170/1677ff/thumb-001',
    protocolType: 'HTTP',
    startMode: 'oneKey',
    startModeText: '一键启动',
    modelIntro: '标准版电动两轮车，适合城市日常通勤',
    createTime: '2026-07-15 10:30:00',
    updateTime: '2026-07-28 09:15:00',
  },
  {
    id: 2,
    brandId: '1',
    brandName: '雅迪',
    agentId: '1',
    agentName: '雅迪代理商A',
    modelName: '电动两轮-高配版',
    sort: 2,
    vehicleCount: 86,
    modelImage: 'https://placehold.co/454x454/52c41a/fff?text=Model-002',
    thumbnailImage: 'https://placehold.co/170x170/52c41a/thumb-002',
    protocolType: 'TCP',
    startMode: '',
    startModeText: '-',
    modelIntro: '高配版电动两轮车，续航更长，动力更强',
    createTime: '2026-07-20 14:20:00',
    updateTime: '2026-07-30 16:40:00',
  },
]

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
]

export const vehicleFields = ['排序']
