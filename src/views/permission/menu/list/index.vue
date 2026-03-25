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
      <a-table :columns="columns" :data-source="menuList" :loading="loading" :pagination="pagination" row-key="id"
        :tree-data="menuList" :tree-default-expand-all="true" :tree-indent="20">
        <template #bodyCell="{ record, column }">
          <template v-if="column.key === 'type'">
            {{ getTypeText(record.type) }}
          </template>
          <template v-else-if="column.key === 'visible'">
            {{ record.visible === 1 ? '隐藏' : '显示' }}
          </template>
          <template v-else-if="column.key === 'cache'">
            {{ record.cache === 1 ? '开启' : '关闭' }}
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'green' : 'red'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a @click="handleEdit(record)">编辑</a>
              <a v-if="record.type === 1 || record.type === 2" @click="handleAddSubMenu(record)">添加下级</a>
              <a @click="handleToggleStatus(record)">
                {{ record.status === 1 ? '禁用' : '启用' }}
              </a>
              <a v-if="record.isSystem !== 1" @click="handleDelete(record)">删除</a>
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
  // 目录
  {
    id: 1,
    parentId: 0,
    name: '应用管理',
    code: '',
    type: 1,
    path: '/application',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 2,
    parentId: 0,
    name: '交易管理',
    code: '',
    type: 1,
    path: '/order',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 3,
    parentId: 0,
    name: '对账管理',
    code: '',
    type: 1,
    path: '/reconciliation',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 4,
    parentId: 0,
    name: '交易设置',
    code: '',
    type: 1,
    path: '/transaction',
    icon: '',
    sort: 4,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 5,
    parentId: 0,
    name: '权限管理',
    code: '',
    type: 1,
    path: '/permission',
    icon: '',
    sort: 5,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 菜单
  {
    id: 6,
    parentId: 1,
    name: '项目管理',
    code: '',
    type: 2,
    path: '/project/list',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 7,
    parentId: 1,
    name: '应用管理',
    code: '',
    type: 2,
    path: '/application/list',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 8,
    parentId: 2,
    name: '支付订单列表',
    code: '',
    type: 2,
    path: '/order/pay',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 9,
    parentId: 2,
    name: '退款订单列表',
    code: '',
    type: 2,
    path: '/order/refund',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 10,
    parentId: 2,
    name: '交易流水查询',
    code: '',
    type: 2,
    path: '/order/transaction-flow',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 11,
    parentId: 3,
    name: '对账文件管理',
    code: '',
    type: 2,
    path: '/reconciliation/file',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 12,
    parentId: 3,
    name: '对账结果管理',
    code: '',
    type: 2,
    path: '/reconciliation/batch',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 13,
    parentId: 3,
    name: '对账差异管理',
    code: '',
    type: 2,
    path: '/reconciliation/diff',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 14,
    parentId: 4,
    name: '交易渠道配置',
    code: '',
    type: 2,
    path: '/transaction/channel',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 15,
    parentId: 4,
    name: '渠道商户配置',
    code: '',
    type: 2,
    path: '/transaction/merchant',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 16,
    parentId: 4,
    name: '货币规则配置',
    code: '',
    type: 2,
    path: '/transaction/currency-config',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 17,
    parentId: 4,
    name: '时区规则配置',
    code: '',
    type: 2,
    path: '/transaction/timezone-config',
    icon: '',
    sort: 4,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 18,
    parentId: 5,
    name: '账号管理',
    code: '',
    type: 2,
    path: '/permission/account',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 19,
    parentId: 5,
    name: '角色管理',
    code: '',
    type: 2,
    path: '/permission/role',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 20,
    parentId: 5,
    name: '菜单管理',
    code: '',
    type: 2,
    path: '/permission/menu',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 按钮权限
  // 项目管理按钮
  {
    id: 21,
    parentId: 6,
    name: '列表',
    code: 'project:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 22,
    parentId: 6,
    name: '新增',
    code: 'project:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 23,
    parentId: 6,
    name: '编辑',
    code: 'project:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 24,
    parentId: 6,
    name: '启用/禁用',
    code: 'project:toggleStatus',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 应用管理按钮
  {
    id: 25,
    parentId: 7,
    name: '列表',
    code: 'application:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 26,
    parentId: 7,
    name: '新增',
    code: 'application:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 27,
    parentId: 7,
    name: '编辑',
    code: 'application:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 28,
    parentId: 7,
    name: '启用/禁用',
    code: 'application:toggleStatus',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 29,
    parentId: 7,
    name: '应用配置',
    code: 'application:config',
    type: 3,
    path: '',
    icon: '',
    sort: 4,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 0,
    createTime: '2026-03-25 10:00:00',
  },
  // 支付订单列表按钮
  {
    id: 30,
    parentId: 8,
    name: '列表',
    code: 'order:pay:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 31,
    parentId: 8,
    name: '查看详情',
    code: 'order:pay:detail',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 32,
    parentId: 8,
    name: '关闭订单',
    code: 'order:pay:close',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 33,
    parentId: 8,
    name: '重发回调',
    code: 'order:pay:reSendCallback',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 退款订单列表按钮
  {
    id: 34,
    parentId: 9,
    name: '列表',
    code: 'order:refund:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 35,
    parentId: 9,
    name: '查看详情',
    code: 'order:refund:detail',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 36,
    parentId: 9,
    name: '关闭退款',
    code: 'order:refund:close',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 37,
    parentId: 9,
    name: '重发回调',
    code: 'order:refund:reSendCallback',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 交易流水查询按钮
  {
    id: 38,
    parentId: 10,
    name: '列表',
    code: 'order:transaction-flow:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 39,
    parentId: 10,
    name: '查看详情',
    code: 'order:transaction:detail',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 对账文件管理按钮
  {
    id: 40,
    parentId: 11,
    name: '列表',
    code: 'reconciliation:file:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 41,
    parentId: 11,
    name: '下载',
    code: 'reconciliation:file:download',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 对账结果管理按钮
  {
    id: 42,
    parentId: 12,
    name: '列表',
    code: 'reconciliation:batch:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 43,
    parentId: 12,
    name: '查看详情',
    code: 'reconciliation:batch:detail',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 对账差异管理按钮
  {
    id: 44,
    parentId: 13,
    name: '列表',
    code: 'reconciliation:diff:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 45,
    parentId: 13,
    name: '查看详情',
    code: 'reconciliation:diff:detail',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 交易渠道配置按钮
  {
    id: 46,
    parentId: 14,
    name: '列表',
    code: 'transaction:channel:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 47,
    parentId: 14,
    name: '启用/禁用',
    code: 'transaction:channel:toggleStatus',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 渠道商户配置按钮
  {
    id: 48,
    parentId: 15,
    name: '列表',
    code: 'transaction:merchant:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 49,
    parentId: 15,
    name: '新增',
    code: 'transaction:merchant:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 50,
    parentId: 15,
    name: '编辑',
    code: 'transaction:merchant:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 货币规则配置按钮
  {
    id: 51,
    parentId: 16,
    name: '列表',
    code: 'transaction:currency:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 52,
    parentId: 16,
    name: '新增',
    code: 'transaction:currency:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 53,
    parentId: 16,
    name: '编辑',
    code: 'transaction:currency:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 时区规则配置按钮
  {
    id: 54,
    parentId: 17,
    name: '列表',
    code: 'transaction:timezone:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 55,
    parentId: 17,
    name: '启用/禁用',
    code: 'transaction:timezone:toggleStatus',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 菜单管理按钮
  {
    id: 56,
    parentId: 20,
    name: '列表',
    code: 'permission:menu:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 57,
    parentId: 20,
    name: '新增',
    code: 'permission:menu:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 58,
    parentId: 20,
    name: '编辑',
    code: 'permission:menu:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 59,
    parentId: 20,
    name: '删除',
    code: 'permission:menu:delete',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 60,
    parentId: 20,
    name: '状态切换',
    code: 'permission:menu:status',
    type: 3,
    path: '',
    icon: '',
    sort: 4,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 账号管理按钮
  {
    id: 61,
    parentId: 18,
    name: '列表',
    code: 'permission:account:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 62,
    parentId: 18,
    name: '新增',
    code: 'permission:account:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 63,
    parentId: 18,
    name: '编辑',
    code: 'permission:account:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 64,
    parentId: 18,
    name: '删除',
    code: 'permission:account:delete',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 65,
    parentId: 18,
    name: '修改密码',
    code: 'permission:account:changePassword',
    type: 3,
    path: '',
    icon: '',
    sort: 4,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 66,
    parentId: 18,
    name: '状态切换',
    code: 'permission:account:status',
    type: 3,
    path: '',
    icon: '',
    sort: 5,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  // 角色管理按钮
  {
    id: 67,
    parentId: 19,
    name: '列表',
    code: 'permission:role:list',
    type: 3,
    path: '',
    icon: '',
    sort: 0,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 68,
    parentId: 19,
    name: '新增',
    code: 'permission:role:add',
    type: 3,
    path: '',
    icon: '',
    sort: 1,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 69,
    parentId: 19,
    name: '编辑',
    code: 'permission:role:edit',
    type: 3,
    path: '',
    icon: '',
    sort: 2,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
  },
  {
    id: 70,
    parentId: 19,
    name: '删除',
    code: 'permission:role:delete',
    type: 3,
    path: '',
    icon: '',
    sort: 3,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
    createTime: '2026-03-25 10:00:00',
    updateTime: '2026-03-25 10:00:00',
  },
  {
    id: 71,
    parentId: 19,
    name: '状态切换',
    code: 'permission:role:status',
    type: 3,
    path: '',
    icon: '',
    sort: 4,
    visible: 1,
    cache: 0,
    status: 1,
    isSystem: 1,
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
    // 按钮级别菜单不需要children
    map[item.id] = { ...item, children: item.type !== 3 ? [] : undefined };
  });

  // 构建树
  data.forEach(item => {
    const parent = map[item.parentId];
    if (parent && parent.type !== 3) {
      parent.children.push(map[item.id]);
    } else if (!parent) {
      tree.push(map[item.id]);
    }
  });

  // 排序子节点，确保列表按钮排在第一位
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
  total: 71,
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
