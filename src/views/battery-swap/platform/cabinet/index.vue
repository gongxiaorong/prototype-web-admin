<template>
  <div class="cabinet-list p-5">
    <a-card title="换电柜管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="6">
            <a-form-item label="换电柜编号">
              <a-input v-model:value="searchForm.cabinetNo" placeholder="请输入换电柜编号" class="w-full" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6">
            <a-form-item label="所属品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear class="w-full">
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6">
            <a-form-item label="设备型号">
              <a-select v-model:value="searchForm.modelId" placeholder="请选择型号" allow-clear class="w-full">
                <a-select-option v-for="model in cabinetModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="12" :md="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear class="w-full">
                <a-select-option value="ONLINE">在线</a-select-option>
                <a-select-option value="OFFLINE">离线</a-select-option>
                <a-select-option value="FAULT">故障</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row class="mt-4">
          <a-col :xs="24" class="flex justify-end">
            <a-space>
              <a-button type="primary" @click="handleSearch">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-statistic title="换电柜总数" :value="stats.total" />
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-statistic title="在线数量" :value="stats.online" :value-style="{ color: '#52c41a' }" />
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-statistic title="故障数量" :value="stats.fault" :value-style="{ color: '#ff4d4f' }" />
      </a-col>
    </a-row>

    <a-card>
      <template #extra>
        <a-space>
          <a-button @click="handleExport">导出</a-button>
          <a-button type="primary" @click="handleBatchImport">批量导入</a-button>
          <a-button type="primary" @click="handleAdd">新增换电柜</a-button>
        </a-space>
      </template>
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
            <span class="battery-count-text">{{ record.onlineBattery }}/{{ record.totalBattery }}</span>
          </template>
          <template v-else-if="column.key === 'todayOrders'">
            <span class="text-primary">{{ record.todayOrders }}</span>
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

    <a-modal :title="isEdit ? '编辑换电柜' : '新增换电柜'" v-model:visible="modalVisible" :footer="null" width="700px">
      <a-form :model="formData" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="设备型号" required>
              <a-select v-model:value="formData.modelId" placeholder="请选择设备型号">
                <a-select-option v-for="model in cabinetModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="换电柜编号" required>
              <a-input v-model:value="formData.cabinetNo" placeholder="请输入编号" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所属品牌">
              <a-select v-model:value="formData.brandId" placeholder="请选择">
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="所属加盟商">
              <a-select v-model:value="formData.franchiseId" placeholder="请选择">
                <a-select-option v-for="frc in franchiseList" :key="frc.id" :value="frc.id">{{ frc.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="所在城市" required>
              <a-cascader v-model:value="formData.location" :options="locationOptions" placeholder="请选择省/市/区" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="详细地址">
              <a-input v-model:value="formData.address" placeholder="请输入详细地址" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" />
        </a-form-item>
      </a-form>
      <div class="modal-footer">
        <a-button @click="modalVisible = false">取消</a-button>
        <a-button type="primary" @click="handleSubmit" :loading="confirmLoading">{{ isEdit ? '保存' : '创建' }}</a-button>
      </div>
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
const pagination = ref({ current: 1, pageSize: 10, total: 4, position: ['bottomCenter'], showTotal: (total) => `共 ${total} 条` })
const modalVisible = ref(false)
const detailModalVisible = ref(false)
const isEdit = ref(false)
const currentCabinet = ref(null)
const confirmLoading = ref(false)
const formData = reactive({ modelId: undefined, cabinetNo: '', brandId: undefined, franchiseId: undefined, location: [], address: '', remark: '' })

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

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { cabinetNo: '', brandId: undefined, modelId: undefined, status: undefined } }
const handleExport = () => message.info('导出')
const handleBatchImport = () => message.info('批量导入')
const handleAdd = () => { isEdit.value = false; Object.assign(formData, { modelId: undefined, cabinetNo: '', brandId: undefined, franchiseId: undefined, location: [], address: '', remark: '' }); modalVisible.value = true }
const handleView = (record) => { currentCabinet.value = record; detailModalVisible.value = true }
const handleEdit = (record) => { isEdit.value = true; currentCabinet.value = record; Object.assign(formData, { modelId: record.modelId, cabinetNo: record.cabinetNo, brandId: record.brandId, franchiseId: record.franchiseId, location: record.location, address: record.address, remark: '' }); modalVisible.value = true }
const handleMonitor = (record) => message.info(`监控 ${record.cabinetNo}`)
const handleCreateOrder = (record) => message.info(`为 ${record.cabinetNo} 创建工单`)
const handleSubmit = () => { if (!formData.modelId || !formData.cabinetNo) { message.error('请填写必填项'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; modalVisible.value = false; message.success(isEdit.value ? '保存成功' : '创建成功') }, 500) }
</script>

<style scoped>
.battery-count-text { font-size: 12px; color: #666; }
.text-primary { color: #1890ff; font-weight: 500; }
.mb-4 { margin-bottom: 16px; }
.modal-footer { display: flex; justify-content: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f0f0f0; }
.w-full { width: 100%; }
.flex { display: flex; }
.justify-end { justify-content: flex-end; }
.mt-4 { margin-top: 16px; }
</style>
