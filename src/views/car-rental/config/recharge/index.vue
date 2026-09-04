<template>
  <div class="page-list p-5">
    <a-card class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="所属门店">
              <a-select
                v-model:value="queryParams.storeId"
                placeholder="请选择门店"
                style="width: 100%"
                allow-clear
              >
                <a-select-option v-for="item in storeOptions" :key="item.id" :value="item.id">
                  {{ item.storeName }}
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
    <a-card class="mb-4">
      <a-space direction="vertical" size="middle" style="width: 100%">
        <a-space size="large" align="center">
          <span class="font-medium" style="width: 110px">充值功能</span>
          <a-switch v-model:checked="rechargeEnabled" @change="handleRechargeToggle" />
        </a-space>
        <a-space size="large" align="center">
          <span class="font-medium" style="width: 110px">允许自定义金额</span>
          <a-switch
            v-model:checked="allowCustomAmount"
            :disabled="!rechargeEnabled"
            @change="handleAllowCustomToggle"
          />
        </a-space>
      </a-space>
    </a-card>
    <a-card title="充值配置">
      <template #extra>
        <a-button type="primary" :disabled="!rechargeEnabled" @click="handleAdd">新增</a-button>
      </template>
      <a-table
        :columns="columns"
        :data-source="dataList"
        :loading="loading"
        :pagination="pagination"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'amount'">
            {{ formatMoney(record.amount) }}
          </template>
          <template v-else-if="column.key === 'giftAmount'">
            {{ record.giftAmount ? formatMoney(record.giftAmount) : '-' }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'default'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a :class="{ 'disabled-link': !rechargeEnabled }" @click="rechargeEnabled && handleEdit(record)">编辑</a>
              <a-popconfirm title="确认删除该配置？" :disabled="!rechargeEnabled" @confirm="handleDelete(record)">
                <a class="danger-text" :class="{ 'disabled-link': !rechargeEnabled }">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 新增/编辑弹窗 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑配置' : '新增配置'"
      @ok="handleModalOk"
      @cancel="modalVisible = false"
    >
      <a-form ref="formRef" :model="formData" :rules="rules" layout="horizontal" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="充值金额" name="amount">
          <a-input-number
            v-model:value="formData.amount"
            placeholder="请输入充值金额"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="赠送金额" name="giftAmount">
          <a-input-number
            v-model:value="formData.giftAmount"
            placeholder="请输入赠送金额"
            :min="0"
            :precision="2"
            :addon-before="getCurrencySymbol()"
            :controls="false"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="状态" name="status">
          <a-radio-group v-model:value="formData.status">
            <a-radio :value="1">启用</a-radio>
            <a-radio :value="0">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea
            v-model:value="formData.remark"
            placeholder="请输入备注"
            :rows="3"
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
import { getCurrencySymbol } from '@/utils/utils'

const columns = [
  { title: '充值金额', dataIndex: 'amount', key: 'amount', width: 140 },
  { title: '赠送金额', dataIndex: 'giftAmount', key: 'giftAmount', width: 140 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
  { title: '备注', dataIndex: 'remark', key: 'remark', width: 200, ellipsis: true },
  { title: '操作', key: 'action', width: 120, fixed: 'right' },
]

const storeOptions = [
  { id: 1, storeName: '旗舰店' },
  { id: 2, storeName: '体验店' },
  { id: 3, storeName: '直营店' },
]

const queryParams = reactive({
  storeId: null,
})

// 充值功能总开关
const rechargeEnabled = ref(true)

const handleRechargeToggle = (checked) => {
  message.success(checked ? '充值功能已开启' : '充值功能已关闭')
}

// 允许自定义金额开关
const allowCustomAmount = ref(false)

const handleAllowCustomToggle = (checked) => {
  message.success(checked ? '已允许自定义金额' : '已禁止自定义金额')
}

const loading = ref(false)
const dataList = ref([
  { id: 1, storeId: 1, amount: 100, giftAmount: 10, status: 1, remark: '新用户首充优惠' },
  { id: 2, storeId: 1, amount: 200, giftAmount: 30, status: 1, remark: '常规定制套餐' },
  { id: 3, storeId: 2, amount: 500, giftAmount: 80, status: 0, remark: '' },
])

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 3,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const modalVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()

const formData = reactive({
  id: null,
  amount: null,
  giftAmount: null,
  status: 1,
  remark: '',
})

const rules = {
  amount: [{ required: true, message: '请输入充值金额', trigger: 'blur' }],
}

const formatMoney = (value) => {
  return `${getCurrencySymbol()} ${Number(value).toFixed(2)}`
}

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, {
    id: null,
    amount: null,
    giftAmount: null,
    status: 1,
    remark: '',
  })
  modalVisible.value = true
}

const handleEdit = (record) => {
  isEdit.value = true
  Object.assign(formData, {
    id: record.id,
    amount: record.amount,
    giftAmount: record.giftAmount,
    status: record.status,
    remark: record.remark,
  })
  modalVisible.value = true
}

const handleDelete = (record) => {
  dataList.value = dataList.value.filter((item) => item.id !== record.id)
  pagination.value.total = dataList.value.length
  message.success('删除成功')
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  if (isEdit.value) {
    const index = dataList.value.findIndex((item) => item.id === formData.id)
    if (index !== -1) {
      dataList.value[index] = {
        id: formData.id,
        storeId: dataList.value[index].storeId,
        amount: formData.amount,
        giftAmount: formData.giftAmount,
        status: formData.status,
        remark: formData.remark,
      }
    }
    message.success('编辑成功')
  } else {
    const ids = dataList.value.map((item) => item.id)
    const newId = (ids.length ? Math.max(...ids) : 0) + 1
    dataList.value.push({
      id: newId,
      storeId: queryParams.storeId || 1,
      amount: formData.amount,
      giftAmount: formData.giftAmount,
      status: formData.status,
      remark: formData.remark,
    })
    pagination.value.total = dataList.value.length
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}

.disabled-link {
  color: rgba(0, 0, 0, 0.25);
  cursor: not-allowed;
}
</style>
