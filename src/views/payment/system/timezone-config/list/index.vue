<template>
  <div class="timezone-config p-5">
    <a-card title="时区规则配置" class="mb-4">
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

    <a-card>
      <div class="flex justify-end mb-4">
        <!-- <a-button type="primary" @click="handleAdd">新增</a-button> -->
      </div>
      <a-table
        :columns="columns"
        :data-source="timezoneList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <!-- <a @click="handleEdit(record)">编辑</a> -->
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 时区配置弹窗 -->
    <timezone-modal v-model:visible="modalVisible" :timezone="currentTimezone" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message, Modal } from 'ant-design-vue'
import TimezoneModal from './components/TimezoneModal.vue'

// 表格数据
const timezoneList = ref([
  {
    id: 1,
    timezoneCode: 'Asia/Shanghai',
    timezoneName: '中国标准时间 (北京) UTC+8',
    utcOffset: '+08:00',
    defaultDateCutHour: 0,
    sort: 10,
    status: 'ENABLE',
    remark: '境内业务默认',
    createTime: '2026-03-01 10:00:00',
    updateTime: '2026-03-01 10:00:00',
  },
  {
    id: 2,
    timezoneCode: 'Asia/Bangkok',
    timezoneName: '泰国标准时间 (曼谷) UTC+7',
    utcOffset: '+07:00',
    defaultDateCutHour: 0,
    sort: 20,
    status: 'ENABLE',
    remark: '泰国2C2P专用',
    createTime: '2026-03-02 11:00:00',
    updateTime: '2026-03-02 11:00:00',
  },
  {
    id: 3,
    timezoneCode: 'Asia/Singapore',
    timezoneName: '新加坡标准时间 UTC+8',
    utcOffset: '+08:00',
    defaultDateCutHour: 0,
    sort: 30,
    status: 'ENABLE',
    remark: '新加坡业务',
    createTime: '2026-03-03 12:00:00',
    updateTime: '2026-03-03 12:00:00',
  },
  {
    id: 4,
    timezoneCode: 'Asia/Tokyo',
    timezoneName: '日本标准时间 (东京) UTC+9',
    utcOffset: '+09:00',
    defaultDateCutHour: 0,
    sort: 40,
    status: 'ENABLE',
    remark: '日本业务',
    createTime: '2026-03-04 13:00:00',
    updateTime: '2026-03-04 13:00:00',
  },
  {
    id: 5,
    timezoneCode: 'America/New_York',
    timezoneName: '美国东部时间 (纽约) UTC-5',
    utcOffset: '-05:00',
    defaultDateCutHour: 0,
    sort: 50,
    status: 'ENABLE',
    remark: '美国业务',
    createTime: '2026-03-05 14:00:00',
    updateTime: '2026-03-05 14:00:00',
  },
  {
    id: 6,
    timezoneCode: 'Europe/London',
    timezoneName: '格林威治标准时间 (伦敦) UTC+0',
    utcOffset: '+00:00',
    defaultDateCutHour: 0,
    sort: 60,
    status: 'DISABLE',
    remark: '欧洲业务',
    createTime: '2026-03-06 15:00:00',
    updateTime: '2026-03-06 15:00:00',
  },
])

// 加载状态
const loading = ref(false)

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 6,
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
    title: '排序',
    dataIndex: 'sort',
    key: 'sort',
    width: 80,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: 200,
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

// 新增时区
// const handleAdd = () => {
//   currentTimezone.value = null;
//   modalVisible.value = true;
// };

// 编辑时区
// const handleEdit = (record) => {
//   currentTimezone.value = record;
//   modalVisible.value = true;
// };

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE'
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}时区`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}时区 ${record.timezoneName} 吗？`,
    okText: '确定',
    cancelText: '取消',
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
