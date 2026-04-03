<template>
  <a-modal
    :visible="modelValue"
    :title="menu ? '编辑菜单' : '新增菜单'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="上级菜单" required>
        <a-select placeholder="请选择">
          <a-select-option value="0">根目录</a-select-option>
          <a-select-option value="1">应用管理</a-select-option>
          <a-select-option value="2">交易管理</a-select-option>
          <a-select-option value="3">对账管理</a-select-option>
          <a-select-option value="4">交易设置</a-select-option>
          <a-select-option value="5">权限管理</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="菜单名称" required>
        <a-input placeholder="请输入菜单名称" />
      </a-form-item>
      <a-form-item label="菜单类型" required>
        <a-select v-model:value="menuType" placeholder="请选择">
          <a-select-option :value="'DIR'">目录</a-select-option>
          <a-select-option :value="'MENU'">菜单</a-select-option>
          <a-select-option :value="'BUTTON'">按钮</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="menuType === 'BUTTON'" label="菜单编码" required>
        <a-input placeholder="请输入菜单编码" />
      </a-form-item>
      <a-form-item v-if="menuType === 'MENU'" label="路由地址">
        <a-input placeholder="请输入路由地址" />
      </a-form-item>
      <a-form-item v-if="menuType === 'MENU'" label="组件路径">
        <a-input placeholder="请输入组件路径" />
      </a-form-item>
      <a-form-item v-if="menuType !== 'BUTTON'" label="菜单图标">
        <a-input placeholder="请输入菜单图标" />
      </a-form-item>
      <a-form-item label="排序" required>
        <a-input :min="0" placeholder="请输入排序号" />
      </a-form-item>
      <a-form-item v-if="menuType !== 'BUTTON'" label="隐藏" required>
        <a-radio-group value="'SHOW'" placeholder="请选择">
          <a-radio value="'SHOW'">显示</a-radio>
          <a-radio value="'HIDE'">隐藏</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item v-if="menuType === 'MENU'" label="缓存" required>
        <a-radio-group value="'YES'" placeholder="请选择">
          <a-radio value="'YES'">开启</a-radio>
          <a-radio value="'NO'">关闭</a-radio>
        </a-radio-group>
      </a-form-item>
      <a-form-item label="状态" required>
        <a-radio-group value="'ENABLE'" placeholder="请选择">
          <a-radio value="'ENABLE'">启用</a-radio>
          <a-radio value="'DISABLE'">禁用</a-radio>
        </a-radio-group>
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary">确定</a-button>
    </template>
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

// 菜单类型
const menuType = ref('DIR')

// 监听菜单数据变化，更新菜单类型
watch(
  () => props.menu,
  (newMenu) => {
    if (newMenu) {
      menuType.value = newMenu.type || 'DIR'
    }
  },
  { immediate: true },
)

// 取消
const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
