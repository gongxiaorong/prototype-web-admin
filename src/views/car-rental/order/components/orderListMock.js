/**
 * 订单列表 / 详情共用的 mock 数据
 *
 * 覆盖规则：
 * - 两种业务（lease / rentToOwn）× 各自全部订单状态 × 三种商品构成（车辆 / 电池 / 车辆+电池），每个组合 1 条
 * - 同一状态下三条订单分别使用 2C2P / 线下（OFFLINE）/ 钱包（WALLET），保证每种状态、每种商品构成都覆盖三种渠道
 * - 以租代购账期由 attachMockInstallmentBills 统一生成（主订单为第 1 期），再按订单状态调整
 */
import dayjs from '@/utils/dayjs'
import { attachMockInstallmentBills } from '../../utils/orderLifecycle.js'

const fmt = 'YYYY-MM-DD HH:mm:ss'
const shopNames = ['旗舰店', '体验店', '直营店']
const productTypes = ['vehicle', 'battery', 'package']
// 三种支付渠道：同一状态的 3 条订单轮转分配，使每种状态 / 每种产品类型都覆盖全部渠道
const payChannels = ['2C2P', 'OFFLINE', 'WALLET']

// 租赁 / 以租代购的全量状态（顺序即列表默认排序）
const leaseStatuses = [
  'CREATED',
  'READY',
  'IN_USE',
  'TO_RETURN',
  'OVERDUE',
  'BREACH',
  'COMPLETED',
  'CANCELLED',
]
const rtoStatuses = [
  'CREATED',
  'READY',
  'IN_USE',
  'OVERDUE',
  'BREACH',
  'BUYOUT',
  'COMPLETED',
  'CANCELLED',
]

const photo = (label) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="160"><rect width="100%" height="100%" fill="#eef0f3"/><text x="50%" y="50%" font-size="13" fill="#8c8c8c" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`,
  )

const accounts = [
  'dewi_lestari',
  'siti_rahayu',
  'agus_pratama',
  'rahma_oktaviani',
  'nadia_putri',
  'fajar_nugroho',
]

// 产品基础信息：金额、型号、设备编号
const productSeed = {
  vehicle: (n) => {
    const models = ['YD-E-Bike Lite', 'YD-E-Bike Pro', 'YD-E-Bike Max']
    const names = ['标准骑行商品', '轻享骑行商品', '长租骑行商品']
    return {
      orderNoPrefix: 'YD',
      productName: names[n % names.length],
      vehicleModel: models[n % models.length],
      // 模拟商品适用多车型：待绑定(seq=21) 2 款
      carModelList: n === 21 ? [models[0], models[1]] : undefined,
      vin: `LVFAC2AG5J30${String(10000 + n)}`,
      batteryModel: '',
      batteryNo: '',
      packageName: '',
      rentFee: 150000 + (n % 3) * 20000,
      deposit: 300000,
    }
  },
  battery: (n) => {
    const models = ['YD-BAT-001', 'YD-BAT-002', 'YD-BAT-003']
    const model = models[n % models.length]
    const names = ['换电畅享商品', '电池租用商品']
    return {
      orderNoPrefix: 'BAT',
      productName: names[n % names.length],
      vehicleModel: '',
      vin: '',
      batteryModel: model,
      batteryNo: `BAT-80${String(100 + n)}`,
      packageName: '',
      rentFee: 18000 + (n % 3) * 2000,
      deposit: 100000,
    }
  },
  package: (n) => {
    const names = ['标准骑行商品', '长租尊享商品', '周末畅骑商品']
    const name = names[n % names.length]
    return {
      orderNoPrefix: 'PKG',
      productName: name,
      vehicleModel: ['YD-E-Bike Lite', 'YD-E-Bike Pro'][n % 2],
      // 模拟商品适用多车型 / 多电池型号：待绑定(seq=23) 车型 3 款、电池 2 款
      carModelList:
        n === 23 ? ['YD-E-Bike Lite', 'YD-E-Bike Pro', 'YD-E-Bike Max'] : undefined,
      batteryModelList: n === 23 ? ['YD-BAT-001', 'YD-BAT-002'] : undefined,
      vin: `LVFAC2AG5J30${String(20000 + n)}`,
      batteryModel: ['YD-BAT-001', 'YD-BAT-002'][n % 2],
      batteryNo: `BAT-90${String(100 + n)}`,
      packageName: name,
      rentFee: 100000 + (n % 3) * 15000,
      deposit: 90000,
    }
  },
}

// 租赁方案：租赁支持时租 / 日租 / 周租 / 月租；以租代购不支持时租
const leaseRentTypes = ['hourly', 'daily', 'weekly', 'monthly']
const rtoRentTypes = ['daily', 'weekly', 'monthly']

// 付款日快照：下单时从定价方案带入（相对期初的天数，0 = 期初当天）
const rtoPayDayOffsets = { daily: 0, weekly: 3, monthly: 10 }
// 尾款快照：不并入任何一期应缴，仅在应收总额与买断价中体现
const rtoFinalPayments = { daily: 100000, weekly: 150000, monthly: 400000 }

// 按订单状态构造续租单（仅租赁）：已支付续租 + 待支付续租，覆盖手动 / 自动
const buildRenewals = (record, status, n) => {
  if (!['IN_USE', 'TO_RETURN', 'OVERDUE', 'BREACH'].includes(status)) return []
  const base = dayjs(record.rentEnd)
  return [
    {
      subOrderNo: `${record.orderNo}-R1`,
      renewType: 'MANUAL',
      rentType: record.rentType,
      rentCount: record.rentCount,
      newRentStart: base.format(fmt),
      newRentEnd: base.add(3, 'day').format(fmt),
      renewRentFee: record.rentFee,
      subPayStatus: status === 'BREACH' ? '待支付' : '已支付',
      payChannel: record.payChannel,
    },
    {
      subOrderNo: `${record.orderNo}-R2`,
      renewType: 'AUTO',
      rentType: record.rentType,
      rentCount: record.rentCount,
      newRentStart: base.add(3, 'day').format(fmt),
      newRentEnd: base.add(6, 'day').format(fmt),
      renewRentFee: record.rentFee,
      subPayStatus: n % 2 === 0 ? '待支付' : '已支付',
      // 自动续租由系统按期扣款，支付渠道默认钱包
      payChannel: 'WALLET',
    },
  ]
}

// 按订单状态调整以租代购账期（第 1 期为主订单）
const adjustBills = (record, status) => {
  const bills = record.installmentBills || []
  bills.forEach((bill) => {
    // 账期按期从钱包扣款：支付渠道默认钱包，不跟随订单渠道
    bill.payChannel = 'WALLET'
    bill.payStatus = '待支付'
    bill.overdueStatus = '正常'
    bill.overdueDays = 0
    bill.payTime = '-'
    bill.cancelled = false
  })
  const payFirst = (count) => {
    bills.filter((b) => b.periodNo <= count + 1).forEach((b) => {
      b.payStatus = '已支付'
      b.payTime = b.dueDate
    })
  }
  if (status === 'IN_USE') payFirst(2)
  if (status === 'OVERDUE') {
    payFirst(2)
    const bill = bills.find((b) => b.periodNo === 4)
    if (bill) {
      bill.overdueStatus = '逾期'
      bill.overdueDays = 6
    }
  }
  if (status === 'BREACH') {
    payFirst(1)
    const bill = bills.find((b) => b.periodNo === 3)
    if (bill) {
      bill.overdueStatus = '逾期'
      bill.overdueDays = 21
    }
  }
  if (status === 'BUYOUT') {
    // 买断 = 一次性付清剩余款项：剩余账期全部转为已支付（不作废、不逾期）
    payFirst(3)
    bills.forEach((b) => {
      b.cancelled = false
      b.payStatus = '已支付'
      b.overdueStatus = '正常'
      b.overdueDays = 0
      b.payTime = b.dueDate
    })
  }
  if (status === 'COMPLETED') {
    // 以租代购的「已终止」：剩余未付账期作废，支付状态置为已取消
    payFirst(2)
    bills.filter((b) => b.periodNo > 3).forEach((b) => {
      b.cancelled = true
      b.payStatus = '已取消'
      b.overdueStatus = '正常'
      b.overdueDays = 0
      b.payTime = '-'
    })
  }
}

// 以租代购按订单状态将时间线锚定到当前时间，保证「租期 / 付款日 / 逾期天数 / 状态」自洽
const anchorRtoTimeline = (record, status) => {
  const bills = record.installmentBills || []
  if (!bills.length) return
  const step = Math.max(1, dayjs(bills[0].endTime).diff(dayjs(bills[0].startTime), 'day'))
  const offset = Number(record.payDayOffset) || 0
  const today = dayjs().startOf('day')
  const mainPaid = record.payStatus === 'PAID'
  const firstUnpaidBill = bills.find((b) => b.payStatus !== '已支付' && !b.cancelled)
  // 首个未支付期次（首期由订单自身承载）
  const unpaidNo = !mainPaid ? 1 : firstUnpaidBill ? firstUnpaidBill.periodNo : record.totalPeriods + 1
  const activeBills = bills.filter((b) => !b.cancelled)
  const lastNo = activeBills.length ? activeBills[activeBills.length - 1].periodNo : 1

  let targetStart
  if (status === 'CREATED') {
    targetStart = today.add(1, 'day')
  } else if (status === 'READY') {
    targetStart = today.subtract(1, 'day')
  } else if (status === 'IN_USE') {
    // 下一期待支付期 3 天后到期
    targetStart = today.add(3, 'day').subtract((unpaidNo - 1) * step + offset, 'day')
  } else if (status === 'OVERDUE') {
    // 首个未支付期已逾期 6 天
    targetStart = today.subtract(6, 'day').subtract((unpaidNo - 1) * step + offset, 'day')
  } else if (status === 'BREACH') {
    // 首个未支付期已逾期 21 天
    targetStart = today.subtract(21, 'day').subtract((unpaidNo - 1) * step + offset, 'day')
  } else if (status === 'CANCELLED') {
    targetStart = today.subtract(2, 'day')
  } else {
    // 已完成 / 已终止：最后一个有效账期止于昨天
    targetStart = today.subtract(1, 'day').subtract(lastNo * step, 'day')
  }

  const delta = targetStart.diff(dayjs(record.rentStart), 'day')
  if (delta) {
    record.rentStart = dayjs(record.rentStart).add(delta, 'day').format(fmt)
    record.rentEnd = dayjs(record.rentEnd).add(delta, 'day').format(fmt)
    bills.forEach((b) => {
      b.startTime = dayjs(b.startTime).add(delta, 'day').format(fmt)
      b.endTime = dayjs(b.endTime).add(delta, 'day').format(fmt)
      b.dueDate = dayjs(b.startTime).add(offset, 'day').format(fmt)
      if (b.payStatus === '已支付') b.payTime = b.dueDate
    })
  }
  // 创建时间跟随期初前 1 天，首期支付时间跟随付款日
  record.createTime = dayjs(record.rentStart).subtract(1, 'day').format(fmt)
  if (mainPaid) record.payTime = dayjs(record.rentStart).add(offset, 'day').format(fmt)
  if (['COMPLETED', 'BUYOUT'].includes(status)) {
    // 买断时间 / 终止时间 = 最后一个有效账期结束时间
    const lastEnd = activeBills.length ? activeBills[activeBills.length - 1].endTime : record.rentEnd
    record.completeTime = lastEnd
  }
  if (status === 'CANCELLED') {
    record.cancelTime = dayjs(record.rentStart).add(2, 'hour').format(fmt)
  }
}

const buildRecord = ({ mode, status, productType, seq, payChannel }) => {
  const seed = productSeed[productType](seq)
  const rentTypes = mode === 'rentToOwn' ? rtoRentTypes : leaseRentTypes
  const rentType = rentTypes[seq % rentTypes.length]
  const created = dayjs('2026-06-01 09:00:00').add(seq, 'day')
  const rentStart = created.add(1, 'hour')
  const rentEnd =
    rentType === 'hourly'
      ? rentStart.add(3, 'hour')
      : rentStart.add(rentType === 'weekly' ? 7 : rentType === 'daily' ? 3 : 30, 'day')
  const paid = !['CREATED', 'CANCELLED'].includes(status)
  const orderNo = `${seed.orderNoPrefix}${mode === 'rentToOwn' ? 'R' : ''}2026${String(60000 + seq)}`

  const record = {
    orderNo,
    businessMode: mode,
    productType,
    productName: seed.productName,
    vehicleModel: seed.vehicleModel,
    carModelList: seed.carModelList,
    vin: seed.vin,
    batteryModel: seed.batteryModel,
    batteryModelList: seed.batteryModelList,
    batteryNo: seed.batteryNo,
    packageName: seed.packageName,
    account: accounts[seq % accounts.length],
    phone: `0812${String(34000000 + seq * 137)}`,
    email: `${accounts[seq % accounts.length]}@example.com`,
    shopName: shopNames[seq % shopNames.length],
    storeName: shopNames[seq % shopNames.length],
    rentType,
    rentCount: (seq % 3) + 1,
    rentStart: rentStart.format(fmt),
    rentEnd: rentEnd.format(fmt),
    createTime: created.format(fmt),
    orderStatus: status,
    rentFee: seed.rentFee,
    deposit: seed.deposit,
    periodRent: seed.rentFee,
    totalPeriods: mode === 'rentToOwn' ? 12 : null,
    payDayOffset: mode === 'rentToOwn' ? (rtoPayDayOffsets[rentType] ?? 0) : null,
    finalPayment: mode === 'rentToOwn' ? (rtoFinalPayments[rentType] ?? 0) : null,
    payChannel,
    payStatus: paid ? 'PAID' : 'UNPAID',
    payTime: paid ? rentStart.format(fmt) : '-',
    completeTime: ['COMPLETED', 'BUYOUT'].includes(status)
      ? rentEnd.add(1, 'day').format(fmt)
      : '-',
    cancelTime: status === 'CANCELLED' ? created.add(2, 'hour').format(fmt) : '-',
    autoRenew: false,
    renewSubOrders: [],
    installmentBills: [],
    priceChanges: [],
    paySplitAudits: [],
    refundRecords: [],
    supplementaryDocs: [],
    paymentSplit: paid
      ? {
          rentSplit: [{ method: payChannel, amount: seed.rentFee }],
          depositSplit: [{ method: payChannel, amount: seed.deposit }],
        }
      : null,
    payItems: paid
      ? [
          {
            payItemNo: `PAY${orderNo}`,
            paySource: payChannel,
            amount: seed.rentFee + seed.deposit,
            channelTradeNo: `${payChannel}${orderNo}`,
            payTime: rentStart.format(fmt),
            operator: payChannel === 'OFFLINE' ? 'op_admin' : '-',
          },
          // 静态呼应：命中的营销活动以「优惠抵扣」明细行呈现，remark 写活动名（仅原型演示，不做动态写入/金额叠加）
          ...(seq % 3 === 0
            ? [
                {
                  payItemNo: `DISC${orderNo}`,
                  paySource: 'PROMOTION',
                  amount: -20,
                  channelTradeNo: '-',
                  payTime: rentStart.format(fmt),
                  operator: 'system',
                  remark: '满100减20通用券',
                },
              ]
            : []),
        ]
      : [],
    realNameInfo: {
      name: accounts[seq % accounts.length].replace('_', ' '),
      idNo: `3171011990030${String(100 + seq).slice(-3)}012`,
      driverNo: `1311011990030${String(100 + seq).slice(-3)}518`,
      idPhotos: [{ id: `id-${orderNo}`, time: created.format(fmt), url: photo('身份证照片') }],
      driverPhotos: [
        { id: `dl-${orderNo}`, time: created.format(fmt), url: photo('驾驶证照片') },
      ],
    },
  }

  // 未绑定资产的订单不携带车架号 / 电池编号
  if (['CREATED', 'READY', 'CANCELLED'].includes(status)) {
    record.vin = ''
    record.batteryNo = ''
  }

  if (mode === 'lease') {
    record.renewSubOrders = buildRenewals(record, status, seq)
  } else {
    attachMockInstallmentBills(record, 12)
    adjustBills(record, status)
    anchorRtoTimeline(record, status)
    // 第 2..N 期由绑定车辆 / 电池触发创建：未绑定（已创建 / 待绑定 / 已取消）时只有首期
    if (['CREATED', 'READY', 'CANCELLED'].includes(status)) {
      record.installmentBills = []
    }
    // 尾款：独立应收项，买断 / 终止时随订单结清
    record.finalPaymentStatus = '待支付'
    record.finalPaymentPayTime = '-'
    record.finalPaymentRefundRecords = []
    record.finalPaymentPriceChanges = []
    if (status === 'BUYOUT') {
      // 买断价已含尾款 → 尾款随买断结清
      record.finalPaymentStatus = '已支付'
      record.finalPaymentPayTime = record.completeTime
    } else if (status === 'COMPLETED') {
      // 终止分期：未付尾款作废，状态置为已取消
      record.finalPaymentStatus = '已取消'
      record.finalPaymentPayTime = '-'
    }
    // 原型演示：为指定订单模拟一笔首付（仅已创建订单有）
    if (orderNo === 'YDR202660011') {
      record.downPayment = 200000
      record.downPaymentComposition = 'fixed'
      record.downPaymentItems = []
    }
  }
  return record
}

const buildList = (mode, statuses) => {
  const list = []
  statuses.forEach((status, statusIndex) => {
    productTypes.forEach((productType, typeIndex) => {
      const seq = (statusIndex + 1) * 10 + typeIndex + 1
      // 渠道按「状态 + 产品类型」错位轮转：同状态三条覆盖三渠道，同产品类型跨状态也覆盖三渠道
      const payChannel = payChannels[(statusIndex + typeIndex) % payChannels.length]
      list.push(buildRecord({ mode, status, productType, seq, payChannel }))
    })
  })
  return list
}

export const orderListMock = [
  ...buildList('lease', leaseStatuses),
  ...buildList('rentToOwn', rtoStatuses),
]
