<template>
  <div class="work-order p-5">
    <a-card title="运维工单调度" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="工单编号">
              <a-input v-model:value="searchForm.orderNo" placeholder="请输入工单编号" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="工单类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择" allow-clear>
                <a-select-option value="REPAIR">维修</a-select-option>
                <a-select-option value="REPLACE">更换</a-select-option>
                <a-select-option value="MAINTENANCE">保养</a-select-option>
                <a-select-option value="INSPECTION">巡检</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="工单状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" allow-clear>
                <a-select-option value="PENDING">待派单</a-select-option>
                <a-select-option value="ASSIGNED">已派单</a-select-option>
                <a-select-option value="PROCESSING">处理中</a-select-option>
                <a-select-option value="COMPLETED">已完成</a-select-option>
                <a-select-option value="CANCELLED">已取消</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="优先级">
              <a-select v-model:value="searchForm.priority" placeholder="请选择" allow-clear>
                <a-select-option value="LOW">低</a-select-option>
                <a-select-option value="MEDIUM">中</a-select-option>
                <a-select-option value="HIGH">高</a-select-option>
                <a-select-option value="URGENT">紧急</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="日期范围">
              <a-range-picker v-model:value="searchForm.dateRange" style="width: 100%" />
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

    <a-row :gutter="16" class="mb-4">
      <a-col :span="6"><a-statistic title="待派单" :value="stats.pending" :value-style="{ color: '#faad14' }" /></a-col>
      <a-col :span="6"><a-statistic title="已派单" :value="stats.assigned" :value-style="{ color: '#1890ff' }" /></a-col>
      <a-col :span="6"><a-statistic title="处理中" :value="stats.processing" :value-style="{ color: '#722ed1' }" /></a-col>
      <a-col :span="6"><a-statistic title="今日完成" :value="stats.todayCompleted" :value-style="{ color: '#52c41a' }" /></a-col>
    </a-row>

    <a-card>
      <div class="flex justify-end mb-4">
        <a-space>
          <a-button @click="handleExport">导出</a-button>
          <a-button type="primary" @click="handleBatchAssign">批量派单</a-button>
        </a-space>
      </div>
      <a-table :columns="columns" :data-source="orderList" :loading="loading" :pagination="pagination" :row-selection="{ selectedRowKeys, onChange: onSelectChange }" :scroll="{ x: 1500 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-badge :status="getPriorityStatus(record.priority)" :text="getPriorityText(record.priority)" />
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'device'">
            <div>{{ record.deviceType }}/{{ record.deviceModel }}</div>
            <div style="font-size: 12px; color: #999;">SN: {{ record.deviceSn }}</div>
          </template>
          <template v-else-if="column.key === 'location'">
            <div>{{ record.city }}</div>
            <div style="font-size: 12px; color: #999;">{{ record.address }}</div>
          </template>
          <template v-else-if="column.key === 'assignee'">
            <template v-if="record.assigneeName">
              <div>{{ record.assigneeName }}</div>
              <div style="font-size: 12px; color: #999;">{{ record.assigneePhone }}</div>
            </template>
            <a-tag v-else color="red">待派单</a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleAssign(record)" v-if="record.status === 'PENDING'">派单</a>
              <a @click="handleUrgent(record)" v-if="record.priority !== 'URGENT'">加急</a>
              <a @click="handleCancel(record)" v-if="['PENDING', 'ASSIGNED'].includes(record.status)">取消</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="工单详情" v-model:visible="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentOrder">
        <a-descriptions-item label="工单编号" :span="2">{{ currentOrder.orderNo }}</a-descriptions-item>
        <a-descriptions-item label="工单类型"><a-tag :color="getTypeColor(currentOrder.type)">{{ getTypeText(currentOrder.type) }}</a-tag></a-descriptions-item>
        <a-descriptions-item label="优先级"><a-badge :status="getPriorityStatus(currentOrder.priority)" :text="getPriorityText(currentOrder.priority)" /></a-descriptions-item>
        <a-descriptions-item label="工单状态"><a-tag :color="getStatusColor(currentOrder.status)">{{ getStatusText(currentOrder.status) }}</a-tag></a-descriptions-item>
        <a-descriptions-item label="设备类型">{{ currentOrder.deviceType }}</a-descriptions-item>
        <a-descriptions-item label="设备型号">{{ currentOrder.deviceModel }}</a-descriptions-item>
        <a-descriptions-item label="设备序列号" :span="2">{{ currentOrder.deviceSn }}</a-descriptions-item>
        <a-descriptions-item label="所在城市">{{ currentOrder.city }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentOrder.brand }}</a-descriptions-item>
        <a-descriptions-item label="详细地址" :span="2">{{ currentOrder.address }}</a-descriptions-item>
        <a-descriptions-item label="问题描述" :span="2">{{ currentOrder.description }}</a-descriptions-item>
        <a-descriptions-item label="派单人">{{ currentOrder.createBy || '-' }}</a-descriptions-item>
        <a-descriptions-item label="派单时间">{{ currentOrder.createTime }}</a-descriptions-item>
        <a-descriptions-item label="处理人" :span="2">{{ currentOrder.assigneeName || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处理时间" :span="2">{{ currentOrder.assignTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="完成时间" :span="2">{{ currentOrder.completeTime || '-' }}</a-descriptions-item>
        <a-descriptions-item label="处理结果" :span="2">{{ currentOrder.result || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="派单" v-model:visible="assignModalVisible" :footer="null" width="600px">
      <a-form :model="assignForm" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="工单编号">{{ currentOrder?.orderNo }}</a-form-item>
        <a-form-item label="工单类型">{{ currentOrder ? getTypeText(currentOrder.type) : '' }}</a-form-item>
        <a-form-item label="选择运维员" required>
          <a-select v-model:value="assignForm.assigneeId" placeholder="请选择运维员" show-search>
            <a-select-option v-for="worker in workers" :key="worker.id" :value="worker.id">
              {{ worker.name }} ({{ worker.phone }}) - {{ worker.city }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="assignForm.remark" placeholder="请输入备注" :rows="3" />
        </a-form-item>
      </a-form>
      <div style="display: flex; justify-content: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f0f0f0;">
        <a-space>
          <a-button @click="assignModalVisible = false">取消</a-button>
          <a-button type="primary" @click="handleConfirmAssign" :loading="confirmLoading">确认派单</a-button>
        </a-space>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message, Modal } from 'ant-design-vue'

const searchForm = ref({ orderNo: '', type: undefined, status: undefined, priority: undefined, dateRange: null })
const orderList = ref([
  { id: 1, orderNo: 'WO202605060001', type: 'REPAIR', priority: 'HIGH', status: 'PENDING', deviceType: '换电柜', deviceModel: 'HC-12S', deviceSn: 'HC123456789', city: '北京市', brand: '速换宝', address: '朝阳区建国路88号', description: '3号槽位无法正常放电', createBy: '系统', createTime: '2026-05-06 10:30', assigneeName: null, assigneePhone: null, assignTime: null, completeTime: null, result: null },
  { id: 2, orderNo: 'WO202605060002', type: 'REPLACE', priority: 'URGENT', status: 'ASSIGNED', deviceType: '电池', deviceModel: 'BT-4820', deviceSn: 'BT987654321', city: '上海市', brand: '易换电', address: '浦东新区张江路100号', description: '电池损坏需立即更换', createBy: '张三', createTime: '2026-05-06 09:15', assigneeName: '李四', assigneePhone: '13800138002', assignTime: '2026-05-06 09:20', completeTime: null, result: null },
  { id: 3, orderNo: 'WO202605060003', type: 'MAINTENANCE', priority: 'LOW', status: 'PROCESSING', deviceType: '换电柜', deviceModel: 'HC-24S', deviceSn: 'HC111222333', city: '广州市', brand: '速换宝', address: '天河区软件园A栋', description: '例行保养维护', createBy: '系统', createTime: '2026-05-05 16:00', assigneeName: '王五', assigneePhone: '13800138003', assignTime: '2026-05-06 08:00', completeTime: null, result: null },
  { id: 4, orderNo: 'WO202605050004', type: 'INSPECTION', priority: 'MEDIUM', status: 'COMPLETED', deviceType: '换电柜', deviceModel: 'HC-12S', deviceSn: 'HC444555666', city: '深圳市', brand: '易换电', address: '南山区科技路88号', description: '月度设备巡检', createBy: '系统', createTime: '2026-05-05 10:00', assigneeName: '赵六', assigneePhone: '13800138004', assignTime: '2026-05-05 10:30', completeTime: '2026-05-05 14:30', result: '设备运行正常，已完成巡检' },
  { id: 5, orderNo: 'WO202605050005', type: 'REPAIR', priority: 'HIGH', status: 'PENDING', deviceType: '换电柜', deviceModel: 'HC-8S', deviceSn: 'HC777888999', city: '杭州市', brand: '快换通', address: '西湖区文三路120号', description: '显示屏故障', createBy: '张三', createTime: '2026-05-05 14:20', assigneeName: null, assigneePhone: null, assignTime: null, completeTime: null, result: null },
])
const workers = ref([
  { id: 1, name: '李四', phone: '13800138002', city: '上海市' },
  { id: 2, name: '王五', phone: '13800138003', city: '广州市' },
  { id: 3, name: '赵六', phone: '13800138004', city: '深圳市' },
  { id: 4, name: '钱七', phone: '13800138005', city: '杭州市' },
  { id: 5, name: '孙八', phone: '13800138006', city: '北京市' },
])
const loading = ref(false)
const pagination = ref({ current: 1, pageSize: 10, total: 5, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共 ${total} 条` })
const selectedRowKeys = ref([])
const stats = ref({ pending: 12, assigned: 8, processing: 15, todayCompleted: 23 })
const detailModalVisible = ref(false)
const assignModalVisible = ref(false)
const currentOrder = ref(null)
const confirmLoading = ref(false)
const assignForm = reactive({ assigneeId: undefined, remark: '' })

const columns = [
  { title: '工单编号', dataIndex: 'orderNo', key: 'orderNo', width: 150, fixed: 'left' },
  { title: '工单类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '优先级', dataIndex: 'priority', key: 'priority', width: 100 },
  { title: '工单状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '设备信息', key: 'device', width: 180 },
  { title: '位置', key: 'location', width: 200 },
  { title: '问题描述', dataIndex: 'description', key: 'description', width: 200, ellipsis: true },
  { title: '派单人', dataIndex: 'createBy', key: 'createBy', width: 100 },
  { title: '派单时间', dataIndex: 'createTime', key: 'createTime', width: 150 },
  { title: '处理人', key: 'assignee', width: 140 },
  { title: '操作', key: 'action', width: 160, fixed: 'right' },
]

const getTypeColor = (type) => ({ REPAIR: 'red', REPLACE: 'orange', MAINTENANCE: 'blue', INSPECTION: 'green' }[type] || 'default')
const getTypeText = (type) => ({ REPAIR: '维修', REPLACE: '更换', MAINTENANCE: '保养', INSPECTION: '巡检' }[type] || type)
const getPriorityStatus = (p) => ({ LOW: 'default', MEDIUM: 'processing', HIGH: 'warning', URGENT: 'error' }[p] || 'default')
const getPriorityText = (p) => ({ LOW: '低', MEDIUM: '中', HIGH: '高', URGENT: '紧急' }[p] || p)
const getStatusColor = (s) => ({ PENDING: 'red', ASSIGNED: 'orange', PROCESSING: 'blue', COMPLETED: 'green', CANCELLED: 'default' }[s] || 'default')
const getStatusText = (s) => ({ PENDING: '待派单', ASSIGNED: '已派单', PROCESSING: '处理中', COMPLETED: '已完成', CANCELLED: '已取消' }[s] || s)

const onSelectChange = (keys) => { selectedRowKeys.value = keys }
const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { orderNo: '', type: undefined, status: undefined, priority: undefined, dateRange: null } }
const handleExport = () => message.info('导出')
const handleBatchAssign = () => { if (!selectedRowKeys.value.length) { message.warning('请先选择工单') } else { message.info(`批量派单 ${selectedRowKeys.value.length} 个工单`) } }
const handleView = (record) => { currentOrder.value = record; detailModalVisible.value = true }
const handleAssign = (record) => { currentOrder.value = record; assignForm.assigneeId = undefined; assignForm.remark = ''; assignModalVisible.value = true }
const handleConfirmAssign = () => {
  if (!assignForm.assigneeId) { message.error('请选择运维员'); return }
  confirmLoading.value = true
  setTimeout(() => {
    const worker = workers.value.find(w => w.id === assignForm.assigneeId)
    const idx = orderList.value.findIndex(o => o.id === currentOrder.value.id)
    if (idx !== -1) { orderList.value[idx] = { ...orderList.value[idx], status: 'ASSIGNED', assigneeName: worker.name, assigneePhone: worker.phone, assignTime: new Date().toLocaleString('zh-CN') } }
    confirmLoading.value = false; assignModalVisible.value = false; message.success('派单成功')
  }, 500)
}
const handleUrgent = (record) => { Modal.confirm({ title: '加急工单', content: `确定将工单 ${record.orderNo} 设为紧急？`, onOk() { record.priority = 'URGENT'; message.success('已设为紧急') } }) }
const handleCancel = (record) => { Modal.confirm({ title: '取消工单', content: `确定取消工单 ${record.orderNo}？`, onOk() { record.status = 'CANCELLED'; message.success('工单已取消') } }) }
</script>

<style scoped></style>
