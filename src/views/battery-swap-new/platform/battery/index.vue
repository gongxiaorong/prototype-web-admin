<template>
  <div class="battery-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="电池总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="在线数量" :value="stats.online" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="故障数量" :value="stats.fault" :value-style="{ color: '#ff4d4f' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="电池管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="searchForm.batteryNo" placeholder="请输入电池编号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="所属品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="电池型号">
              <a-select v-model:value="searchForm.modelId" placeholder="请选择电池型号" allow-clear>
                <a-select-option v-for="model in batteryModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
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

    <a-card>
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
              <a @click="handleView(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleTrack(record)">追踪</a>
              <a @click="handleCreateOrder(record)">创建工单</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="isEdit ? '编辑电池' : '新增电池'" v-model:visible="modalVisible" :ok-text="isEdit ? '保存' : '创建'" :cancel-text="'取消'" :confirm-loading="confirmLoading" @ok="handleSubmit" width="600px">
      <a-form :model="formData" :label-col="{ span: 6 }">
        <a-form-item label="电池型号" required>
          <a-select v-model:value="formData.modelId" placeholder="请选择电池型号">
            <a-select-option v-for="model in batteryModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="电池编号" required>
          <a-input v-model:value="formData.batteryNo" placeholder="请输入编号" />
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
        <a-form-item label="电池序列号">
          <a-input v-model:value="formData.sn" placeholder="请输入序列号" />
        </a-form-item>
        <a-form-item label="生产日期">
          <a-date-picker v-model:value="formData.manufactureDate" placeholder="请选择" />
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
        <a-descriptions-item label="电池序列号">{{ currentBattery.sn }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentBattery.brandName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentBattery.franchiseName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="绑定状态">
          <a-tag :color="currentBattery.bindStatus === 'BOUND' ? 'green' : 'default'">{{ currentBattery.bindStatus === 'BOUND' ? '已绑定' : '未绑定' }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="当前电量">{{ currentBattery.soc }}%</a-descriptions-item>
        <a-descriptions-item label="当前电压">{{ currentBattery.voltage }}V</a-descriptions-item>
        <a-descriptions-item label="累计充电次数">{{ currentBattery.chargeCount }}次</a-descriptions-item>
        <a-descriptions-item label="累计放电次数">{{ currentBattery.dischargeCount }}次</a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-badge :status="getStatusBadge(currentBattery.status)" :text="getStatusText(currentBattery.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="生产日期">{{ currentBattery.manufactureDate }}</a-descriptions-item>
        <a-descriptions-item label="最后在线时间">{{ currentBattery.lastOnlineTime }}</a-descriptions-item>
        <a-descriptions-item label="固件版本">{{ currentBattery.firmwareVersion }}</a-descriptions-item>
        <a-descriptions-item label="创建时间" :span="2">{{ currentBattery.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="电池追踪" v-model:visible="trackModalVisible" :footer="null" width="1000px">
      <a-tabs v-model:activeKey="trackTab">
        <a-tab-pane key="current" tab="当前位置">
          <a-descriptions :column="2" bordered class="mb-4">
            <a-descriptions-item label="所属换电站">{{ currentBattery?.stationName || '-' }}</a-descriptions-item>
            <a-descriptions-item label="所属换电柜">{{ currentBattery?.cabinetName || '-' }}</a-descriptions-item>
            <a-descriptions-item label="所在仓位">{{ currentBattery?.slotNo || '-' }}</a-descriptions-item>
            <a-descriptions-item label="最后更新时间">{{ currentBattery?.lastOnlineTime || '-' }}</a-descriptions-item>
          </a-descriptions>
        </a-tab-pane>

        <a-tab-pane key="history" tab="位置历史">
          <a-table
            :columns="trackHistoryColumns"
            :data-source="trackHistoryData"
            :pagination="{ pageSize: 10 }"
            size="small"
          />
        </a-tab-pane>

        <a-tab-pane key="battery" tab="电池历史">
          <a-table
            :columns="batteryHistoryColumns"
            :data-source="batteryHistoryData"
            :pagination="{ pageSize: 10 }"
            size="small"
          />
        </a-tab-pane>
      </a-tabs>
    </a-modal>

    <a-modal title="创建工单" v-model:visible="orderModalVisible" width="600px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="电池编号">
          <a-input v-model:value="orderForm.batteryNo" disabled />
        </a-form-item>
        <a-form-item label="工单类型" required>
          <a-select v-model:value="orderForm.type" placeholder="请选择工单类型">
            <a-select-option value="FAULT">故障维修</a-select-option>
            <a-select-option value="MAINTENANCE">电池维护</a-select-option>
            <a-select-option value="INSPECTION">电池检测</a-select-option>
            <a-select-option value="REPLACEMENT">电池更换</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="问题描述" required>
          <a-textarea v-model:value="orderForm.description" placeholder="请描述问题或需求" :rows="4" />
        </a-form-item>
        <a-form-item label="优先级">
          <a-select v-model:value="orderForm.priority" placeholder="请选择优先级">
            <a-select-option value="HIGH">高</a-select-option>
            <a-select-option value="MEDIUM">中</a-select-option>
            <a-select-option value="LOW">低</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
      <template #footer>
        <a-space>
          <a-button @click="orderModalVisible = false">取消</a-button>
          <a-button type="primary" @click="handleSubmitOrder">提交</a-button>
        </a-space>
      </template>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ batteryNo: '', brandId: undefined, modelId: undefined, status: undefined })
const brandList = ref([{ id: 1, name: '速换宝' }, { id: 2, name: '易换电' }, { id: 3, name: '快换通' }])
const batteryModels = ref([{ id: 1, name: 'BT-4820 48V20Ah锂电池' }, { id: 2, name: 'BT-6020 60V20Ah锂电池' }, { id: 3, name: 'BT-4826 48V26Ah锂电池' }])
const franchiseList = ref([{ id: 1, name: '新能源驿站' }, { id: 2, name: '城市换电中心' }, { id: 3, name: '绿色出行站' }])

const stats = ref({ total: 10240, online: 8526, fault: 156 })
const batteryList = ref([
  { id: 1, batteryNo: 'BAT20260001', modelId: 1, modelName: 'BT-4820 48V20Ah锂电池', sn: 'SN20260001', brandId: 1, brandName: '速换宝', franchiseId: 1, franchiseName: '新能源驿站', soc: 85, voltage: 52.5, chargeCount: 456, dischargeCount: 512, bindStatus: 'BOUND', status: 'ONLINE', firmwareVersion: 'v1.5.2', manufactureDate: '2026-01-10', lastOnlineTime: '2026-05-06 10:30', createTime: '2026-01-10 10:00:00' },
  { id: 2, batteryNo: 'BAT20260002', modelId: 1, modelName: 'BT-4820 48V20Ah锂电池', sn: 'SN20260002', brandId: 1, brandName: '速换宝', franchiseId: 1, franchiseName: '新能源驿站', soc: 92, voltage: 52.8, chargeCount: 389, dischargeCount: 445, bindStatus: 'BOUND', status: 'ONLINE', firmwareVersion: 'v1.5.2', manufactureDate: '2026-01-10', lastOnlineTime: '2026-05-06 10:28', createTime: '2026-01-10 11:00:00' },
  { id: 3, batteryNo: 'BAT20260003', modelId: 2, modelName: 'BT-6020 60V20Ah锂电池', sn: 'SN20260003', brandId: 2, brandName: '易换电', franchiseId: 2, franchiseName: '城市换电中心', soc: 23, voltage: 58.2, chargeCount: 678, dischargeCount: 756, bindStatus: 'BOUND', status: 'ONLINE', firmwareVersion: 'v1.5.1', manufactureDate: '2026-01-15', lastOnlineTime: '2026-05-06 10:25', createTime: '2026-01-15 09:00:00' },
  { id: 4, batteryNo: 'BAT20260004', modelId: 3, modelName: 'BT-4826 48V26Ah锂电池', sn: 'SN20260004', brandId: 1, brandName: '速换宝', franchiseId: null, franchiseName: null, soc: 0, voltage: 0, chargeCount: 123, dischargeCount: 145, bindStatus: 'UNBOUND', status: 'FAULT', firmwareVersion: 'v1.4.8', manufactureDate: '2026-02-01', lastOnlineTime: '2026-05-01 22:15', createTime: '2026-02-01 14:00:00' },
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
const formData = reactive({ modelId: undefined, batteryNo: '', sn: '', brandId: undefined, franchiseId: undefined, manufactureDate: null, remark: '' })
const trackTab = ref('current')
const orderForm = reactive({ batteryNo: '', type: undefined, description: '', priority: 'MEDIUM' })

const trackHistoryColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '换电站', dataIndex: 'stationName', key: 'stationName', width: 160 },
  { title: '换电柜', dataIndex: 'cabinetName', key: 'cabinetName', width: 160 },
  { title: '仓位', dataIndex: 'slotNo', key: 'slotNo', width: 100 },
  { title: '操作类型', dataIndex: 'type', key: 'type', width: 120 },
]

const trackHistoryData = ref([
  { id: 1, time: '2026-05-06 10:30:00', stationName: '科技园站', cabinetName: 'A柜', slotNo: '1号槽', type: '换电取出' },
  { id: 2, time: '2026-05-06 10:15:00', stationName: '科技园站', cabinetName: 'A柜', slotNo: '1号槽', type: '换电放入' },
  { id: 3, time: '2026-05-06 09:00:00', stationName: '科技园站', cabinetName: 'B柜', slotNo: '3号槽', type: '换电取出' },
])

const batteryHistoryColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: 'SOC(%)', dataIndex: 'soc', key: 'soc', width: 100 },
  { title: '电压(V)', dataIndex: 'voltage', key: 'voltage', width: 100 },
  { title: '温度(°C)', dataIndex: 'temperature', key: 'temperature', width: 100 },
  { title: '备注', dataIndex: 'remark', key: 'remark' },
]

const batteryHistoryData = ref([
  { id: 1, time: '2026-05-06 10:30:00', type: '充电', soc: 95, voltage: 52.5, temperature: 28, remark: '充电完成' },
  { id: 2, time: '2026-05-06 10:15:00', type: '放电', soc: 45, voltage: 50.2, temperature: 32, remark: '换电过程' },
  { id: 3, time: '2026-05-06 09:00:00', type: '充电', soc: 88, voltage: 52.3, temperature: 26, remark: '正常充电' },
])

const columns = [
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 150 },
  { title: '电池型号', key: 'model', width: 180 },
  { title: '电池序列号', dataIndex: 'sn', key: 'sn', width: 140 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 130 },
  { title: '当前电量', key: 'soc', width: 120 },
  { title: '绑定状态', key: 'bindStatus', width: 100 },
  { title: '状态', key: 'status', width: 100 },
  { title: '最后在线', dataIndex: 'lastOnlineTime', key: 'lastOnlineTime', width: 150 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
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
const handleTrack = (record) => { currentBattery.value = record; trackTab.value = 'current'; trackModalVisible.value = true }
const handleCreateOrder = (record) => { orderForm.batteryNo = record.batteryNo; orderForm.type = undefined; orderForm.description = ''; orderForm.priority = 'MEDIUM'; orderModalVisible.value = true }
const handleSubmitOrder = () => { if (!orderForm.type || !orderForm.description) { message.error('请填写必填项'); return }; message.success('工单创建成功'); orderModalVisible.value = false }
const handleSubmit = () => { if (!formData.modelId || !formData.batteryNo) { message.error('请填写必填项'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; modalVisible.value = false; message.success(isEdit.value ? '保存成功' : '创建成功') }, 500) }
</script>

<style scoped></style>
