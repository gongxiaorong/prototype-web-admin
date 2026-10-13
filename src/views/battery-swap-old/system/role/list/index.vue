<template>
  <div class="page-list p-5">
    <div class="role-layout">
      <!-- 左侧：角色树 -->
      <a-card class="role-tree-card" size="small">
        <template #title>角色管理</template>
        <template #extra>
          <a-button type="primary" size="small" @click="handleAddRole">添加角色</a-button>
        </template>
        <a-input-search
          v-model:value="roleKeyword"
          placeholder="请输入角色名称"
          allow-clear
          style="margin-bottom: 12px"
        />
        <a-tree
          block-node
          :tree-data="roleTreeData"
          :selected-keys="[selectedRoleId]"
          @select="handleSelectRole"
        />
      </a-card>

      <!-- 右侧：角色详情 -->
      <a-card class="role-detail-card" title="角色详情">
        <a-breadcrumb class="role-breadcrumb">
          <a-breadcrumb-item>角色信息</a-breadcrumb-item>
        </a-breadcrumb>
        <a-descriptions :column="3">
          <a-descriptions-item label="角色名称">{{ currentRole?.name || '-' }}</a-descriptions-item>
          <a-descriptions-item label="数据权限">
            {{ getDataScopeLabel(currentRole?.dataScope) }}
          </a-descriptions-item>
          <a-descriptions-item label="创建时间">
            {{ currentRole?.createTime || '-' }}
          </a-descriptions-item>
          <a-descriptions-item label="备注" :span="3">
            {{ currentRole?.remark || '--' }}
          </a-descriptions-item>
        </a-descriptions>

        <div class="panel-title">功能权限</div>
        <a-row :gutter="16">
          <a-col v-for="group in permissionGroups" :key="group.key" :span="8">
            <a-card size="small" class="permission-card">
              <template #title>
                <span class="group-title">{{ group.name }}</span>
                <a-tag :color="isGroupEnabled(group) ? 'green' : 'default'" class="group-tag">
                  {{ isGroupEnabled(group) ? '已启用' : '未启用' }}
                </a-tag>
              </template>
              <a-tree
                :tree-data="group.children"
                checkable
                disabled
                default-expand-all
                :checked-keys="getGroupCheckedKeys(group)"
              />
            </a-card>
          </a-col>
        </a-row>
      </a-card>
    </div>

    <!-- 添加角色弹窗 -->
    <a-modal
      v-model:open="roleModalVisible"
      title="添加角色"
      width="600px"
      :confirm-loading="submitLoading"
      @ok="handleRoleModalOk"
      @cancel="handleRoleModalCancel"
    >
      <a-form
        ref="roleFormRef"
        :model="roleForm"
        :rules="roleRules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="角色名称" name="name">
          <a-input v-model:value="roleForm.name" placeholder="请输入角色名称" :maxlength="32" />
        </a-form-item>
        <a-form-item label="数据权限" name="dataScope">
          <a-select
            v-model:value="roleForm.dataScope"
            placeholder="请选择数据权限"
            :options="dataScopeOptions"
          />
        </a-form-item>
        <a-form-item label="备注" name="remark">
          <a-textarea
            v-model:value="roleForm.remark"
            placeholder="请输入备注"
            :rows="3"
            :maxlength="255"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'
import { roleList, dataScopeOptions, permissionGroups } from '../../../mock.js'

const allRoles = ref(roleList)

const roleKeyword = ref('')
const roleTreeData = computed(() => {
  const keyword = roleKeyword.value.trim()
  const filtered = keyword
    ? allRoles.value.filter((item) => item.name.includes(keyword))
    : allRoles.value
  return filtered.map((item) => ({ key: item.id, title: item.name }))
})

const selectedRoleId = ref(allRoles.value[0]?.id)
const currentRole = computed(() => allRoles.value.find((item) => item.id === selectedRoleId.value))

const handleSelectRole = (keys) => {
  if (keys.length) {
    selectedRoleId.value = keys[0]
  }
}

const getDataScopeLabel = (value) =>
  dataScopeOptions.find((item) => item.value === value)?.label || '-'

// 收集分组下所有权限 key（含子级）
const collectGroupKeys = (nodes) => {
  const keys = []
  const walk = (list) => {
    list.forEach((node) => {
      keys.push(node.key)
      if (node.children?.length) walk(node.children)
    })
  }
  walk(nodes)
  return keys
}

// 角色在该分组下已勾选的权限 key（子级全选时同步勾选父级）
const getGroupCheckedKeys = (group) => {
  const checked = collectGroupKeys(group.children).filter((key) =>
    currentRole.value?.permissionKeys.includes(key),
  )
  const conduct = (nodes) => {
    nodes.forEach((node) => {
      if (!node.children?.length) return
      conduct(node.children)
      const childKeys = collectGroupKeys(node.children)
      if (childKeys.every((key) => checked.includes(key)) && !checked.includes(node.key)) {
        checked.push(node.key)
      }
    })
  }
  conduct(group.children)
  return checked
}

const isGroupEnabled = (group) => getGroupCheckedKeys(group).length > 0

const roleModalVisible = ref(false)
const submitLoading = ref(false)
const roleFormRef = ref()

const roleForm = reactive({
  name: '',
  dataScope: undefined,
  remark: '',
})

const roleRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { max: 32, message: '角色名称不能超过 32 个字符', trigger: 'blur' },
  ],
  dataScope: [{ required: true, message: '请选择数据权限', trigger: 'change' }],
}

const formatNow = () => {
  const now = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(
    now.getHours(),
  )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
}

const handleAddRole = () => {
  roleFormRef.value?.resetFields()
  Object.assign(roleForm, { name: '', dataScope: undefined, remark: '' })
  roleModalVisible.value = true
}

const handleRoleModalOk = async () => {
  try {
    await roleFormRef.value.validate()
  } catch {
    return
  }
  submitLoading.value = true
  try {
    // 模拟请求
    const newRole = {
      id: Date.now(),
      name: roleForm.name,
      dataScope: roleForm.dataScope,
      remark: roleForm.remark,
      createTime: formatNow(),
      permissionKeys: [],
    }
    allRoles.value.push(newRole)
    selectedRoleId.value = newRole.id
    message.success('添加成功')
    roleModalVisible.value = false
  } finally {
    submitLoading.value = false
  }
}

const handleRoleModalCancel = () => {
  roleModalVisible.value = false
  roleFormRef.value?.resetFields()
}
</script>

<style scoped>
.role-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.role-tree-card {
  width: 260px;
  flex-shrink: 0;
}

.role-detail-card {
  flex: 1;
  min-width: 0;
}

.panel-title {
  font-weight: 600;
  margin: 16px 0 12px;
}

.role-breadcrumb {
  margin-bottom: 12px;
}

/* 功能权限三列卡片高度拉通（与截图一致） */
.permission-card {
  height: 100%;
}

.group-title {
  font-weight: 600;
}

.group-tag {
  margin-left: 8px;
}
</style>
