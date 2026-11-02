import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAppClientStore } from './appClient'

// APP 版本记录表（对应文档表 app_version）
// 每条记录 = 客户端 + 平台 + 版本号，同一版本号在安卓/iOS 是两条独立记录
// platform: 1=安卓APK 2=iOS（iOS 走 App Store 分发，无下载地址）
// status: draft=草稿 active=已发布 offline=已下线；同一「客户端+平台」仅允许 1 条已发布版本
// updatePolicy: silent=静默更新 suggest=建议更新(可关闭) force=强制更新(阻断使用)
const now = () => new Date().toLocaleString('zh-CN')

// 平台常量
export const PLATFORM_ANDROID = 1
export const PLATFORM_IOS = 2
export const PLATFORM_LABEL = { 1: 'Android', 2: 'iOS' }

// 版本号语义化比较：返回 1 表示 a>b，-1 表示 a<b，0 相等
// 支持 "3.4.2" / "3.10.0" 等多段点分版本号，避免字符串字典序比较错误
export const compareVersions = (a, b) => {
  const pa = String(a ?? '0')
    .split('.')
    .map(Number)
  const pb = String(b ?? '0')
    .split('.')
    .map(Number)
  const len = Math.max(pa.length, pb.length)
  for (let i = 0; i < len; i++) {
    const na = pa[i] || 0
    const nb = pb[i] || 0
    if (na > nb) return 1
    if (na < nb) return -1
  }
  return 0
}

// 版本生命周期状态枚举（页面下拉、标签颜色统一从这里取，无硬编码枚举）
export const VERSION_STATUS_OPTIONS = [
  { value: 'draft', label: '草稿', color: 'default', desc: '新建未发布，仅后台可见，不对用户生效' },
  { value: 'active', label: '已发布', color: 'green', desc: '线上生效，用户可收到更新提示' },
  { value: 'offline', label: '已下线', color: 'orange', desc: '不再对外提供升级，记录保留' },
]

export const statusLabel = (v) => VERSION_STATUS_OPTIONS.find((s) => s.value === v)?.label || '-'
export const statusColor = (v) =>
  VERSION_STATUS_OPTIONS.find((s) => s.value === v)?.color || 'default'

// 更新提示策略枚举（页面下拉、标签颜色统一从这里取，无硬编码枚举）
export const UPDATE_POLICY_OPTIONS = [
  { value: 'silent', label: '静默更新', color: 'cyan' },
  { value: 'suggest', label: '建议更新', color: 'blue' },
  { value: 'force', label: '强制更新', color: 'red' },
]

export const updatePolicyLabel = (v) =>
  UPDATE_POLICY_OPTIONS.find((p) => p.value === v)?.label || '-'
export const updatePolicyColor = (v) =>
  UPDATE_POLICY_OPTIONS.find((p) => p.value === v)?.color || 'default'

// iOS 走 App Store 分发，无法后台静默安装，因此不支持「静默更新」
export const updatePolicyOptionsByPlatform = (platform) =>
  Number(platform) === PLATFORM_IOS
    ? UPDATE_POLICY_OPTIONS.filter((p) => p.value !== 'silent')
    : UPDATE_POLICY_OPTIONS

export const useAppVersionStore = defineStore('appVersion', () => {
  const versions = ref([
    // ===================== 用户端（clientId=1）=====================
    // 安卓 3.4.2 · 已发布
    {
      id: 1,
      clientId: 1,
      platform: 1,
      versionName: '3.4.2',
      updateTitle: '租车流程体验优化',
      updateContent:
        '1. 新增免押租车快捷入口\n2. 优化还车计费展示，费用明细更清晰\n3. 修复地图定位偶现偏移问题\n4. 提升首页加载速度',
      updatePolicy: 'suggest',
      downloadUrl: 'https://oss.example.com/app/user_android_3.4.2.apk',
      status: 'active',
      createTime: '2026-04-12 14:00:00',
      updateTime: '2026-04-12 14:00:00',
      publishTime: '2026-04-12 14:00:00',
    },
    // iOS 3.4.2 · 已发布（与安卓同版本）
    {
      id: 2,
      clientId: 1,
      platform: 2,
      versionName: '3.4.2',
      updateTitle: '租车流程体验优化',
      updateContent:
        '1. 适配 iOS 18 系统\n2. 修复推送偶现异常\n3. 优化还车计费展示\n4. 新增免押租车快捷入口',
      updatePolicy: 'suggest',
      downloadUrl: 'https://apps.apple.com/app/yadea-rental/id3-4-2',
      status: 'active',
      createTime: '2026-04-12 15:00:00',
      updateTime: '2026-04-12 15:00:00',
      publishTime: '2026-04-12 15:00:00',
    },
    // 安卓 3.5.0 · 草稿
    {
      id: 3,
      clientId: 1,
      platform: 1,
      versionName: '3.5.0',
      updateTitle: '全新首页改版',
      updateContent:
        '1. 全新首页视觉改版，换电入口更醒目\n2. 优化换电站地图展示\n3. 新增历史行程统计',
      updatePolicy: 'suggest',
      downloadUrl: 'https://oss.example.com/app/user_android_3.5.0.apk',
      status: 'draft',
      createTime: '2026-05-20 15:30:00',
      updateTime: '2026-05-20 15:30:00',
      publishTime: '',
    },
    // iOS 3.5.0 · 草稿
    {
      id: 4,
      clientId: 1,
      platform: 2,
      versionName: '3.5.0',
      updateTitle: '全新首页改版',
      updateContent:
        '1. 全新首页视觉改版，换电入口更醒目\n2. 优化换电站地图展示\n3. 新增历史行程统计',
      updatePolicy: 'suggest',
      downloadUrl: 'https://apps.apple.com/app/yadea-rental/id3-5-0',
      status: 'draft',
      createTime: '2026-05-20 16:00:00',
      updateTime: '2026-05-20 16:00:00',
      publishTime: '',
    },
    // 安卓 3.4.0 · 已下线（历史）
    {
      id: 5,
      clientId: 1,
      platform: 1,
      versionName: '3.4.0',
      updateTitle: '历史稳定包',
      updateContent: '历史版本，已被 3.4.2 替代下线',
      updatePolicy: 'silent',
      downloadUrl: 'https://oss.example.com/app/user_android_3.4.0.apk',
      status: 'offline',
      createTime: '2026-03-02 10:20:00',
      updateTime: '2026-04-12 14:00:00',
      publishTime: '2026-03-02 10:20:00',
    },
    // iOS 3.4.0 · 已下线（历史）
    {
      id: 6,
      clientId: 1,
      platform: 2,
      versionName: '3.4.0',
      updateTitle: 'iOS 历史稳定包',
      updateContent: '历史版本，已被 3.4.2 替代下线',
      updatePolicy: 'suggest',
      downloadUrl: 'https://apps.apple.com/app/yadea-rental/id3-4-0',
      status: 'offline',
      createTime: '2026-03-02 11:00:00',
      updateTime: '2026-04-12 14:00:00',
      publishTime: '2026-03-02 11:00:00',
    },
    // ===================== 商户端（clientId=2）=====================
    // 安卓 2.1.0 · 已发布
    {
      id: 7,
      clientId: 2,
      platform: 1,
      versionName: '2.1.0',
      updateTitle: '门店经营报表上线',
      updateContent:
        '1. 新增门店经营数据报表\n2. 优化订单接单流程\n3. 修复收款播报偶现缺失',
      updatePolicy: 'force',
      downloadUrl: 'https://oss.example.com/app/merchant_android_2.1.0.apk',
      status: 'active',
      createTime: '2026-06-01 10:00:00',
      updateTime: '2026-06-01 10:00:00',
      publishTime: '2026-06-01 10:00:00',
    },
    // iOS 2.1.0 · 已发布
    {
      id: 8,
      clientId: 2,
      platform: 2,
      versionName: '2.1.0',
      updateTitle: '门店经营报表上线',
      updateContent:
        '1. 新增门店经营数据报表\n2. 优化订单接单流程\n3. 修复收款播报偶现缺失',
      updatePolicy: 'force',
      downloadUrl: 'https://apps.apple.com/app/yadea-merchant/id2-1-0',
      status: 'active',
      createTime: '2026-06-01 10:30:00',
      updateTime: '2026-06-01 10:30:00',
      publishTime: '2026-06-01 10:30:00',
    },
  ])

  // 同一「客户端+平台」下、除指定 id 外的所有已发布版本置为已下线
  const disableOthers = (clientId, platform, excludeId = null) => {
    versions.value.forEach((v) => {
      if (
        v.clientId === clientId &&
        v.platform === platform &&
        v.id !== excludeId &&
        v.status === 'active'
      ) {
        v.status = 'offline'
        v.updateTime = now()
      }
    })
  }

  // 新增/编辑版本：新版本默认草稿；若设为已发布，自动下线同端同平台其他已发布版本
  const saveVersion = (record, isEdit) => {
    if (isEdit) {
      const index = versions.value.findIndex((v) => v.id === record.id)
      if (index !== -1) {
        if (record.status === 'active') disableOthers(record.clientId, record.platform, record.id)
        versions.value[index] = { ...versions.value[index], ...record, updateTime: now() }
      }
    } else {
      if (record.status === 'active') disableOthers(record.clientId, record.platform)
      const id = versions.value.length ? Math.max(...versions.value.map((v) => v.id)) + 1 : 1
      versions.value.push({ ...record, id, createTime: now(), updateTime: now() })
    }
  }

  // 发布：仅草稿可发布；已下线版本因不符合市场合规，禁止重新发布
  const publishVersion = (id) => {
    const index = versions.value.findIndex((v) => v.id === id)
    if (index === -1) return false
    if (versions.value[index].status !== 'draft') return false
    disableOthers(versions.value[index].clientId, versions.value[index].platform, id)
    versions.value[index] = {
      ...versions.value[index],
      status: 'active',
      updateTime: now(),
      publishTime: now(),
    }
    return true
  }

  // 下线：已发布 → 已下线（回滚/下架，不再对外提供升级）
  const offlineVersion = (id) => {
    const index = versions.value.findIndex((v) => v.id === id)
    if (index === -1) return
    versions.value[index] = { ...versions.value[index], status: 'offline', updateTime: now() }
  }

  const removeVersion = (id) => {
    const index = versions.value.findIndex((v) => v.id === id)
    if (index !== -1) versions.value.splice(index, 1)
  }

  // 统计某客户端已关联的版本数量（供删除客户端时模拟外键约束）
  const countByClientId = (clientId) => versions.value.filter((v) => v.clientId === clientId).length

  // 查询某「客户端+平台」下已存在的最大版本号（排除指定 id，供新增/编辑校验递增）
  const maxVersionOf = (clientId, platform, excludeId = null) => {
    let max = ''
    versions.value.forEach((v) => {
      if (v.clientId === clientId && v.platform === platform && v.id !== excludeId) {
        if (!max || compareVersions(v.versionName, max) > 0) max = v.versionName
      }
    })
    return max
  }

  // 移动端更新校验模拟（对应文档 /api/app-version/check）
  const getEnabledByClientPlatform = (clientCode, platform) => {
    const clientStore = useAppClientStore()
    const client = clientStore.clients.find((c) => c.clientCode === clientCode)
    if (!client) return null
    return (
      versions.value.find(
        (v) => v.clientId === client.id && v.platform === platform && v.status === 'active',
      ) || null
    )
  }

  return {
    versions,
    saveVersion,
    publishVersion,
    offlineVersion,
    removeVersion,
    countByClientId,
    maxVersionOf,
    getEnabledByClientPlatform,
  }
})

// 更新提示策略格式化（供列表/详情复用）
export const formatPolicy = (v) => (v ? updatePolicyLabel(v) : '建议更新')
