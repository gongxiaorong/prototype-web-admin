// 币种映射
export const currencyMap = {
  'CNY': '人民币-CNY',
  'THB': '泰铢-THB',
};

// 支付方式映射
export const payTypeMap = {
  'wechat': '微信支付',
  'alipay': '支付宝',
  'credit_card': '信用卡',
};

// 订单状态颜色映射
export const statusColorMap = {
  'CREATE': 'blue',
  'WAIT_PAY': 'orange',
  'SUCCESS': 'green',
  'FAIL': 'red',
  'CLOSED': 'default',
};

// 订单状态文本映射
export const statusTextMap = {
  'CREATE': '已创建',
  'WAIT_PAY': '待支付',
  'SUCCESS': '支付成功',
  'FAIL': '支付失败',
  'CLOSED': '已关闭',
};

// 获取币种文本
export const getCurrencyText = (currencyId) => {
  return currencyMap[currencyId] || currencyId;
};

// 获取金额文本
export const getAmountText = (amount, currencyId) => {
  if (!amount) return '¥ 0';
  if (currencyId === 'CNY') {
    return `¥ ${amount}`;
  } else if (currencyId === 'THB') {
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
  return statusColorMap[status] || 'default';
};

// 获取状态文本
export const getStatusText = (status) => {
  return statusTextMap[status] || status;
};
