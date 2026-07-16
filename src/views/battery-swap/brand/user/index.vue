<template>
  <div class="user-overview p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="用户总数" :value="userList.length" :value-style="{ color: '#1890ff' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="今日新增" :value="todayNewCount" :value-style="{ color: '#52c41a' }" />
        </a-card>
      </a-col>
      <a-col :xs="24" :sm="8">
        <a-card hoverable>
          <a-statistic title="活跃用户" :value="activeUserCount" :value-style="{ color: '#722ed1' }" />
        </a-card>
      </a-col>
    </a-row>

    <a-card title="用户列表" :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :xs="24" :sm="8">
            <a-form-item label="ID/昵称">
              <a-input v-model:value="searchForm.keyword" placeholder="请输入ID或昵称" />
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="品牌">
              <a-select v-model:value="searchForm.brandId" placeholder="请选择品牌" allow-clear>
                <a-select-option v-for="brand in brandList" :key="brand.id" :value="brand.id">{{ brand.name }}</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :xs="24" :sm="8">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
                <a-select-option value="ACTIVE">活跃</a-select-option>
                <a-select-option value="INACTIVE">不活跃</a-select-option>
                <a-select-option value="BANNED">封禁</a-select-option>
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
      <template #extra>
        <div class="flex justify-end mb-4">
          <a-button type="primary" @click="handleExport">导出</a-button>
        </div>
      </template>
      <a-table :columns="columns" :data-source="userList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'avatar'">
            <a-avatar v-if="record.avatar" :src="record.avatar" :size="40" />
            <a-avatar v-else :size="40" style="background-color: #1890ff">{{ record.nickname?.charAt(0) || 'U' }}</a-avatar>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">{{ getStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'bindBattery'">
            <template v-if="record.batterySn">
              <a-badge status="success" />{{ record.batterySn }}
            </template>
            <span v-else style="color: #999;">未绑定</span>
          </template>
          <template v-else-if="column.key === 'vip'">
            <a-tag v-if="record.isVip" color="gold">VIP</a-tag>
            <span v-else style="color: #999;">普通</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleViewOrders(record)">订单</a>
              <a @click="handleToggleVip(record)">{{ record.isVip ? '取消VIP' : '设为VIP' }}</a>
              <a-popconfirm v-if="record.status !== 'BANNED'" title="确定封禁该用户吗？" ok-text="确定" cancel-text="取消" @confirm="handleBan(record)">
                <a style="color: #ff4d4f;">封禁</a>
              </a-popconfirm>
              <a-popconfirm v-else title="确定解封该用户吗？" ok-text="确定" cancel-text="取消" @confirm="handleUnban(record)">
                <a style="color: #52c41a;">解封</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="用户详情" v-model:visible="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentUser">
        <a-descriptions-item label="ID">{{ currentUser.id }}</a-descriptions-item>
        <a-descriptions-item label="昵称">{{ currentUser.nickname }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ currentUser.phone }}</a-descriptions-item>
        <a-descriptions-item label="VIP">{{ currentUser.isVip ? '是' : '否' }}</a-descriptions-item>
        <a-descriptions-item label="品牌">{{ currentUser.brand }}</a-descriptions-item>
        <a-descriptions-item label="加盟商">{{ currentUser.franchise }}</a-descriptions-item>
        <a-descriptions-item label="绑定电池">{{ currentUser.batterySn || '-' }}</a-descriptions-item>
        <a-descriptions-item label="账户余额">{{ currentUser.balance?.toFixed(2) || '0.00' }}</a-descriptions-item>
        <a-descriptions-item label="累计订单">{{ currentUser.totalOrders }}</a-descriptions-item>
        <a-descriptions-item label="累计消费">{{ currentUser.totalAmount?.toFixed(2) || '0.00' }}</a-descriptions-item>
        <a-descriptions-item label="最后登录">{{ currentUser.lastLoginTime }}</a-descriptions-item>
        <a-descriptions-item label="注册时间">{{ currentUser.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal :title="`用户订单 - ${currentUser?.nickname || ''}`" v-model:visible="ordersModalVisible" :footer="null" width="900px">
      <a-table :columns="orderColumns" :data-source="userOrderList" :pagination="false" size="small">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="getOrderStatusColor(record.status)">{{ getOrderStatusText(record.status) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'amount'">
            {{ record.amount?.toFixed(2) }}
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'

const searchForm = ref({ keyword: '', brandId: undefined, status: undefined })
const userList = ref([
  { id: 'U100001', nickname: '张三', phone: '138****1234', avatar: '', brand: '品牌A', franchise: '加盟商A', status: 'ACTIVE', isVip: true, batterySn: 'BT20240001', balance: 58.50, totalOrders: 156, totalAmount: 1892.50, lastLoginTime: '2026-05-06 10:30', createTime: '2026-01-15' },
  { id: 'U100002', nickname: '李四', phone: '139****5678', avatar: '', brand: '品牌A', franchise: '加盟商B', status: 'ACTIVE', isVip: false, batterySn: 'BT20240002', balance: 23.00, totalOrders: 89, totalAmount: 892.00, lastLoginTime: '2026-05-06 09:15', createTime: '2026-02-20' },
  { id: 'U100003', nickname: '王五', phone: '137****9012', avatar: '', brand: '品牌B', franchise: '加盟商A', status: 'INACTIVE', isVip: false, batterySn: null, balance: 0, totalOrders: 12, totalAmount: 120.00, lastLoginTime: '2026-04-28 14:20', createTime: '2026-03-10' },
  { id: 'U100004', nickname: '赵六', phone: '136****3456', avatar: '', brand: '品牌B', franchise: '加盟商C', status: 'ACTIVE', isVip: true, batterySn: 'BT20240003', balance: 156.80, totalOrders: 234, totalAmount: 3456.80, lastLoginTime: '2026-05-06 11:00', createTime: '2026-01-08' },
  { id: 'U100005', nickname: '钱七', phone: '135****7890', avatar: '', brand: '品牌C', franchise: '加盟商B', status: 'BANNED', isVip: false, batterySn: null, balance: 0, totalOrders: 5, totalAmount: 50.00, lastLoginTime: '2026-04-20 16:30', createTime: '2026-04-15' },
])
const brandList = ref([{ id: 1, name: '品牌A' }, { id: 2, name: '品牌B' }, { id: 3, name: '品牌C' }])
const loading = ref(false)
const pagination = ref({ current: 1, pageSize: 10, total: 5, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共${total}条` })
const detailModalVisible = ref(false)
const ordersModalVisible = ref(false)
const currentUser = ref(null)
const userOrderList = ref([
  { id: 'O100001', orderNo: 'OD202605060001', type: '换电', amount: 15.00, status: 'COMPLETED', createTime: '2026-05-06 10:30:00' },
  { id: 'O100002', orderNo: 'OD202605050012', type: '换电', amount: 15.00, status: 'COMPLETED', createTime: '2026-05-05 14:20:00' },
  { id: 'O100003', orderNo: 'OD202605040025', type: '充值', amount: 100.00, status: 'COMPLETED', createTime: '2026-05-04 09:15:00' },
])
const orderColumns = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo', width: 180 },
  { title: '订单类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '订单金额', dataIndex: 'amount', key: 'amount', width: 100 },
  { title: '订单状态', key: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
]

const todayNewCount = computed(() => {
  return userList.value.filter(item => item.createTime === '2026-05-06').length
})

const activeUserCount = computed(() => {
  return userList.value.filter(item => item.status === 'ACTIVE').length
})

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 100 },
  { title: '头像', dataIndex: 'avatar', key: 'avatar', width: 70 },
  { title: '昵称', dataIndex: 'nickname', key: 'nickname', width: 100 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
  { title: '品牌', dataIndex: 'brand', key: 'brand', width: 100 },
  { title: '加盟商', dataIndex: 'franchise', key: 'franchise', width: 130 },
  { title: 'VIP', key: 'vip', width: 100 },
  { title: '绑定电池', key: 'bindBattery', width: 140 },
  { title: '余额', dataIndex: 'balance', key: 'balance', width: 100 },
  { title: '状态', key: 'status', width: 80 },
  { title: '最后登录', dataIndex: 'lastLoginTime', key: 'lastLoginTime', width: 150 },
  { title: '操作', key: 'action', width: 280, fixed: 'right' },
]

const getStatusColor = (s) => ({ ACTIVE: 'green', INACTIVE: 'orange', BANNED: 'red' }[s] || 'default')
const getStatusText = (s) => ({ ACTIVE: '活跃', INACTIVE: '不活跃', BANNED: '封禁' }[s] || s)
const getOrderStatusColor = (s) => ({ COMPLETED: 'green', PENDING: 'orange', CANCELLED: 'red' }[s] || 'default')
const getOrderStatusText = (s) => ({ COMPLETED: '已完成', PENDING: '待支付', CANCELLED: '已取消' }[s] || s)

const handleSearch = () => message.info('查询功能')
const handleReset = () => { searchForm.value = { keyword: '', brandId: undefined, status: undefined } }
const handleExport = () => message.info('导出功能')
const handleViewDetail = (record) => { currentUser.value = record; detailModalVisible.value = true }
const handleViewOrders = (record) => { currentUser.value = record; ordersModalVisible.value = true }
const handleToggleVip = (record) => { record.isVip = !record.isVip; message.success(`用户${record.nickname}已${record.isVip ? '设为' : '取消'}VIP`) }
const handleBan = (record) => { record.status = 'BANNED'; message.success('用户已封禁') }
const handleUnban = (record) => { record.status = 'ACTIVE'; message.success('用户已解封') }
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}
.flex {
  display: flex;
}
.justify-end {
  justify-content: flex-end;
}
</style>
