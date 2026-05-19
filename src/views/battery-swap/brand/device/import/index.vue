<template>
  <div class="device-import p-5">
    <a-card title="" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-statistic title="已导入设备" :value="stats.imported" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="换电柜" :value="stats.cabinet" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="电池" :value="stats.battery" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="本月新增" :value="stats.monthlyNew" />
        </a-col>
      </a-row>
    </a-card>

    <a-card class="mb-4">
      <a-tabs v-model:activeKey="activeTab">
        <a-tab-pane key="scan" tab="扫码录入">
          <div class="import-scan">
            <a-input-search
              v-model:value="scanCode"
              placeholder="请扫描设备二维码或输入设备编码"
              enter-button="录入"
              size="large"
              @search="handleScanImport"
            />
            <p class="scan-tip">支持扫码枪或手动输入设备编码</p>
          </div>
        </a-tab-pane>
        <a-tab-pane key="batch" tab="批量导入">
          <a-alert message="每行输入一个设备编码，支持换电柜(CAB)和电池(BAT)" type="info" show-icon class="mb-4" />
          <a-textarea
            v-model:value="batchCodes"
            placeholder="CAB-20260001&#10;CAB-20260002&#10;BAT-20260001&#10;..."
            :rows="6"
          />
          <div class="mt-4">
            <a-button type="primary" @click="handleBatchImport">批量导入</a-button>
          </div>
        </a-tab-pane>
      </a-tabs>
    </a-card>

    <a-card title="导入记录">
      <a-table :columns="columns" :data-source="importList" :loading="loading" :pagination="pagination" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'CABINET' ? 'blue' : 'green'">
              {{ record.type === 'CABINET' ? '换电柜' : '电池' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'SUCCESS' ? 'success' : 'error'">
              {{ record.status === 'SUCCESS' ? '成功' : '失败' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">查看</a>
              <a @click="handleAllocate(record)" v-if="record.status === 'SUCCESS'">分配</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="设备详情" v-model:open="detailModalVisible" :footer="null" width="600px">
      <a-descriptions :column="2" bordered v-if="currentDevice">
        <a-descriptions-item label="设备编码">{{ currentDevice.code }}</a-descriptions-item>
        <a-descriptions-item label="设备类型">
          <a-tag :color="currentDevice.type === 'CABINET' ? 'blue' : 'green'">
            {{ currentDevice.type === 'CABINET' ? '换电柜' : '电池' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="设备型号">{{ currentDevice.modelName }}</a-descriptions-item>
        <a-descriptions-item label="序列号">{{ currentDevice.serialNumber }}</a-descriptions-item>
        <a-descriptions-item label="导入状态">
          <a-tag :color="currentDevice.status === 'SUCCESS' ? 'success' : 'error'">
            {{ currentDevice.status === 'SUCCESS' ? '成功' : '失败' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="导入时间">{{ currentDevice.importTime }}</a-descriptions-item>
        <a-descriptions-item label="失败原因" :span="2" v-if="currentDevice.status === 'FAILED'">
          <span class="text-danger">{{ currentDevice.failReason }}</span>
        </a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="分配设备" v-model:open="allocateModalVisible" @ok="handleAllocateSubmit" width="500px">
      <a-form :model="allocateForm" layout="vertical">
        <a-form-item label="分配类型" required>
          <a-select v-model:value="allocateForm.targetType" placeholder="请选择">
            <a-select-option value="FRANCHISE">加盟商</a-select-option>
            <a-select-option value="STATION">站点</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="目标对象" required>
          <a-select v-model:value="allocateForm.targetId" placeholder="请选择" show-search :filter-option="filterOption">
            <a-select-option v-for="item in targetList" :key="item.id" :value="item.id">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="allocateForm.remark" placeholder="请输入备注" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const activeTab = ref('scan')
const scanCode = ref('')
const batchCodes = ref('')
const loading = ref(false)
const detailModalVisible = ref(false)
const allocateModalVisible = ref(false)
const currentDevice = ref(null)

const stats = reactive({ imported: 1256, cabinet: 456, battery: 800, monthlyNew: 89 })

const importList = ref([
  { id: 1, code: 'CAB-20260006', type: 'CABINET', modelName: 'HC-2000', serialNumber: 'SN20260006', status: 'SUCCESS', importTime: '2026-01-20 10:30:00' },
  { id: 2, code: 'BAT-20260004', type: 'BATTERY', modelName: 'BT-48V30A', serialNumber: 'BT20260004', status: 'SUCCESS', importTime: '2026-01-20 10:25:00' },
  { id: 3, code: 'CAB-20260008', type: 'CABINET', modelName: 'HC-3000', serialNumber: 'SN20260008', status: 'FAILED', failReason: '设备已存在', importTime: '2026-01-20 10:20:00' },
])

const targetList = ref([
  { id: 1, name: '加盟商A' },
  { id: 2, name: '加盟商B' },
  { id: 3, name: '站点A' },
  { id: 4, name: '站点B' },
])

const allocateForm = reactive({
  targetType: undefined,
  targetId: undefined,
  remark: '',
})

const pagination = ref({ current: 1, pageSize: 10, total: 3, showSizeChanger: true })

const columns = [
  { title: '设备编码', dataIndex: 'code', key: 'code', width: 140 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '设备型号', dataIndex: 'modelName', key: 'modelName', width: 120 },
  { title: '序列号', dataIndex: 'serialNumber', key: 'serialNumber', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '导入时间', dataIndex: 'importTime', key: 'importTime', width: 180 },
  { title: '操作', key: 'action', width: 150, fixed: 'right' },
]

const filterOption = (input, option) => {
  return option.children[0].children.toLowerCase().indexOf(input.toLowerCase()) >= 0
}

const handleScanImport = (value) => {
  if (!value) {
    message.error('请输入设备编码')
    return
  }
  message.success(`设备 ${value} 导入成功`)
  scanCode.value = ''
}

const handleBatchImport = () => {
  const codes = batchCodes.value.split('\n').filter(code => code.trim())
  if (!codes.length) {
    message.error('请输入设备编码')
    return
  }
  message.success(`成功导入 ${codes.length} 个设备`)
  batchCodes.value = ''
}

const handleViewDetail = (record) => {
  currentDevice.value = record
  detailModalVisible.value = true
}

const handleAllocate = (record) => {
  currentDevice.value = record
  allocateModalVisible.value = true
}

const handleAllocateSubmit = () => {
  if (!allocateForm.targetType || !allocateForm.targetId) {
    message.error('请选择分配对象')
    return
  }
  message.success('分配成功')
  allocateModalVisible.value = false
  Object.assign(allocateForm, { targetType: undefined, targetId: undefined, remark: '' })
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.mt-4 { margin-top: 16px; }
.import-scan { max-width: 500px; margin: 24px auto; }
.scan-tip { text-align: center; color: #999; margin-top: 12px; }
.text-danger { color: #ff4d4f; }
</style>
