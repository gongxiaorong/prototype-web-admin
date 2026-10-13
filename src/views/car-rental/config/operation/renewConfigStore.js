import { reactive } from 'vue'

// 默认门店订单配置（状态流转 + 续租 + 实名，D18）
export const defaultStoreConfig = {
  statusFlow: { preEndDays: 1, overdueDays: 1, autoLockVehicle: false, autoLockBattery: false },
  requireRealName: false, // 是否必须上传实名信息（开启后 C 端下单必须选择实名信息）
  renew: {
    enabled: true, // 订单续租总开关
    allowManual: true, // 允许手动续租（用户申请 / 客服代客）
    allowStatuses: ['IN_USE', 'TO_RETURN'], // 手动续租：允许续租的订单状态
    allowAuto: false, // 允许自动续租（opt-in，仅为功能能力开关）
    autoRenewAdvanceDays: 1, // 自动续租：非时租订单到期前 N 天触发
    autoRenewAdvanceMinutes: 15, // 自动续租：时租订单到期前 N 分钟触发
    autoRenewOrderTypes: ['VEHICLE', 'BATTERY', 'PACKAGE'], // 自动续租适用订单类型
    failThreshold: 3, // 连续扣款失败 N 次后关闭订单自动续租
  },
}

// 各门店配置（原型：内存保存，区分各门店规则）
export const storeConfigMap = {
  1: JSON.parse(JSON.stringify(defaultStoreConfig)),
}

// 共享的当前生效配置（门店配置页与订单详情页共用，作为单一数据源）
export const statusFlowConfig = reactive({ ...defaultStoreConfig.statusFlow })
export const realNameConfig = reactive({ requireRealName: defaultStoreConfig.requireRealName })
export const renewConfig = reactive({ ...defaultStoreConfig.renew })

// 加载指定门店配置到共享 reactive
export const loadStoreConfig = (storeId) => {
  const c = storeConfigMap[storeId]
  if (!c) return
  Object.assign(statusFlowConfig, c.statusFlow)
  Object.assign(realNameConfig, { requireRealName: c.requireRealName })
  Object.assign(renewConfig, {
    enabled: c.renew.enabled,
    allowManual: c.renew.allowManual,
    allowStatuses: [...c.renew.allowStatuses],
    allowAuto: c.renew.allowAuto,
    autoRenewAdvanceDays: c.renew.autoRenewAdvanceDays,
    autoRenewAdvanceMinutes: c.renew.autoRenewAdvanceMinutes,
    autoRenewOrderTypes: [...c.renew.autoRenewOrderTypes],
    failThreshold: c.renew.failThreshold,
  })
}

// 保存共享配置回指定门店
export const saveStoreConfig = (storeId) => {
  storeConfigMap[storeId] = {
    statusFlow: { ...statusFlowConfig },
    requireRealName: realNameConfig.requireRealName,
    renew: {
      enabled: renewConfig.enabled,
      allowManual: renewConfig.allowManual,
      allowStatuses: [...renewConfig.allowStatuses],
      allowAuto: renewConfig.allowAuto,
      autoRenewAdvanceDays: renewConfig.autoRenewAdvanceDays,
      autoRenewAdvanceMinutes: renewConfig.autoRenewAdvanceMinutes,
      autoRenewOrderTypes: [...renewConfig.autoRenewOrderTypes],
      failThreshold: renewConfig.failThreshold,
    },
  }
}

// 下单实名校验（C 端提交订单时调用）
// 开启「必须上传实名信息」且本次下单未选择实名信息时，返回 ok:false 阻止提交
export const validateOrderRealName = (realNameSelected) => {
  if (realNameConfig.requireRealName && !realNameSelected) {
    return { ok: false, message: '请先选择实名信息' }
  }
  return { ok: true }
}
