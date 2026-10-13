<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="时区编码">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="时区名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择">
                <a-select-option value="1">启用</a-select-option>
                <a-select-option value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary">搜索</a-button>
              <a-button>重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="时区规则配置">
      <template #extra>
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="timezoneList"
        :loading="loading"
        :pagination="pagination"
        @change="handleTableChange"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a :class="record.status === 'ENABLE' ? 'text-danger' : ''" @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 时区配置弹窗 -->
    <timezone-modal v-model="modalVisible" :timezone="currentTimezone" @save="handleSave" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import TimezoneModal from './components/TimezoneModal.vue'
import { timezoneConfigs, utcOffsetToMinutes, getUtcOffset } from '@/config/timezones'

// 表格数据：统一引用唯一真源，按 utcOffset 数值升序（同偏移按编码字母序）
const timezoneList = ref(
  timezoneConfigs
    .map((t) => ({
      id: t.id,
      timezoneCode: t.code,
      timezoneName: t.name,
      utcOffset: getUtcOffset(t.code),
      defaultDateCutHour: t.dateCutHour,
      status: t.status,
      createTime: '2026-03-01 10:00:00',
      updateTime: '2026-03-01 10:00:00',
    }))
    .sort(
      (a, b) =>
        utcOffsetToMinutes(a.utcOffset) - utcOffsetToMinutes(b.utcOffset) ||
        a.timezoneCode.localeCompare(b.timezoneCode)
    )
)

// 加载状态
const loading = ref(false)

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: timezoneList.value.length,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

// 弹窗状态
const modalVisible = ref(false)
const currentTimezone = ref(null)

// 表格列配置
const columns = [
  {
    title: '时区编码',
    dataIndex: 'timezoneCode',
    key: 'timezoneCode',
    width: 150,
  },
  {
    title: '时区名称',
    dataIndex: 'timezoneName',
    key: 'timezoneName',
    width: 200,
  },
  {
    title: 'UTC偏移量',
    dataIndex: 'utcOffset',
    key: 'utcOffset',
    width: 100,
  },
  {
    title: '日切小时',
    dataIndex: 'defaultDateCutHour',
    key: 'defaultDateCutHour',
    width: 120,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
  },
]

// 弹窗表单字段 -> 表格行字段
const toRow = (data) => ({
  id: data.id,
  timezoneCode: data.code,
  timezoneName: data.name,
  utcOffset: getUtcOffset(data.code),
  defaultDateCutHour: data.dateCutHour,
  status: data.status,
})

// 新增时区
const handleAdd = () => {
  currentTimezone.value = null
  modalVisible.value = true
}

// 编辑时区
const handleEdit = (record) => {
  currentTimezone.value = record
  modalVisible.value = true
}

// 保存（新增/编辑）：写回后按 utcOffset 重新升序
const handleSave = (data) => {
  if (data.id) {
    const index = timezoneList.value.findIndex((item) => item.id === data.id)
    if (index !== -1) {
      timezoneList.value[index] = { ...timezoneList.value[index], ...toRow(data) }
    }
  } else {
    const maxId = timezoneList.value.reduce((max, item) => Math.max(max, item.id), 0)
    timezoneList.value.push(toRow({ id: maxId + 1, ...data }))
  }
  timezoneList.value.sort(
    (a, b) =>
      utcOffsetToMinutes(a.utcOffset) - utcOffsetToMinutes(b.utcOffset) ||
      a.timezoneCode.localeCompare(b.timezoneCode)
  )
  pagination.value.total = timezoneList.value.length
  modalVisible.value = false
}

// 受控分页：页码/页大小变化时写回，保证表格重新切片
const handleTableChange = (pag) => {
  pagination.value.current = pag.current
  pagination.value.pageSize = pag.pageSize
}

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}时区`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}时区 ${record.timezoneName} 吗？`,
    onOk() {
      const index = timezoneList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        timezoneList.value[index].status = newStatus
        timezoneList.value[index].updateTime = new Date().toLocaleString('zh-CN')
        message.success(`时区 ${record.timezoneName} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`)
      }
    },
  })
}
</script>

<style scoped></style>
