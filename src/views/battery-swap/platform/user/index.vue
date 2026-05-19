<template>
  <div class="user-overview p-5">
    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :sm="12" :md="6" v-for="(stat, index) in stats" :key="index">
        <a-card hoverable style="height: 120px;">
          <a-statistic :title="stat.label" :value="stat.value" :prefix="h(stat.icon)" :value-style="{ color: stat.color }" />
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16" class="mb-4">
      <a-col :xs="24" :lg="12">
        <a-card title="用户增长趋势" :bordered="false">
          <template #extra>
            <a-space>
              <a-range-picker v-model:value="dateRange" @change="handleDateChange" />
              <a-select v-model:value="timeType" style="width: 100px" @change="handleDateChange">
                <a-select-option value="day">按日</a-select-option>
                <a-select-option value="week">按周</a-select-option>
                <a-select-option value="month">按月</a-select-option>
              </a-select>
            </a-space>
          </template>
          <a-table :columns="growthColumns" :data-source="growthData" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'newUser'"><span style="color: #1890ff; font-weight: 500;">{{ record.newUser.toLocaleString() }}</span></template>
              <template v-if="column.key === 'activeUser'"><span style="color: #52c41a; font-weight: 500;">{{ record.activeUser.toLocaleString() }}</span></template>
            </template>
          </a-table>
        </a-card>
      </a-col>
      <a-col :xs="24" :lg="12">
        <a-card title="品牌用户分布" :bordered="false">
          <a-table :columns="brandDistColumns" :data-source="brandDistribution" :pagination="false" size="small">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'percentage'">
                <a-progress :percent="record.percentage" :stroke-color="record.color" size="small" :show-info="false" />
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="用户列表" class="mb-4">
      <a-form :model="searchForm" class="mb-4">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="用户ID/手机号">
              <a-input v-model:value="searchForm.keyword" placeholder="请输入用户ID或手机号" />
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
            <a-form-item label="用户状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择" allow-clear>
                <a-select-option value="ACTIVE">活跃</a-select-option>
                <a-select-option value="INACTIVE">沉默</a-select-option>
                <a-select-option value="BANNED">封禁</a-select-option>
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
            <span v-else style="color: #999;">普通用户</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleViewDetail(record)">详情</a>
              <a @click="handleViewOrders(record)">订单</a>
              <a @click="handleToggleVip(record)">{{ record.isVip ? '取消VIP' : '设为VIP' }}</a>
              <a-popconfirm v-if="record.status !== 'BANNED'" title="确定封禁该用户？" ok-text="确定" cancel-text="取消" @confirm="handleBan(record)">
                <a danger>封禁</a>
              </a-popconfirm>
              <a-popconfirm v-else title="确定解封该用户？" ok-text="确定" cancel-text="取消" @confirm="handleUnban(record)">
                <a type="primary">解封</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal title="用户详情" v-model:visible="detailModalVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentUser">
        <a-descriptions-item label="用户ID">{{ currentUser.id }}</a-descriptions-item>
        <a-descriptions-item label="用户昵称">{{ currentUser.nickname }}</a-descriptions-item>
        <a-descriptions-item label="手机号">{{ currentUser.phone }}</a-descriptions-item>
        <a-descriptions-item label="VIP状态">{{ currentUser.isVip ? '是' : '否' }}</a-descriptions-item>
        <a-descriptions-item label="所属品牌">{{ currentUser.brand }}</a-descriptions-item>
        <a-descriptions-item label="所属加盟商">{{ currentUser.franchise }}</a-descriptions-item>
        <a-descriptions-item label="绑定电池">{{ currentUser.batterySn || '-' }}</a-descriptions-item>
        <a-descriptions-item label="账户余额">¥{{ currentUser.balance?.toFixed(2) || '0.00' }}</a-descriptions-item>
        <a-descriptions-item label="总订单数">{{ currentUser.totalOrders }}</a-descriptions-item>
        <a-descriptions-item label="总消费金额">¥{{ currentUser.totalAmount?.toFixed(2) || '0.00' }}</a-descriptions-item>
        <a-descriptions-item label="最近登录时间">{{ currentUser.lastLoginTime }}</a-descriptions-item>
        <a-descriptions-item label="注册时间">{{ currentUser.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>

    <a-modal title="用户订单列表" v-model:visible="orderModalVisible" :footer="null" width="900px">
      <div class="mb-4">
        <a-form layout="inline" :model="orderSearchForm">
          <a-form-item label="订单编号">
            <a-input v-model:value="orderSearchForm.orderNo" placeholder="请输入" style="width: 200px" />
          </a-form-item>
          <a-form-item label="订单类型">
            <a-select v-model:value="orderSearchForm.type" placeholder="请选择" allow-clear style="width: 120px">
              <a-select-option value="换电订单">换电订单</a-select-option>
              <a-select-option value="充值订单">充值订单</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item>
            <a-space>
              <a-button type="primary" @click="handleOrderSearch">搜索</a-button>
              <a-button @click="handleOrderReset">重置</a-button>
            </a-space>
          </a-form-item>
        </a-form>
      </div>
      <a-table
        :columns="orderColumns"
        :data-source="userOrderList"
        :pagination="orderPagination"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === '换电订单' ? 'blue' : 'cyan'">{{ record.type }}</a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="getOrderStatusColor(record.status)">{{ record.status }}</a-tag>
          </template>
          <template v-if="column.key === 'amount'">
            <span style="color: #52c41a; font-weight: 500;">¥{{ record.amount.toFixed(2) }}</span>
          </template>
        </template>
      </a-table>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, h } from 'vue'
import { message } from 'ant-design-vue'
import { UserOutlined, SmileOutlined, ClockCircleOutlined, DollarOutlined } from '@ant-design/icons-vue'

const dateRange = ref([])
const timeType = ref('day')
const searchForm = ref({ keyword: '', brandId: undefined, status: undefined })
const userList = ref([
  { id: 'U100001', nickname: '张三', phone: '138****1234', avatar: '', brand: '速换宝', franchise: '新能源驿站', status: 'ACTIVE', isVip: true, batterySn: 'BT20240001', balance: 58.50, totalOrders: 156, totalAmount: 1892.50, lastLoginTime: '2026-05-06 10:30', createTime: '2026-01-15' },
  { id: 'U100002', nickname: '李四', phone: '139****5678', avatar: '', brand: '易换电', franchise: '城市换电中心', status: 'ACTIVE', isVip: false, batterySn: 'BT20240002', balance: 23.00, totalOrders: 89, totalAmount: 892.00, lastLoginTime: '2026-05-06 09:15', createTime: '2026-02-20' },
  { id: 'U100003', nickname: '王五', phone: '137****9012', avatar: '', brand: '速换宝', franchise: '绿色出行站', status: 'INACTIVE', isVip: false, batterySn: null, balance: 0, totalOrders: 12, totalAmount: 120.00, lastLoginTime: '2026-04-28 14:20', createTime: '2026-03-10' },
  { id: 'U100004', nickname: '赵六', phone: '136****3456', avatar: '', brand: '快换通', franchise: '快充服务点', status: 'ACTIVE', isVip: true, batterySn: 'BT20240003', balance: 156.80, totalOrders: 234, totalAmount: 3456.80, lastLoginTime: '2026-05-06 11:00', createTime: '2026-01-08' },
  { id: 'U100005', nickname: '钱七', phone: '135****7890', avatar: '', brand: '易换电', franchise: '城市换电中心', status: 'BANNED', isVip: false, batterySn: null, balance: 0, totalOrders: 5, totalAmount: 50.00, lastLoginTime: '2026-04-20 16:30', createTime: '2026-04-15' },
])
const brandList = ref([{ id: 1, name: '速换宝' }, { id: 2, name: '易换电' }, { id: 3, name: '快换通' }])
const loading = ref(false)
const pagination = ref({ current: 1, pageSize: 10, total: 5, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共 ${total} 条` })
const detailModalVisible = ref(false)
const orderModalVisible = ref(false)
const currentUser = ref(null)

const orderColumns = [
  { title: '订单编号', dataIndex: 'orderNo', key: 'orderNo', width: 160 },
  { title: '订单类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '订单金额', dataIndex: 'amount', key: 'amount', width: 120 },
  { title: '订单状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '下单时间', dataIndex: 'createTime', key: 'createTime', width: 180 },
]

const userOrderList = ref([
  { id: 1, orderNo: 'SO202605070001', type: '换电订单', amount: 5.00, status: '已完成', createTime: '2026-05-07 10:30:00' },
  { id: 2, orderNo: 'SO202605070002', type: '换电订单', amount: 5.00, status: '已完成', createTime: '2026-05-06 15:20:00' },
  { id: 3, orderNo: 'SO202605070003', type: '充值订单', amount: 50.00, status: '已完成', createTime: '2026-05-05 09:10:00' },
])

const orderSearchForm = ref({ orderNo: '', type: undefined })
const orderPagination = ref({ current: 1, pageSize: 10, total: 3, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50'], showTotal: (total) => `共 ${total} 条` })

const stats = ref([
  { label: '用户总数', value: 56892, icon: UserOutlined, color: '#1890ff' },
  { label: '今日新增', value: 256, icon: SmileOutlined, color: '#52c41a' },
  { label: '活跃用户', value: 15234, icon: ClockCircleOutlined, color: '#722ed1' },
  { label: '本月消费总额', value: '¥892,345', icon: DollarOutlined, color: '#faad14' },
])

const growthColumns = [
  { title: '日期', dataIndex: 'date', key: 'date', width: 120 },
  { title: '新增用户', dataIndex: 'newUser', key: 'newUser', width: 100 },
  { title: '活跃用户', dataIndex: 'activeUser', key: 'activeUser', width: 100 },
  { title: '新增订单', dataIndex: 'newOrders', key: 'newOrders', width: 100 },
]
const growthData = ref([
  { date: '2026-05-01', newUser: 245, activeUser: 14230, newOrders: 8920 },
  { date: '2026-05-02', newUser: 268, activeUser: 14560, newOrders: 9230 },
  { date: '2026-05-03', newUser: 312, activeUser: 15120, newOrders: 9860 },
  { date: '2026-05-04', newUser: 289, activeUser: 14890, newOrders: 9450 },
  { date: '2026-05-05', newUser: 325, activeUser: 15234, newOrders: 10230 },
  { date: '2026-05-06', newUser: 256, activeUser: 13560, newOrders: 8560 },
])

const brandDistColumns = [
  { title: '品牌', dataIndex: 'brand', key: 'brand', width: 120 },
  { title: '用户数', dataIndex: 'count', key: 'count', width: 100 },
  { title: '占比', key: 'percentage', width: 100 },
]
const brandDistribution = ref([
  { brand: '速换宝', count: 28560, percentage: 45, color: '#1890ff' },
  { brand: '易换电', count: 18230, percentage: 28, color: '#52c41a' },
  { brand: '快换通', count: 12340, percentage: 20, color: '#faad14' },
  { brand: '其他', count: 4562, percentage: 7, color: '#8c8c8c' },
])

const columns = [
  { title: '用户ID', dataIndex: 'id', key: 'id', width: 100 },
  { title: '头像', dataIndex: 'avatar', key: 'avatar', width: 70 },
  { title: '昵称', dataIndex: 'nickname', key: 'nickname', width: 100 },
  { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
  { title: '所属品牌', dataIndex: 'brand', key: 'brand', width: 100 },
  { title: '所属加盟商', dataIndex: 'franchise', key: 'franchise', width: 130 },
  { title: 'VIP', key: 'vip', width: 100 },
  { title: '绑定电池', key: 'bindBattery', width: 140 },
  { title: '账户余额', dataIndex: 'balance', key: 'balance', width: 100 },
  { title: '状态', key: 'status', width: 80 },
  { title: '最近登录', dataIndex: 'lastLoginTime', key: 'lastLoginTime', width: 150 },
  { title: '操作', key: 'action', width: 200, fixed: 'right' },
]

const getStatusColor = (s) => ({ ACTIVE: 'green', INACTIVE: 'orange', BANNED: 'red' }[s] || 'default')
const getStatusText = (s) => ({ ACTIVE: '活跃', INACTIVE: '沉默', BANNED: '封禁' }[s] || s)
const getOrderStatusColor = (s) => ({ '已完成': 'green', '进行中': 'blue', '已取消': 'red' }[s] || 'default')

const handleDateChange = () => message.info('日期切换')
const handleSearch = () => message.info('搜索')
const handleReset = () => { searchForm.value = { keyword: '', brandId: undefined, status: undefined } }
const handleViewDetail = (record) => { currentUser.value = record; detailModalVisible.value = true }
const handleViewOrders = (record) => { currentUser.value = record; orderModalVisible.value = true }
const handleOrderSearch = () => message.info('搜索订单')
const handleOrderReset = () => { orderSearchForm.value = { orderNo: '', type: undefined } }
const handleToggleVip = (record) => { record.isVip = !record.isVip; message.success(`用户已${record.isVip ? '设为' : '取消'}VIP`) }
const handleBan = (record) => { record.status = 'BANNED'; message.success('用户已封禁') }
const handleUnban = (record) => { record.status = 'ACTIVE'; message.success('用户已解封') }
</script>

<style scoped></style>
