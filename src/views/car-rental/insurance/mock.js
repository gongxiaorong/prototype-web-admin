/**
 * 车辆保险模块 mock 数据
 *
 * 保险记录字段与《钧保电动车投保接口文档（企业版）V1.1》保持一致（snake_case）；
 * 车辆 / 门店 / 订单沿用现有原型字段（camelCase），通过映射组装。
 */
import dayjs from '@/utils/dayjs'
import {
  getInsuranceAcceptStatusText,
  getInsurancePolicyStatusText,
} from '@/utils/utils'

// 车型价格表（服务端按车型匹配，用于计算车辆价格 / 电池价格 / 总保费）
export const insurancePriceTable = [
  {
    vehicle_model: '电动两轮-标准版',
    vehicle_price: 17505400,
    battery_price: 8294600,
    total_premium: 25800000,
  },
  {
    vehicle_model: '电动两轮-高配版',
    vehicle_price: 21000000,
    battery_price: 9000000,
    total_premium: 30000000,
  },
]

// 车辆基础数据（与运营端车辆列表口径一致，可直接发起投保）
export const insuranceVehicles = [
  {
    id: 1,
    shopId: '1',
    shopName: '雅迪总店',
    modelName: '电动两轮-标准版',
    vin: 'L12345678901234567',
    plateNo: 'B 1234 XYZ',
    color: '极光绿',
    motorNo: 'DJ-2026-0001',
    orderNo: 'YD202660001',
    personName: 'Dewi Lestari',
  },
  {
    id: 2,
    shopId: '2',
    shopName: '雅迪代理商A',
    modelName: '电动两轮-高配版',
    vin: 'L98765432109876543',
    plateNo: 'B 5678 ABC',
    color: '曜石黑',
    motorNo: 'DJ-2026-0002',
    orderNo: 'YD202660002',
    personName: 'Siti Rahayu',
  },
  {
    id: 3,
    shopId: '3',
    shopName: '雅迪门店B',
    modelName: '电动两轮-标准版',
    vin: 'L55556666777788889',
    plateNo: 'D 9012 XYZ',
    color: '曜石黑',
    motorNo: 'DJ-2026-0003',
    orderNo: 'YD202660003',
    personName: 'Agus Pratama',
  },
  {
    id: 4,
    shopId: '1',
    shopName: '雅迪总店',
    modelName: '电动两轮-标准版',
    vin: 'L11112222333344445',
    plateNo: 'B 3456 GHI',
    color: '珍珠白',
    motorNo: 'DJ-2026-0004B',
    orderNo: 'YD202660004',
    personName: 'Rahma Oktaviani',
  },
  {
    id: 5,
    shopId: '2',
    shopName: '雅迪代理商A',
    modelName: '电动两轮-高配版',
    vin: 'L66667777888899990',
    plateNo: 'B 7899 XYZ',
    color: '极光绿',
    motorNo: 'DJ-2026-0005',
    orderNo: 'YD202660005',
    personName: 'Reza Syauhari',
  },
  {
    id: 6,
    shopId: '1',
    shopName: '雅迪总店',
    modelName: '电动两轮-标准版',
    vin: 'L22223333444455556',
    plateNo: 'B 2468 MNO',
    color: '珍珠白',
    motorNo: 'DJ-2026-0006',
    orderNo: 'YD202660006',
    personName: 'Fajar Nugroho',
  },
  {
    id: 7,
    shopId: '3',
    shopName: '雅迪门店B',
    modelName: '电动两轮-高配版',
    vin: 'L33334444555566667',
    plateNo: 'D 1357 PQR',
    color: '珍珠白',
    motorNo: 'DJ-2026-0007',
    orderNo: 'YD202660007',
    personName: 'Dewi Lestari',
  },
  {
    id: 8,
    shopId: '2',
    shopName: '雅迪代理商A',
    modelName: '电动两轮-标准版',
    vin: 'L44445555666677778',
    plateNo: 'B 8642 STU',
    color: '曜石黑',
    motorNo: 'DJ-2026-0008A',
    orderNo: 'YD202660008',
    personName: 'Siti Rahayu',
  },
  {
    id: 9,
    shopId: '1',
    shopName: '雅迪总店',
    modelName: '电动两轮-标准版',
    vin: 'L55556666777788880',
    plateNo: 'B 9753 VWX',
    color: '珍珠白',
    motorNo: 'DJ-2026-0009',
    orderNo: 'YD202660009',
    personName: 'Agus Pratama',
  },
  {
    // 车型未配置价格：用于演示 3010 车型价格未配置
    id: 10,
    shopId: '1',
    shopName: '雅迪总店',
    modelName: 'Top车型',
    vin: 'L99990000111122223',
    plateNo: 'B 9999 TOP',
    color: '珍珠白',
    motorNo: 'DJ-2026-0010',
    orderNo: 'YD202660010',
    personName: 'Rahma Oktaviani',
  },
  {
    // 未投保且车型已配置价格：用于演示正常投保流程
    id: 11,
    shopId: '3',
    shopName: '雅迪门店B',
    modelName: '电动两轮-标准版',
    vin: 'L77778888999900001',
    plateNo: 'D 2468 YZA',
    color: '星空灰',
    motorNo: 'DJ-2026-0011',
    orderNo: 'YD202660011',
    personName: 'Fajar Nugroho',
  },
]

const vehicleByVin = (vin) => insuranceVehicles.find((item) => item.vin === vin)

const buildRecord = (
  vehicle,
  {
    apply_no,
    request_id,
    status,
    policy_no = '',
    policy_status = null,
    insured = null,
    start_date = '',
    end_date = '',
    apply_time,
    update_time,
    purchase_year = 2024,
    person_name,
    license_no,
    color,
    engine_no,
    endorsements = [],
  },
) => {
  const price = insurancePriceTable.find((item) => item.vehicle_model === vehicle.modelName)
  return {
    apply_no,
    merchant_order_no: vehicle.orderNo,
    request_id,
    store_id: vehicle.shopId,
    currency: 'IDR',
    vehicle_type: 2,
    vehicle_model: vehicle.modelName,
    color: color ?? vehicle.color,
    engine_no: engine_no ?? vehicle.motorNo,
    chassis_no: vehicle.vin,
    license_no: license_no ?? vehicle.plateNo,
    purchase_year,
    person_name: person_name ?? vehicle.personName,
    status,
    status_desc: getInsuranceAcceptStatusText(status),
    policy_no,
    policy_status,
    policy_status_desc: policy_status ? getInsurancePolicyStatusText(policy_status) : '',
    insured,
    start_date,
    end_date,
    apply_time,
    update_time,
    vehicle_price: price?.vehicle_price ?? null,
    battery_price: price?.battery_price ?? null,
    total_premium: price?.total_premium ?? null,
    endorsements,
  }
}

// 车辆保险记录（按车架号唯一，列表展示每辆车最近一次投保记录）
export const insuranceRecords = [
  // 1: 待归并（无保单信息），含一条更新记录（颜色）
  buildRecord(vehicleByVin('L12345678901234567'), {
    apply_no: 'EB20261201100001123',
    request_id: 'REQ202612010001',
    status: 1,
    apply_time: '2026-12-01 10:00:01',
    update_time: '2026-12-01 10:00:01',
    color: '极光绿',
    endorsements: [
      {
        endorse_no: 'EN20261202100000456',
        old_person_name: null,
        new_person_name: null,
        old_license_no: null,
        new_license_no: null,
        old_color: '珍珠白',
        new_color: '极光绿',
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-12-02',
      },
    ],
  }),
  // 2: 已归并 + 保单待整理，含一条更新记录（承租人 + 购买年份）
  buildRecord(vehicleByVin('L98765432109876543'), {
    apply_no: 'EB20261202091520456',
    request_id: 'REQ202612020002',
    status: 2,
    policy_no: 'POL20260001',
    policy_status: 1,
    apply_time: '2026-12-02 09:15:20',
    update_time: '2026-12-03 08:00:00',
    person_name: 'Siti Rahayu',
    purchase_year: 2024,
    endorsements: [
      {
        endorse_no: 'EN20261203150000789',
        old_person_name: 'Rina Kartika',
        new_person_name: 'Siti Rahayu',
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: 2023,
        new_purchase_year: 2024,
        endorse_time: '2026-12-03',
      },
    ],
  }),
  // 3: 已归并 + 保单待发送，含两条更新记录（换人、车牌+颜色）
  buildRecord(vehicleByVin('L55556666777788889'), {
    apply_no: 'EB20261203112010789',
    request_id: 'REQ202612030003',
    status: 2,
    policy_no: 'POL20260002',
    policy_status: 2,
    apply_time: '2026-12-03 11:20:10',
    update_time: '2026-12-04 09:30:00',
    person_name: 'Budi Santoso',
    license_no: 'D 9012 XYZ',
    color: '曜石黑',
    endorsements: [
      {
        endorse_no: 'EN20261205093000111',
        old_person_name: 'Agus Pratama',
        new_person_name: 'Budi Santoso',
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-12-05',
      },
      {
        endorse_no: 'EN20261209110000222',
        old_person_name: null,
        new_person_name: null,
        old_license_no: 'D 9012 DEF',
        new_license_no: 'D 9012 XYZ',
        old_color: '星空灰',
        new_color: '曜石黑',
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-12-09',
      },
    ],
  }),
  // 4: 已归并 + 已发送待承保，含一条更新记录（电机编号 + 购买年份）
  buildRecord(vehicleByVin('L11112222333344445'), {
    apply_no: 'EB20261204140530321',
    request_id: 'REQ202612040004',
    status: 2,
    policy_no: 'POL20260003',
    policy_status: 3,
    apply_time: '2026-12-04 14:05:30',
    update_time: '2026-12-05 10:00:00',
    engine_no: 'DJ-2026-0004B',
    purchase_year: 2025,
    endorsements: [
      {
        endorse_no: 'EN20261206110000333',
        old_person_name: null,
        new_person_name: null,
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: 'DJ-2026-0004',
        engine_no: 'DJ-2026-0004B',
        old_purchase_year: null,
        new_purchase_year: 2025,
        endorse_time: '2026-12-06',
      },
    ],
  }),
  // 5: 已归并 + 已承保（在保），含两条更新记录（换人、车牌+颜色）
  buildRecord(vehicleByVin('L66667777888899990'), {
    apply_no: 'EB20261205094012654',
    request_id: 'REQ202612050005',
    status: 2,
    policy_no: 'POL20260004',
    policy_status: 4,
    insured: 1,
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    apply_time: '2026-12-05 09:40:12',
    update_time: '2026-12-10 16:20:00',
    person_name: 'Reza Syauhari',
    license_no: 'B 7899 XYZ',
    color: '极光绿',
    endorsements: [
      {
        endorse_no: 'EN20260615110000123',
        old_person_name: 'Nadia Putri',
        new_person_name: 'Reza Syauhari',
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-06-15',
      },
      {
        endorse_no: 'EN20260920140000456',
        old_person_name: null,
        new_person_name: null,
        old_license_no: 'B 7890 JKL',
        new_license_no: 'B 7899 XYZ',
        old_color: '曜石黑',
        new_color: '极光绿',
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-09-20',
      },
    ],
  }),
  // 6: 已归并 + 已承保（不在保），含一条更新记录（颜色 + 购买年份）
  buildRecord(vehicleByVin('L22223333444455556'), {
    apply_no: 'EB20251220101010987',
    request_id: 'REQ202512200006',
    status: 2,
    policy_no: 'POL20250005',
    policy_status: 4,
    insured: 0,
    start_date: '2025-01-01',
    end_date: '2025-12-31',
    apply_time: '2025-12-20 10:10:10',
    update_time: '2026-01-05 09:00:00',
    color: '珍珠白',
    purchase_year: 2023,
    endorsements: [
      {
        endorse_no: 'EN20260110100000444',
        old_person_name: null,
        new_person_name: null,
        old_license_no: null,
        new_license_no: null,
        old_color: '星空灰',
        new_color: '珍珠白',
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: 2022,
        new_purchase_year: 2023,
        endorse_time: '2026-01-10',
      },
    ],
  }),
  // 7: 已归并 + 已拒保，含一条更新记录（换人）
  buildRecord(vehicleByVin('L33334444555566667'), {
    apply_no: 'EB20261206153000456',
    request_id: 'REQ202612060007',
    status: 2,
    policy_status: 5,
    apply_time: '2026-12-06 15:30:00',
    update_time: '2026-12-08 11:00:00',
    person_name: 'Siti Rahayu',
    endorsements: [
      {
        endorse_no: 'EN20261207100000555',
        old_person_name: 'Dewi Lestari',
        new_person_name: 'Siti Rahayu',
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-12-07',
      },
    ],
  }),
  // 8: 已归并 + 已终止，含两条更新记录（电机编号、购买年份）
  buildRecord(vehicleByVin('L44445555666677778'), {
    apply_no: 'EB20250601090000789',
    request_id: 'REQ202506010008',
    status: 2,
    policy_no: 'POL20250006',
    policy_status: 6,
    insured: 0,
    start_date: '2025-01-01',
    end_date: '2025-12-31',
    apply_time: '2025-06-01 09:00:00',
    update_time: '2026-03-10 10:00:00',
    engine_no: 'DJ-2026-0008A',
    purchase_year: 2024,
    endorsements: [
      {
        endorse_no: 'EN20260710100000789',
        old_person_name: null,
        new_person_name: null,
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: 'DJ-2026-0008',
        engine_no: 'DJ-2026-0008A',
        old_purchase_year: null,
        new_purchase_year: null,
        endorse_time: '2026-07-10',
      },
      {
        endorse_no: 'EN20261105150000321',
        old_person_name: null,
        new_person_name: null,
        old_license_no: null,
        new_license_no: null,
        old_color: null,
        new_color: null,
        old_engine_no: null,
        engine_no: null,
        old_purchase_year: 2023,
        new_purchase_year: 2024,
        endorse_time: '2026-11-05',
      },
    ],
  }),
  // 9: 已作废
  buildRecord(vehicleByVin('L55556666777788880'), {
    apply_no: 'EB20261207083000654',
    request_id: 'REQ202612070009',
    status: 3,
    apply_time: '2026-12-07 08:30:00',
    update_time: '2026-12-08 08:30:00',
  }),
]

export const getVehicleByChassisNo = (chassisNo) =>
  insuranceVehicles.find((item) => item.vin === chassisNo)

export const getInsuranceRecordByChassisNo = (chassisNo) =>
  insuranceRecords.find((item) => item.chassis_no === chassisNo)

// 可投保车辆：尚未有投保记录的车辆
export const getUninsuredVehicles = () => {
  const insuredSet = new Set(insuranceRecords.map((item) => item.chassis_no))
  return insuranceVehicles.filter((item) => !insuredSet.has(item.vin))
}

const pad3 = () => String(Math.floor(100 + Math.random() * 900))
const nowStamp = () => dayjs().format('YYYYMMDDHHmmss')

const isValidPurchaseYear = (year) => {
  const currentYear = dayjs().year()
  return Number.isInteger(year) && year >= 1900 && year <= currentYear + 1
}

const nowDateTime = () => dayjs().format('YYYY-MM-DD HH:mm:ss')

const createEmptyEndorsement = () => ({
  endorse_no: `EN${nowStamp()}${pad3()}`,
  old_person_name: null,
  new_person_name: null,
  old_license_no: null,
  new_license_no: null,
  old_color: null,
  new_color: null,
  old_engine_no: null,
  engine_no: null,
  old_purchase_year: null,
  new_purchase_year: null,
  endorse_time: dayjs().format('YYYY-MM-DD'),
})

// 发起投保（模拟 4.1 接口）
export const createInsuranceApplication = (payload) => {
  const vehicle = getVehicleByChassisNo(payload.chassis_no)
  if (!vehicle || !vehicle.orderNo) {
    return { code: '1006', message: '业务参数校验失败' }
  }
  const price = insurancePriceTable.find((item) => item.vehicle_model === vehicle.modelName)
  if (!price) {
    return { code: '3010', message: '车型价格未配置' }
  }
  if (payload.purchase_year !== null && payload.purchase_year !== undefined) {
    if (!isValidPurchaseYear(Number(payload.purchase_year))) {
      return { code: '1006', message: '业务参数校验失败' }
    }
  }
  const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
  const record = {
    apply_no: `EB${nowStamp()}${pad3()}`,
    merchant_order_no: vehicle.orderNo,
    request_id: `REQ${nowStamp()}${pad3()}`,
    store_id: vehicle.shopId,
    currency: 'IDR',
    vehicle_type: 2,
    vehicle_model: vehicle.modelName,
    color: payload.color || vehicle.color || '',
    engine_no: payload.engine_no || vehicle.motorNo || '',
    chassis_no: vehicle.vin,
    license_no: payload.license_no || vehicle.plateNo || '',
    purchase_year:
      payload.purchase_year === null || payload.purchase_year === undefined
        ? null
        : Number(payload.purchase_year),
    person_name: payload.person_name || vehicle.personName || '',
    status: 1,
    status_desc: getInsuranceAcceptStatusText(1),
    policy_no: '',
    policy_status: null,
    policy_status_desc: '',
    insured: null,
    start_date: '',
    end_date: '',
    apply_time: now,
    update_time: now,
    vehicle_price: price.vehicle_price,
    battery_price: price.battery_price,
    total_premium: price.total_premium,
    endorsements: [],
  }
  insuranceRecords.push(record)
  return { code: '0000', message: '成功', data: record }
}

// 发起批改（模拟 4.2 接口）
export const createEndorsement = (chassisNo, payload) => {
  const record = getInsuranceRecordByChassisNo(chassisNo)
  if (!record) {
    return { code: '3007', message: '该车辆不存在投保记录' }
  }
  if (payload.purchase_year !== undefined && !isValidPurchaseYear(payload.purchase_year)) {
    return { code: '1006', message: '业务参数校验失败' }
  }

  const endorsement = createEmptyEndorsement()

  if (payload.person_name !== undefined && payload.person_name !== record.person_name) {
    endorsement.old_person_name = record.person_name
    endorsement.new_person_name = payload.person_name
    record.person_name = payload.person_name
  }
  if (payload.license_no !== undefined && payload.license_no !== record.license_no) {
    endorsement.old_license_no = record.license_no
    endorsement.new_license_no = payload.license_no
    record.license_no = payload.license_no
    const vehicle = getVehicleByChassisNo(chassisNo)
    if (vehicle) vehicle.plateNo = payload.license_no
  }
  if (payload.color !== undefined && payload.color !== record.color) {
    endorsement.old_color = record.color
    endorsement.new_color = payload.color
    record.color = payload.color
    const vehicle = getVehicleByChassisNo(chassisNo)
    if (vehicle) vehicle.color = payload.color
  }
  if (payload.engine_no !== undefined && payload.engine_no !== record.engine_no) {
    endorsement.old_engine_no = record.engine_no
    endorsement.engine_no = payload.engine_no
    record.engine_no = payload.engine_no
    const vehicle = getVehicleByChassisNo(chassisNo)
    if (vehicle) vehicle.motorNo = payload.engine_no
  }
  if (payload.purchase_year !== undefined && payload.purchase_year !== record.purchase_year) {
    endorsement.old_purchase_year = record.purchase_year
    endorsement.new_purchase_year = payload.purchase_year
    record.purchase_year = payload.purchase_year
  }

  const changed =
    endorsement.new_person_name !== null ||
    endorsement.new_license_no !== null ||
    endorsement.new_color !== null ||
    endorsement.engine_no !== null ||
    endorsement.new_purchase_year !== null
  if (!changed) {
    return { code: '1006', message: '业务参数校验失败' }
  }

  record.endorsements.push(endorsement)
  record.update_time = nowDateTime()
  return { code: '0000', message: '成功', data: endorsement }
}

// 车辆编辑后同步投保侧（车牌号 / 颜色 / 电机编号），已有投保记录时生成更新记录
export const syncVehicleToInsurance = (vehicle) => {
  if (!vehicle?.vin) return { updated: false }
  const vehicleMock = getVehicleByChassisNo(vehicle.vin)
  if (vehicleMock) {
    if (vehicle.plateNo !== undefined) vehicleMock.plateNo = vehicle.plateNo
    if (vehicle.color !== undefined) vehicleMock.color = vehicle.color
    if (vehicle.motorNo !== undefined) vehicleMock.motorNo = vehicle.motorNo
  }
  const record = getInsuranceRecordByChassisNo(vehicle.vin)
  if (!record) return { updated: false }

  const endorsement = createEmptyEndorsement()
  let changed = false
  if (vehicle.plateNo !== undefined && vehicle.plateNo !== record.license_no) {
    endorsement.old_license_no = record.license_no
    endorsement.new_license_no = vehicle.plateNo
    record.license_no = vehicle.plateNo
    changed = true
  }
  if (vehicle.color !== undefined && vehicle.color !== record.color) {
    endorsement.old_color = record.color
    endorsement.new_color = vehicle.color
    record.color = vehicle.color
    changed = true
  }
  if (vehicle.motorNo !== undefined && vehicle.motorNo !== record.engine_no) {
    endorsement.old_engine_no = record.engine_no
    endorsement.engine_no = vehicle.motorNo
    record.engine_no = vehicle.motorNo
    changed = true
  }
  if (!changed) return { updated: false }
  record.endorsements.push(endorsement)
  record.update_time = nowDateTime()
  return { updated: true, data: endorsement }
}

// 投保更新后同步回车辆档案（车牌号 / 颜色 / 电机编号）
export const syncVehicleFromInsurance = (vehicle) => {
  if (!vehicle?.vin) return vehicle
  const source = getVehicleByChassisNo(vehicle.vin)
  if (!source) return vehicle
  vehicle.plateNo = source.plateNo
  vehicle.color = source.color
  vehicle.motorNo = source.motorNo
  return vehicle
}
