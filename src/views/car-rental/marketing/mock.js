// 营销活动模块共享 mock 数据（运营平台）
// 状态：DRAFT / ACTIVE / PAUSED / ENDED；玩法：FIRST_ORDER / INVITE / COUPON / FLASH
// 使用范围 Scope：商品（构成：车型 vehicle / 电池 battery / 车辆+电池 package）+ 门店 store
import { ref } from 'vue'

export const productTypeOptions = [
  { label: '车型', value: 'vehicle' },
  { label: '电池', value: 'battery' },
  { label: '商品', value: 'package' },
]

export const vehicleOptions = [
  { label: '电动两轮-标准版', value: 'V001' },
  { label: '电动两轮-高配版', value: 'V002' },
  { label: '电动三轮-货运版', value: 'V003' },
]

export const batteryOptions = [
  { label: 'YD-BAT-001', value: 'B001' },
  { label: 'YD-BAT-002', value: 'B002' },
  { label: 'YD-BAT-003', value: 'B003' },
]

export const packageOptions = [
  { label: '标准商品', value: 'P001' },
  { label: '高配商品', value: 'P002' },
]

export const storeOptions = [
  { label: '雅迪总店', value: 'S001' },
  { label: '雅迪代理商A', value: 'S002' },
  { label: '雅迪门店B', value: 'S003' },
]

// 优惠券可叠加的其它优惠类型（不含优惠券自身）
export const stackableTypeOptions = [
  { label: '新客首单优惠', value: 'FIRST_ORDER' },
  { label: '邀请有礼', value: 'INVITE' },
  { label: '限时折扣', value: 'FLASH' },
]

// 可传入单个类型或类型数组，返回所有选中类型的产品选项
export const getProductOptions = (types) => {
  const list = Array.isArray(types) ? types : types ? [types] : []
  return list.flatMap((type) => productLabelMap[type] || [])
}

const productLabelMap = {
  vehicle: vehicleOptions,
  battery: batteryOptions,
  package: packageOptions,
}

const storeLabelMap = storeOptions

// 使用范围显示文本：产品（按类型取标签）/ 门店
export const formatScope = (scope) => {
  if (!scope) return '-'
  const parts = []
  const types = Array.isArray(scope.productType)
    ? scope.productType
    : scope.productType
      ? [scope.productType]
      : []
  for (const type of types) {
    const labels = productLabelMap[type]
      ?.filter((o) => scope.productIds?.includes(o.value))
      .map((o) => o.label)
    if (labels?.length) {
      const typeLabel = productTypeOptions.find((t) => t.value === type)?.label || ''
      parts.push(`${typeLabel}: ${labels.join('、')}`)
    }
  }
  if (scope.storeIds?.length) {
    const labels = scope.storeIds
      .map((id) => storeLabelMap.find((o) => o.value === id)?.label)
      .filter(Boolean)
    if (labels.length) parts.push(`门店: ${labels.join('、')}`)
  }
  return parts.join('；') || '-'
}

// 新客首单优惠
export const firstOrderCampaigns = ref([
  {
    id: 'FO001',
    name: '新客首单立减30',
    status: 'ACTIVE',
    discountType: 'AMOUNT',
    discountValue: 30,
    threshold: 99,
    scope: { productType: ['package'], productIds: ['P001'], storeIds: ['S001', 'S002'] },
    dateRange: '2026-11-01 ~ 2026-12-31',
    userCount: 5680,
    useCount: 4523,
    orderCount: 4523,
    discountAmount: 135690,
    createTime: '2026-10-28 10:00:00',
  },
  {
    id: 'FO002',
    name: '首单租车9折',
    status: 'DRAFT',
    discountType: 'DISCOUNT',
    discountValue: 9,
    threshold: 50,
    scope: { productType: ['vehicle'], productIds: ['V001', 'V002'], storeIds: ['S001'] },
    dateRange: '2026-12-01 ~ 2027-01-31',
    userCount: 0,
    useCount: 0,
    orderCount: 0,
    discountAmount: 0,
    createTime: '2026-11-10 09:30:00',
  },
  {
    id: 'FO003',
    name: '新客电池商品首单8.8折',
    status: 'PAUSED',
    discountType: 'DISCOUNT',
    discountValue: 8.8,
    threshold: 100,
    scope: { productType: ['battery'], productIds: ['B001', 'B002'], storeIds: ['S003'] },
    dateRange: '2026-10-01 ~ 2026-11-30',
    userCount: 2100,
    useCount: 1760,
    orderCount: 1760,
    discountAmount: 52800,
    createTime: '2026-09-28 14:20:00',
  },
])

// 邀请有礼
export const inviteCampaigns = ref([
  {
    id: 'IV001',
    name: '邀请好友各得20元',
    status: 'ACTIVE',
    inviterReward: 'BALANCE',
    inviterRewardValue: 20,
    inviteeReward: 'BALANCE',
    inviteeRewardValue: 20,
    trigger: 'FIRST_ORDER',
    maxInvites: 0,
    scope: { productType: ['package'], productIds: ['P001', 'P002'], storeIds: ['S001', 'S002', 'S003'] },
    dateRange: '2026-11-01 ~ 2026-12-31',
    userCount: 8920,
    useCount: 5680,
    orderCount: 5680,
    discountAmount: 227200,
    createTime: '2026-10-30 11:00:00',
  },
  {
    id: 'IV002',
    name: '老带新送优惠券',
    status: 'ENDED',
    inviterReward: 'COUPON',
    inviterRewardValue: 30,
    inviteeReward: 'COUPON',
    inviteeRewardValue: 30,
    trigger: 'REGISTER',
    maxInvites: 5,
    scope: { productType: ['vehicle'], productIds: ['V001'], storeIds: ['S002'] },
    dateRange: '2026-09-01 ~ 2026-10-31',
    userCount: 3560,
    useCount: 2890,
    orderCount: 2890,
    discountAmount: 86700,
    createTime: '2026-08-28 16:40:00',
  },
])

// 邀请记录（静态呼应，与活动页无动态写入）
export const inviteRecords = ref([
  { id: 'IR001', campaignId: 'IV001', inviter: 'U100001', invitee: 'U100238', inviteTime: '2026-11-02 10:12:00', triggerStatus: '已首单', rewardStatus: '已发放', rewardAmount: 20 },
  { id: 'IR002', campaignId: 'IV001', inviter: 'U100001', invitee: 'U100265', inviteTime: '2026-11-03 15:30:00', triggerStatus: '已注册', rewardStatus: '待发放', rewardAmount: 20 },
  { id: 'IR003', campaignId: 'IV001', inviter: 'U100045', invitee: 'U100301', inviteTime: '2026-11-05 09:05:00', triggerStatus: '已首单', rewardStatus: '已发放', rewardAmount: 20 },
  { id: 'IR004', campaignId: 'IV002', inviter: 'U100078', invitee: 'U100356', inviteTime: '2026-09-18 20:22:00', triggerStatus: '已首单', rewardStatus: '已发放', rewardAmount: 30 },
])

// 优惠券
export const couponCampaigns = ref([
  {
    id: 'CP001',
    name: '满100减20通用券',
    status: 'ACTIVE',
    couponType: 'AMOUNT',
    faceValue: 20,
    threshold: 100,
    totalCount: 5000,
    claimedCount: 3820,
    usedCount: 2560,
    perUserLimit: 2,
    stackableWith: [],
    scope: { productType: ['package'], productIds: ['P001', 'P002'], storeIds: ['S001', 'S002', 'S003'] },
    dateRange: '2026-11-01 ~ 2026-11-30',
    userCount: 3820,
    useCount: 2560,
    orderCount: 2560,
    discountAmount: 51200,
    createTime: '2026-10-25 10:00:00',
  },
  {
    id: 'CP002',
    name: '租车8.5折扣券',
    status: 'ACTIVE',
    couponType: 'DISCOUNT',
    faceValue: 8.5,
    threshold: 50,
    totalCount: 3000,
    claimedCount: 1980,
    usedCount: 1240,
    perUserLimit: 1,
    stackableWith: ['FIRST_ORDER', 'FLASH'],
    scope: { productType: ['vehicle'], productIds: ['V001', 'V002'], storeIds: ['S001'] },
    dateRange: '2026-11-10 ~ 2026-12-10',
    userCount: 1980,
    useCount: 1240,
    orderCount: 1240,
    discountAmount: 37200,
    createTime: '2026-11-05 13:20:00',
  },
  {
    id: 'CP003',
    name: '电池换新满200减50',
    status: 'DRAFT',
    couponType: 'AMOUNT',
    faceValue: 50,
    threshold: 200,
    totalCount: 2000,
    claimedCount: 0,
    usedCount: 0,
    perUserLimit: 1,
    stackableWith: ['INVITE'],
    scope: { productType: ['battery'], productIds: ['B001', 'B002', 'B003'], storeIds: ['S003'] },
    dateRange: '2026-12-01 ~ 2026-12-31',
    userCount: 0,
    useCount: 0,
    orderCount: 0,
    discountAmount: 0,
    createTime: '2026-11-12 09:00:00',
  },
])

// 券码记录（静态呼应）
export const couponCodes = ref([
  { id: 'CC001', campaignId: 'CP001', code: 'MAN100-20-A1B2', status: 'USED', holder: 'U100112', relatedOrderNo: 'YD20261102001', useTime: '2026-11-02 11:20:00' },
  { id: 'CC002', campaignId: 'CP001', code: 'MAN100-20-C3D4', status: 'CLAIMED', holder: 'U100156', relatedOrderNo: '-', useTime: '-' },
  { id: 'CC003', campaignId: 'CP002', code: 'DIS85-E5F6', status: 'USED', holder: 'U100203', relatedOrderNo: 'YD20261106018', useTime: '2026-11-06 16:40:00' },
  { id: 'CC004', campaignId: 'CP003', code: 'MAN200-50-G7H8', status: 'UNCLAIMED', holder: '-', relatedOrderNo: '-', useTime: '-' },
])

// 限时折扣
export const flashCampaigns = ref([
  {
    id: 'FL001',
    name: '双11整车7折',
    status: 'ACTIVE',
    discountValue: 7,
    quota: 500,
    usedQuota: 386,
    scope: { productType: ['vehicle'], productIds: ['V001', 'V002', 'V003'], storeIds: ['S001', 'S002', 'S003'] },
    dateRange: '2026-11-01 ~ 2026-11-15',
    userCount: 386,
    useCount: 386,
    orderCount: 386,
    discountAmount: 115800,
    createTime: '2026-10-20 10:00:00',
  },
  {
    id: 'FL002',
    name: '周末电池8折',
    status: 'PAUSED',
    discountValue: 8,
    quota: 300,
    usedQuota: 142,
    scope: { productType: ['battery'], productIds: ['B001', 'B002'], storeIds: ['S001'] },
    dateRange: '2026-11-01 ~ 2026-12-31',
    userCount: 142,
    useCount: 142,
    orderCount: 142,
    discountAmount: 28400,
    createTime: '2026-10-28 15:10:00',
  },
  {
    id: 'FL003',
    name: '新商品上架9折',
    status: 'DRAFT',
    discountValue: 9,
    quota: 1000,
    usedQuota: 0,
    scope: { productType: ['package'], productIds: ['P002'], storeIds: ['S002'] },
    dateRange: '2026-12-15 ~ 2027-01-15',
    userCount: 0,
    useCount: 0,
    orderCount: 0,
    discountAmount: 0,
    createTime: '2026-11-14 11:30:00',
  },
])

// 所有玩法汇总（总览看板用）
export const allCampaigns = () => [
  ...firstOrderCampaigns.value.map((x) => ({ ...x, type: 'FIRST_ORDER' })),
  ...inviteCampaigns.value.map((x) => ({ ...x, type: 'INVITE' })),
  ...couponCampaigns.value.map((x) => ({ ...x, type: 'COUPON' })),
  ...flashCampaigns.value.map((x) => ({ ...x, type: 'FLASH' })),
]
