// 货币映射
export const currencyMap = {
  CNY: "人民币-CNY",
  THB: "泰铢-THB",
};

// 支付方式映射
export const payTypeMap = {
  wechat: "微信支付",
  alipay: "支付宝",
  credit_card: "信用卡",
};

// 订单状态颜色映射
export const statusColorMap = {
  CREATE: "blue",
  WAIT_PAY: "orange",
  SUCCESS: "green",
  FAIL: "red",
  CLOSED: "default",
};

// 订单状态文本映射
export const statusTextMap = {
  CREATE: "已创建",
  WAIT_PAY: "待支付",
  SUCCESS: "支付成功",
  FAIL: "支付失败",
  CLOSED: "已关闭",
};

// 获取货币文本
export const getCurrencyText = (currencyId) => {
  return currencyMap[currencyId] || currencyId;
};

// 获取金额文本
export const getAmountText = (amount, currencyId) => {
  if (!amount) return "¥ 0";
  if (currencyId === "CNY") {
    return `¥ ${amount}`;
  } else if (currencyId === "THB") {
    return `${amount} ฿`;
  }
  return amount;
};

// 获取支付方式文本
export const getPayTypeText = (payType) => {
  return payTypeMap[payType] || payType;
};

// 获取状态颜色
export const getStatusColor = (status) => {
  return statusColorMap[status] || "default";
};

// 获取状态文本
export const getStatusText = (status) => {
  return statusTextMap[status] || status;
};

// 通知状态文本映射
export const notifyStatusMap = {
  INIT: "未通知",
  SUCCESS: "通知成功",
  FAIL: "通知失败",
  RETRY: "重试中",
};

// 通知状态颜色映射
export const notifyStatusColorMap = {
  INIT: "default",
  SUCCESS: "green",
  FAIL: "red",
  RETRY: "orange",
};

// 退款状态文本映射
export const refundStatusMap = {
  INIT: "已创建",
  PROCESSING: "处理中",
  SUCCESS: "退款成功",
  FAIL: "退款失败",
  CLOSED: "已关闭",
};

// 退款状态颜色映射
export const refundStatusColorMap = {
  INIT: "blue",
  PROCESSING: "orange",
  SUCCESS: "green",
  FAIL: "red",
  CLOSED: "default",
};

// 获取通知状态文本
export const getNotifyStatusText = (notifyStatus) => {
  return notifyStatusMap[notifyStatus] || notifyStatus;
};

// 获取通知状态颜色
export const getNotifyStatusColor = (notifyStatus) => {
  return notifyStatusColorMap[notifyStatus] || "default";
};

// 获取退款状态文本
export const getRefundStatusText = (refundStatus) => {
  return refundStatusMap[refundStatus] || refundStatus;
};

// 获取退款状态颜色
export const getRefundStatusColor = (refundStatus) => {
  return refundStatusColorMap[refundStatus] || "default";
};

// 交易类型映射
export const transactionTypeMap = {
  PAY: "支付",
  REFUND: "退款"
};

// 渠道状态映射
export const channelStatusMap = {
  SUCCESS: "成功",
  FAIL: "失败"
};

// 渠道状态颜色映射
export const channelStatusColorMap = {
  SUCCESS: "green",
  FAIL: "red"
};

// 对账状态映射
export const reconcileStatusMap = {
  UNDO: "未对账",
  SUCCESS: "对账成功",
  FAIL: "对账失败"
};

// 对账状态颜色映射
export const reconcileStatusColorMap = {
  UNDO: "blue",
  SUCCESS: "green",
  FAIL: "red"
};

// 渠道映射
export const channelMap = {
  TL_PAY: "通联支付",
  "2C2P": "2C2P"
};

// 获取交易类型文本
export const getTransactionTypeText = (type) => {
  return transactionTypeMap[type] || type;
};

// 获取渠道状态文本
export const getChannelStatusText = (status) => {
  return channelStatusMap[status] || status;
};

// 获取渠道状态颜色
export const getChannelStatusColor = (status) => {
  return channelStatusColorMap[status] || "default";
};

// 获取对账状态文本
export const getReconcileStatusText = (status) => {
  return reconcileStatusMap[status] || status;
};

// 获取对账状态颜色
export const getReconcileStatusColor = (status) => {
  return reconcileStatusColorMap[status] || "default";
};

// 获取渠道文本
export const getChannelText = (channelId) => {
  return channelMap[channelId] || channelId;
};
