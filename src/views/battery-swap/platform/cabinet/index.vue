<template>
  <div class="cabinet-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="换电柜总数" :value="stats.total" />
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

    <a-card title="换电柜管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="换电柜编号">
              <a-input v-model:value="searchForm.cabinetNo" placeholder="请输入换电柜编号" />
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
            <a-form-item label="设备型号">
              <a-select v-model:value="searchForm.modelId" placeholder="请选择型号" allow-clear>
                <a-select-option v-for="model in cabinetModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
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
          <a-button type="primary" @click="handleAdd">新增换电柜</a-button>
        </a-space>
      </div>
      <a-table :columns="columns" :data-source="cabinetList" :loading="loading" :pagination="pagination" :scroll="{ x: 1500 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-badge :status="getStatusBadge(record.status)" :text="getStatusText(record.status)" />
          </template>
          <template v-else-if="column.key === 'model'">
            <a-tag>{{ record.modelName }}</a-tag>
          </template>
          <template v-else-if="column.key === 'batteryCount'">
            <a-progress :percent="Math.round((record.onlineBattery / record.totalBattery) * 100)" :success="{ percent: 100 }" size="small" :show-info="false" />
            <span style="font-size: 12px; color: #666;">{{ record.onlineBattery }}/{{ record.totalBattery }}</span>
          </template>
          <template v-else-if="column.key === 'todayOrders'">
            <span style="color: #1890ff; font-weight: 500;">{{ record.todayOrders }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleMonitor(record)">监控</a>
              <a @click="handleCreateOrder(record)">创建工单</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="isEdit ? '编辑换电柜' : '新增换电柜'" v-model:visible="modalVisible" :ok-text="isEdit ? '保存' : '创建'" :cancel-text="'取消'" :confirm-loading="confirmLoading" @ok="handleSubmit" width="600px">
      <a-form :model="formData" :label-col="{ span: 6 }">
        <a-form-item label="设备型号" required>
          <a-select v-model:value="formData.modelId" placeholder="请选择设备型号">
            <a-select-option v-for="model in cabinetModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="换电柜编号" required>
          <a-input v-model:value="formData.cabinetNo" placeholder="请输入编号" />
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
        <a-form-item label="所在城市" required>
          <a-cascader v-model:value="formData.location" :options="locationOptions" placeholder="请选择省/市/区" />
        </a-form-item>
        <a-form-item label="详细地址">
          <a-input v-model:value="formData.address" placeholder="请输入详细地址" />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="换电柜详情" v-model:visible="detailModalVisible" :footer="null" width="800px">
      <a-descriptions :column="2" bordered v-if="currentCabinet">
        <a-descriptions-item label="设备编号">{{ currentCabinet.cabinetNo }}</a-descriptions-item>
        <a-descriptions-item label="设备型号">{{ currentCabinet.modelName }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentCabinet.brandName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentCabinet.franchiseName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="电池槽位">{{ currentCabinet.totalBattery }}槽</a-descriptions-item>
        <a-descriptions-item label="在线电池">{{ currentCabinet.onlineBattery }}个</a-descriptions-item>
        <a-descriptions-item label="所在位置">{{ currentCabinet.locationText }}</a-descriptions-item>
        <a-descriptions-item label="详细地址">{{ currentCabinet.address || '-' }}</a-descriptions-item>
        <a-descriptions-item label="今日订单">{{ currentCabinet.todayOrders }}</a-descriptions-item>
        <a-descriptions-item label="累计订单">{{ currentCabinet.totalOrders }}</a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-badge :status="getStatusBadge(currentCabinet.status)" :text="getStatusText(currentCabinet.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="最后在线时间">{{ currentCabinet.lastOnlineTime }}</a-descriptions-item>
        <a-descriptions-item label="固件版本">{{ currentCabinet.firmwareVersion }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentCabinet.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="换电柜监控" v-model:visible="monitorModalVisible" :footer="null" width="1000px">
      <a-tabs v-model:activeKey="monitorTab">
        <a-tab-pane key="realTime" tab="实时状态">
          <a-row :gutter="16" class="mb-4">
            <a-col :xs="24" :sm="8">
              <a-card hoverable>
                <a-statistic title="设备状态" :value="currentCabinet?.status" :value-style="{ color: getStatusColor(currentCabinet?.status) }">
                  <template #suffix>{{ getStatusText(currentCabinet?.status) }}</template>
                </a-statistic>
              </a-card>
            </a-col>
            <a-col :xs="24" :sm="8">
              <a-card hoverable>
                <a-statistic title="在线电池" :value="currentCabinet?.onlineBattery" />
              </a-card>
            </a-col>
            <a-col :xs="24" :sm="8">
              <a-card hoverable>
                <a-statistic title="今日订单" :value="currentCabinet?.todayOrders" />
              </a-card>
            </a-col>
          </a-row>

          <a-descriptions bordered :column="2" class="mb-4">
            <a-descriptions-item label="环境温度">25°C</a-descriptions-item>
            <a-descriptions-item label="环境湿度">55%</a-descriptions-item>
            <a-descriptions-item label="电压">220V</a-descriptions-item>
            <a-descriptions-item label="功率">1.2kW</a-descriptions-item>
          </a-descriptions>

          <a-divider>仓位状态</a-divider>
          <div class="slot-grid">
            <div v-for="slot in slotList" :key="slot.slotNo" class="slot-item" :class="getSlotClass(slot.status)">
              <div class="slot-label">{{ slot.slotNo }}</div>
              <div v-if="slot.status !== 'EMPTY'" class="slot-info">
                <div>{{ slot.batteryNo }}</div>
                <a-progress :percent="slot.soc" size="small" :status="slot.soc < 30 ? 'exception' : slot.soc < 80 ? 'active' : 'normal'" />
              </div>
              <div v-else class="slot-empty">空闲</div>
            </div>
          </div>
        </a-tab-pane>

        <a-tab-pane key="logs" tab="操作日志">
          <a-table
            :columns="logColumns"
            :data-source="logData"
            :pagination="{ pageSize: 10 }"
            size="small"
          />
        </a-tab-pane>

        <a-tab-pane key="maintenance" tab="维护记录">
          <a-table
            :columns="maintenanceColumns"
            :data-source="maintenanceData"
            :pagination="{ pageSize: 10 }"
            size="small"
          />
        </a-tab-pane>
      </a-tabs>
    </a-modal>

    <a-modal title="创建工单" v-model:visible="orderModalVisible" width="600px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="设备编号">
          <a-input v-model:value="orderForm.cabinetNo" disabled />
        </a-form-item>
        <a-form-item label="工单类型" required>
          <a-select v-model:value="orderForm.type" placeholder="请选择工单类型">
            <a-select-option value="FAULT">故障维修</a-select-option>
            <a-select-option value="MAINTENANCE">定期维护</a-select-option>
            <a-select-option value="INSPECTION">巡检</a-select-option>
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

const searchForm = ref({ cabinetNo: '', brandId: undefined, modelId: undefined, status: undefined })
const brandList = ref([{ id: 1, name: '速换宝' }, { id: 2, name: '易换电' }, { id: 3, name: '快换通' }])
const cabinetModels = ref([{ id: 1, name: 'HC-12S 12槽换电柜' }, { id: 2, name: 'HC-24S 24槽换电柜' }, { id: 3, name: 'SM-8S 8槽换电柜' }])
const franchiseList = ref([{ id: 1, name: '新能源驿站' }, { id: 2, name: '城市换电中心' }, { id: 3, name: '绿色出行站' }])
const locationOptions = ref([{ value: '110000', label: '北京市', children: [{ value: '110100', label: '市辖区' }] }, { value: '310000', label: '上海市', children: [{ value: '310100', label: '市辖区' }] }])

const stats = ref({ total: 1024, online: 956, fault: 23 })
const cabinetList = ref([
  { id: 1, cabinetNo: 'CAB20260001', modelId: 1, modelName: 'HC-12S 12槽换电柜', brandId: 1, brandName: '速换宝', franchiseId: 1, franchiseName: '新能源驿站', totalBattery: 12, onlineBattery: 10, todayOrders: 156, totalOrders: 45680, status: 'ONLINE', location: ['110000', '110100'], locationText: '北京市/市辖区', address: '朝阳区建国路88号', firmwareVersion: 'v2.1.5', lastOnlineTime: '2026-05-06 10:30', createTime: '2026-01-15 10:30:00' },
  { id: 2, cabinetNo: 'CAB20260002', modelId: 2, modelName: 'HC-24S 24槽换电柜', brandId: 1, brandName: '速换宝', franchiseId: 1, franchiseName: '新能源驿站', totalBattery: 24, onlineBattery: 22, todayOrders: 234, totalOrders: 67890, status: 'ONLINE', location: ['110000', '110100'], locationText: '北京市/市辖区', address: '海淀区中关村大街1号', firmwareVersion: 'v2.1.5', lastOnlineTime: '2026-05-06 10:28', createTime: '2026-01-15 11:00:00' },
  { id: 3, cabinetNo: 'CAB20260003', modelId: 1, modelName: 'HC-12S 12槽换电柜', brandId: 2, brandName: '易换电', franchiseId: 2, franchiseName: '城市换电中心', totalBattery: 12, onlineBattery: 8, todayOrders: 98, totalOrders: 32100, status: 'FAULT', location: ['310000', '310100'], locationText: '上海市/市辖区', address: '浦东新区张江路100号', firmwareVersion: 'v2.1.4', lastOnlineTime: '2026-05-05 22:15', createTime: '2026-02-20 09:00:00' },
  { id: 4, cabinetNo: 'CAB20260004', modelId: 3, modelName: 'SM-8S 8槽换电柜', brandId: 3, brandName: '快换通', franchiseId: 3, franchiseName: '绿色出行站', totalBattery: 8, onlineBattery: 0, todayOrders: 0, totalOrders: 8900, status: 'OFFLINE', location: ['440100', '440100'], locationText: '广州市/广州市', address: '天河区软件园A栋', firmwareVersion: 'v2.0.8', lastOnlineTime: '2026-04-28 08:30', createTime: '2026-03-10 14:30:00' },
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
const monitorModalVisible = ref(false)
const orderModalVisible = ref(false)
const isEdit = ref(false)
const currentCabinet = ref(null)
const confirmLoading = ref(false)
const formData = reactive({ modelId: undefined, cabinetNo: '', brandId: undefined, franchiseId: undefined, location: [], address: '', remark: '' })
const monitorTab = ref('realTime')
const orderForm = reactive({ cabinetNo: '', type: undefined, description: '', priority: 'MEDIUM' })

const slotList = ref([
  { slotNo: '1号槽', status: 'FULL', batteryNo: 'BAT001', soc: 95 },
  { slotNo: '2号槽', status: 'CHARGING', batteryNo: 'BAT002', soc: 45 },
  { slotNo: '3号槽', status: 'EMPTY', batteryNo: '', soc: 0 },
  { slotNo: '4号槽', status: 'FULL', batteryNo: 'BAT003', soc: 88 },
  { slotNo: '5号槽', status: 'FULL', batteryNo: 'BAT004', soc: 92 },
  { slotNo: '6号槽', status: 'CHARGING', batteryNo: 'BAT005', soc: 30 },
])

const logColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '操作类型', key: 'type', width: 120 },
  { title: '操作内容', dataIndex: 'content', key: 'content' },
  { title: '操作人员', dataIndex: 'operator', key: 'operator', width: 120 },
]

const logData = ref([
  { id: 1, time: '2026-05-06 10:30:00', type: 'STATUS', typeText: '状态变更', content: '设备上线', operator: '系统' },
  { id: 2, time: '2026-05-06 10:15:00', type: 'BATTERY', typeText: '电池操作', content: '完成换电1次', operator: '系统' },
  { id: 3, time: '2026-05-06 09:00:00', type: 'MAINTENANCE', typeText: '维护操作', content: '远程检查完成', operator: '管理员' },
])

const maintenanceColumns = [
  { title: '时间', dataIndex: 'time', key: 'time', width: 180 },
  { title: '维护类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '维护内容', dataIndex: 'content', key: 'content' },
  { title: '维护人员', dataIndex: 'operator', key: 'operator', width: 120 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
]

const maintenanceData = ref([
  { id: 1, time: '2026-05-05 15:00:00', type: '常规检查', content: '设备常规检查，一切正常', operator: '张工', status: '已完成' },
  { id: 2, time: '2026-04-28 10:30:00', type: '固件升级', content: '设备固件升级到v2.1.5', operator: '李工', status: '已完成' },
])

const columns = [
  { title: '设备编号', dataIndex: 'cabinetNo', key: 'cabinetNo', width: 150 },
  { title: '设备型号', key: 'model', width: 160 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 130 },
  { title: '位置', dataIndex: 'locationText', key: 'locationText', width: 140 },
  { title: '电池槽位', key: 'batteryCount', width: 120 },
  { title: '今日订单', key: 'todayOrders', width: 100 },
  { title: '状态', key: 'status', width: 100 },
  { title: '最后在线', dataIndex: 'lastOnlineTime', key: 'lastOnlineTime', width: 150 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusBadge = (s) => ({ ONLINE: 'success', OFFLINE: 'default', FAULT: 'error' }[s] || 'default')
const getStatusText = (s) => ({ ONLINE: '在线', OFFLINE: '离线', FAULT: '故障' }[s] || s)
const getStatusColor = (s) => ({ ONLINE: '#52c41a', OFFLINE: '#d9d9d9', FAULT: '#ff4d4f' }[s] || '#d9d9d9')
const getSlotClass = (s) => {
  const classes = { EMPTY: 'slot-empty', CHARGING: 'slot-charging', FULL: 'slot-full' }
  return classes[s] || 'slot-full'
}
const getLogTypeColor = (t) => {
  const colors = { STATUS: 'blue', BATTERY: 'green', MAINTENANCE: 'orange' }
  return colors[t] || 'default'
}

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { cabinetNo: '', brandId: undefined, modelId: undefined, status: undefined } }
const handleExport = () => message.info('导出')
const handleBatchImport = () => message.info('批量导入')
const handleAdd = () => { isEdit.value = false; Object.assign(formData, { modelId: undefined, cabinetNo: '', brandId: undefined, franchiseId: undefined, location: [], address: '', remark: '' }); modalVisible.value = true }
const handleView = (record) => { currentCabinet.value = record; detailModalVisible.value = true }
const handleEdit = (record) => { isEdit.value = true; currentCabinet.value = record; Object.assign(formData, { modelId: record.modelId, cabinetNo: record.cabinetNo, brandId: record.brandId, franchiseId: record.franchiseId, location: record.location, address: record.address, remark: '' }); modalVisible.value = true }
const handleMonitor = (record) => { currentCabinet.value = record; monitorTab.value = 'realTime'; monitorModalVisible.value = true }
const handleCreateOrder = (record) => { Object.assign(orderForm, { cabinetNo: record.cabinetNo, type: undefined, description: '', priority: 'MEDIUM' }); orderModalVisible.value = true }
const handleSubmitOrder = () => { if (!orderForm.type || !orderForm.description) { message.error('请填写必填项'); return }; message.success('工单创建成功'); orderModalVisible.value = false }
const handleSubmit = () => { if (!formData.modelId || !formData.cabinetNo) { message.error('请填写必填项'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; modalVisible.value = false; message.success(isEdit.value ? '保存成功' : '创建成功') }, 500) }
</script>

<style scoped>
.slot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
}
.slot-item {
  border: 2px solid #e8e8e8;
  border-radius: 8px;
  padding: 12px;
  text-align: center;
  min-height: 100px;
}
.slot-item.slot-empty {
  border-color: #d9d9d9;
  background-color: #fafafa;
}
.slot-item.slot-charging {
  border-color: #1890ff;
  background-color: #e6f7ff;
}
.slot-item.slot-full {
  border-color: #52c41a;
  background-color: #f6ffed;
}
.slot-label {
  font-weight: bold;
  margin-bottom: 8px;
  color: #1890ff;
}
.slot-info div {
  font-size: 12px;
  margin-bottom: 4px;
  word-break: break-all;
}
.slot-empty {
  color: #999;
  line-height: 70px;
}
</style>
