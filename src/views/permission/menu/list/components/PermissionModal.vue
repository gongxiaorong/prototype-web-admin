<template>
  <a-modal
    :visible="modelValue"
    title="权限配置"
    width="1000px"
    @cancel="handleCancel"
    @ok="handleOk"
  >
    <a-row :gutter="[16, 8]">
      <a-col :span="6" v-for="permission in permissionOptions" :key="permission.value">
        <a-checkbox
          :checked="formState.permissions.includes(permission.value)"
          @change="(e) => handlePermissionChange(permission.value, e.target.checked)"
        >
          <div class="flex items-center justify-center gap-2">
            {{ permission.label }}
            <a-tag :color="permission.type === 'API' ? 'blue' : 'green'">
              {{ permission.type }}
            </a-tag>
          </div>
        </a-checkbox>
      </a-col>
    </a-row>
  </a-modal>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  menu: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

// 权限选项
const permissionOptions = [
  { label: '菜单管理-查看', value: 'menu:view', type: 'BUTTON' },
  { label: '菜单管理-新增', value: 'menu:create', type: 'BUTTON' },
  { label: '菜单管理-删除', value: 'menu:update', type: 'BUTTON' },
  { label: '菜单管理-禁用', value: 'menu:delete', type: 'BUTTON' },
  { label: '菜单管理-启用', value: 'menu:enable', type: 'API' },
]

// 表单状态
const formState = ref({
  menuId: '',
  permissions: [],
})

// 监听menu变化，更新表单数据
watch(
  () => props.menu,
  (newMenu) => {
    if (newMenu) {
      formState.value.menuId = newMenu.id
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

// 处理权限选择变化
const handlePermissionChange = (permissionValue, checked) => {
  if (checked) {
    // 添加权限
    if (!formState.value.permissions.includes(permissionValue)) {
      formState.value.permissions.push(permissionValue)
    }
  } else {
    // 移除权限
    formState.value.permissions = formState.value.permissions.filter(
      (item) => item !== permissionValue,
    )
  }
}

// 处理确定
const handleOk = () => {
  if (formState.value.permissions.length === 0) {
    alert('请至少选择一种权限')
    return
  }

  // 构建保存数据
  const saveData = {
    menuId: formState.value.menuId,
    permissions: formState.value.permissions,
  }

  emit('save', saveData)
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
