import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useAppClientStore } from './appClient'

// APP 版本记录表（对应文档表 app_version）
// platform: 1=安卓APK 2=iOS Plist
// status: 0=停用 1=线上生效；同一「客户端+平台」仅允许 1 条生效版本
const now = () => new Date().toLocaleString('zh-CN')

export const useAppVersionStore = defineStore('appVersion', () => {
  const versions = ref([
    {
      id: 1,
      clientId: 4,
      platform: 1,
      versionName: '2.1.0',
      minCompatibleVersion: '2.0.0',
      updateTitle: '运维APP体验优化',
      updateContent: '1. 优化地图加载速度\n2. 修复工单提交偶现失败问题\n3. 新增离线巡检模式',
      isForce: 0,
      downloadUrl: 'https://oss.example.com/app/op_android_2.1.0.apk',
      fileSize: '48.6 MB',
      grayWhiteList: '',
      status: 1,
      createTime: '2026-03-01 10:20:00',
      updateTime: '2026-03-01 10:20:00',
    },
    {
      id: 2,
      clientId: 4,
      platform: 1,
      versionName: '2.0.0',
      minCompatibleVersion: '1.9.0',
      updateTitle: '旧版稳定包',
      updateContent: '历史版本，已停用',
      isForce: 0,
      downloadUrl: 'https://oss.example.com/app/op_android_2.0.0.apk',
      fileSize: '47.1 MB',
      grayWhiteList: '',
      status: 0,
      createTime: '2026-01-15 10:20:00',
      updateTime: '2026-03-01 10:20:00',
    },
    {
      id: 3,
      clientId: 1,
      platform: 1,
      versionName: '3.4.2',
      minCompatibleVersion: '3.2.0',
      updateTitle: '租车流程优化',
      updateContent: '1. 新增免押租车快捷入口\n2. 优化还车计费展示',
      isForce: 1,
      downloadUrl: 'https://oss.example.com/app/user_rental_3.4.2.apk',
      fileSize: '62.3 MB',
      grayWhiteList: 'DEVICE0001,DEVICE0002',
      status: 1,
      createTime: '2026-04-12 14:00:00',
      updateTime: '2026-04-12 14:00:00',
    },
    {
      id: 6,
      clientId: 1,
      platform: 2,
      versionName: '3.4.0',
      minCompatibleVersion: '3.2.0',
      updateTitle: 'iOS企业版更新',
      updateContent: '1. 适配 iOS 18 系统\n2. 修复推送异常\n3. 优化还车计费展示',
      isForce: 0,
      downloadUrl: 'https://oss.example.com/app/user_rental_3.4.0.plist',
      fileSize: '60.0 MB',
      grayWhiteList: '',
      status: 1,
      createTime: '2026-04-15 11:00:00',
      updateTime: '2026-04-15 11:00:00',
    },
    {
      id: 4,
      clientId: 4,
      platform: 2,
      versionName: '1.8.0',
      minCompatibleVersion: '1.6.0',
      updateTitle: 'iOS企业版维护更新',
      updateContent: '适配 iOS 18 系统，修复推送异常',
      isForce: 0,
      downloadUrl: 'https://oss.example.com/app/op_ios_1.8.0.plist',
      fileSize: '55.0 MB',
      grayWhiteList: '',
      status: 1,
      createTime: '2026-02-20 09:30:00',
      updateTime: '2026-02-20 09:30:00',
    },
    {
      id: 5,
      clientId: 6,
      platform: 1,
      versionName: '1.2.1',
      minCompatibleVersion: '1.0.0',
      updateTitle: '中控平板稳定性修复',
      updateContent: '1. 修复低温环境偶现重启\n2. 优化定位精度',
      isForce: 0,
      downloadUrl: 'https://oss.example.com/app/control_pad_1.2.1.apk',
      fileSize: '120.5 MB',
      grayWhiteList: '',
      status: 1,
      createTime: '2026-05-08 16:10:00',
      updateTime: '2026-05-08 16:10:00',
    },
  ])

  // 灰度策略字段默认值 & 演示数据（贴近大厂 百分比渐进 + 多维命中 形态）
  versions.value.forEach((v) => {
    if (v.grayMode === undefined) v.grayMode = 'all'
    if (v.grayPercent === undefined) v.grayPercent = 100
    if (v.grayRules === undefined) v.grayRules = { regions: [], models: [], osVersions: [] }
  })
  const demoPercent = versions.value.find((v) => v.id === 1)
  if (demoPercent) {
    demoPercent.grayMode = 'percent'
    demoPercent.grayPercent = 20
    demoPercent.grayRules = { regions: ['华东'], models: ['HUAWEI'], osVersions: [] }
  }
  const demoWhite = versions.value.find((v) => v.id === 3)
  if (demoWhite) demoWhite.grayMode = 'whitelist'

  // 灰度策略摘要文案（供列表展示）
  const formatGray = (v) => {
    if (!v) return '全量发布'
    if (v.grayMode === 'all') return '全量发布'
    if (v.grayMode === 'whitelist') {
      const n = (v.grayWhiteList || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean).length
      return n ? `白名单 ${n} 台` : '白名单（空）'
    }
    if (v.grayMode === 'percent') {
      const parts = []
      if (v.grayRules?.regions?.length) parts.push(`地域:${v.grayRules.regions.join('/')}`)
      if (v.grayRules?.models?.length) parts.push(`机型:${v.grayRules.models.join('/')}`)
      if (v.grayRules?.osVersions?.length) parts.push(`系统:${v.grayRules.osVersions.join('/')}`)
      return `灰度 ${v.grayPercent}%${parts.length ? ' | ' + parts.join(' ') : ''}`
    }
    return '全量发布'
  }

  // 同一「客户端+平台」下、除指定 id 外的所有生效版本置为停用
  const disableOthers = (clientId, platform, excludeId = null) => {
    versions.value.forEach((v) => {
      if (
        v.clientId === clientId &&
        v.platform === platform &&
        v.id !== excludeId &&
        v.status === 1
      ) {
        v.status = 0
        v.updateTime = now()
      }
    })
  }

  // 新增/编辑版本：若设为生效，自动停掉同端同平台旧生效版本，保证线上仅一条
  const saveVersion = (record, isEdit) => {
    if (isEdit) {
      const index = versions.value.findIndex((v) => v.id === record.id)
      if (index !== -1) {
        if (record.status === 1) disableOthers(record.clientId, record.platform, record.id)
        versions.value[index] = { ...versions.value[index], ...record, updateTime: now() }
      }
    } else {
      if (record.status === 1) disableOthers(record.clientId, record.platform)
      const id = versions.value.length ? Math.max(...versions.value.map((v) => v.id)) + 1 : 1
      versions.value.push({ ...record, id, createTime: now(), updateTime: now() })
    }
  }

  // 启停：启用时自动停掉同端同平台其他生效版本
  const toggleStatus = (id) => {
    const index = versions.value.findIndex((v) => v.id === id)
    if (index === -1) return
    const next = versions.value[index].status === 1 ? 0 : 1
    if (next === 1) {
      disableOthers(versions.value[index].clientId, versions.value[index].platform, id)
    }
    versions.value[index] = { ...versions.value[index], status: next, updateTime: now() }
  }

  const removeVersion = (id) => {
    const index = versions.value.findIndex((v) => v.id === id)
    if (index !== -1) versions.value.splice(index, 1)
  }

  // 统计某客户端已关联的版本数量（供删除客户端时模拟外键约束）
  const countByClientId = (clientId) =>
    versions.value.filter((v) => v.clientId === clientId).length

  // 移动端更新校验模拟（对应文档 /api/app-version/check）
  const getEnabledByClientPlatform = (clientCode, platform) => {
    const clientStore = useAppClientStore()
    const client = clientStore.clients.find((c) => c.clientCode === clientCode)
    if (!client) return null
    return (
      versions.value.find(
        (v) => v.clientId === client.id && v.platform === platform && v.status === 1,
      ) || null
    )
  }

  return {
    versions,
    saveVersion,
    toggleStatus,
    removeVersion,
    countByClientId,
    getEnabledByClientPlatform,
    formatGray,
  }
})
