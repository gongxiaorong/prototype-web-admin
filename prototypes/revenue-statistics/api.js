/**
 * 营收统计接口服务层（异步，带模拟延迟与 loading 配合）
 *
 * TODO: 替换为真实接口后删除 RevenueMock 依赖，入参 / 出参结构与当前保持不变
 */
(function (global) {
  'use strict'

  // 模拟网络延迟：150–300ms，纯前端感知为整页 Spin
  var delay = function (ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms)
    })
  }

  /**
   * 查询营收统计（原型内 range 传 dayjs 对象，替换真实接口时改为字符串）
   */
  var queryRevenueStats = function (params) {
    return delay(180).then(function () {
      return global.RevenueMock.queryRevenueStats(params)
    })
  }

  global.RevenueAPI = {
    queryRevenueStats: queryRevenueStats
  }
})(window)
