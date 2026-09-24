<template>
  <div class="page-container p-5">
    <a-card :bordered="false" class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-card hoverable>
            <a-statistic title="正在展示广告" :value="stats.activeAds" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card hoverable>
            <a-statistic title="今日曝光量" :value="stats.todayImpressions" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card hoverable>
            <a-statistic title="今日点击量" :value="stats.todayClicks" />
          </a-card>
        </a-col>
        <a-col :span="6">
          <a-card hoverable>
            <a-statistic title="平均点击率" :value="stats.avgCtr" suffix="%" :precision="2" />
          </a-card>
        </a-col>
      </a-row>
    </a-card>

    <a-card :bordered="false" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="广告名称">
              <a-input v-model:value="searchForm.name" placeholder="请输入广告名称" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="广告位置">
              <a-select v-model:value="searchForm.position" placeholder="请选择位置" allow-clear>
                <a-select-option value="BANNER">首页横幅</a-select-option>
                <a-select-option value="POPUP">弹窗广告</a-select-option>
                <a-select-option value="ICON">图标入口</a-select-option>
                <a-select-option value="NEWS">资讯区</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select v-model:value="searchForm.status" placeholder="请选择状态" allow-clear>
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
              <a-button type="primary" @click="handleCreate">新增广告</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card :bordered="false">
      <a-table
        :columns="columns"
        :data-source="adList"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 1500 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <a @click="handleViewDetail(record)">{{ record.name }}</a>
          </template>
          <template v-else-if="column.key === 'position'">
            <a-tag>{{ getPositionText(record.position) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-switch :checked="record.status === 'ENABLE'" @change="(checked) => handleToggleStatus(record, checked)" />
          </template>
          <template v-else-if="column.key === 'image'">
            <a-image :src="record.imageUrl" width="60" height="40" />
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a class="text-danger" @click="handleDelete(record)">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      :title="currentAd ? '编辑广告' : '新增广告'"
      v-model:visible="formVisible"
      :confirm-loading="confirmLoading"
      @ok="handleSubmit"
      width="600px"
    >
      <a-form layout="vertical">
        <a-form-item label="广告名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入广告名称" />
        </a-form-item>
        <a-form-item label="广告位置" required>
          <a-select v-model:value="formData.position" placeholder="请选择位置">
            <a-select-option value="BANNER">首页横幅</a-select-option>
            <a-select-option value="POPUP">弹窗广告</a-select-option>
            <a-select-option value="ICON">图标入口</a-select-option>
            <a-select-option value="NEWS">资讯区</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="广告图片" required>
          <a-upload
            v-model:file-list="fileList"
            list-type="picture-card"
            :max-count="1"
            action="#"
          >
            <div v-if="fileList.length < 1">
              <plus-outlined />
              <div class="mt-2">上传图片</div>
            </div>
          </a-upload>
        </a-form-item>
        <a-form-item label="跳转链接">
          <a-input v-model:value="formData.link" placeholder="请输入跳转链接" />
        </a-form-item>
        <a-form-item label="展示时间">
          <a-range-picker v-model:value="formData.dateRange" style="width: 100%" />
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="formData.sort" :min="0" style="width: 100%" />
          <span class="form-tip">数字越小排序越靠前</span>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" :rows="2" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal title="广告详情" v-model:visible="detailVisible" :footer="null" width="700px">
      <a-descriptions :column="2" bordered v-if="currentDetailAd">
        <a-descriptions-item label="广告名称" :span="2">{{ currentDetailAd.name }}</a-descriptions-item>
        <a-descriptions-item label="广告图片" :span="2">
          <a-image :src="currentDetailAd.imageUrl" style="max-width: 400px" />
        </a-descriptions-item>
        <a-descriptions-item label="广告位置">{{ getPositionText(currentDetailAd.position) }}</a-descriptions-item>
        <a-descriptions-item label="状态">
          <a-tag :color="currentDetailAd.status === 'ENABLE' ? 'green' : 'default'">
            {{ currentDetailAd.status === 'ENABLE' ? '启用' : '禁用' }}
          </a-tag>
        </a-descriptions-item>
        <a-descriptions-item label="跳转链接" :span="2">
          <a :href="currentDetailAd.link" target="_blank">{{ currentDetailAd.link }}</a>
        </a-descriptions-item>
        <a-descriptions-item label="排序">{{ currentDetailAd.sort }}</a-descriptions-item>
        <a-descriptions-item label="曝光量">{{ currentDetailAd.impressions.toLocaleString() }}</a-descriptions-item>
        <a-descriptions-item label="点击量">{{ currentDetailAd.clicks.toLocaleString() }}</a-descriptions-item>
        <a-descriptions-item label="点击率">{{ currentDetailAd.ctr }}%</a-descriptions-item>
        <a-descriptions-item label="创建时间">{{ currentDetailAd.createTime }}</a-descriptions-item>
      </a-descriptions>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

const loading = ref(false)
const formVisible = ref(false)
const detailVisible = ref(false)
const confirmLoading = ref(false)
const currentAd = ref(null)
const currentDetailAd = ref(null)
const fileList = ref([])

const searchForm = reactive({
  name: '',
  position: undefined,
  status: undefined,
})

const formData = reactive({
  name: '',
  position: undefined,
  link: '',
  dateRange: null,
  sort: 0,
  remark: '',
})

const stats = ref({
  activeAds: 8,
  todayImpressions: 125680,
  todayClicks: 5680,
  avgCtr: 4.52,
})

const columns = [
  { title: '广告名称', dataIndex: 'name', key: 'name', width: 180, fixed: 'left' },
  { title: '广告图片', dataIndex: 'image', key: 'image', width: 100 },
  { title: '广告位置', dataIndex: 'position', key: 'position', width: 100 },
  { title: '跳转链接', dataIndex: 'link', key: 'link', width: 200, ellipsis: true },
  { title: '排序', dataIndex: 'sort', key: 'sort', width: 60 },
  { title: '曝光量', dataIndex: 'impressions', key: 'impressions', width: 80 },
  { title: '点击量', dataIndex: 'clicks', key: 'clicks', width: 80 },
  { title: '点击率', dataIndex: 'ctr', key: 'ctr', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const adList = ref([
  { id: 1, name: '新用户首单优惠', imageUrl: 'https://via.placeholder.com/120x80', position: 'BANNER', link: 'https://example.com/promo1', sort: 1, impressions: 125680, clicks: 5680, ctr: 4.52, status: 'ENABLE', createTime: '2026-05-01 10:00:00' },
  { id: 2, name: '会员日活动', imageUrl: 'https://via.placeholder.com/120x80', position: 'BANNER', link: 'https://example.com/promo2', sort: 2, impressions: 98650, clicks: 4520, ctr: 4.58, status: 'ENABLE', createTime: '2026-05-01 10:00:00' },
  { id: 3, name: '充值有礼', imageUrl: 'https://via.placeholder.com/120x80', position: 'POPUP', link: 'https://example.com/promo3', sort: 1, impressions: 56890, clicks: 3280, ctr: 5.77, status: 'ENABLE', createTime: '2026-05-01 10:00:00' },
  { id: 4, name: '换电服务', imageUrl: 'https://via.placeholder.com/120x80', position: 'ICON', link: 'https://example.com/promo4', sort: 1, impressions: 89650, clicks: 5680, ctr: 6.34, status: 'ENABLE', createTime: '2026-05-01 10:00:00' },
  { id: 5, name: '五一促销活动', imageUrl: 'https://via.placeholder.com/120x80', position: 'NEWS', link: 'https://example.com/promo5', sort: 3, impressions: 45680, clicks: 1890, ctr: 4.14, status: 'DISABLE', createTime: '2026-04-25 10:00:00' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const getPositionText = (position) => ({ BANNER: '首页横幅', POPUP: '弹窗广告', ICON: '图标入口', NEWS: '资讯区' }[position] || position)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => {
  searchForm.name = ''
  searchForm.position = undefined
  searchForm.status = undefined
}
const handleCreate = () => {
  currentAd.value = null
  fileList.value = []
  Object.assign(formData, { name: '', position: undefined, link: '', dateRange: null, sort: 0, remark: '' })
  formVisible.value = true
}
const handleEdit = (record) => {
  currentAd.value = record
  fileList.value = []
  Object.assign(formData, { ...record })
  formVisible.value = true
}
const handleViewDetail = (record) => {
  currentDetailAd.value = record
  detailVisible.value = true
}
const handleToggleStatus = (record, checked) => {
  message.success(`广告 "${record.name}" 已${checked ? '启用' : '禁用'}`)
}
const handleDelete = (record) => {
  message.success(`删除广告 "${record.name}"`)
}
const handleSubmit = () => {
  if (!formData.name || !formData.position) {
    message.warning('请填写完整信息')
    return
  }
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    formVisible.value = false
    message.success(currentAd.value ? '编辑成功' : '新增成功')
  }, 1000)
}
</script>

<style scoped>
.text-danger {
  color: #ff4d4f;
}
.form-tip {
  display: block;
  color: #999;
  font-size: 12px;
  margin-top: 4px;
}
.mt-2 {
  margin-top: 8px;
}
.mb-4 {
  margin-bottom: 16px;
}
</style>
