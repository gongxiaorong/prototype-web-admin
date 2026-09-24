// 换电系统-旧-管理平台：共享选项与模拟数据
export const factoryOptions = [
  { label: '新能安', value: 1 },
  { label: '智租', value: 2 },
]

// type: 'cabinet' 换电柜协议 / 'battery' 电池协议
export const agreementOptions = [
  { label: '乐迪标准协议', value: 1, type: 'cabinet' },
  { label: '新能安电池协议', value: 2, type: 'battery' },
]

// 换电柜型号（换电柜型号页数据，同时作为换电柜列表的型号选项）
export const cabinetModelList = [
  { id: 1, name: 'LD-12C 标准换电柜', factoryId: 1, agreementId: 1, createTime: '2026-08-02 10:30:00' },
  { id: 2, name: 'LD-8C 单柜换电柜', factoryId: 1, agreementId: 1, createTime: '2026-08-04 14:20:00' },
  { id: 3, name: 'ZR-24C 大容量换电柜', factoryId: 2, agreementId: 1, createTime: '2026-08-06 09:15:00' },
  { id: 4, name: 'ZR-8C 小型换电柜', factoryId: 2, agreementId: 1, createTime: '2026-08-08 09:40:00' },
]

// 电池型号（电池型号页数据，同时作为电池列表的型号选项）
export const batteryModelList = [
  { id: 1, name: 'XN-60V45Ah 磷酸铁锂', factoryId: 1, agreementId: 2, createTime: '2026-08-02 10:30:00' },
  { id: 2, name: 'XN-48V30Ah 三元锂', factoryId: 1, agreementId: 2, createTime: '2026-08-04 14:20:00' },
  { id: 3, name: 'ZR-60V60Ah 磷酸铁锂', factoryId: 2, agreementId: 2, createTime: '2026-08-06 09:15:00' },
  { id: 4, name: 'ZR-48V24Ah 三元锂', factoryId: 2, agreementId: 2, createTime: '2026-08-08 09:40:00' },
]

// 换电柜型号选项（供换电柜列表选择）
export const cabinetModelOptions = cabinetModelList.map((item) => ({
  label: item.name,
  value: item.id,
}))

// 电池型号选项（供电池列表选择）
export const batteryModelOptions = batteryModelList.map((item) => ({
  label: item.name,
  value: item.id,
}))

// 换电柜设备列表（换电柜列表页数据，型号页统计设备数量用）
export const cabinetDeviceList = [
  { id: 1, name: '拓荒换电柜', code: 'HDG-2026-0001', deviceId: 100001, modelId: 1, createTime: '2026-08-01 10:30:00' },
  { id: 2, name: '拓荒换电柜', code: 'HDG-2026-0002', deviceId: 100002, modelId: 2, createTime: '2026-08-03 14:20:00' },
  { id: 3, name: '智租换电柜', code: 'HDG-2026-0003', deviceId: 100003, modelId: 3, createTime: '2026-08-05 09:15:00' },
  { id: 4, name: '智租换电柜', code: 'HDG-2026-0004', deviceId: 100004, modelId: 3, createTime: '2026-08-10 16:45:00' },
  { id: 5, name: '拓荒换电柜', code: 'HDG-2026-0005', deviceId: 100005, modelId: 1, createTime: '2026-08-12 11:00:00' },
  { id: 6, name: '智租换电柜', code: 'HDG-2026-0006', deviceId: 100006, modelId: 3, createTime: '2026-08-18 13:30:00' },
]

// 电池设备列表（电池列表页数据，型号页统计设备数量用）
export const batteryDeviceList = [
  { id: 1, code: 'BAT-2026-0001', deviceId: 200001, factoryId: 1, modelId: 1, createTime: '2026-08-02 10:30:00' },
  { id: 2, code: 'BAT-2026-0002', deviceId: 200002, factoryId: 1, modelId: 2, createTime: '2026-08-04 14:20:00' },
  { id: 3, code: 'BAT-2026-0003', deviceId: 200003, factoryId: 2, modelId: 3, createTime: '2026-08-06 09:15:00' },
  { id: 4, code: 'BAT-2026-0004', deviceId: 200004, factoryId: 2, modelId: 3, createTime: '2026-08-11 16:45:00' },
  { id: 5, code: 'BAT-2026-0005', deviceId: 200005, factoryId: 1, modelId: 1, createTime: '2026-08-13 11:00:00' },
  { id: 6, code: 'BAT-2026-0006', deviceId: 200006, factoryId: 2, modelId: 3, createTime: '2026-08-19 13:30:00' },
]

// 计价币种
export const currencyOptions = [
  { label: '印尼盾-IDR', value: 'IDR' },
  { label: '人民币-CNY', value: 'CNY' },
  { label: '美元-USD', value: 'USD' },
]

// 电话区号
export const countryCodeOptions = ['+62', '+86', '+60', '+65', '+63', '+852']

// 换电模式
export const swapModeOptions = [{ label: '租电模式', value: 'rental' }]

// 运营地区：国家/省/市 三级联动（mock）
export const regionOptions = [
  {
    name: '印度尼西亚',
    code: 'ID',
    children: [
      {
        name: '雅加达首都特区',
        code: 'ID-JK',
        children: [
          { name: '雅加达', code: 'ID-JK-01' },
          { name: '德博', code: 'ID-JK-02' },
        ],
      },
      {
        name: '东爪哇省',
        code: 'ID-JI',
        children: [
          { name: '泗水', code: 'ID-JI-01' },
          { name: '玛琅', code: 'ID-JI-02' },
        ],
      },
    ],
  },
  {
    name: '中国',
    code: 'CN',
    children: [
      {
        name: '广东省',
        code: 'CN-GD',
        children: [
          { name: '深圳市', code: 'CN-GD-03' },
          { name: '广州市', code: 'CN-GD-01' },
        ],
      },
      {
        name: '福建省',
        code: 'CN-FJ',
        children: [{ name: '厦门市', code: 'CN-FJ-04' }],
      },
    ],
  },
]

// 获取地区路径的名称数组
export const getRegionNames = (codes) => {
  if (!Array.isArray(codes) || !codes.length) return []
  const names = []
  let level = regionOptions
  for (const code of codes) {
    const hit = level?.find((item) => item.code === code)
    if (!hit) break
    names.push(hit.name)
    level = hit.children
  }
  return names
}

// 加盟商列表（mock）
export const franchiseList = [
  {
    id: 1,
    fullName: '小哈换电',
    shortName: '小哈换电',
    contactName: '张小玉',
    contactPhoneCode: '+86',
    contactPhone: '1357189362',
    currency: 'IDR',
    region: ['ID', 'ID-JK', 'ID-JK-01'],
    swapMode: 'rental',
    account: 'test1233',
    adminName: '测试',
    phonePrefix: '+86',
    phone: '1357189362',
    email: '359878734@qq.com',
    remark: '',
    cabinetCount: 0,
    batteryCount: 0,
    status: 1,
    createTime: '2023-06-02 11:46:33',
  },
  {
    id: 2,
    fullName: '水多多换电',
    shortName: '水多多',
    contactName: '李经理',
    contactPhoneCode: '+86',
    contactPhone: '13800138000',
    currency: 'IDR',
    region: ['ID', 'ID-JK', 'ID-JK-02'],
    swapMode: 'rental',
    account: 'shuiduoduo',
    adminName: '李经理',
    phonePrefix: '+86',
    phone: '13800138000',
    email: 'shuiduoduo@example.com',
    remark: '',
    cabinetCount: 0,
    batteryCount: 0,
    status: 1,
    createTime: '2023-05-29 11:18:42',
  },
  {
    id: 3,
    fullName: '金顺云换电',
    shortName: '金顺云',
    contactName: '王主管',
    contactPhoneCode: '+86',
    contactPhone: '13900139000',
    currency: 'IDR',
    region: ['ID', 'ID-JI', 'ID-JI-01'],
    swapMode: 'rental',
    account: 'jinshunyun',
    adminName: '王主管',
    phonePrefix: '+86',
    phone: '13900139000',
    email: 'jinshunyun@example.com',
    remark: '',
    cabinetCount: 0,
    batteryCount: 0,
    status: 1,
    createTime: '2023-05-29 11:15:34',
  },
  {
    id: 4,
    fullName: '海之光',
    shortName: '海之光',
    contactName: '赵经理',
    contactPhoneCode: '+86',
    contactPhone: '13700137000',
    currency: 'IDR',
    region: ['ID', 'ID-JI', 'ID-JI-02'],
    swapMode: 'rental',
    account: 'haizhiguang',
    adminName: '赵经理',
    phonePrefix: '+86',
    phone: '13700137000',
    email: 'haizhiguang@example.com',
    remark: '',
    cabinetCount: 0,
    batteryCount: 0,
    status: 1,
    createTime: '2023-05-29 11:13:16',
  },
  {
    id: 5,
    fullName: '默认加盟商',
    shortName: '默认加盟商',
    contactName: '系统管理员',
    contactPhoneCode: '+86',
    contactPhone: '13600136000',
    currency: 'IDR',
    region: ['ID', 'ID-JK', 'ID-JK-01'],
    swapMode: 'rental',
    account: 'default',
    adminName: '系统管理员',
    phonePrefix: '+86',
    phone: '13600136000',
    email: 'default@example.com',
    remark: '',
    cabinetCount: 347,
    batteryCount: 347,
    status: 1,
    createTime: '2022-04-18 09:43:51',
  },
]

// 加盟商已分配换电柜（加盟商详情-换电柜管理，franchiseId 对应加盟商 id）
export const franchiseCabinetList = [
  {
    id: 1,
    franchiseId: 1,
    name: '拓荒换电柜',
    modelId: 1,
    code: 'HDG-2026-0001',
    deviceId: 100001,
    allocateTime: '2026-09-02 14:46:52',
  },
  {
    id: 2,
    franchiseId: 1,
    name: '拓荒换电柜',
    modelId: 2,
    code: 'HDG-2026-0002',
    deviceId: 100002,
    allocateTime: '2026-09-02 14:46:52',
  },
  {
    id: 3,
    franchiseId: 5,
    name: '智租换电柜',
    modelId: 3,
    code: 'HDG-2026-0003',
    deviceId: 100003,
    allocateTime: '2026-08-20 09:12:30',
  },
]

// 加盟商已分配电池（加盟商详情-电池管理，franchiseId 对应加盟商 id）
export const franchiseBatteryList = [
  {
    id: 1,
    franchiseId: 1,
    factoryId: 1,
    code: 'BAT-2026-0001',
    deviceId: 200001,
    modelId: 1,
    allocateTime: '2026-09-02 14:46:52',
  },
  {
    id: 2,
    franchiseId: 1,
    factoryId: 2,
    code: 'BAT-2026-0002',
    deviceId: 200002,
    modelId: 2,
    allocateTime: '2026-09-02 14:46:52',
  },
  {
    id: 3,
    franchiseId: 5,
    factoryId: 1,
    code: 'BAT-2026-0003',
    deviceId: 200003,
    modelId: 3,
    allocateTime: '2026-08-20 09:12:30',
  },
]
