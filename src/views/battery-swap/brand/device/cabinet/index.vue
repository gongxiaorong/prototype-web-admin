<template>
  <div class="cabinet-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="6">
        <a-card hoverable>
          <a-statistic title="设备总数" :value="stats.total" />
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

    <a-card title="换电柜管理" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="设备编号">
              <a-input v-model:value="searchForm.cabinetNo" placeholder="请输入设备编号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="型号">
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
              <a-button type="primary" @click="handleSearch">查询</a-button>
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
          <a-button type="primary" @click="handleAdd">新增</a-button>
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

    <a-modal :title="isEdit ? '编辑换电柜' : '新增换电柜'" v-model:visible="modalVisible" :ok-text="isEdit ? '保存' : '确定'" :cancel-text="isEdit ? '取消' : '取消'" :confirm-loading="confirmLoading" @ok="handleSubmit" width="600px">
      <a-form :model="formData" :label-col="{ span: 6 }">
        <a-form-item label="设备型号" required>
          <a-select v-model:value="formData.modelId" placeholder="请选择设备型号">
            <a-select-option v-for="model in cabinetModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="设备编号" required>
          <a-input v-model:value="formData.cabinetNo" placeholder="请输入设备编号" />
        </a-form-item>
        <a-form-item label="品牌">
          <a-select v-model:value="formData.brandId" placeholder="请选择品牌">
            <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="加盟商">
          <a-select v-model:value="formData.franchiseId" placeholder="请选择加盟商">
            <a-select-option v-for="frc in franchiseList" :key="frc.id" :value="frc.id">{{ frc.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="安装位置" required>
          <a-cascader v-model:value="formData.location" :options="locationOptions" placeholder="请选择安装位置" />
        </a-form-item>
        <a-form-item label="详细地址">
          <a-input v-model:value="formData.address" placeholder="请输入详细地址" />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" placeholder="请输入备注信息" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="换电柜详情" v-model:visible="detailModalVisible" :footer="null" width="800px">
      <a-descriptions :column="2" bordered v-if="currentCabinet">
        <a-descriptions-item label="设备编号">{{ currentCabinet.cabinetNo }}</a-descriptions-item>
        <a-descriptions-item label="设备型号">{{ currentCabinet.modelName }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentCabinet.brandName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentCabinet.franchiseName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="总电池数">{{ currentCabinet.totalBattery }}个</a-descriptions-item>
        <a-descriptions-item label="在线电池数">{{ currentCabinet.onlineBattery }}个</a-descriptions-item>
        <a-descriptions-item label="安装位置">{{ currentCabinet.locationText }}</a-descriptions-item>
        <a-descriptions-item label="详细地址">{{ currentCabinet.address || '-' }}</a-descriptions-item>
        <a-descriptions-item label="今日订单">{{ currentCabinet.todayOrders }}</a-descriptions-item>
        <a-descriptions-item label="累计订单">{{ currentCabinet.totalOrders }}</a-descriptions-item>
        <a-descriptions-item label="设备状态">
          <a-badge :status="getStatusBadge(currentCabinet.status)" :text="getStatusText(currentCabinet.status)" />
        </a-descriptions-item>
        <a-descriptions-item label="最后在线">{{ currentCabinet.lastOnlineTime }}</a-descriptions-item>
        <a-descriptions-item label="固件版本">{{ currentCabinet.firmwareVersion }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentCabinet.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal :title="`设备监控 - ${currentCabinet?.cabinetNo || ''}`" v-model:visible="monitorModalVisible" :footer="null" width="1000px">
      <div v-if="currentCabinet">
        <a-row :gutter="16">
          <a-col :span="8">
            <a-card title="设备状态" size="small">
              <a-statistic :title="getStatusText(currentCabinet.status)" :value="currentCabinet.cabinetNo" :value-style="{ color: currentCabinet.status === 'ONLINE' ? '#52c41a' : currentCabinet.status === 'FAULT' ? '#ff4d4f' : '#999' }" />
              <div style="margin-top: 16px;">
                <p><strong>固件版本:</strong>{{ currentCabinet.firmwareVersion }}</p>
                <p><strong>最后在线:</strong>{{ currentCabinet.lastOnlineTime }}</p>
              </div>
            </a-card>
          </a-col>
          <a-col :span="8">
            <a-card title="电池状态" size="small">
              <a-statistic title="在线电池" :value="currentCabinet.onlineBattery" :suffix="`/ ${currentCabinet.totalBattery}`" />
              <a-progress :percent="Math.round((currentCabinet.onlineBattery / currentCabinet.totalBattery) * 100)" style="margin-top: 16px;" />
            </a-card>
          </a-col>
          <a-col :span="8">
            <a-card title="订单统计" size="small">
              <a-statistic title="今日订单" :value="currentCabinet.todayOrders" />
              <a-statistic title="累计订单" :value="currentCabinet.totalOrders" style="margin-top: 16px;" />
            </a-card>
          </a-col>
        </a-row>
        <a-divider />
        <a-card title="电池仓位" size="small">
          <a-row :gutter="8">
            <a-col :span="6" v-for="slot in mockSlots" :key="slot.id">
              <a-tag :color="slot.status === 'OCCUPIED' ? 'green' : slot.status === 'EMPTY' ? 'default' : 'red'" style="width: 100%; text-align: center; margin: 4px 0;">
                {{ slot.id }}: {{ slot.status === 'OCCUPIED' ? slot.batteryCode : slot.status === 'EMPTY' ? '空仓' : '故障' }}
              </a-tag>
            </a-col>
          </a-row>
        </a-card>
      </div>
    </a-modal>

    <a-modal :title="`创建工单 - ${currentCabinet?.cabinetNo || ''}`" v-model:visible="orderModalVisible" @ok="handleSubmitOrder" :confirm-loading="orderLoading" width="600px">
      <a-form :model="orderForm" layout="vertical">
        <a-form-item label="设备编号">
          <a-input v-model:value="orderForm.cabinetNo" disabled />
        </a-form-item>
        <a-form-item label="工单类型" required>
          <a-select v-model:value="orderForm.type" placeholder="请选择工单类型">
            <a-select-option value="MAINTENANCE">保养</a-select-option>
            <a-select-option value="REPAIR">维修</a-select-option>
            <a-select-option value="INSPECTION">巡检</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="问题描述" required>
          <a-textarea v-model:value="orderForm.description" placeholder="请描述问题详情" :rows="4" />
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
          <a-textarea v-model:value="orderForm.remark" placeholder="请输入备注信息" :rows="2" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ cabinetNo: '', brandId: undefined, modelId: undefined, status: undefined })
const brandList = ref([{ id: 1, name: '品牌A' }, { id: 2, name: '品牌B' }, { id: 3, name: '品牌C' }])
const cabinetModels = ref([{ id: 1, name: 'HC-12S 12仓' }, { id: 2, name: 'HC-24S 24仓' }, { id: 3, name: 'SM-8S 8仓' }])
const franchiseList = ref([{ id: 1, name: '加盟商A' }, { id: 2, name: '加盟商B' }, { id: 3, name: '加盟商C' }])
const locationOptions = ref([{ value: '110000', label: '北京市', children: [{ value: '110100', label: '朝阳区' }] }, { value: '310000', label: '上海市', children: [{ value: '310100', label: '浦东新区' }] }])

const stats = computed(() => {
  return {
    total: cabinetList.value.length,
    online: cabinetList.value.filter(item => item.status === 'ONLINE').length,
    offline: cabinetList.value.filter(item => item.status === 'OFFLINE' || item.status === 'FAULT').length,
    fault: cabinetList.value.filter(item => item.status === 'FAULT').length,
  }
})
const cabinetList = ref([
  { id: 1, cabinetNo: 'CAB20260001', modelId: 1, modelName: 'HC-12S 12仓', brandId: 1, brandName: '品牌A', franchiseId: 1, franchiseName: '加盟商A', totalBattery: 12, onlineBattery: 10, todayOrders: 156, totalOrders: 45680, status: 'ONLINE', location: ['110000', '110100'], locationText: '北京朝阳', address: '望京SOHO T1 88层', firmwareVersion: 'v2.1.5', lastOnlineTime: '2026-05-06 10:30', createTime: '2026-01-15 10:30:00' },
  { id: 2, cabinetNo: 'CAB20260002', modelId: 2, modelName: 'HC-24S 24仓', brandId: 1, brandName: '品牌A', franchiseId: 1, franchiseName: '加盟商A', totalBattery: 24, onlineBattery: 22, todayOrders: 234, totalOrders: 67890, status: 'ONLINE', location: ['110000', '110100'], locationText: '北京朝阳', address: '中关村软件园1号楼', firmwareVersion: 'v2.1.5', lastOnlineTime: '2026-05-06 10:28', createTime: '2026-01-15 11:00:00' },
  { id: 3, cabinetNo: 'CAB20260003', modelId: 1, modelName: 'HC-12S 12仓', brandId: 2, brandName: '品牌B', franchiseId: 2, franchiseName: '加盟商B', totalBattery: 12, onlineBattery: 8, todayOrders: 98, totalOrders: 32100, status: 'FAULT', location: ['310000', '310100'], locationText: '上海浦东', address: '陆家嘴环路1000号', firmwareVersion: 'v2.1.4', lastOnlineTime: '2026-05-05 22:15', createTime: '2026-02-20 09:00:00' },
  { id: 4, cabinetNo: 'CAB20260004', modelId: 3, modelName: 'SM-8S 8仓', brandId: 3, brandName: '品牌C', franchiseId: 3, franchiseName: '加盟商C', totalBattery: 8, onlineBattery: 0, todayOrders: 0, totalOrders: 8900, status: 'OFFLINE', location: ['440100', '440100'], locationText: '广州天河', address: '珠江新城A座', firmwareVersion: 'v2.0.8', lastOnlineTime: '2026-04-28 08:30', createTime: '2026-03-10 14:30:00' },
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
  showTotal: (total) => `共${total}条`,
})
const modalVisible = ref(false)
const detailModalVisible = ref(false)
const monitorModalVisible = ref(false)
const orderModalVisible = ref(false)
const isEdit = ref(false)
const currentCabinet = ref(null)
const confirmLoading = ref(false)
const orderLoading = ref(false)
const formData = reactive({ modelId: undefined, cabinetNo: '', brandId: undefined, franchiseId: undefined, location: [], address: '', remark: '' })
const orderForm = reactive({ cabinetNo: '', type: '', description: '', priority: 'MEDIUM', remark: '' })
const mockSlots = ref([
  { id: 1, status: 'OCCUPIED', batteryCode: 'BAT20260001' },
  { id: 2, status: 'OCCUPIED', batteryCode: 'BAT20260002' },
  { id: 3, status: 'EMPTY', batteryCode: '' },
  { id: 4, status: 'OCCUPIED', batteryCode: 'BAT20260003' },
  { id: 5, status: 'FAULT', batteryCode: '' },
  { id: 6, status: 'OCCUPIED', batteryCode: 'BAT20260004' },
  { id: 7, status: 'EMPTY', batteryCode: '' },
  { id: 8, status: 'OCCUPIED', batteryCode: 'BAT20260005' },
  { id: 9, status: 'OCCUPIED', batteryCode: 'BAT20260006' },
  { id: 10, status: 'EMPTY', batteryCode: '' },
  { id: 11, status: 'OCCUPIED', batteryCode: 'BAT20260007' },
  { id: 12, status: 'OCCUPIED', batteryCode: 'BAT20260008' },
])

const columns = [
  { title: '设备编号', dataIndex: 'cabinetNo', key: 'cabinetNo', width: 150 },
  { title: '设备型号', key: 'model', width: 160 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchiseName', key: 'franchiseName', width: 130 },
  { title: '安装位置', dataIndex: 'locationText', key: 'locationText', width: 140 },
  { title: '电池状态', key: 'batteryCount', width: 120 },
  { title: '今日订单', key: 'todayOrders', width: 100 },
  { title: '设备状态', key: 'status', width: 100 },
  { title: '最后在线', dataIndex: 'lastOnlineTime', key: 'lastOnlineTime', width: 150 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusBadge = (s) => ({ ONLINE: 'success', OFFLINE: 'default', FAULT: 'error' }[s] || 'default')
const getStatusText = (s) => ({ ONLINE: '在线', OFFLINE: '离线', FAULT: '故障' }[s] || s)

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.value = { cabinetNo: '', brandId: undefined, modelId: undefined, status: undefined } }
const handleExport = () => message.info('导出功能')
const handleBatchImport = () => message.info('批量导入功能')
const handleAdd = () => { isEdit.value = false; Object.assign(formData, { modelId: undefined, cabinetNo: '', brandId: undefined, franchiseId: undefined, location: [], address: '', remark: '' }); modalVisible.value = true }
const handleView = (record) => { currentCabinet.value = record; detailModalVisible.value = true }
const handleEdit = (record) => { isEdit.value = true; currentCabinet.value = record; Object.assign(formData, { modelId: record.modelId, cabinetNo: record.cabinetNo, brandId: record.brandId, franchiseId: record.franchiseId, location: record.location, address: record.address, remark: '' }); modalVisible.value = true }
const handleMonitor = (record) => { currentCabinet.value = record; monitorModalVisible.value = true }
const handleCreateOrder = (record) => {
  currentCabinet.value = record
  Object.assign(orderForm, { cabinetNo: record.cabinetNo, type: '', description: '', priority: 'MEDIUM', remark: '' })
  orderModalVisible.value = true
}
const handleSubmitOrder = () => {
  if (!orderForm.type || !orderForm.description) {
    message.error('请填写工单类型和问题描述')
    return
  }
  orderLoading.value = true
  setTimeout(() => {
    orderLoading.value = false
    orderModalVisible.value = false
    message.success('工单创建成功')
  }, 500)
}
const handleSubmit = () => { if (!formData.modelId || !formData.cabinetNo) { message.error('请填写设备型号和设备编号'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; modalVisible.value = false; message.success(isEdit.value ? '修改成功' : '新增成功') }, 500) }
</script>

<style scoped></style>
