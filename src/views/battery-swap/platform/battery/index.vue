<template>
  <div class="battery-list p-5">
    <a-card title="电池管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="12" :md="6">
            <a-form-item label="电池编号">
              <a-input v-model:value="searchForm.batteryNo" placeholder="请输入电池编号" class="w-full" />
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
                <a-select-option v-for="model in batteryModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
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
        <a-statistic title="电池总数" :value="stats.total" />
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
          <a-button type="primary" @click="handleAdd">新增电池</a-button>
        </a-space>
      </template>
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

    <a-modal :title="isEdit ? '编辑电池' : '新增电池'" v-model:visible="modalVisible" :footer="null" width="700px">
      <a-form :model="formData" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="设备型号" required>
              <a-select v-model:value="formData.modelId" placeholder="请选择设备型号">
                <a-select-option v-for="model in batteryModels" :key="model.id" :value="model.id">{{ model.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="电池编号" required>
              <a-input v-model:value="formData.batteryNo" placeholder="请输入编号" />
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
            <a-form-item label="电池序列号">
              <a-input v-model:value="formData.sn" placeholder="请输入序列号" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="生产日期">
              <a-date-picker v-model:value="formData.manufactureDate" placeholder="请选择" style="width: 100%" />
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
const pagination = ref({ current: 1, pageSize: 10, total: 4, position: ['bottomCenter'], showTotal: (total) => `共 ${total} 条` })
const modalVisible = ref(false)
const detailModalVisible = ref(false)
const isEdit = ref(false)
const currentBattery = ref(null)
const confirmLoading = ref(false)
const formData = reactive({ modelId: undefined, batteryNo: '', sn: '', brandId: undefined, franchiseId: undefined, manufactureDate: null, remark: '' })

const columns = [
  { title: '电池编号', dataIndex: 'batteryNo', key: 'batteryNo', width: 150 },
  { title: '设备型号', key: 'model', width: 180 },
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
const handleTrack = (record) => message.info(`追踪电池 ${record.batteryNo}`)
const handleCreateOrder = (record) => message.info(`为电池 ${record.batteryNo} 创建工单`)
const handleSubmit = () => { if (!formData.modelId || !formData.batteryNo) { message.error('请填写必填项'); return }; confirmLoading.value = true; setTimeout(() => { confirmLoading.value = false; modalVisible.value = false; message.success(isEdit.value ? '保存成功' : '创建成功') }, 500) }
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.modal-footer { display: flex; justify-content: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f0f0f0; }
.w-full { width: 100%; }
.flex { display: flex; }
.justify-end { justify-content: flex-end; }
.mt-4 { margin-top: 16px; }
</style>
