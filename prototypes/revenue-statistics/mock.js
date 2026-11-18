/**
 * 营收统计 mock 数据与聚合查询
 *
 * 与 Vue 工程 src/views/car-rental/statistics/revenue/mock.js 逐行对齐：
 * 同一种子、同一生成逻辑、同一聚合口径，保证原型与工程页面数值完全一致。
 * 后端接口实现后，api.js 切换真实接口即可删除本文件。
 *
 * 口径约定（PRD §3）：
 * - 营收只算租金，押金单独统计（押金净额 = 押金实收 - 押金退款）
 * - 按资金发生时间归集：支付计入实收、退款计入退款
 * - 支付单数 = 区间内支付事件数（同一订单同一时点的租金 + 押金合并为 1 单），非业务订单数
 * - 数据覆盖 2024-01-01 至今，使用固定随机种子，保证每次刷新数值一致
 */
(function (global) {
  'use strict'

  // 展示选项与文案映射（接真实接口后需与主数据对齐）
  var STORE_OPTIONS = ['旗舰店', '体验店', '直营店']
  var PRODUCT_TYPE_OPTIONS = [
    { label: '车辆', value: 'vehicle' },
    { label: '电池', value: 'battery' },
    { label: '套餐', value: 'package' }
  ]
  var BUSINESS_TYPE_OPTIONS = [
    { label: '租赁', value: 'lease' },
    { label: '以租代购', value: 'rentToOwn' }
  ]
  var DIMENSION_OPTIONS = [
    { label: '门店', value: 'store' },
    { label: '产品类型', value: 'product' },
    { label: '支付渠道', value: 'channel' },
    { label: '业务类型', value: 'business' }
  ]
  var CHANNEL_LABELS = { '2C2P': '2C2P', WALLET: '钱包', OFFLINE: '线下支付' }
  var PRODUCT_TYPE_LABELS = {}
  PRODUCT_TYPE_OPTIONS.forEach(function (item) { PRODUCT_TYPE_LABELS[item.value] = item.label })
  var BUSINESS_TYPE_LABELS = {}
  BUSINESS_TYPE_OPTIONS.forEach(function (item) { BUSINESS_TYPE_LABELS[item.value] = item.label })

  // 订单号前缀
  var ORDER_PREFIX = { vehicle: 'YD', battery: 'BAT', package: 'PKG' }

  // 租金基准（印尼盾）
  var RENT_BASE = { vehicle: 150000, battery: 20000, package: 100000 }
  // 押金标准（印尼盾）
  var DEPOSIT_AMOUNT = { vehicle: 300000, battery: 100000, package: 90000 }

  // 固定种子随机数，保证 mock 数据稳定
  var mulberry32 = function (seed) {
    return function () {
      seed |= 0
      seed = (seed + 0x6d2b79f5) | 0
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  // 按权重取值：items = [[value, weight], ...]
  var pick = function (random, items) {
    var total = items.reduce(function (sum, pair) { return sum + pair[1] }, 0)
    var hit = random() * total
    for (var i = 0; i < items.length; i++) {
      hit -= items[i][1]
      if (hit <= 0) return items[i][0]
    }
    return items[items.length - 1][0]
  }

  var roundTo = function (value, step) {
    step = step || 1000
    return Math.round(value / step) * step
  }

  // 生成资金流水：每笔支付 / 退款都是一条独立事件
  var buildEvents = function () {
    var random = mulberry32(20261117)
    var events = []
    var now = dayjs()
    var start = dayjs('2024-01-01').startOf('day')
    var days = now.startOf('day').diff(start, 'day') + 1
    var seq = 0

    // subType：MAIN 主订单首期 / RENEWAL 续租单 / INSTALLMENT 以租代购期单
    var pushEvent = function (order, time, direction, amountType, amount, subType, subSeq, pool) {
      subType = subType || 'MAIN'
      subSeq = subSeq || 0
      pool = pool || ''
      if (time.valueOf() > now.valueOf() || amount <= 0) return
      events.push({
        orderNo: order.orderNo,
        subType: subType,
        subSeq: subSeq,
        pool: pool,
        time: time.valueOf(),
        storeName: order.storeName,
        productType: order.productType,
        businessType: order.businessType,
        channel: order.channel,
        direction: direction,
        amountType: amountType,
        amount: amount
      })
    }

    for (var dayIndex = 0; dayIndex < days; dayIndex++) {
      var day = start.add(dayIndex, 'day')
      var count = 6 + Math.floor(random() * 9)
      for (var i = 0; i < count; i++) {
        var productType = pick(random, [['vehicle', 45], ['battery', 30], ['package', 25]])
        var businessType = pick(random, [['lease', 72], ['rentToOwn', 28]])
        var storeName = pick(random, [['旗舰店', 40], ['体验店', 35], ['直营店', 25]])
        var channel = pick(random, [['2C2P', 45], ['WALLET', 30], ['OFFLINE', 25]])
        // 钱包双池：充值余额 / 赠送余额（约 30% 的钱包扣款来自赠送池）
        var walletPool = channel === 'WALLET' ? (random() < 0.3 ? 'GIFT' : 'CASH') : ''
        var rentAmount = roundTo(RENT_BASE[productType] * (0.7 + random() * 0.9))
        var depositAmount = DEPOSIT_AMOUNT[productType]
        var hasDeposit = random() < 0.85

        var payTime = day
          .hour(8 + Math.floor(random() * 12))
          .minute(Math.floor(random() * 60))
          .second(0)
        var order = {
          orderNo:
            ORDER_PREFIX[productType] +
            day.format('YYYYMMDD') +
            String(++seq).padStart(5, '0'),
          storeName: storeName,
          productType: productType,
          businessType: businessType,
          channel: channel
        }

        pushEvent(order, payTime, 'PAY', 'RENT', rentAmount, 'MAIN', 0, walletPool)
        if (hasDeposit) pushEvent(order, payTime, 'PAY', 'DEPOSIT', depositAmount, 'MAIN', 0, walletPool)

        // 租金退款：约 6% 的订单发生部分或全部退款
        if (random() < 0.06) {
          var refundTime = payTime.add(1 + Math.floor(random() * 20), 'day')
          pushEvent(order, refundTime, 'REFUND', 'RENT', roundTo(rentAmount * (0.3 + random() * 0.7)))
        }

        // 押金退还：约 65% 的已收押金订单在 7~45 天后原路退回
        if (hasDeposit && random() < 0.65) {
          var depositRefundTime = payTime.add(7 + Math.floor(random() * 39), 'day')
          pushEvent(order, depositRefundTime, 'REFUND', 'DEPOSIT', depositAmount)
        }

        // 续租单：仅租赁业务，约 18% 的主订单在 15~60 天后发生 1~2 次续租支付
        if (businessType === 'lease' && random() < 0.18) {
          var renewCount = 1 + Math.floor(random() * 2)
          var renewTime = payTime
          for (var r = 1; r <= renewCount; r++) {
            renewTime = renewTime.add(15 + Math.floor(random() * 16), 'day')
            pushEvent(order, renewTime, 'PAY', 'RENT', roundTo(rentAmount * (0.6 + random() * 0.5)), 'RENEWAL', r, walletPool)
          }
        }

        // 以租代购期单：首期即主订单，后续期单每 30 天扣一期
        if (businessType === 'rentToOwn') {
          var periodCount = 6 + Math.floor(random() * 7)
          var periodTime = payTime
          for (var p = 2; p <= periodCount; p++) {
            periodTime = periodTime.add(30, 'day')
            pushEvent(order, periodTime, 'PAY', 'RENT', rentAmount, 'INSTALLMENT', p, walletPool)
          }
        }
      }
    }

    return events
  }

  var cachedEvents = null
  var getEvents = function () {
    if (!cachedEvents) cachedEvents = buildEvents()
    return cachedEvents
  }

  var emptySummary = function () {
    return {
      rentReceived: 0,
      rentRefund: 0,
      rentNet: 0,
      giftDeduct: 0,
      rentReal: 0,
      depositReceived: 0,
      depositRefund: 0,
      depositNet: 0,
      depositGiftDeduct: 0,
      depositReal: 0,
      paymentCount: 0,
      renewalCount: 0,
      installmentCount: 0
    }
  }

  // 支付单数：同一订单同一时点的一次扣款（租金 + 押金合并）算 1 单
  var paymentKey = function (event) {
    return event.orderNo + '|' + event.subType + '|' + event.subSeq + '|' + event.time
  }

  var summarize = function (list) {
    var summary = emptySummary()
    var payments = {}
    var renewals = {}
    var installments = {}
    list.forEach(function (event) {
      if (event.direction === 'PAY') {
        if (event.amountType === 'RENT') summary.rentReceived += event.amount
        else summary.depositReceived += event.amount
        var key = paymentKey(event)
        payments[key] = 1
        if (event.subType === 'RENEWAL') renewals[key] = 1
        else if (event.subType === 'INSTALLMENT') installments[key] = 1
      } else if (event.amountType === 'RENT') {
        summary.rentRefund += event.amount
      } else {
        summary.depositRefund += event.amount
      }
      // 钱包赠送池：以赠送余额支付的租金 / 押金分别计入对应赠送抵扣（口径 C10）
      if (event.direction === 'PAY' && event.pool === 'GIFT') {
        if (event.amountType === 'RENT') summary.giftDeduct += event.amount
        else summary.depositGiftDeduct += event.amount
      }
    })
    summary.rentNet = summary.rentReceived - summary.rentRefund
    summary.rentReal = summary.rentNet - summary.giftDeduct
    summary.depositNet = summary.depositReceived - summary.depositRefund
    summary.depositReal = summary.depositNet - summary.depositGiftDeduct
    summary.paymentCount = Object.keys(payments).length
    summary.renewalCount = Object.keys(renewals).length
    summary.installmentCount = Object.keys(installments).length
    return summary
  }

  var groupBy = function (list, keyOf, labelOf) {
    labelOf =
      labelOf ||
      function (key) {
        return key
      }
    var map = {}
    list.forEach(function (event) {
      var key = keyOf(event)
      if (!map[key]) {
        map[key] = {
          name: labelOf(key),
          rentReceived: 0,
          rentRefund: 0,
          rentNet: 0,
          giftDeduct: 0,
          depositReceived: 0,
          depositRefund: 0,
          depositNet: 0,
          depositGiftDeduct: 0,
          paymentCount: 0,
          renewalCount: 0,
          installmentCount: 0,
          payments: {},
          renewals: {},
          installments: {}
        }
      }
      var row = map[key]
      if (event.direction === 'PAY') {
        if (event.amountType === 'RENT') row.rentReceived += event.amount
        else row.depositReceived += event.amount
        var payKey = paymentKey(event)
        row.payments[payKey] = 1
        if (event.subType === 'RENEWAL') row.renewals[payKey] = 1
        else if (event.subType === 'INSTALLMENT') row.installments[payKey] = 1
      } else if (event.amountType === 'RENT') {
        row.rentRefund += event.amount
      } else {
        row.depositRefund += event.amount
      }
      // 钱包赠送池：以赠送余额支付的租金 / 押金分别计入对应赠送抵扣（口径 C10）
      if (event.direction === 'PAY' && event.pool === 'GIFT') {
        if (event.amountType === 'RENT') row.giftDeduct += event.amount
        else row.depositGiftDeduct += event.amount
      }
    })

    return Object.keys(map)
      .map(function (key) {
        var row = map[key]
        return {
          name: row.name,
          rentReceived: row.rentReceived,
          rentRefund: row.rentRefund,
          rentNet: row.rentReceived - row.rentRefund,
          giftDeduct: row.giftDeduct,
          rentReal: row.rentReceived - row.rentRefund - row.giftDeduct,
          depositReceived: row.depositReceived,
          depositRefund: row.depositRefund,
          depositNet: row.depositReceived - row.depositRefund,
          depositGiftDeduct: row.depositGiftDeduct,
          depositReal:
            row.depositReceived - row.depositRefund - row.depositGiftDeduct,
          paymentCount: Object.keys(row.payments).length,
          renewalCount: Object.keys(row.renewals).length,
          installmentCount: Object.keys(row.installments).length
        }
      })
      .sort(function (a, b) { return b.rentReceived - a.rentReceived })
  }

  var buildBuckets = function (start, end, granularity) {
    var unit = granularity === 'year' ? 'year' : granularity === 'month' ? 'month' : 'day'
    var format =
      granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
    var label = granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'MM-DD'
    var buckets = []
    var cursor = start.startOf(unit)
    var last = end.startOf(unit)
    while (cursor.valueOf() <= last.valueOf()) {
      buckets.push({
        key: cursor.format(format),
        label: cursor.format(label),
        fullLabel: cursor.format(format),
        rentReceived: 0,
        rentRefund: 0
      })
      cursor = cursor.add(1, unit)
    }
    return buckets
  }

  var delay = function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms)
    })
  }

  /**
   * 查询营收统计数据（模拟接口，入参/出参与页面消费结构一致；
   * 原型内 range 传 dayjs 对象，替换真实接口时改为字符串）
   */
  var queryRevenueStats = function (params) {
    params = params || {}
    var range = params.range
    var stores = params.stores || []
    var productTypes = params.productTypes || []
    var businessTypes = params.businessTypes || []
    var granularity = params.granularity || 'day'

    return delay(180).then(function () {
      var now = dayjs()
      var start = (range && range[0]) || now.subtract(29, 'day').startOf('day')
      var end = (range && range[1]) || now.endOf('day')
      var startMs = start.valueOf()
      var endMs = end.valueOf()
      var span = endMs - startMs

      var matchFilters = function (event) {
        return (
          (!stores.length || stores.indexOf(event.storeName) !== -1) &&
          (!productTypes.length || productTypes.indexOf(event.productType) !== -1) &&
          (!businessTypes.length || businessTypes.indexOf(event.businessType) !== -1)
        )
      }

      var events = getEvents()

      var currentEvents = []
      var previousEvents = []
      events.forEach(function (event) {
        if (!matchFilters(event)) return
        if (event.time >= startMs && event.time <= endMs) currentEvents.push(event)
        else if (event.time >= startMs - span - 1 && event.time < startMs) previousEvents.push(event)
      })

      var summary = summarize(currentEvents)
      var previous = summarize(previousEvents)

      var buckets = buildBuckets(start, end, granularity)
      var bucketMap = {}
      buckets.forEach(function (bucket) { bucketMap[bucket.key] = bucket })
      var bucketFormat =
        granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
      currentEvents.forEach(function (event) {
        var bucket = bucketMap[dayjs(event.time).format(bucketFormat)]
        if (!bucket) return
        if (event.direction === 'PAY' && event.amountType === 'RENT')
          bucket.rentReceived += event.amount
        if (event.direction === 'REFUND' && event.amountType === 'RENT')
          bucket.rentRefund += event.amount
      })

      return {
        summary: summary,
        previous: previous,
        trend: buckets,
        groups: {
          store: groupBy(currentEvents, function (event) { return event.storeName }),
          product: groupBy(currentEvents, function (event) { return event.productType }, function (key) {
            return PRODUCT_TYPE_LABELS[key] || key
          }),
          channel: groupBy(currentEvents, function (event) { return event.channel }, function (key) {
            return CHANNEL_LABELS[key] || key
          }),
          business: groupBy(currentEvents, function (event) { return event.businessType }, function (key) {
            return BUSINESS_TYPE_LABELS[key] || key
          })
        }
      }
    })
  }

  global.RevenueMock = {
    STORE_OPTIONS: STORE_OPTIONS,
    PRODUCT_TYPE_OPTIONS: PRODUCT_TYPE_OPTIONS,
    BUSINESS_TYPE_OPTIONS: BUSINESS_TYPE_OPTIONS,
    DIMENSION_OPTIONS: DIMENSION_OPTIONS,
    CHANNEL_LABELS: CHANNEL_LABELS,
    PRODUCT_TYPE_LABELS: PRODUCT_TYPE_LABELS,
    BUSINESS_TYPE_LABELS: BUSINESS_TYPE_LABELS,
    queryRevenueStats: queryRevenueStats
  }
})(window)