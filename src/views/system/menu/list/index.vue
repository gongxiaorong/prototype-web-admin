<template>
  <div class="menu-list p-5">
    <a-card title="菜单管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="菜单名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="菜单类型">
              <a-select placeholder="请选择">
                <a-select-option value="1">目录</a-select-option>
                <a-select-option value="2">菜单</a-select-option>
                <a-select-option value="3">按钮</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="状态">
              <a-select placeholder="请选择">
                <a-select-option value="1">启用</a-select-option>
                <a-select-option value="0">禁用</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row justify="end">
          <a-col>
            <a-space>
              <a-button type="primary">搜索</a-button>
              <a-button>重置</a-button>
            </a-space>
          </a-col>
        </a-row>
      </a-form>
    </a-card>

    <a-card>
      <div class=" flex justify-end mb-4">
        <a-button type="primary" @click="handleAdd">新增</a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="menuList"
        :loading="loading"
        :pagination="pagination"
        row-key="id"
        :tree-data="menuList"
        :tree-default-expand-all="true"
        :tree-indent="20"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'type'">
            {{ getTypeText(record.type) }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'visible'">
            {{ record.visible === 1 ? '隐藏' : '显示' }}
          </template>
          <template v-else-if="column.key === 'cache'">
            {{ record.cache === 1 ? '是' : '否' }}
          </template>
          <template v-else-if="column.key === 'isSystem'">
            {{ record.isSystem === 1 ? '是' : '否' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a v-if="record.type === 1 || record.type === 2" @click="handleAddSubMenu(record)">添加下级</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 1 ? '禁用' : '启用' }}
              </a>
              <a v-if="record.isSystem !== 1" @click="handleDelete(record)" >删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 菜单配置弹窗 -->
    <menu-modal v-model:visible="modalVisible" :menu="currentMenu" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import MenuModal from './components/MenuModal.vue';

// 原始菜单数据
const rawMenuList = [
  {
    id: 1,
    parentId: 0,
    name: '应用管理',
    code: '',
    type: 1,
    path: '/application',
    icon: 'icon-tuijian',
    sort: 10,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 2,
    parentId: 1,
    name: '商户管理',
    code: '',
    type: 2,
    path: '/merchant/list',
    icon: '',
    sort: 10,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 3,
    parentId: 1,
    name: '应用管理',
    code: '',
    type: 2,
    path: '/application/list',
    icon: '',
    sort: 20,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 4,
    parentId: 0,
    name: '交易管理',
    code: '',
    type: 1,
    path: '/transaction',
    icon: 'icon-tuijian',
    sort: 20,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 5,
    parentId: 4,
    name: '支付订单列表',
    code: '',
    type: 2,
    path: '/order/pay',
    icon: '',
    sort: 10,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 6,
    parentId: 4,
    name: '退款订单列表',
    code: '',
    type: 2,
    path: '/order/refund',
    icon: '',
    sort: 20,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 7,
    parentId: 4,
    name: '交易流水查询',
    code: '',
    type: 2,
    path: '/order/transaction-flow',
    icon: '',
    sort: 30,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 8,
    parentId: 0,
    name: '对账管理',
    code: '',
    type: 1,
    path: '/reconciliation',
    icon: 'icon-tuijian',
    sort: 30,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 9,
    parentId: 0,
    name: '系统管理',
    code: '',
    type: 1,
    path: '/system',
    icon: 'icon-tuijian',
    sort: 40,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 10,
    parentId: 9,
    name: '渠道配置',
    code: '',
    type: 2,
    path: '/system/channel',
    icon: '',
    sort: 10,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 11,
    parentId: 9,
    name: '货币配置',
    code: '',
    type: 2,
    path: '/system/currency-config',
    icon: '',
    sort: 20,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 12,
    parentId: 9,
    name: '时区配置',
    code: '',
    type: 2,
    path: '/system/timezone-config',
    icon: '',
    sort: 30,
    visible: 0,
    cache: 1,
    status: 0,
    isSystem: 1,
    createTime: '2026-03-01 10:00:00',
  },
  {
    id: 13,
    parentId: 9,
    name: '菜单管理',
    code: '',
    type: 2,
    path: '/system/menu',
    icon: '',
    sort: 40,
    visible: 0,
    cache: 1,
    status: 1,
    isSystem: 0,
    createTime: '2026-03-01 10:00:00',
  },
];

// 转换为树形结构
const buildTree = (data) => {
  const map = {};
  const tree = [];

  // 构建ID到节点的映射
  data.forEach(item => {
    map[item.id] = { ...item, children: [] };
  });

  // 构建树
  data.forEach(item => {
    const parent = map[item.parentId];
    if (parent) {
      parent.children.push(map[item.id]);
    } else {
      tree.push(map[item.id]);
    }
  });

  return tree;
};

// 表格数据（树形结构）
const menuList = ref(buildTree(rawMenuList));

// 加载状态
const loading = ref(false);

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 13,
  position: ["bottomCenter"],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 弹窗状态
const modalVisible = ref(false);
const currentMenu = ref(null);

// 菜单类型映射
const getTypeText = (type) => {
  const typeMap = {
    1: '目录',
    2: '菜单',
    3: '按钮'
  };
  return typeMap[type] || type;
};

// 表格列配置
const columns = [
  {
    title: '菜单名称',
    dataIndex: 'name',
    key: 'name',
    width: 150,
  },
  {
    title: '菜单类型',
    dataIndex: 'type',
    key: 'type',
    width: 100,
  },
  {
    title: '权限标识',
    dataIndex: 'code',
    key: 'code',
    width: 150,
  },
  {
    title: '路由地址',
    dataIndex: 'path',
    key: 'path',
    width: 200,
  },
  {
    title: '菜单图标',
    dataIndex: 'icon',
    key: 'icon',
    width: 100,
  },
  {
    title: '隐藏',
    dataIndex: 'visible',
    key: 'visible',
    width: 80,
  },
  {
    title: '缓存',
    dataIndex: 'cache',
    key: 'cache',
    width: 80,
  },
  {
    title: '排序',
    dataIndex: 'sort',
    key: 'sort',
    width: 80,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 80,
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
  },
];

// 新增菜单
const handleAdd = () => {
  currentMenu.value = null;
  modalVisible.value = true;
};

// 添加下级菜单
const handleAddSubMenu = (record) => {
  currentMenu.value = {
    parentId: record.id
  };
  modalVisible.value = true;
};

// 递归删除节点
const deleteNode = (nodes, id) => {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.id === id) {
      nodes.splice(i, 1);
      return true;
    }
    if (node.children && node.children.length > 0) {
      const deleted = deleteNode(node.children, id);
      if (deleted) {
        return true;
      }
    }
  }
  return false;
};

// 删除菜单
const handleDelete = (record) => {
  Modal.confirm({
    title: '删除菜单',
    content: `确定要删除菜单 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const deleted = deleteNode(menuList.value, record.id);
      if (deleted) {
        message.success(`菜单 ${record.name} 已删除`);
      }
    }
  });
};

// 编辑菜单
const handleEdit = (record) => {
  currentMenu.value = record;
  modalVisible.value = true;
};

// 递归查找并更新节点
const updateNodeStatus = (nodes, id, newStatus) => {
  for (const node of nodes) {
    if (node.id === id) {
      node.status = newStatus;
      return true;
    }
    if (node.children && node.children.length > 0) {
      const found = updateNodeStatus(node.children, id, newStatus);
      if (found) {
        return true;
      }
    }
  }
  return false;
};

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 1 ? 0 : 1;
  Modal.confirm({
    title: `${newStatus === 1 ? '启用' : '禁用'}菜单`,
    content: `确定要${newStatus === 1 ? '启用' : '禁用'}菜单 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const updated = updateNodeStatus(menuList.value, record.id, newStatus);
      if (updated) {
        message.success(`菜单 ${record.name} 已${newStatus === 1 ? '启用' : '禁用'}`);
      }
    }
  });
};
</script>

<style scoped></style>