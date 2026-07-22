import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// APP 业务端类型配置表（对应文档表 app_client）
// 所有端类型动态维护，页面下拉数据源全部来自本 store，无硬编码枚举
const now = () => new Date().toLocaleString('zh-CN')

// 系统平台枚举（仅安卓 / iOS 两类）
export const PLATFORM_OPTIONS = [
  { value: 1, label: '安卓', color: 'green' },
  { value: 2, label: 'iOS', color: 'blue' },
]

// 根据平台值获取标签颜色
export const platformColor = (v) => {
  const found = PLATFORM_OPTIONS.find((p) => p.value === v)
  return found?.color || 'default'
}
export const platformLabel = (v) => {
  const found = PLATFORM_OPTIONS.find((p) => p.value === v)
  return found?.label || '-'
}

export const useAppClientStore = defineStore('appClient', () => {
  // 树形结构：每个应用含 children（平台子项）
  const clients = ref([
    {
      id: 1,
      clientCode: 'user_rental',
      clientName: '用户租车端',
      remark: '租客用户租车APP',
      sort: 1,
      status: 1,
      createTime: '2026-01-10 09:00:00',
      updateTime: '2026-01-10 09:00:00',
      children: [
        { platform: 1 },
        { platform: 2 },
      ],
    },
    {
      id: 3,
      clientCode: 'merchant',
      clientName: '商户管理端',
      remark: '线下门店商户后台APP',
      sort: 3,
      status: 1,
      createTime: '2026-01-10 09:00:00',
      updateTime: '2026-01-10 09:00:00',
      children: [
        { platform: 1 },
      ],
    },
    {
      id: 4,
      clientCode: 'op',
      clientName: '运维端',
      remark: '运维外勤APP',
      sort: 4,
      status: 1,
      createTime: '2026-01-10 09:00:00',
      updateTime: '2026-01-10 09:00:00',
      children: [
        { platform: 1 },
        { platform: 2 },
      ],
    },
    {
      id: 6,
      clientCode: 'control_pad',
      clientName: '车辆中控平板端',
      remark: '车载中控设备APK（安卓平板定制）',
      sort: 6,
      status: 1,
      createTime: '2026-01-10 09:00:00',
      updateTime: '2026-01-10 09:00:00',
      children: [
        { platform: 1 },
      ],
    },
  ])

  // 仅返回启用状态的应用（供版本管理页下拉使用）
  const enabledClients = computed(() => clients.value.filter((c) => c.status === 1))

  // 根据主键获取展示名称
  const clientNameById = (id) => clients.value.find((c) => c.id === id)?.clientName || '-'

  // 编码唯一性校验（排除自身 id）
  const isCodeUnique = (code, excludeId = null) =>
    !clients.value.some((c) => c.clientCode === code && c.id !== excludeId)

  // 新增应用
  const addClient = (record) => {
    const id = clients.value.length ? Math.max(...clients.value.map((c) => c.id)) + 1 : 1
    clients.value.push({
      ...record,
      id,
      createTime: now(),
      updateTime: now(),
    })
    return id
  }

  const updateClient = (record) => {
    const index = clients.value.findIndex((c) => c.id === record.id)
    if (index !== -1) {
      clients.value[index] = { ...clients.value[index], ...record, updateTime: now() }
    }
  }

  const toggleStatus = (id) => {
    const index = clients.value.findIndex((c) => c.id === id)
    if (index !== -1) {
      const next = clients.value[index].status === 1 ? 0 : 1
      clients.value[index] = { ...clients.value[index], status: next, updateTime: now() }
      return next
    }
    return null
  }

  // 删除应用（调用前由页面校验是否关联版本记录，模拟外键 ON DELETE RESTRICT）
  const removeClient = (id) => {
    const index = clients.value.findIndex((c) => c.id === id)
    if (index !== -1) clients.value.splice(index, 1)
    return true
  }

  return {
    clients,
    enabledClients,
    clientNameById,
    isCodeUnique,
    addClient,
    updateClient,
    toggleStatus,
    removeClient,
  }
})
