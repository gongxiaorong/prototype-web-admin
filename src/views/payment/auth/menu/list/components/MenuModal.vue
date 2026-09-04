<template>
  <a-modal
    :open="modelValue"
    :title="menu ? '编辑菜单' : '新增菜单'"
    width="600px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="上级菜单" required>
        <a-tree-select
          v-model:value="parentId"
          :tree-data="treeData"
          placeholder="请选择上级菜单"
          :show-search="true"
          :dropdown-style="{ maxHeight: '300px', overflow: 'auto' }"
          allow-clear
        />
      </a-form-item>
      <a-form-item label="菜单名称" required>
        <a-input placeholder="请输入菜单名称" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item label="菜单类型" required>
        <a-select v-model:value="menuType" placeholder="请选择">
          <a-select-option :value="'DIR'">目录</a-select-option>
          <a-select-option :value="'MENU'">菜单</a-select-option>
          <a-select-option :value="'BUTTON'">按钮</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="menuType === 'BUTTON'" label="权限标识" required>
        <a-input placeholder="请输入权限标识" :maxlength="64" show-count />
      </a-form-item>
      <a-form-item v-if="menuType === 'MENU'" label="路由地址">
        <a-input placeholder="请输入路由地址" show-count />
      </a-form-item>
      <a-form-item v-if="menuType === 'MENU'" label="组件路径">
        <a-input placeholder="请输入组件路径" show-count />
      </a-form-item>
      <a-form-item v-if="menuType !== 'BUTTON'" label="菜单图标">
        <a-input placeholder="请输入菜单图标" show-count />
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
import { ref, watch, computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  menu: {
    type: Object,
    default: null,
  },
  menuList: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:modelValue', 'save'])

// 上级菜单ID
const parentId = ref('0')

// 菜单类型
const menuType = ref('DIR')

// 将扁平数据转换为 TreeSelect 需要的树结构（过滤掉按钮类型）
const treeData = computed(() => {
  const buildTree = (nodes) => {
    return nodes
      .filter((node) => node.type !== 'BUTTON')
      .map((node) => {
        const treeNode = {
          title: node.name,
          value: String(node.id),
          key: String(node.id),
        }
        if (node.children && node.children.length > 0) {
          treeNode.children = buildTree(node.children)
        }
        return treeNode
      })
  }
  return [{ title: '顶级菜单', value: '0', key: '0', children: buildTree(props.menuList) }]
})

// 监听菜单数据变化，更新菜单类型和上级菜单
watch(
  () => props.menu,
  (newMenu) => {
    if (newMenu) {
      menuType.value = newMenu.type || 'DIR'
      parentId.value = String(newMenu.parentId || '0')
    } else {
      menuType.value = 'DIR'
      parentId.value = '0'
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
