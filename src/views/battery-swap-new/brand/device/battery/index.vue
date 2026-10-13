<template>
  <div class="battery-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="电池总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="在线数量" :value="stats.online" :value-style="{ color: '#52c41a' }">
            <template #suffix>台</template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="离线数量" :value="stats.offline" :value-style="{ color: '#ff4d4f' }">
            <template #suffix>台</template>
          </a-statistic>
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="故障数量" :value="stats.fault" :value-style="{ color: '#faad14' }">
            <template #suffix>台</template>
          </a-statistic>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="电池管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="searchForm.batteryNo" placeholder="请输入电池编号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择" allow-clear>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池型号">
              <a-select v-model:value="searchForm.modelId" placeholder="请选择" allow-clear>
                <a-select-option v-for="model in batteryModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" allow-clear>
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <div class="flex justify-end mb-4">
        <a-space>
          <a-button @click="handleExport">导出</a-button>
          <a-button type="primary" @click="handleBatchImport">批量导入</a-button>
          <a-button type="primary" @click="handleAdd">新增电池</a-button>
        </a-space>
      </div>
      <a-table :columns="columns" :data-source="batteryList" :loading="loading" :pagination="pagination" :scroll="{ x: 1500 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'model'">
            <a-tag>{{ record.modelName }}</a-tag>
          </template>
          <template v-else-if="column.key === 'soc'">
            <a-progress :percent="record.soc" :stroke-color="getSocColor(record.soc)" size="small">
              <template #format>{{ record.soc }}%</template>
            </a-progress>
          </template>
          <template v-else-if="column.key === 'bindStatus'">
            <a-tag :color="record.bindStatus === 'BOUND' ? 'green' : 'default'">{{ record.bindStatus === 'BOUND' ? '已绑定' : '未绑定' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">查看</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleTrack(record)">追踪</a>
              <a danger @click="handleCreateOrder(record)">报修</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="isEdit ? '编辑电池' : '新增电池'" v-model:visible="modalVisible" :ok-text="isEdit ? '保存' : '创建'" :cancel-text="取消" :confirm-loading="confirmLoading" @ok="handleSubmit" width="600px">
      <a-form :model="formData" :label-col="{ span: 6 }">
        <a-form-item label="电池型号" required>
          <a-select v-model:value="formData.modelId" placeholder="请选择">
            <a-select-option v-for="model in batteryModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="电池编号" required>
          <a-input v-model:value="formData.batteryNo" placeholder="请输入电池编号" />
        </a-form-item>
        <a-form-item label="所属品牌">
          <a-select v-model:value="formData.brandId" placeholder="请选择">
            <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="所属加盟商">
          <a-select v-model:value="formData.franchiseId" placeholder="请选择">
            <a-select-option v-for="frc in franchiseList" :key="frc.id" :value="frc.id">{{ frc.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="序列号">
          <a-input v-model:value="formData.sn" placeholder="请输入序列号" />
        </a-form-item>
        <a-form-item label="生产日期">
          <a-date-picker v-model:value="formData.manufactureDate" placeholder="请选择日期" />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="电池详情" v-model:visible="detailModalVisible" :footer="null" width="800px">
      <a-descriptions :column="2" bordered v-if="currentBattery">
        <a-descriptions-item label="电池编号">{{ currentBattery.batteryNo }}</a-descriptions-item>
        <a-descriptions-item label="电池型号">{{ currentBattery.modelName }}</a-descriptions-item>
        <a-descriptions-item label="序列号">{{ currentBattery.sn }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentBattery.brandName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentBattery.franchiseName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="绑定状态">
          <a-tag :color="currentBattery.bindStatus === 'BOUND' ? 'green' : 'default'">{{ currentBattery.bindStatus === 'BOUND' ? '已绑定' : '未绑定' }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="电量">{{ currentBattery.soc }}%</a-descriptions-item>
        <a-descriptions-item label="电压">{{ currentBattery.voltage }}V</a-descriptions-item>
        <a-descriptions-item label="充电次数">{{ currentBattery.chargeCount }}次</a-descriptions-item>
        <a-descriptions-item label="放电次数">{{ currentBattery.dischargeCount }}次</a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-badge :status="getStatusBadge(currentBattery.status)" :text="getStatusText(currentBattery.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="生产日期">{{ currentBattery.manufactureDate }}</a-descriptions-item>
        <a-descriptions-item label="最后在线时间">{{ currentBattery.lastOnlineTime }}</a-descriptions-item>
        <a-descriptions-item label="固件版本">{{ currentBattery.firmwareVersion }}</a-descriptions-item>
        <a-descriptions-item label="创建时间" :span="2">{{ currentBattery.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal :title="`电池追踪 - ${currentBattery?.batteryNo || ''}`" v-model:visible="trackModalVisible" :footer="null" width="1000px">
      <div v-if="currentBattery">
        <a-card title="当前状态" size="small" class="mb-4">
          <a-row :gutter="16">
            <a-col :span="8">
              <a-statistic title="电量" :value="currentBattery.soc" suffix="%" :value-style="{ color: getSocColor(currentBattery.soc) }" />
            </a-col>
            <a-col :span="8">
              <a-statistic title="电压" :value="currentBattery.voltage" suffix="V" />
            </a-col>
            <a-col :span="8">
              <a-statistic :title="getStatusText(currentBattery.status)" :value="currentBattery.lastOnlineTime" />
            </a-col>
          </a-row>
        </a-card>
        <a-card title="追踪轨迹" size="small">
          <a-table :columns="trackColumns" :data-source="mockTrackData" :pagination="false" size="small" />
        </a-card>
      </div>
    </a-modal>

    <a-modal :title="`报修工单 - ${currentBattery?.batteryNo || ''}`" v-model:visible="orderModalVisible" @ok="handleSubmitOrder" :confirm-loading="orderLoading" width="600px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="电池编号">
          <a-input v-model:value="orderForm.batteryNo" disabled />
        </a-form-item>
        <a-form-item label="工单类型" required>
          <a-select v-model:value="orderForm.type" placeholder="请选择">
            <a-select-option value="MAINTENANCE">保养</a-select-option>
            <a-select-option value="REPAIR">维修</a-select-option>
            <a-select-option value="CALIBRATION">校准</a-select-option>
            <a-select-option value="RETIREMENT">报废</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="问题描述" required>
          <a-textarea v-model:value="orderForm.description" placeholder="请描述问题" :rows="4" />
        </a-form-item>
        <a-form-item label="优先级">
          <a-radio-group v-model:value="orderForm.priority">
            <a-radio value="LOW">低</a-radio>
            <a-radio value="MEDIUM">中</a-radio>
            <a-radio value="HIGH">高</a-radio>
            <a-radio value="URGENT">紧急</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="orderForm.remark" placeholder="请输入备注" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ batteryNo: '', brandId: undefined, modelId: undefined, status: undefined })
const brandList = ref([{ id: 1, name: '速电品牌' }, { id: 2, name: '测试品牌' }, { id: 3, name: '第三方品牌' }])
const batteryModels = ref([{ id: 1, name: 'BT-4820 48V20Ah电池' }, { id: 2, name: 'BT-6020 60V20Ah电池' }, { id: 3, name: 'BT-4826 48V26Ah电池' }])
const franchiseList = ref([{ id: 1, name: '北京加盟商' }, { id: 2, name: '上海加盟商' }, { id: 3, name: '广州加盟商' }])

const stats = computed(() => {
  return {
    total: batteryList.value.length,
    online: batteryList.value.filter(item => item.status === 'ONLINE').length,
    offline: batteryList.value.filter(item => item.status === 'OFFLINE' || item.status === 'FAULT').length,
    fault: batteryList.value.filter(item => item.status === 'FAULT').length,
  }
})
const batteryList = ref([
  { id: 1, batteryNo: 'BAT20260001', modelId: 1, modelName: 'BT-4820 48V20Ah电池', sn: 'SN20260001', brandId: 1, brandName: '速电品牌', franchiseId: 1, franchiseName: '北京加盟商', soc: 85, voltage: 52.5, chargeCount: 456, dischargeCount: 512, bindStatus: 'BOUND', status: 'ONLINE', firmwareVersion: 'v1.5.2', manufactureDate: '2026-01-10', lastOnlineTime: '2026-05-06 10:30', createTime: '2026-01-10 10:00:00' },
  { id: 2, batteryNo: 'BAT20260002', modelId: 1, modelName: 'BT-4820 48V20Ah电池', sn: 'SN20260002', brandId: 1, brandName: '速电品牌', franchiseId: 1, franchiseName: '北京加盟商', soc: 92, voltage: 52.8, chargeCount: 389, dischargeCount: 445, bindStatus: 'BOUND', status: 'ONLINE', firmwareVersion: 'v1.5.2', manufactureDate: '2026-01-10', lastOnlineTime: '2026-05-06 10:28', createTime: '2026-01-10 11:00:00' },
  { id: 3, batteryNo: 'BAT20260003', modelId: 2, modelName: 'BT-6020 60V20Ah电池', sn: 'SN20260003', brandId: 2, brandName: '测试品牌', franchiseId: 2, franchiseName: '上海加盟商', soc: 23, voltage: 58.2, chargeCount: 678, dischargeCount: 756, bindStatus: 'BOUND', status: 'ONLINE', firmwareVersion: 'v1.5.1', manufactureDate: '2026-01-15', lastOnlineTime: '2026-05-06 10:25', createTime: '2026-01-15 09:00:00' },
  { id: 4, batteryNo: 'BAT20260004', modelId: 3, modelName: 'BT-4826 48V26Ah电池', sn: 'SN20260004', brandId: 1, brandName: '速电品牌', franchiseId: null, franchiseName: null, soc: 0, voltage: 0, chargeCount: 123, dischargeCount: 145, bindStatus: 'UNBOUND', status: 'FAULT', firmwareVersion: 'v1.4.8', manufactureDate: '2026-02-01', lastOnlineTime: '2026-05-01 22:15', createTime: '2026-02-01 14:00:00' },
])
const loading = ref(false)
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 4,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})
const modalVisible = ref(false)
const detailModalVisible = ref(false)
const trackModalVisible = ref(false)
const orderModalVisible = ref(false)
const isEdit = ref(false)
const currentBattery = ref(null)
const confirmLoading = ref(false)
const orderLoading = ref(false)
const formData = reactive({ modelId: undefined, batteryNo: '', sn: '', brandId: undefined, franchiseId: undefined, manufactureDate: null, remark: '' })
const orderForm = reactive({ batteryNo: '', type: '', description: '', priority: 'MEDIUM', remark: '' })
const trackColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '位置', dataIndex: 'location', key: 'location', width: 200 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 120 },
  { title: '电量', dataIndex: 'soc', key: 'soc', width: 100 },
  { title: '事件', dataIndex: 'event', key: 'event' },
]
const mockTrackData = ref([
  { id: 1, time: '2026-05-06 10:30:00', location: '国贸站88号柜', status: '使用中', soc: '85%', event: '电池正在使用' },
  { id: 2, time: '2026-05-06 08:15:00', location: 'CBD站', status: '充电中', soc: '45%', event: '开始充电' },
  { id: 3, time: '2026-05-06 07:30:00', location: '国贸站88号柜', status: '空闲', soc: '92%', event: '电池归还' },
  { id: 4, time: '2026-05-05 22:45:00', location: '国贸站88号柜', status: '使用中', soc: '23%', event: '电池借出' },
  { id: 5, time: '2026-05-05 20:10:00', location: '望京站', status: '充电中', soc: '56%', event: '开始充电' },
])

const columns = [
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 150 },
  { title: '电池型号', key: 'model', width: 180 },
  { title: '序列号', dataIndex: 'sn', key: 'sn', width: 140 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 130 },
  { title: '电量', key: 'soc', width: 120 },
  { title: '绑定状态', key: 'bindStatus', width: 100 },
  { title: '设备状态', key: 'status', width: 100 },
  { title: '最后在线时间', dataIndex: 'lastOnlineTime', key: 'lastOnlineTime', width: 150 },
  { title: '操作', key: 'action', width: 220, fixed: 'right' },
]

const getStatusBadge = (s) => ({ ONLINE: 'success', OFFLINE: 'default', FAULT: 'error' }[s] || 'default')
const getStatusText = (s) => ({ ONLINE: '在线', OFFLINE: '离线', FAULT: '故障' }[s] || s)
const getSocColor = (soc) => { if (soc >= 60) return '#52c41a'; if (soc >= 30) return '#faad14'; return '#ff4d4f' }

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { batteryNo: '', brandId: undefined, modelId: undefined, status: undefined } }
const handleExport = () => message.info('导出')
const handleBatchImport = () => message.info('批量导入')
const handleAdd = () => { isEdit.value = false; Object.assign(formData, { modelId: undefined, batteryNo: '', sn: '', brandId: undefined, franchiseId: undefined, manufactureDate: null, remark: '' }); modalVisible.value = true }
const handleView = (record) => { currentBattery.value = record; detailModalVisible.value = true }
const handleEdit = (record) => { isEdit.value = true; currentBattery.value = record; Object.assign(formData, { modelId: record.modelId, batteryNo: record.batteryNo, sn: record.sn, brandId: record.brandId, franchiseId: record.franchiseId, manufactureDate: null, remark: '' }); modalVisible.value = true }
const handleTrack = (record) => { currentBattery.value = record; trackModalVisible.value = true }
const handleCreateOrder = (record) => {
  currentBattery.value = record
  Object.assign(orderForm, { batteryNo: record.batteryNo, type: '', description: '', priority: 'MEDIUM', remark: '' })
  orderModalVisible.value = true
}
const handleSubmitOrder = () => {
  if (!orderForm.type || !orderForm.description) {
    message.error('请填写完整信息')
    return
  }
  orderLoading.value = true
  setTimeout(() => {
    orderLoading.value = false
    orderModalVisible.value = false
    message.success('工单创建成功')
  }, 500)
}
const handleSubmit = () => { if (!formData.modelId || !formData.batteryNo) { message.error('请填写完整信息'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; modalVisible.value = false; message.success(isEdit.value ? '编辑成功' : '创建成功') }, 500) }
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
</style>
