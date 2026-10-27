<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属品牌">
              <a-select
                v-model:value="queryParams.brandId"
                placeholder="搜索品牌"
                allow-clear
                show-search
                :filter-option="filterBrandOption"
              >
                <a-select-option
                  v-for="item in brandOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="反馈类型">
              <a-select v-model:value="queryParams.type" placeholder="请选择" allow-clear>
                <a-select-option
                  v-for="item in feedbackTypeOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="处理状态">
              <a-select v-model:value="queryParams.handleStatus" placeholder="请选择" allow-clear>
                <a-select-option
                  v-for="item in handleStatusOptions"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary" @click="fetchData">搜索</a-button>
              <a-button @click="handleReset">重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card title="意见反馈">
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'brand'">
            {{ record.brandName || '-' }}
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">
              {{ getTypeText(record.type) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'userInfo'">
            <template v-if="record.account || record.phone || record.email">
              <div>{{ record.account || '-' }}</div>
              <div>{{ record.phone || '-' }}</div>
              <div>{{ record.email || '-' }}</div>
            </template>
            <template v-else>-</template>
          </template>
          <template v-else-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">
              {{ getTypeText(record.type) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'images'">
            <div class="image-list">
              <a-image
                v-for="(img, index) in record.images"
                :key="index"
                :src="img"
                :width="40"
                style="object-fit: cover; border-radius: 4px"
              />
            </div>
          </template>
          <template v-else-if="column.key === 'handleStatus'">
            <a-tag :color="record.handleStatus === 'HANDLED' ? 'green' : 'orange'">
              {{ record.handleStatus === 'HANDLED' ? '已处理' : '待处理' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleDetail(record)">详情</a>
              <a
                v-if="record.handleStatus !== 'HANDLED'"
                @click="handleReply(record)"
              >
                回复
              </a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 意见反馈详情弹窗 -->
    <a-modal
      v-model:open="detailVisible"
      title="意见反馈详情"
      width="720px"
      :footer="null"
      @cancel="handleDetailCancel"
    >
      <a-space direction="vertical" style="width: 100%">
        <a-descriptions title="基本信息">
          <a-descriptions-item label="所属品牌">
            {{ detailRecord?.brandName || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="反馈类型">
            <a-tag :color="getTypeColor(detailRecord?.type)">
              {{ getTypeText(detailRecord?.type) }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="反馈时间">
            {{ detailRecord?.createTime || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="账号">
            {{ detailRecord?.account || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="手机号">
            {{ detailRecord?.phone || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="邮箱">
            {{ detailRecord?.email || '-' }}
          </a-descriptions-item>
        </a-descriptions>
        <a-descriptions>
          <a-descriptions-item label="问题描述" :span="3">
            {{ detailRecord?.content || '-' }}
          </a-descriptions-item>
        </a-descriptions>
        <div>
          <div class="image-list">
            <a-image
              v-for="(img, index) in detailRecord?.images || []"
              :key="index"
              :src="img"
              :width="120"
              style="object-fit: cover; border-radius: 4px"
            />
          </div>
          <div v-if="!detailRecord?.images?.length" class="image-empty">-</div>
        </div>
        <a-descriptions title="处理信息">
          <a-descriptions-item label="处理状态">
            <a-tag :color="detailRecord?.handleStatus === 'HANDLED' ? 'green' : 'orange'">
              {{ detailRecord?.handleStatus === 'HANDLED' ? '已处理' : '待处理' }}
            </a-tag>
          </a-descriptions-item>
          <a-descriptions-item label="处理人">
            {{ detailRecord?.handler || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="处理时间">
            {{ detailRecord?.handleTime || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="回复内容" :span="3">
            {{ detailRecord?.replyContent || '-' }}
          </a-descriptions-item>
        </a-descriptions>
      </a-space>
    </a-modal>

    <!-- 回复反馈弹窗 -->
    <a-modal
      v-model:open="replyVisible"
      title="回复反馈"
      width="600px"
      @ok="handleReplyOk"
      @cancel="handleReplyCancel"
    >
      <a-form
        ref="replyFormRef"
        :model="replyForm"
        :rules="replyRules"
        :label-col="{ span: 5 }"
        :wrapper-col="{ span: 17 }"
      >
        <a-form-item label="反馈类型">
          <a-tag :color="getTypeColor(replyRecord?.type)">
            {{ getTypeText(replyRecord?.type) }}
          </a-tag>
        </a-form-item>
        <a-form-item label="问题描述">
          <span class="reply-content">{{ replyRecord?.content || '-' }}</span>
        </a-form-item>
        <a-form-item label="回复内容" name="replyContent">
          <a-textarea
            v-model:value="replyForm.replyContent"
            placeholder="请输入回复内容"
            :rows="4"
            :maxlength="255"
            show-count
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

// 反馈类型选项（实际应从接口获取）
const feedbackTypeOptions = [
  { label: '业务咨询', value: 'CONSULT' },
  { label: '问题反馈', value: 'PROBLEM' },
  { label: '优化意见', value: 'OPTIMIZE' },
  { label: '客服帮助', value: 'HELP' },
  { label: '其它事项', value: 'OTHER' },
  { label: '站点上报', value: 'SITE_REPORT' },
]

const typeMap = {
  CONSULT: '业务咨询',
  PROBLEM: '问题反馈',
  OPTIMIZE: '优化意见',
  HELP: '客服帮助',
  OTHER: '其它事项',
  SITE_REPORT: '站点上报',
}

const typeColorMap = {
  CONSULT: 'blue',
  PROBLEM: 'red',
  OPTIMIZE: 'green',
  HELP: 'purple',
  OTHER: 'default',
  SITE_REPORT: 'orange',
}

const getTypeText = (type) => typeMap[type] || '-'
const getTypeColor = (type) => typeColorMap[type] || 'default'

const handleStatusOptions = [
  { label: '待处理', value: 'PENDING' },
  { label: '已处理', value: 'HANDLED' },
]

// 品牌选项（实际应从接口获取）
const brandOptions = [
  { label: 'Yadea Test', value: '1' },
]

const filterBrandOption = (input, option) =>
  option.label.toLowerCase().includes(input.toLowerCase())

const queryParams = reactive({
  brandId: undefined,
  type: undefined,
  handleStatus: undefined,
})

const columns = [
  { title: '所属品牌', key: 'brand', width: 100 },
  { title: '反馈类型', key: 'type', width: 100 },
  { title: '用户账号', key: 'userInfo', width: 165 },
  { title: '问题描述', dataIndex: 'content', key: 'content', width: 150, ellipsis: true },
  { title: '问题截图', key: 'images', width: 135 },
  { title: '处理状态', key: 'handleStatus', width: 85 },
  { title: '反馈时间', dataIndex: 'createTime', key: 'createTime', width: 175 },
  { title: '操作', key: 'action', width: 95, fixed: 'right' },
]

const loading = ref(false)
const dataList = ref([
  {
    id: 1,
    account: 'zhangsan',
    brandId: '1',
    brandName: 'Yadea Test',
    email: 'zhangsan@example.com',
    phone: '+62 81234567890',
    type: 'CONSULT',
    content: '请问电动两轮车支持日租和月租两种方式吗？价格分别是多少？',
    images: ['https://placehold.co/240x240/1677ff/fff?text=Feedback-01'],
    createTime: '2026-10-25 10:30:00',
    handleStatus: 'PENDING',
  },
  {
    id: 2,
    account: 'lisi',
    brandId: '1',
    brandName: 'Yadea Test',
    email: 'lisi@example.com',
    phone: '+62 81298765432',
    type: 'PROBLEM',
    content: 'APP 上还车后订单仍未结束，重复扣款了两次，请尽快处理。',
    images: [
      'https://placehold.co/240x240/ff4d4f/fff?text=Feedback-02',
      'https://placehold.co/240x240/ff4d4f/fff?text=Feedback-03',
    ],
    createTime: '2026-10-25 14:20:00',
    handleStatus: 'HANDLED',
    replyContent: '您好，订单重复扣款问题已核实，多扣款项将于 1-3 个工作日内原路退回，请注意查收。',
    handler: 'Admin',
    handleTime: '2026-10-25 16:05:00',
  },
  {
    id: 3,
    account: 'wangwu',
    brandId: '1',
    brandName: 'Yadea Test',
    email: 'wangwu@example.com',
    phone: '+62 81276543210',
    type: 'OPTIMIZE',
    content: '建议取车站点地图增加充电桩位置标识，方便用户寻找站点。',
    images: [],
    createTime: '2026-10-26 09:15:00',
    handleStatus: 'PENDING',
  },
  {
    id: 4,
    account: 'zhaoliu',
    brandId: '1',
    brandName: 'Yadea Test',
    email: 'zhaoliu@example.com',
    phone: '+62 81255556666',
    type: 'HELP',
    content: '电池更换后无法启动车辆，需要客服协助处理。',
    images: ['https://placehold.co/240x240/722ed1/fff?text=Feedback-04'],
    createTime: '2026-10-26 16:40:00',
    handleStatus: 'HANDLED',
    replyContent: '已安排线下客服与您联系协助处理，请保持手机畅通。',
    handler: 'Admin',
    handleTime: '2026-10-26 17:20:00',
  },
  {
    id: 5,
    account: 'sunqi',
    brandId: '1',
    brandName: 'Yadea Test',
    email: 'sunqi@example.com',
    phone: '+62 81233334444',
    type: 'SITE_REPORT',
    content: '雅加达市中心站点 3 号柜机柜门损坏，无法取还电池。',
    images: [
      'https://placehold.co/240x240/fa8c16/fff?text=Feedback-05',
      'https://placehold.co/240x240/fa8c16/fff?text=Feedback-06',
    ],
    createTime: '2026-10-27 08:50:00',
    handleStatus: 'HANDLED',
    replyContent: '已收到站点故障上报，维修人员将于今日前往处理。',
    handler: 'Admin',
    handleTime: '2026-10-27 09:30:00',
  },
  {
    id: 6,
    account: 'zhouba',
    brandId: '1',
    brandName: 'Yadea Test',
    email: 'zhouba@example.com',
    phone: '+62 81211112222',
    type: 'OTHER',
    content: '想了解企业长租是否有额外优惠。',
    images: [],
    createTime: '2026-10-27 11:05:00',
    handleStatus: 'PENDING',
  },
  {
    id: 7,
    account: '',
    brandId: '1',
    brandName: 'Yadea Test',
    email: '',
    phone: '',
    type: 'PROBLEM',
    content: '未登录状态下提交：取车站点定位与实际位置有偏差。',
    images: ['https://placehold.co/240x240/ff4d4f/fff?text=Feedback-07'],
    createTime: '2026-10-27 12:20:00',
    handleStatus: 'PENDING',
  },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 7,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const fetchData = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

const handleReset = () => {
  queryParams.brandId = undefined
  queryParams.type = undefined
  queryParams.handleStatus = undefined
  fetchData()
}

const formatNow = () => {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const detailVisible = ref(false)
const detailRecord = ref(null)

const handleDetail = (record) => {
  detailRecord.value = record
  detailVisible.value = true
}

const handleDetailCancel = () => {
  detailVisible.value = false
}

const replyVisible = ref(false)
const replyRecord = ref(null)
const replyFormRef = ref()
const replyForm = reactive({
  replyContent: '',
})

const replyRules = {
  replyContent: [{ required: true, message: '请输入回复内容', trigger: 'blur' }],
}

const handleReply = (record) => {
  // 已处理的反馈不允许再次处理
  if (record.handleStatus === 'HANDLED') {
    message.warning('该反馈已处理，不可重复处理')
    return
  }
  replyRecord.value = record
  replyForm.replyContent = ''
  replyVisible.value = true
}

const handleReplyOk = async () => {
  try {
    await replyFormRef.value.validate()
  } catch {
    return
  }
  if (!replyRecord.value || replyRecord.value.handleStatus === 'HANDLED') {
    message.warning('该反馈已处理，不可重复处理')
    replyVisible.value = false
    return
  }
  const index = dataList.value.findIndex((item) => item.id === replyRecord.value.id)
  if (index !== -1) {
    dataList.value[index] = {
      ...dataList.value[index],
      handleStatus: 'HANDLED',
      replyContent: replyForm.replyContent,
      handler: 'Admin',
      handleTime: formatNow(),
    }
  }
  message.success('回复成功')
  replyVisible.value = false
}

const handleReplyCancel = () => {
  replyFormRef.value?.resetFields()
  replyVisible.value = false
}
</script>

<style scoped>
.image-list {
  display: flex;
  gap: 8px;
}
.image-list :deep(.ant-image) {
  flex: none;
}
.image-empty {
  color: #999;
}
.reply-content {
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
