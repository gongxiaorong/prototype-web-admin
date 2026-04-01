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
      <a-table :columns="columns" :data-source="menuList" :loading="loading" :pagination="pagination" row-key="id"
        :tree-default-expand-all="true" :tree-indent="20" :childrenColumnName="'children'">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'type'">
            {{ getTypeText(record.type) }}
          </template>
          <template v-else-if="column.key === 'visible'">
            <a-tag :color="record.visible === 'SHOW' ? 'green' : 'red'">
              {{ record.visible === 'SHOW' ? '显示' : '隐藏' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'cache'">
            <a-tag :color="record.cache === 'YES' ? 'green' : 'red'">
              {{ record.cache === 'YES' ? '开启' : '关闭' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
              <a v-if="record.type === 'DIR'" @click="handleAddSubMenu(record)">添加下级</a>
              <a v-if="record.type === 'MENU'" @click="handlePermission(record)">权限配置</a>
              <a v-if="record.isSystem !== 'YES'" @click="handleDelete(record)">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 菜单配置弹窗 -->
    <menu-modal v-model:visible="modalVisible" :menu="currentMenu" @save="handleSave" />
    <!-- 权限配置弹窗 -->
    <permission-modal v-model:visible="permissionModalVisible" :menu="currentPermissionMenu"
      @save="handleSavePermission" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import MenuModal from './components/MenuModal.vue';
import PermissionModal from './components/PermissionModal.vue';

// 原始菜单数据
const rawMenuList = [
  // 目录
  {
    id: 1,
    parentId: 0,
    name: '应用管理',
    type: 'DIR',
    path: '/application',
    component: 'BlankLayout',
    icon: '',
    sort: 1,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 2,
    parentId: 0,
    name: '交易管理',
    type: 'DIR',
    path: '/order',
    component: 'BlankLayout',
    icon: '',
    sort: 2,
    visible: 'SHOW',
    cache: 'YES',
    status: 'DISABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 3,
    parentId: 0,
    name: '对账管理',
    type: 'DIR',
    path: '/reconciliation',
    component: 'BlankLayout',
    icon: '',
    sort: 3,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 4,
    parentId: 0,
    name: '交易设置',
    type: 'DIR',
    path: '/transaction',
    component: 'BlankLayout',
    icon: '',
    sort: 4,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 5,
    parentId: 0,
    name: '权限管理',
    type: 'DIR',
    path: '/permission',
    component: 'BlankLayout',
    icon: '',
    sort: 5,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'NO',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  // 菜单
  {
    id: 6,
    parentId: 1,
    name: '项目管理',
    type: 'MENU',
    path: '/project/list',
    component: 'views/application/project/list/index.vue',
    icon: '',
    sort: 1,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 7,
    parentId: 1,
    name: '应用管理',
    type: 'MENU',
    path: '/application/list',
    component: 'views/application/application/list/index.vue',
    icon: '',
    sort: 2,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 8,
    parentId: 2,
    name: '支付订单列表',
    type: 'MENU',
    path: '/order/pay',
    component: 'views/order/pay/list/index.vue',
    icon: '',
    sort: 1,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 9,
    parentId: 2,
    name: '退款订单列表',
    type: 'MENU',
    path: '/order/refund',
    component: 'views/order/refund/list/index.vue',
    icon: '',
    sort: 2,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 10,
    parentId: 2,
    name: '交易流水查询',
    type: 'MENU',
    path: '/order/transaction-flow',
    component: 'views/order/transaction-flow/list/index.vue',
    icon: '',
    sort: 3,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 11,
    parentId: 3,
    name: '对账文件管理',
    type: 'MENU',
    path: '/reconciliation/file',
    component: 'views/reconciliation/file/list/index.vue',
    icon: '',
    sort: 1,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 12,
    parentId: 3,
    name: '对账结果管理',
    type: 'MENU',
    path: '/reconciliation/batch',
    component: 'views/reconciliation/batch/list/index.vue',
    icon: '',
    sort: 2,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 13,
    parentId: 3,
    name: '对账差异管理',
    type: 'MENU',
    path: '/reconciliation/diff',
    component: 'views/reconciliation/diff/list/index.vue',
    icon: '',
    sort: 3,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 14,
    parentId: 4,
    name: '交易渠道配置',
    type: 'MENU',
    path: '/transaction/channel',
    component: 'views/system/channel/list/index.vue',
    icon: '',
    sort: 1,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 15,
    parentId: 4,
    name: '渠道商户配置',
    type: 'MENU',
    path: '/transaction/merchant',
    component: 'views/system/merchant/list/index.vue',
    icon: '',
    sort: 2,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 16,
    parentId: 4,
    name: '货币规则配置',
    type: 'MENU',
    path: '/transaction/currency-config',
    component: 'views/system/currency-config/list/index.vue',
    icon: '',
    sort: 3,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 17,
    parentId: 4,
    name: '时区规则配置',
    type: 'MENU',
    path: '/transaction/timezone-config',
    component: 'views/system/timezone-config/list/index.vue',
    icon: '',
    sort: 4,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 18,
    parentId: 5,
    name: '账号管理',
    type: 'MENU',
    path: '/permission/account',
    component: 'views/permission/account/list/index.vue',
    icon: '',
    sort: 1,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 19,
    parentId: 5,
    name: '角色管理',
    type: 'MENU',
    path: '/permission/role',
    component: 'views/permission/role/list/index.vue',
    icon: '',
    sort: 2,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 20,
    parentId: 5,
    name: '菜单管理',
    type: 'MENU',
    path: '/permission/menu',
    component: 'views/permission/menu/list/index.vue',
    icon: '',
    sort: 3,
    visible: 'SHOW',
    cache: 'YES',
    status: 'ENABLE',
    isSystem: 'YES',
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
];


// 转换为树形结构
const buildTree = (data) => {
  const map = {};
  const tree = [];

  // 构建ID到节点的映射
  data.forEach(item => {
    // 只有目录可以有子菜单
    map[item.id] = { ...item, children: item.type === 'DIR' ? [] : undefined };
  });

  // 构建树
  data.forEach(item => {
    const parent = map[item.parentId];
    // 只有目录可以作为父菜单
    if (parent && parent.type === 'DIR') {
      parent.children.push(map[item.id]);
    } else if (!parent) {
      tree.push(map[item.id]);
    }
  });

  // 排序子节点
  const sortChildren = (nodes) => {
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        node.children.sort((a, b) => a.sort - b.sort);
        sortChildren(node.children);
      }
    });
  };

  sortChildren(tree);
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
  total: 20,
  position: ["bottomCenter"],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 弹窗状态
const modalVisible = ref(false);
const currentMenu = ref(null);
const permissionModalVisible = ref(false);
const currentPermissionMenu = ref(null);

// 菜单类型映射
const getTypeText = (type) => {
  const typeMap = {
    'DIR': '目录',
    'MENU': '菜单'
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
    title: '路由地址',
    dataIndex: 'path',
    key: 'path',
    width: 200,
  },
  {
    title: '组件路径',
    dataIndex: 'component',
    key: 'component',
    width: 200,
  },
  {
    title: '图标',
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
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 200,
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
  if (record.type === 'DIR') {
    // 目录类型，添加下级菜单
    currentMenu.value = {
      parentId: record.id
    };
    modalVisible.value = true;
  } else if (record.type === 'MENU') {
    // 菜单类型，打开权限管理
    currentPermissionMenu.value = record;
    permissionModalVisible.value = true;
  }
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

// 打开权限管理弹窗
const handlePermission = (record) => {
  currentPermissionMenu.value = record;
  permissionModalVisible.value = true;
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
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE';
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}菜单`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}菜单 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const updated = updateNodeStatus(menuList.value, record.id, newStatus);
      if (updated) {
        message.success(`菜单 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`);
      }
    }
  });
};

// 保存权限
const handleSavePermission = () => {
  message.success('权限保存成功');
  permissionModalVisible.value = false;
};
</script>

<style scoped></style>
