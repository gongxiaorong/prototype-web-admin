import { reactive } from 'vue'

// 默认门店订单配置（状态流转 + 续租 + 用车人，D18）
export const defaultStoreConfig = {
  statusFlow: {
    // 时租方案（单位：分钟）
    hourly: {
      preEndMinutes: 10,
      overdueMinutes: 0,
      autoLockVehicle: true,
      autoLockBattery: true,
    },
    // 其它方案：天租、周租、月租（单位：天）
    other: {
      preEndDays: 1,
      overdueDays: 0,
      autoLockVehicle: true,
      autoLockBattery: true,
    },
    // 以租代购：状态流转（到期前提醒 → 逾期累计次数转违约锁单）+ 账期自动扣款
    rentToOwn: {
      hourly: {
        preEndMinutes: 10, // 到期前 N 分钟，自动变更为「即将到期」
      },
      other: {
        preEndDays: 1, // 到期前 N 天，自动变更为「即将到期」
      },
      // 违约锁单：由逾期次数触发（而非已到期）
      breach: {
        overdueTimes: 1, // 逾期 N 次后转「违约锁单」
        autoLockVehicle: true,
        autoLockBattery: true,
      },
      // 账期自动扣款
      deduct: {
        hourlyMinutes: 10, // 时租：到期前 N 分钟自动扣款
        otherDays: 0, // 其它方案：到期前 N 天自动扣款
        failThreshold: 10, // 连续扣款失败 N 次后转「逾期」
      },
    },
  },
  requireRealName: false, // 是否必须上传用车人信息（开启后 C 端下单必须选择用车人）
  renew: {
    enabled: true, // 订单续租总开关
    allowManual: true, // 允许手动续租（用户申请 / 客服代客）
    allowStatuses: ['CREATED', 'READY', 'IN_USE', 'TO_RETURN', 'OVERDUE', 'BREACH'], // 手动续租：订单未结束即可续租
    allowAutoHourly: true, // 允许时租方案自动续租（opt-in，仅为功能能力开关）
    allowAutoOther: true, // 允许其它方案（天租、周租、月租）自动续租
    autoRenewAdvanceDays: 0, // 自动续租：非时租方案到期前 N 天触发
    autoRenewAdvanceMinutes: 10, // 自动续租：时租方案到期前 N 分钟触发
    autoRenewOrderTypes: ['VEHICLE', 'BATTERY', 'PACKAGE'], // 自动续租适用订单类型
    failThreshold: 10, // 连续扣款失败次数上限
  },
  // 分期配置（以租代购）：期数 N 由方案级「总期数」负责；账期流转见 statusFlow.rentToOwn
  installment: {
    allowSelfBuyout: true, // 是否允许用户自助买断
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
export const installmentConfig = reactive({ ...defaultStoreConfig.installment })

// 加载指定门店配置到共享 reactive
export const loadStoreConfig = (storeId) => {
  const c = storeConfigMap[storeId]
  if (!c) return
  Object.assign(statusFlowConfig, {
    hourly: { ...c.statusFlow.hourly },
    other: { ...c.statusFlow.other },
    rentToOwn: {
      hourly: { ...defaultStoreConfig.statusFlow.rentToOwn.hourly, ...(c.statusFlow.rentToOwn?.hourly || {}) },
      other: { ...defaultStoreConfig.statusFlow.rentToOwn.other, ...(c.statusFlow.rentToOwn?.other || {}) },
      breach: {
        ...defaultStoreConfig.statusFlow.rentToOwn.breach,
        ...(c.statusFlow.rentToOwn?.breach || {}),
      },
      deduct: {
        ...defaultStoreConfig.statusFlow.rentToOwn.deduct,
        ...(c.statusFlow.rentToOwn?.deduct || {}),
      },
    },
  })
  Object.assign(realNameConfig, { requireRealName: c.requireRealName })
  Object.assign(renewConfig, {
    enabled: c.renew.enabled,
    allowManual: c.renew.allowManual,
    allowStatuses: [...c.renew.allowStatuses],
    allowAutoHourly: c.renew.allowAutoHourly,
    allowAutoOther: c.renew.allowAutoOther,
    autoRenewAdvanceDays: c.renew.autoRenewAdvanceDays,
    autoRenewAdvanceMinutes: c.renew.autoRenewAdvanceMinutes,
    autoRenewOrderTypes: [...c.renew.autoRenewOrderTypes],
    failThreshold: c.renew.failThreshold,
  })
  Object.assign(installmentConfig, {
    ...defaultStoreConfig.installment,
    ...(c.installment || {}),
  })
}

// 保存共享配置回指定门店
export const saveStoreConfig = (storeId) => {
  storeConfigMap[storeId] = {
    statusFlow: {
      hourly: { ...statusFlowConfig.hourly },
      other: { ...statusFlowConfig.other },
      rentToOwn: {
        hourly: { ...statusFlowConfig.rentToOwn.hourly },
        other: { ...statusFlowConfig.rentToOwn.other },
        breach: { ...statusFlowConfig.rentToOwn.breach },
        deduct: { ...statusFlowConfig.rentToOwn.deduct },
      },
    },
    requireRealName: realNameConfig.requireRealName,
    renew: {
      enabled: renewConfig.enabled,
      allowManual: renewConfig.allowManual,
      allowStatuses: [...renewConfig.allowStatuses],
      allowAutoHourly: renewConfig.allowAutoHourly,
      allowAutoOther: renewConfig.allowAutoOther,
      autoRenewAdvanceDays: renewConfig.autoRenewAdvanceDays,
      autoRenewAdvanceMinutes: renewConfig.autoRenewAdvanceMinutes,
      autoRenewOrderTypes: [...renewConfig.autoRenewOrderTypes],
      failThreshold: renewConfig.failThreshold,
    },
    installment: { ...installmentConfig },
  }
}

// 下单用车人校验（C 端提交订单时调用）
// 开启「必须上传用车人信息」且本次下单未选择用车人时，返回 ok:false 阻止提交
export const validateOrderRealName = (realNameSelected) => {
  if (realNameConfig.requireRealName && !realNameSelected) {
    return { ok: false, message: '请先选择用车人' }
  }
  return { ok: true }
}
