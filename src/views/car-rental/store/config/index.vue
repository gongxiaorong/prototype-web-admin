<template>
  <div class="page-list p-5">
    <div class="store-config">
      <!-- 左侧：门店列表（代理商 -> 门店 两级树） -->
      <a-card class="store-config__tree">
        <template #title>门店列表</template>
        <div class="tree-search">
          <a-input
            v-model:value="keyword"
            :maxlength="64"
            placeholder="请输入名称"
            allow-clear
            @press-enter="handleSearch"
          />
          <a-button type="primary" @click="handleSearch">查询</a-button>
        </div>
        <a-tree
          v-model:selectedKeys="selectedKeys"
          :tree-data="filteredTreeData"
          default-expand-all
          block-node
          @select="handleSelect"
        >
          <template #title="{ title, nodeType }">
            <span class="tree-node">
              <folder-open-outlined v-if="nodeType === 'agent'" class="tree-node__icon" />
              <shop-outlined v-else class="tree-node__icon" />
              <span class="tree-node__text">{{ title }}</span>
            </span>
          </template>
        </a-tree>
      </a-card>

      <!-- 右侧：详情（选中一级 -> 代理商详情；选中二级 -> 门店详情） -->
      <a-card class="store-config__detail" :title="detailTitle">
        <template #extra>
          <a-space>
            <a-button
              v-if="!isAgentSelected && currentNode"
              :danger="storeData.enabled"
              @click="handleToggleEnabled"
            >
              {{ storeData.enabled ? '禁用' : '启用' }}
            </a-button>
            <a-button type="primary" @click="handleExtraAction">{{ extraButtonText }}</a-button>
          </a-space>
        </template>

        <!-- 代理商详情 -->
        <a-descriptions v-if="isAgentSelected" :column="3">
          <a-descriptions-item label="代理商名称">{{
            agentData.agentName || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="所属品牌">{{ agentData.brand || '-' }}</a-descriptions-item>
          <a-descriptions-item label="品牌ID">{{ agentData.brandId ?? '-' }}</a-descriptions-item>
          <a-descriptions-item label="负责人">{{ agentData.owner || '-' }}</a-descriptions-item>
          <a-descriptions-item label="联系方式">{{ agentData.contact || '-' }}</a-descriptions-item>
          <a-descriptions-item label="创建时间">{{
            agentData.createTime || '-'
          }}</a-descriptions-item>
          <a-descriptions-item label="备注">{{ agentData.remark || '-' }}</a-descriptions-item>
        </a-descriptions>

        <!-- 门店详情 -->
        <template v-else-if="currentNode">
          <a-descriptions title="基本信息" :column="3">
            <a-descriptions-item label="门店名称">{{
              storeData.storeName || '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="所属品牌">{{ storeData.brand || '-' }}</a-descriptions-item>
            <a-descriptions-item label="所属上级">{{ parentAgentName || '-' }}</a-descriptions-item>
            <a-descriptions-item label="启用状态">
              <a-tag :color="storeData.enabled ? 'green' : 'red'">
                {{ storeData.enabled ? '启用' : '禁用' }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="负责人">{{ storeData.owner || '-' }}</a-descriptions-item>
            <a-descriptions-item label="联系方式">{{
              storeData.contact || '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="创建时间">{{
              storeData.createTime || '-'
            }}</a-descriptions-item>
            <a-descriptions-item label="备注">{{ storeData.remark || '-' }}</a-descriptions-item>
          </a-descriptions>
          <a-descriptions title="运营信息" :column="3" class="mt-5">
            <a-descriptions-item label="门店照片">{{ storeData.photo || '-' }}</a-descriptions-item>
            <a-descriptions-item label="营业时间">{{
              storeData.businessHours || '-'
            }}</a-descriptions-item>
          </a-descriptions>
        </template>

        <a-empty v-else description="请选择左侧门店" />
      </a-card>
    </div>

    <!-- 新增/编辑门店 -->
    <a-modal
      v-model:open="modalVisible"
      :title="isEdit ? '编辑门店' : '新增门店'"
      width="600px"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
    >
      <a-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="门店名称" name="storeName">
          <a-input
            v-model:value="formData.storeName"
            :maxlength="64"
            placeholder="请输入门店名称"
          />
        </a-form-item>
        <a-form-item label="所属上级">
          <span>{{ currentAgentName || '-' }}</span>
        </a-form-item>
        <a-form-item label="负责人" name="owner">
          <a-input v-model:value="formData.owner" :maxlength="32" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="联系方式" name="contact">
          <a-input v-model:value="formData.contact" :maxlength="32" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="营业时间" name="businessHours">
          <a-input v-model:value="formData.businessHours" :maxlength="64" placeholder="请输入" />
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea v-model:value="formData.remark" :maxlength="200" placeholder="请输入" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { FolderOpenOutlined, ShopOutlined } from '@ant-design/icons-vue'
import dayjs from '@/utils/dayjs'

const brand = 'YADEA'

// 代理商 -> 门店 数据（原型：前端内存维护）
const agents = reactive([
  {
    id: 'A1',
    agentName: '测试代理商',
    brand,
    brandId: 2,
    owner: '',
    contact: '',
    createTime: '2026-06-15 21:06:25',
    remark: '',
    stores: [
      {
        id: 'S1',
        storeName: '默认门店',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S2',
        storeName: '成都测试DN',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S3',
        storeName: 'Toko Uj Indone',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S4',
        storeName:
          '测试门店测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S5',
        storeName: 'test',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S6',
        storeName: 'test2',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S7',
        storeName: 'test3',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S8',
        storeName:
          '测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试测试',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
      {
        id: 'S9',
        storeName: 'cesh2',
        brand,
        owner: '',
        contact: '',
        createTime: '2026-06-15 21:06:25',
        remark: '',
        photo: '',
        businessHours: '',
        enabled: true,
      },
    ],
  },
])

// 完整树（一级：代理商；二级：门店）
const treeData = computed(() =>
  agents.map((agent) => ({
    key: `agent-${agent.id}`,
    title: agent.agentName,
    nodeType: 'agent',
    children: agent.stores.map((store) => ({
      key: `store-${store.id}`,
      title: store.storeName,
      nodeType: 'store',
    })),
  })),
)

// 关键字查询
const keyword = ref('')
const appliedKeyword = ref('')
const handleSearch = () => {
  appliedKeyword.value = keyword.value.trim()
}

// 按关键字过滤（命中代理商名或任一门店名时保留该代理商）
const filteredTreeData = computed(() => {
  const kw = appliedKeyword.value
  if (!kw) return treeData.value
  return treeData.value
    .map((node) => {
      if (node.title.includes(kw)) return node
      const children = node.children.filter((child) => child.title.includes(kw))
      return children.length ? { ...node, children } : null
    })
    .filter(Boolean)
})

// 选中节点
const selectedKeys = ref([`agent-${agents[0].id}`])
const currentNode = ref(null)

const findNode = (key) => {
  for (const agent of agents) {
    if (key === `agent-${agent.id}`) return { nodeType: 'agent', data: agent, parent: null }
    for (const store of agent.stores) {
      if (key === `store-${store.id}`) return { nodeType: 'store', data: store, parent: agent }
    }
  }
  return null
}

const handleSelect = (keys) => {
  if (keys.length) currentNode.value = findNode(keys[0])
}

currentNode.value = findNode(selectedKeys.value[0])

const isAgentSelected = computed(() => currentNode.value?.nodeType === 'agent')
const agentData = computed(() => (isAgentSelected.value ? currentNode.value.data : {}))
const storeData = computed(() =>
  !isAgentSelected.value && currentNode.value ? currentNode.value.data : {},
)
const parentAgentName = computed(() => currentNode.value?.parent?.agentName || '')
const currentAgentName = computed(() => {
  if (!currentNode.value) return ''
  return isAgentSelected.value
    ? currentNode.value.data.agentName
    : currentNode.value.parent?.agentName || ''
})

const detailTitle = computed(() => (isAgentSelected.value ? '代理商详情' : '门店详情'))
const extraButtonText = computed(() => (isAgentSelected.value ? '新增门店' : '编辑门店'))

// 新增/编辑门店
const modalVisible = ref(false)
const isEdit = ref(false)
const formRef = ref()
const formData = reactive({
  id: null,
  storeName: '',
  owner: '',
  contact: '',
  businessHours: '',
  remark: '',
})
const rules = {
  storeName: [{ required: true, message: '请输入门店名称', trigger: 'blur' }],
}

// 切换门店启用/禁用（二次确认）
const handleToggleEnabled = () => {
  const store = currentNode.value?.data
  if (!store) return
  const newEnabled = !store.enabled
  Modal.confirm({
    title: `${newEnabled ? '启用' : '禁用'}门店`,
    content: `确定要${newEnabled ? '启用' : '禁用'}该门店吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      store.enabled = newEnabled
    },
  })
}

const handleExtraAction = () => {
  if (!currentNode.value) return
  if (isAgentSelected.value) {
    // 在选中代理商下新增门店
    isEdit.value = false
    Object.assign(formData, {
      id: null,
      storeName: '',
      owner: '',
      contact: '',
      businessHours: '',
      remark: '',
    })
  } else {
    isEdit.value = true
    const store = currentNode.value.data
    Object.assign(formData, {
      id: store.id,
      storeName: store.storeName,
      owner: store.owner,
      contact: store.contact,
      businessHours: store.businessHours,
      remark: store.remark,
    })
  }
  modalVisible.value = true
}

const handleModalCancel = () => {
  modalVisible.value = false
  formRef.value?.resetFields()
}

const handleModalOk = async () => {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  if (isEdit.value) {
    const store = currentNode.value.data
    Object.assign(store, {
      storeName: formData.storeName,
      owner: formData.owner,
      contact: formData.contact,
      businessHours: formData.businessHours,
      remark: formData.remark,
    })
    message.success('编辑成功')
  } else {
    const agent = currentNode.value.data
    const newStore = {
      id: Date.now(),
      storeName: formData.storeName,
      brand,
      owner: formData.owner,
      contact: formData.contact,
      createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      remark: formData.remark,
      photo: '',
      businessHours: formData.businessHours,
      enabled: true,
    }
    agent.stores.push(newStore)
    selectedKeys.value = [`store-${newStore.id}`]
    currentNode.value = { nodeType: 'store', data: newStore, parent: agent }
    message.success('新增成功')
  }
  modalVisible.value = false
}
</script>

<style scoped>
.store-config {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.store-config__tree {
  flex: none;
  width: 340px;
}

.store-config__detail {
  flex: 1;
  min-width: 0;
}

.tree-search {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.tree-node__icon {
  color: rgba(0, 0, 0, 0.45);
}

.store-config__tree :deep(.ant-tree) {
  max-height: 62vh;
  overflow: auto;
}
</style>
