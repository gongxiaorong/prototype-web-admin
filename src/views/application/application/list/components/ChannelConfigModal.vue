<template>
  <a-modal
    :visible="modelValue"
    title="渠道配置"
    width="1200px"
    :footer="null"
    @cancel="handleCancel"
  >
    <div class="flex justify-end mb-4">
      <a-button type="primary" @click="handleAddChannel">新增</a-button>
    </div>
    <a-table :columns="columns" :data-source="channelConfigList" row-key="id" :pagination="false">
      <template #bodyCell="{ record, column }">
        <template v-if="column.key === 'channelMerchantStatus'">
          <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
            {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
          </a-tag>
        </template>
        <template v-else-if="column.key === 'status'">
          <a-checkbox
            :checked="record.isDefault === 1"
            @change="(e) => handleSetDefault(record, e.target.checked)"
          />
        </template>
        <template v-else-if="column.key === 'action'">
          <a-space>
            <a @click="handleDeleteChannel(record)">删除</a>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 新增/编辑渠道配置弹窗 -->
    <a-modal :visible="editModalVisible" title="新增渠道配置" @cancel="handleEditCancel">
      <a-form :model="formData" :rules="rules" ref="formRef" :label-col="{ span: 6 }">
        <a-form-item label="交易渠道" name="channelId">
          <a-select v-model:value="formData.channelId" placeholder="请选择">
            <a-select-option value="2C2P">2C2P</a-select-option>
            <!-- <a-select-option value="tonglian">通联支付</a-select-option> -->
            <!-- <a-select-option value="alipay">支付宝</a-select-option> -->
            <!-- <a-select-option value="wechat">微信支付</a-select-option> -->
          </a-select>
        </a-form-item>
        <a-form-item label="渠道商户" name="channelMerchantId">
          <a-select v-model:value="formData.channelMerchantId" placeholder="请选择">
            <a-select-option value="1">商户1</a-select-option>
            <a-select-option value="2">商户2</a-select-option>
            <a-select-option value="3">商户3</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-input v-model:value="formData.remark" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
      <template #footer>
        <a-button @click="handleEditCancel">取消</a-button>
        <a-button type="primary" @click="handleSaveChannel">保存</a-button>
      </template>
    </a-modal>
  </a-modal>
</template>

<script setup>
import { ref, defineProps, defineEmits, watch } from 'vue'
import { message, Modal } from 'ant-design-vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  application: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue'])

// 渠道配置列表
const channelConfigList = ref([
  {
    id: 1,
    appId: props.application?.appId || '',
    channelId: '2C2P',
    channelMerchantId: '1',
    isDefault: 1,
    status: 'ENABLE',
    remark: '默认渠道',
    createTime: '2026-04-01T10:00:00Z',
    updateTime: '2026-04-01T10:00:00Z',
  },
  // {
  //   id: 2,
  //   appId: props.application?.appId || '',
  //   channelId: 'tonglian',
  //   channelMerchantId: '2',
  //   isDefault: 0,
  //   status: 'ENABLE',
  //   remark: '备用渠道',
  //   createTime: '2026-04-01T11:00:00Z',
  //   updateTime: '2026-04-01T11:00:00Z',
  // },
])

// 编辑弹窗状态
const editModalVisible = ref(false)
const formRef = ref(null)
const formData = ref({
  channelId: '',
  channelMerchantId: '',
  isDefault: 0,
  status: 'ENABLE',
  remark: '',
})

const rules = {
  channelId: [{ required: true, message: '请选择交易渠道' }],
  channelMerchantId: [{ required: true, message: '请选择渠道商户ID' }],
  status: [{ required: true, message: '请选择状态' }],
}

// 表格列配置
const columns = [
  {
    title: '交易渠道',
    dataIndex: 'channelId',
    key: 'channelId',
    width: 120,
  },
  {
    title: '商户名称',
    dataIndex: 'channelMerchantId',
    key: 'channelMerchantId',
    width: 120,
  },
  {
    title: '商户状态',
    dataIndex: 'channelMerchantStatus',
    key: 'channelMerchantStatus',
    width: 80,
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: 150,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  // {
  //   title: '创建时间',
  //   dataIndex: 'createTime',
  //   key: 'createTime',
  //   width: 180,
  // },
  // {
  //   title: '更新时间',
  //   dataIndex: 'updateTime',
  //   key: 'updateTime',
  //   width: 180,
  // },
  {
    title: '操作',
    key: 'action',
    width: 100,
    fixed: 'right',
  },
]

// 监听application变化，更新渠道配置列表
watch(
  () => props.application,
  (newApplication) => {
    if (newApplication) {
      // 这里可以根据appId从API获取实际的渠道配置列表
      channelConfigList.value = channelConfigList.value.map((item) => ({
        ...item,
        appId: newApplication.appId,
      }))
    }
  },
  { deep: true },
)

// 关闭弹窗
const handleCancel = () => {
  emit('update:modelValue', false)
}

// 新增渠道配置
const handleAddChannel = () => {
  formData.value = {
    channelId: '',
    channelMerchantId: '',
    isDefault: 0,
    status: 'ENABLE',
    remark: '',
  }
  editModalVisible.value = true
}

// 关闭编辑弹窗
const handleEditCancel = () => {
  editModalVisible.value = false
}

// 保存渠道配置
const handleSaveChannel = () => {
  if (formRef.value) {
    formRef.value
      .validate()
      .then(() => {
        // 这里可以添加保存渠道配置的逻辑
        message.success('渠道配置已保存')
        editModalVisible.value = false
      })
      .catch((error) => {
        console.error('验证失败:', error)
      })
  }
}

// 设置默认渠道
const handleSetDefault = (record, checked) => {
  if (checked) {
    // 取消其他渠道的默认状态
    channelConfigList.value.forEach((item) => {
      item.isDefault = 0
    })
    // 设置当前渠道为默认
    const index = channelConfigList.value.findIndex((item) => item.id === record.id)
    if (index !== -1) {
      channelConfigList.value[index].isDefault = 1
      channelConfigList.value[index].updateTime = new Date().toISOString()
      message.success(`渠道 ${record.channelId} 已设置为默认渠道`)
    }
  }
}

// 删除渠道配置
const handleDeleteChannel = (record) => {
  if (record.isDefault === 1) {
    message.warning('默认渠道不能删除')
    return
  }

  Modal.confirm({
    title: '删除渠道',
    content: `确定要删除渠道 ${record.channelId} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = channelConfigList.value.findIndex((item) => item.id === record.id)
      if (index !== -1) {
        channelConfigList.value.splice(index, 1)
        message.success(`渠道 ${record.channelId} 已删除`)
      }
    },
  })
}
</script>

<style scoped></style>
