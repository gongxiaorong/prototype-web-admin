import { formatAmount } from '@/utils/utils'

// 图表纵向轴金额缩写：Rp 1.2M / Rp 350K
export const compactMoney = (value) => {
  const amount = Number(value) || 0
  const abs = Math.abs(amount)
  if (abs >= 1e9) return `Rp ${(amount / 1e9).toFixed(1)}B`
  if (abs >= 1e6) return `Rp ${(amount / 1e6).toFixed(1)}M`
  if (abs >= 1e3) return `Rp ${Math.round(amount / 1e3)}K`
  return `Rp ${amount}`
}

const axisLabelStyle = { color: '#8c8c8c' }

const emptyGraphic = (empty) =>
  empty
    ? [
        {
          type: 'text',
          left: 'center',
          top: 'middle',
          style: { text: '暂无数据', fill: '#bfbfbf', fontSize: 13 },
        },
      ]
    : []

// 营收趋势：实收租金 vs 租金退款，数据点过多时开启缩放
export const buildTrendOption = (trend = []) => {
  const showSymbol = trend.length <= 40
  const needZoom = trend.length > 30
  return {
    aria: { enabled: true },
    color: ['#1677ff', '#ff4d4f'],
    graphic: emptyGraphic(!trend.length),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: '#d9d9d9' } },
      valueFormatter: (value) => formatAmount(value),
    },
    legend: {
      data: ['实收租金', '租金退款'],
      top: 0,
      right: 0,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { color: '#595959' },
    },
    grid: { left: 80, right: 24, top: 36, bottom: needZoom ? 58 : 32 },
    dataZoom: needZoom
      ? [
          { type: 'inside', throttle: 60 },
          { type: 'slider', height: 16, bottom: 6, borderColor: 'transparent' },
        ]
      : [],
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.map((item) => item.label),
      axisLabel: { ...axisLabelStyle, hideOverlap: true },
      axisLine: { lineStyle: { color: '#e8e8e8' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { ...axisLabelStyle, formatter: compactMoney },
      splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
    },
    series: [
      {
        name: '实收租金',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        showSymbol,
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.08 },
        emphasis: { focus: 'series' },
        data: trend.map((item) => item.rentReceived),
      },
      {
        name: '租金退款',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        showSymbol,
        lineStyle: { width: 2 },
        emphasis: { focus: 'series' },
        data: trend.map((item) => item.rentRefund),
      },
    ],
  }
}

// 营收占比：按当前分组维度展示实收租金占比
export const buildShareOption = (rows = []) => {
  const data = rows.map((item) => ({ name: item.name, value: item.rentReceived }))
  return {
    aria: { enabled: true },
    graphic: emptyGraphic(!data.length),
    tooltip: {
      trigger: 'item',
      formatter: (params) =>
        `${params.name}<br/>${formatAmount(params.value)}（${params.percent}%）`,
    },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'middle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#595959', fontSize: 12 },
    },
    series: [
      {
        type: 'pie',
        radius: ['38%', '58%'],
        center: ['38%', '52%'],
        minAngle: 2,
        itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 4 },
        label: { show: true, formatter: '{b}\n{d}%', color: '#595959', fontSize: 11 },
        labelLine: { length: 8, length2: 6 },
        emphasis: { scale: true, scaleSize: 4 },
        data,
      },
    ],
  }
}
