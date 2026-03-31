<template>
  <div class="permission-list p-5">
    <a-card title="权限管理" class="mb-4">
      <a-form>
        <a-row :gutter="16">
          <a-col :span="6">
            <a-form-item label="权限名称">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="权限编码">
              <a-input placeholder="请输入" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="权限类型">
              <a-select placeholder="请选择">
                <a-select-option value="API">接口</a-select-option>
                <a-select-option value="BUTTON">按钮</a-select-option>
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
      <a-table :columns="columns" :data-source="permissionList" :loading="loading" :pagination="pagination"
        row-key="id">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'ENABLE' ? 'green' : 'red'">
              {{ record.status === 'ENABLE' ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 'ENABLE' ? '禁用' : '启用' }}
              </a>
              <a v-if="record.is_system !== 1" @click="handleDelete(record)">删除</a>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <!-- 权限配置弹窗 -->
    <permission-modal v-model:visible="modalVisible" :permission="currentPermission" @save="handleSave" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { message, Modal } from 'ant-design-vue';
import PermissionModal from './components/PermissionModal.vue';

// 权限数据
const permissionList = ref([
  {
    id: 1,
    name: '菜单管理-查看',
    code: 'menu:view',
    type: 'BUTTON',
    api_path: null,
    method: null,
    status: 'ENABLE',
    is_system: 1,
    create_time: '2026-03-25 10:00:00',
    update_time: '2026-03-25 10:00:00'
  },
  {
    id: 2,
    name: '菜单管理-新增',
    code: 'menu:add',
    type: 'BUTTON',
    api_path: null,
    method: null,
    status: 'ENABLE',
    is_system: 1,
    create_time: '2026-03-25 10:00:00',
    update_time: '2026-03-25 10:00:00'
  },
  {
    id: 3,
    name: '菜单管理-编辑',
    code: 'menu:edit',
    type: 'BUTTON',
    api_path: null,
    method: null,
    status: 'ENABLE',
    is_system: 1,
    create_time: '2026-03-25 10:00:00',
    update_time: '2026-03-25 10:00:00'
  },
  {
    id: 4,
    name: '菜单管理-删除',
    code: 'menu:delete',
    type: 'BUTTON',
    api_path: null,
    method: null,
    status: 'ENABLE',
    is_system: 1,
    create_time: '2026-03-25 10:00:00',
    update_time: '2026-03-25 10:00:00'
  }
]);

// 加载状态
const loading = ref(false);

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 4,
  position: ["bottomCenter"],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 弹窗状态
const modalVisible = ref(false);
const currentPermission = ref(null);

// 新增权限
const handleAdd = () => {
  currentPermission.value = null;
  modalVisible.value = true;
};

// 编辑权限
const handleEdit = (record) => {
  currentPermission.value = record;
  modalVisible.value = true;
};

// 保存权限
const handleSave = (data) => {
  if (data.id) {
    // 编辑
    const index = permissionList.value.findIndex(item => item.id === data.id);
    if (index !== -1) {
      permissionList.value[index] = {
        ...data,
        update_time: new Date().toLocaleString('zh-CN')
      };
      message.success('权限编辑成功');
    }
  } else {
    // 新增
    const newId = Math.max(...permissionList.value.map(item => item.id)) + 1;
    permissionList.value.push({
      ...data,
      id: newId,
      is_system: 0,
      create_time: new Date().toLocaleString('zh-CN'),
      update_time: new Date().toLocaleString('zh-CN')
    });
    message.success('权限新增成功');
  }
};

// 删除权限
const handleDelete = (record) => {
  Modal.confirm({
    title: '删除权限',
    content: `确定要删除权限 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = permissionList.value.findIndex(item => item.id === record.id);
      if (index !== -1) {
        permissionList.value.splice(index, 1);
        message.success(`权限 ${record.name} 已删除`);
      }
    }
  });
};

// 切换状态
const handleToggleStatus = (record) => {
  const newStatus = record.status === 'ENABLE' ? 'DISABLE' : 'ENABLE';
  Modal.confirm({
    title: `${newStatus === 'ENABLE' ? '启用' : '禁用'}权限`,
    content: `确定要${newStatus === 'ENABLE' ? '启用' : '禁用'}权限 ${record.name} 吗？`,
    okText: '确定',
    cancelText: '取消',
    onOk() {
      const index = permissionList.value.findIndex(item => item.id === record.id);
      if (index !== -1) {
        permissionList.value[index] = {
          ...permissionList.value[index],
          status: newStatus,
          update_time: new Date().toLocaleString('zh-CN')
        };
        message.success(`权限 ${record.name} 已${newStatus === 'ENABLE' ? '启用' : '禁用'}`);
      }
    }
  });
};

// 表格列配置
const columns = [
  {
    title: '权限名称',
    dataIndex: 'name',
    key: 'name',
    width: 150,
  },
  {
    title: '权限编码',
    dataIndex: 'code',
    key: 'code',
    width: 150,
  },
  {
    title: '权限类型',
    dataIndex: 'type',
    key: 'type',
    width: 120,
    customRender: ({ text, }) => {
      const typeMap = {
        'API': '接口',
        'BUTTON': '按钮'
      };
      return typeMap[text];
    }
  },
  {
    title: '接口路径',
    dataIndex: 'api_path',
    key: 'api_path',
    width: 200,
  },
  {
    title: '请求方法',
    dataIndex: 'method',
    key: 'method',
    width: 100,
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    width: 100,
    customRender: ({ text, }) => {
      const statusMap = {
        'ENABLE': '启用',
        'DISABLE': '禁用'
      };
      return statusMap[text];
    }
  },
  {
    title: '创建时间',
    dataIndex: 'create_time',
    key: 'create_time',
    width: 180,
  },
  {
    title: '更新时间',
    dataIndex: 'update_time',
    key: 'update_time',
    width: 180,
  },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
  },
];
</script>

<style scoped></style>
