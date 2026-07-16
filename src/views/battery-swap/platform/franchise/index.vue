<template>
  <div class="franchise-list p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="加盟商总数" :value="stats.total" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="已审核通过" :value="stats.approved" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="待审核" :value="stats.pending" :value-style="{ color: '#faad14' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="加盟商管理" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="加盟商名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入" />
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
            <a-form-item label="审核状态">
              <a-select v-model:value="searchForm.auditStatus" placeholder="请选择" allow-clear>
                <a-select-option value="APPROVED">已通过</a-select-option>
                <a-select-option value="PENDING">待审核</a-select-option>
                <a-select-option value="REJECTED">已拒绝</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="启用状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" allow-clear>
                <a-select-option value="ENABLE">启用</a-select-option>
                <a-select-option value="DISABLE">禁用</a-select-option>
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
        <a-button @click="handleExport">导出</a-button>
      </div>
      <a-table :columns="columns" :data-source="franchiseList" :loading="loading" :pagination="pagination" :scroll="{ x: 1500 }" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">{{ record.status === 'ENABLE' ? '启用' : '禁用' }}</a-tag>
          </template>
          <template v-else-if="column.key === 'auditStatus'">
            <a-tag :color="getAuditStatusColor(record.auditStatus)">{{ getAuditStatusText(record.auditStatus) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'storeCount'"><span style="color: #1890ff; font-weight: 500;">{{ record.storeCount }}</span></template>
          <template v-else-if="column.key === 'stationCount'"><span style="color: #52c41a; font-weight: 500;">{{ record.stationCount }}</span></template>
          <template v-else-if="column.key === 'userCount'">{{ record.userCount.toLocaleString() }}</template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleViewStores(record)">门店</a>
              <a @click="handleViewStations(record)">换电站</a>
              <a @click="handleViewDevices(record)">设备</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="加盟商详情" v-model:visible="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentFranchise">
        <a-descriptions-item label="加盟商ID">{{ currentFranchise.id }}</a-descriptions-item>
        <a-descriptions-item label="加盟商编码">{{ currentFranchise.code }}</a-descriptions-item>
        <a-descriptions-item label="加盟商名称">{{ currentFranchise.name }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentFranchise.brandName }}</a-descriptions-item>
        <a-descriptions-item label="联系人">{{ currentFranchise.contactName }}</a-descriptions-item>
        <a-descriptions-item label="联系电话">{{ currentFranchise.contactPhone }}</a-descriptions-item>
        <a-descriptions-item label="所在城市">{{ currentFranchise.city }}</a-descriptions-item>
        <a-descriptions-item label="分润比例">{{ currentFranchise.profitRate }}%</a-descriptions-item>
        <a-descriptions-item label="审核状态">
          <a-tag :color="getAuditStatusColor(currentFranchise.auditStatus)">{{ getAuditStatusText(currentFranchise.auditStatus) }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="启用状态">
          <a-tag :color="currentFranchise.status === 'ENABLE' ? 'green' : 'red'">{{ currentFranchise.status === 'ENABLE' ? '启用' : '禁用' }}</a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="门店数量">{{ currentFranchise.storeCount }}</a-descriptions-item>
        <a-descriptions-item label="换电站数量">{{ currentFranchise.stationCount }}</a-descriptions-item>
        <a-descriptions-item label="用户数量">{{ currentFranchise.userCount }}</a-descriptions-item>
        <a-descriptions-item label="详细地址" :span="2">{{ currentFranchise.address || '-' }}</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentFranchise.createTime }}</a-descriptions-item>
        <a-descriptions-item label="审核时间">{{ currentFranchise.auditTime || '-' }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="加盟商门店列表" v-model:visible="storeModalVisible" :footer="null" width="900px">
      <div class="mb-4">
        <a-form layout="inline" :model="storeSearchForm">
          <a-form-item label="门店名称">
            <a-input v-model:value="storeSearchForm.name" placeholder="请输入" style="width: 200px" />
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleStoreSearch">搜索</a-button>
              <a-button @click="handleStoreReset">重置</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <a-table
        :columns="storeColumns"
        :data-source="storeList"
        :pagination="storePagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '正常' ? 'green' : 'orange'">{{ record.status }}</a-tag>
          </template>
        </template>
      </a-table>
    </a-modal>

    <a-modal title="加盟商换电站列表" v-model:visible="stationModalVisible" :footer="null" width="900px">
      <div class="mb-4">
        <a-form layout="inline" :model="stationSearchForm">
          <a-form-item label="换电站名称">
            <a-input v-model:value="stationSearchForm.name" placeholder="请输入" style="width: 200px" />
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleStationSearch">搜索</a-button>
              <a-button @click="handleStationReset">重置</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <a-table
        :columns="stationColumns"
        :data-source="stationList"
        :pagination="stationPagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '正常' ? 'green' : 'orange'">{{ record.status }}</a-tag>
          </template>
        </template>
      </a-table>
    </a-modal>

    <a-modal title="加盟商设备列表" v-model:visible="deviceModalVisible" :footer="null" width="900px">
      <div class="mb-4">
        <a-form layout="inline" :model="deviceSearchForm">
          <a-form-item label="设备名称">
            <a-input v-model:value="deviceSearchForm.name" placeholder="请输入" style="width: 200px" />
          </a-form-item>
          <a-form-item label="设备类型">
            <a-select v-model:value="deviceSearchForm.type" placeholder="请选择" allow-clear style="width: 120px">
              <a-select-option value="换电柜">换电柜</a-select-option>
              <a-select-option value="电池">电池</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleDeviceSearch">搜索</a-button>
              <a-button @click="handleDeviceReset">重置</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <a-table
        :columns="deviceColumns"
        :data-source="deviceList"
        :pagination="devicePagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === '换电柜' ? 'blue' : 'cyan'">{{ record.type }}</a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '正常' ? 'green' : 'orange'">{{ record.status }}</a-tag>
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ name: '', brandId: undefined, auditStatus: undefined, status: undefined })
const brandList = ref([{ id: 1, name: '速换宝' }, { id: 2, name: '易换电' }, { id: 3, name: '快换通' }])
const stats = ref({ total: 89, approved: 78, pending: 5 })
const franchiseList = ref([
  { id: 1, code: 'FRC001', name: '新能源驿站', brandName: '速换宝', contactName: '张经理', contactPhone: '13800138000', city: '北京市', address: '朝阳区建国路88号', storeCount: 12, stationCount: 36, userCount: 3568, status: 'ENABLE', auditStatus: 'APPROVED', profitRate: 70, createTime: '2026-01-20 10:30:00', auditTime: '2026-01-22 14:00:00' },
  { id: 2, code: 'FRC002', name: '城市换电中心', brandName: '易换电', contactName: '李总', contactPhone: '13900139000', city: '上海市', address: '浦东新区张江路100号', storeCount: 8, stationCount: 24, userCount: 2341, status: 'ENABLE', auditStatus: 'APPROVED', profitRate: 65, createTime: '2026-02-15 14:20:00', auditTime: '2026-02-18 09:00:00' },
  { id: 3, code: 'FRC003', name: '绿色出行站', brandName: '速换宝', contactName: '王总', contactPhone: '13700137000', city: '广州市', address: '天河区软件园A栋', storeCount: 5, stationCount: 15, userCount: 1234, status: 'ENABLE', auditStatus: 'APPROVED', profitRate: 70, createTime: '2026-03-10 09:15:00', auditTime: '2026-03-12 11:00:00' },
  { id: 4, code: 'FRC004', name: '快充服务点', brandName: '快换通', contactName: '赵总', contactPhone: '13600136000', city: '深圳市', address: '南山区科技路88号', storeCount: 3, stationCount: 9, userCount: 567, status: 'DISABLE', auditStatus: 'REJECTED', profitRate: 60, createTime: '2026-03-25 16:30:00', auditTime: '2026-03-28 10:00:00' },
  { id: 5, code: 'FRC005', name: '智能换电站', brandName: '易换电', contactName: '钱总', contactPhone: '13500135000', city: '杭州市', address: '西湖区文三路120号', storeCount: 0, stationCount: 0, userCount: 0, status: 'DISABLE', auditStatus: 'PENDING', profitRate: 70, createTime: '2026-04-28 09:15:00', auditTime: null },
])

const loading = ref(false)
const pagination = ref({ current: 1, pageSize: 10, total: 5, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共 ${total} 条` })
const modalVisible = ref(false)
const detailModalVisible = ref(false)
const storeModalVisible = ref(false)
const stationModalVisible = ref(false)
const deviceModalVisible = ref(false)
const currentFranchise = ref(null)

const areaOptions = ref([
  { name: '北京市', code: '110000', children: [{ name: '市辖区', code: '110100' }] },
  { name: '上海市', code: '310000', children: [{ name: '市辖区', code: '310100' }] },
  { name: '广东省', code: '440000', children: [{ name: '广州市', code: '440100' }, { name: '深圳市', code: '440300' }] },
])

const storeColumns = [
  { title: '门店编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '门店名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所在城市', dataIndex: 'city', key: 'city', width: 120 },
  { title: '联系电话', dataIndex: 'phone', key: 'phone', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
]

const stationColumns = [
  { title: '换电站编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '换电站名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所在城市', dataIndex: 'city', key: 'city', width: 120 },
  { title: '换电柜数量', dataIndex: 'cabinetCount', key: 'cabinetCount', width: 110 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
]

const deviceColumns = [
  { title: '设备编码', dataIndex: 'code', key: 'code', width: 120 },
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '所属换电站', dataIndex: 'stationName', key: 'stationName', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 90 },
]

const storeList = ref([
  { id: 1, code: 'ST001', name: '朝阳店', city: '北京市', phone: '13800138001', status: '正常' },
  { id: 2, code: 'ST002', name: '海淀店', city: '北京市', phone: '13800138002', status: '正常' },
  { id: 3, code: 'ST003', name: '东城店', city: '北京市', phone: '13800138003', status: '正常' },
])

const stationList = ref([
  { id: 1, code: 'STA001', name: '朝阳换电站', city: '北京市', cabinetCount: 3, status: '正常' },
  { id: 2, code: 'STA002', name: '海淀换电站', city: '北京市', cabinetCount: 2, status: '正常' },
  { id: 3, code: 'STA003', name: '东城换电站', city: '北京市', cabinetCount: 1, status: '正常' },
])

const deviceList = ref([
  { id: 1, code: 'CAB001', name: 'A柜', type: '换电柜', stationName: '朝阳换电站', status: '正常' },
  { id: 2, code: 'CAB002', name: 'B柜', type: '换电柜', stationName: '朝阳换电站', status: '正常' },
  { id: 3, code: 'BAT001', name: '电池001', type: '电池', stationName: '朝阳换电站', status: '正常' },
])

const storeSearchForm = ref({ name: '' })
const stationSearchForm = ref({ name: '' })
const deviceSearchForm = ref({ name: '', type: undefined })

const storePagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], showTotal: (total) => `共 ${total} 条` })
const stationPagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], showTotal: (total) => `共 ${total} 条` })
const devicePagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], showTotal: (total) => `共 ${total} 条` })

const handleStoreSearch = () => message.info('搜索门店')
const handleStoreReset = () => { storeSearchForm.value = { name: '' } }
const handleStationSearch = () => message.info('搜索换电站')
const handleStationReset = () => { stationSearchForm.value = { name: '' } }
const handleDeviceSearch = () => message.info('搜索设备')
const handleDeviceReset = () => { deviceSearchForm.value = { name: '', type: undefined } }

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '加盟商编码', dataIndex: 'code', key: 'code', width: 100 },
  { title: '加盟商名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '所属品牌', dataIndex: 'brandName', key: 'brandName', width: 120 },
  { title: '联系人', dataIndex: 'contactName', key: 'contactName', width: 100 },
  { title: '联系电话', dataIndex: 'contactPhone', key: 'contactPhone', width: 130 },
  { title: '城市', dataIndex: 'city', key: 'city', width: 100 },
  { title: '审核状态', dataIndex: 'auditStatus', key: 'auditStatus', width: 100 },
  { title: '启用状态', dataIndex: 'status', key: 'status', width: 90 },
  { title: '门店数', dataIndex: 'storeCount', key: 'storeCount', width: 80 },
  { title: '换电站数', dataIndex: 'stationCount', key: 'stationCount', width: 100 },
  { title: '用户数', dataIndex: 'userCount', key: 'userCount', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 250, fixed: 'right' },
]


const getAuditStatusColor = (status) => ({ PENDING: 'orange', APPROVED: 'green', REJECTED: 'red' }[status] || 'default')
const getAuditStatusText = (status) => ({ PENDING: '待审核', APPROVED: '已通过', REJECTED: '已拒绝' }[status] || status)

const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { name: '', brandId: undefined, auditStatus: undefined, status: undefined } }
const handleExport = () => message.info('导出')
const handleViewDetail = (record) => { currentFranchise.value = record; detailModalVisible.value = true }
const handleViewStores = (record) => { currentFranchise.value = record; storeModalVisible.value = true }
const handleViewStations = (record) => { currentFranchise.value = record; stationModalVisible.value = true }
const handleViewDevices = (record) => { currentFranchise.value = record; deviceModalVisible.value = true }
</script>

<style scoped></style>
