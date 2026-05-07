<template>
  <div class="device-dict p-5">
    <a-card title="设备字典配置" class="mb-4">
      <a-form :model="searchForm">
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="设备类型">
              <a-select v-model:value="searchForm.type" placeholder="请选择类型" allow-clear>
                <a-select-option value="CABINET">换电柜</a-select-option>
                <a-select-option value="BATTERY">电池</a-select-option>
                <a-select-option value="CHARGER">充电器</a-select-option>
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
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <div class="flex justify-end mb-4">
        <a-space>
          <a-button @click="handleExport">导出</a-button>
          <a-button type="primary" @click="handleImport">导入</a-button>
          <a-button type="primary" @click="handleAdd">新增字典</a-button>
        </a-space>
      </div>
      <a-table :columns="columns" :data-source="dictList" :loading="loading" :pagination="pagination" :scroll="{ x: 1200 }">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="getTypeColor(record.type)">{{ getTypeText(record.type) }}</a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-switch :checked="record.status === 'ENABLE'" @change="(checked) => handleToggleStatus(record, checked)" />
          </template>
          <template v-else-if="column.key === 'specs'">
            <a-tooltip>
              <template #title>
                <div v-for="(spec, idx) in record.specs" :key="idx">{{ spec.name }}: {{ spec.value }}</div>
              </template>
              <a-button type="link" size="small">查看{{ record.specs.length }}项规格</a-button>
            </a-tooltip>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleView(record)">详情</a>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleCopy(record)">复制</a>
              <a-popconfirm title="确定删除该字典？" ok-text="确定" cancel-text="取消" @confirm="handleDelete(record)">
                <a style="color: #ff4d4f;">删除</a>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal :title="isEdit ? '编辑设备字典' : '新增设备字典'" v-model:visible="modalVisible" :footer="null" width="700px">
      <a-form :model="formData" :label-col="{ span: 6 }" :wrapper-col="{ span: 16 }">
        <a-form-item label="设备类型" required>
          <a-select v-model:value="formData.type" placeholder="请选择设备类型">
            <a-select-option value="CABINET">换电柜</a-select-option>
            <a-select-option value="BATTERY">电池</a-select-option>
            <a-select-option value="CHARGER">充电器</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="设备型号" required>
          <a-input v-model:value="formData.model" placeholder="请输入设备型号" />
        </a-form-item>
        <a-form-item label="设备名称" required>
          <a-input v-model:value="formData.name" placeholder="请输入设备名称" />
        </a-form-item>
        <a-form-item label="生产厂商">
          <a-input v-model:value="formData.manufacturer" placeholder="请输入生产厂商" />
        </a-form-item>
        <a-form-item label="设备规格">
          <div v-for="(spec, idx) in formData.specs" :key="idx" style="display: flex; gap: 8px; margin-bottom: 8px; align-items: center;">
            <a-input v-model="spec.name" placeholder="规格名称" style="width: 30%" />
            <a-input v-model="spec.value" placeholder="规格值" style="width: 40%" />
            <a-select v-model="spec.unit" placeholder="单位" style="width: 20%">
              <a-select-option value="">无</a-select-option>
              <a-select-option value="V">V(伏)</a-select-option>
              <a-select-option value="Ah">Ah(安时)</a-select-option>
              <a-select-option value="W">W(瓦)</a-select-option>
              <a-select-option value="kg">kg(千克)</a-select-option>
              <a-select-option value="mm">mm(毫米)</a-select-option>
            </a-select>
            <a-button type="link" danger @click="formData.specs.splice(idx, 1)">删除</a-button>
          </div>
          <a-button type="dashed" block @click="formData.specs.push({ name: '', value: '', unit: '' })">+ 添加规格</a-button>
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="formData.remark" placeholder="请输入备注" :rows="3" />
        </a-form-item>
      </a-form>
      <div style="display: flex; justify-content: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f0f0f0;">
        <a-space>
          <a-button @click="modalVisible = false">取消</a-button>
          <a-button type="primary" @click="handleSubmit" :loading="confirmLoading">{{ isEdit ? '保存' : '创建' }}</a-button>
        </a-space>
      </div>
    </a-modal>

    <a-modal title="导入设备字典" v-model:visible="importModalVisible" :footer="null" width="500px">
      <div style="margin-bottom: 16px; padding: 12px; background: #fafafa; border-radius: 4px;">
        <p>请下载模板文件，按照模板格式填写后上传：</p>
        <a-button type="link" @click="handleDownloadTemplate">下载导入模板</a-button>
      </div>
      <a-upload-dragger :before-upload="handleFileChange" :max-count="1" accept=".xlsx,.xls">
        <p class="ant-upload-drag-icon"><inbox-outlined /></p>
        <p class="ant-upload-text">点击或拖拽文件到此处上传</p>
        <p class="ant-upload-hint">支持 .xlsx, .xls 格式文件</p>
      </a-upload-dragger>
      <div style="display: flex; justify-content: flex-end; margin-top: 24px; padding-top: 16px; border-top: 1px solid #f0f0f0;">
        <a-space>
          <a-button @click="importModalVisible = false">取消</a-button>
          <a-button type="primary" @click="handleConfirmImport" :loading="importLoading">确认导入</a-button>
        </a-space>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { InboxOutlined } from '@ant-design/icons-vue'

const searchForm = ref({ type: undefined, status: undefined })
const dictList = ref([
  { id: 1, type: 'CABINET', model: 'HC-12S', name: '12槽换电柜', manufacturer: '华创科技', specs: [{ name: '电池槽数', value: '12', unit: '个' }, { name: '输入电压', value: '220', unit: 'V' }, { name: '最大功率', value: '3000', unit: 'W' }], status: 'ENABLE', createTime: '2026-01-10' },
  { id: 2, type: 'CABINET', model: 'HC-24S', name: '24槽换电柜', manufacturer: '华创科技', specs: [{ name: '电池槽数', value: '24', unit: '个' }, { name: '输入电压', value: '380', unit: 'V' }, { name: '最大功率', value: '6000', unit: 'W' }], status: 'ENABLE', createTime: '2026-01-15' },
  { id: 3, type: 'BATTERY', model: 'BT-4820', name: '48V20Ah锂电池', manufacturer: '宁德时代', specs: [{ name: '额定电压', value: '48', unit: 'V' }, { name: '额定容量', value: '20', unit: 'Ah' }, { name: '重量', value: '6.5', unit: 'kg' }], status: 'ENABLE', createTime: '2026-02-01' },
  { id: 4, type: 'BATTERY', model: 'BT-6020', name: '60V20Ah锂电池', manufacturer: '宁德时代', specs: [{ name: '额定电压', value: '60', unit: 'V' }, { name: '额定容量', value: '20', unit: 'Ah' }, { name: '重量', value: '7.2', unit: 'kg' }], status: 'ENABLE', createTime: '2026-02-10' },
  { id: 5, type: 'CHARGER', model: 'CH-48V5A', name: '48V5A充电器', manufacturer: '博世电子', specs: [{ name: '输入电压', value: '220', unit: 'V' }, { name: '输出电压', value: '48', unit: 'V' }, { name: '输出电流', value: '5', unit: 'A' }], status: 'ENABLE', createTime: '2026-02-20' },
  { id: 6, type: 'CABINET', model: 'SM-8S', name: '8槽换电柜', manufacturer: '施迈德', specs: [{ name: '电池槽数', value: '8', unit: '个' }, { name: '输入电压', value: '220', unit: 'V' }, { name: '最大功率', value: '1500', unit: 'W' }], status: 'DISABLE', createTime: '2026-03-01' },
])
const loading = ref(false)
const pagination = ref({ current: 1, pageSize: 10, total: 6, position: ['bottomCenter'], showQuickJumper: true, showSizeChanger: true, pageSizeOptions: ['10', '20', '50', '100'], showTotal: (total) => `共 ${total} 条` })
const modalVisible = ref(false)
const importModalVisible = ref(false)
const isEdit = ref(false)
const confirmLoading = ref(false)
const importLoading = ref(false)
const currentRecord = ref(null)

const formData = reactive({ type: '', model: '', name: '', manufacturer: '', specs: [], remark: '' })

const columns = [
  { title: '设备类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '设备型号', dataIndex: 'model', key: 'model', width: 120 },
  { title: '设备名称', dataIndex: 'name', key: 'name', width: 150 },
  { title: '生产厂商', dataIndex: 'manufacturer', key: 'manufacturer', width: 120 },
  { title: '规格参数', key: 'specs', width: 150 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 120 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' },
]

const getTypeColor = (type) => ({ CABINET: 'blue', BATTERY: 'green', CHARGER: 'orange' }[type] || 'default')
const getTypeText = (type) => ({ CABINET: '换电柜', BATTERY: '电池', CHARGER: '充电器' }[type] || type)

const handleSearch = () => message.info('搜索功能')
const handleReset = () => { searchForm.value = { type: undefined, status: undefined } }
const handleExport = () => message.info('导出功能')
const handleImport = () => { importModalVisible.value = true }
const handleDownloadTemplate = () => message.info('下载模板')
const handleFileChange = () => { message.info('文件已选择') }
const handleConfirmImport = () => { importLoading.value = true; setTimeout(() => { importLoading.value = false; importModalVisible.value = false; message.success('导入成功') }, 1000) }

const handleAdd = () => {
  isEdit.value = false
  Object.assign(formData, { type: '', model: '', name: '', manufacturer: '', specs: [], remark: '' })
  modalVisible.value = true
}
const handleEdit = (record) => {
  isEdit.value = true; currentRecord.value = record
  Object.assign(formData, { ...record, specs: [...record.specs.map(s => ({ ...s }))] })
  modalVisible.value = true
}
const handleCopy = (record) => {
  const copy = { ...record, id: null, model: record.model + '_copy', name: record.name + '(副本)', createTime: new Date().toISOString().slice(0, 10) }
  dictList.value.unshift(copy)
  message.success('复制成功')
}
const handleDelete = (record) => { dictList.value = dictList.value.filter(item => item.id !== record.id); message.success('删除成功') }
const handleView = (record) => { message.info(`查看字典: ${record.name}`) }
const handleToggleStatus = (record, checked) => { record.status = checked ? 'ENABLE' : 'DISABLE'; message.success(`状态已更新`) }
const handleSubmit = () => {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    if (isEdit.value) { const idx = dictList.value.findIndex(item => item.id === currentRecord.value.id); if (idx !== -1) dictList.value[idx] = { ...dictList.value[idx], ...formData } }
    else { dictList.value.unshift({ ...formData, id: Date.now(), status: 'ENABLE', createTime: new Date().toISOString().slice(0, 10) }) }
    modalVisible.value = false; message.success(isEdit.value ? '保存成功' : '创建成功')
  }, 500)
}
</script>

<style scoped></style>
