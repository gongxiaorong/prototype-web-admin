// 里程趋势折线：单折线「每日总里程(km)」，数据点过多时开启缩放
import dayjs from '@/utils/dayjs'
import { formatKm } from '../constants'

const axisLabelStyle = { color: '#8c8c8c' }

const roundKm = (km) => Math.round(km * 1000) / 1000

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

// 坐标轴刻度与数值同口径：≥1km 显示 km，不足 1km 显示米
const formatAxisKm = (value) => formatKm(value)

export const buildMileageTrendOption = (trend = []) => {
  const showSymbol = trend.length <= 40
  const needZoom = trend.length > 30
  return {
    aria: { enabled: true },
    color: ['#1677ff'],
    graphic: emptyGraphic(!trend.length),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: '#d9d9d9' } },
      valueFormatter: (value) => formatKm(value),
    },
    grid: { left: 60, right: 24, top: 24, bottom: needZoom ? 58 : 32 },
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
      axisLabel: { ...axisLabelStyle, formatter: formatAxisKm },
      splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
    },
    series: [
      {
        name: '每日总里程',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        showSymbol,
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.08 },
        emphasis: { focus: 'series' },
        data: trend.map((item) => item.totalMileage),
      },
    ],
  }
}

// 单辆车里程折线（详情弹窗）：按统计周期分桶，无上报日断点
export const buildVehicleMileageOption = (days = [], granularity = 'day') => {
  const sorted = [...days].reverse()
  const bucketFormat =
    granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'
  const bucketLabel =
    granularity === 'year' ? 'YYYY' : granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD'

  // 按周期聚合：同一桶内累加有上报日的里程；整桶都无上报时该点为 null（折线断开）
  const buckets = new Map()
  sorted.forEach((item) => {
    const key = item.date.slice(0, bucketFormat.length)
    if (!buckets.has(key)) buckets.set(key, { key, label: key, mileage: null })
    const bucket = buckets.get(key)
    if (item.mileage !== null && item.mileage !== undefined) {
      bucket.mileage = roundKm((bucket.mileage || 0) + item.mileage)
    }
  })
  const points = [...buckets.values()].map((item) => ({
    ...item,
    label: dayjs(item.key, bucketFormat).format(bucketLabel),
  }))

  const showSymbol = points.length <= 40
  const needZoom = points.length > 30
  return {
    aria: { enabled: true },
    color: ['#1677ff'],
    graphic: emptyGraphic(!points.length),
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: '#d9d9d9' } },
      valueFormatter: (value) => (value === null ? '无上报' : formatKm(value)),
    },
    grid: { left: 60, right: 24, top: 24, bottom: needZoom ? 58 : 32 },
    dataZoom: needZoom
      ? [
          { type: 'inside', throttle: 60 },
          { type: 'slider', height: 16, bottom: 6, borderColor: 'transparent' },
        ]
      : [],
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: points.map((item) => item.label),
      axisLabel: { ...axisLabelStyle, hideOverlap: true },
      axisLine: { lineStyle: { color: '#e8e8e8' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      splitNumber: 4,
      axisLabel: { ...axisLabelStyle, formatter: formatAxisKm },
      splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
    },
    series: [
      {
        name: '里程',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 5,
        showSymbol,
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.08 },
        emphasis: { focus: 'series' },
        connectNulls: false,
        data: points.map((item) => item.mileage),
      },
    ],
  }
}
