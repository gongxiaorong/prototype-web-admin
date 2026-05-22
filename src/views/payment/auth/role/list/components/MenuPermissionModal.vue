<template>
  <a-modal
    :visible="modelValue"
    title="菜单配置"
    width="500px"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-tree
      v-model:checkedKeys="formState.permissions"
      :tree-data="menuTree"
      checkable
      default-expand-all
    />
  </a-modal>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  role: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

// 表单状态
const formState = ref({
  roleId: '',
  permissions: [],
})

// 菜单树数据
const menuTree = ref([
  {
    title: '应用管理',
    key: '1',
    children: [
      {
        title: '项目管理',
        key: '1-1',
      },
      {
        title: '应用管理',
        key: '1-2',
        children: [
          {
            title: '应用管理-列表',
            key: '1-1-1',
          },
          {
            title: '应用管理-新增',
            key: '1-1-2',
          },
        ],
      },
    ],
  },
  {
    title: '交易管理',
    key: '2',
    children: [
      {
        title: '支付订单',
        key: '2-1',
      },
      {
        title: '退款订单',
        key: '2-2',
      },
      {
        title: '交易流水',
        key: '2-3',
      },
    ],
  },
  {
    title: '对账管理',
    key: '3',
    children: [
      {
        title: '对账文件',
        key: '3-1',
      },
      {
        title: '对账结果',
        key: '3-2',
      },
      {
        title: '对账差异',
        key: '3-3',
      },
    ],
  },
  {
    title: '交易设置',
    key: '4',
    children: [
      {
        title: '渠道商户配置',
        key: '4-1',
      },
      {
        title: '交易渠道配置',
        key: '4-2',
      },
      {
        title: '币种规则配置',
        key: '4-3',
      },
      {
        title: '时区规则配置',
        key: '4-4',
      },
    ],
  },
  {
    title: '权限管理',
    key: '5',
    children: [
      {
        title: '账号管理',
        key: '5-1',
      },
      {
        title: '角色管理',
        key: '5-2',
      },
      {
        title: '菜单管理',
        key: '5-3',
      },
      {
        title: '权限管理',
        key: '5-4',
      },
    ],
  },
])

// 监听role变化，更新表单数据
watch(
  () => props.role,
  (newRole) => {
    if (newRole) {
      formState.value.roleId = newRole.id
      // 这里应该从API获取已配置的权限，暂时使用空数组
      formState.value.permissions = []
    }
  },
  { immediate: true },
)

// 处理取消
const handleCancel = () => {
  emit('update:modelValue', false)
}

// 处理确定
const handleOk = () => {
  if (formState.value.permissions.length === 0) {
    alert('请至少选择一种菜单权限')
    return
  }

  // 构建保存数据
  const saveData = {
    roleId: formState.value.roleId,
    permissions: formState.value.permissions,
  }

  emit('save', saveData)
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
