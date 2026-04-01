<template>
  <a-modal :visible="modelValue" title="钱包明细" width="1500px" :footer="null" @cancel="handleCancel">
    <a-form class="mb-4">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item label="业务类型">
            <a-select placeholder="请选择" />
          </a-form-item>
        </a-col>
        <a-col>
          <a-space>
            <a-button type="primary">搜索</a-button>
            <a-button>重置</a-button>
          </a-space>
        </a-col>
      </a-row>
    </a-form>
    <a-table :columns="columns" :data-source="walletFlowList" :loading="loading" :pagination="pagination">
      <template #bodyCell="{ record, column }">
        <template v-if="column.key === 'bizType'">
          {{ getBizTypeText(record.bizType) }}
        </template>
        <template v-else-if="column.key === 'beforeAvailable'">
          {{ getAmountText(record.beforeAvailable, currencyId) }}
        </template>
        <template v-else-if="column.key === 'beforeFreeze'">
          {{ getAmountText(record.beforeFreeze, currencyId) }}
        </template>
        <template v-else-if="column.key === 'changeAvailable'">
          {{ getAmountText(record.changeAvailable, currencyId) }}
        </template>
        <template v-else-if="column.key === 'changeFreeze'">
          {{ getAmountText(record.changeFreeze, currencyId) }}
        </template>
        <template v-else-if="column.key === 'afterAvailable'">
          {{ getAmountText(record.afterAvailable, currencyId) }}
        </template>
        <template v-else-if="column.key === 'afterFreeze'">
          {{ getAmountText(record.afterFreeze, currencyId) }}
        </template>
      </template>
    </a-table>
  </a-modal>
</template>

<script setup>
import { ref } from 'vue';
import { getAmountText } from '@/utils/utils';

const { modelValue, currencyId } = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  walletId: {
    type: Number,
    default: 0
  },
  currencyId: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue']);

// 分页配置
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 5,
  position: ["bottomCenter"],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
});

// 钱包流水列表
const walletFlowList = ref([
  {
    id: 1,
    walletId: 1,
    bizType: 'PAY',
    bizNo: 'ORDER123456',
    beforeAvailable: 0.0000,
    beforeFreeze: 0.0000,
    changeAvailable: 1000.0000,
    changeFreeze: 0.0000,
    afterAvailable: 1000.0000,
    afterFreeze: 0.0000,
    remark: '支付入账',
    createTime: '2023-08-01 12:00:00'
  },
  {
    id: 2,
    walletId: 1,
    bizType: 'REFUND',
    bizNo: 'REFUND123456',
    beforeAvailable: 1000.0000,
    beforeFreeze: 0.0000,
    changeAvailable: -200.0000,
    changeFreeze: 0.0000,
    afterAvailable: 800.0000,
    afterFreeze: 0.0000,
    remark: '退款扣减',
    createTime: '2023-08-02 14:30:00'
  },
  {
    id: 3,
    walletId: 1,
    bizType: 'SETTLE',
    bizNo: 'SETTLE123456',
    beforeAvailable: 800.0000,
    beforeFreeze: 0.0000,
    changeAvailable: -500.0000,
    changeFreeze: 0.0000,
    afterAvailable: 300.0000,
    afterFreeze: 0.0000,
    remark: '结算',
    createTime: '2023-08-03 10:00:00'
  }
]);

// 加载状态
const loading = ref(false);

// 表格列
const columns = [
  {
    title: '业务类型',
    dataIndex: 'bizType',
    key: 'bizType',
    width: 120
  },
  {
    title: '业务单号',
    dataIndex: 'bizNo',
    key: 'bizNo',
    width: 200
  },
  {
    title: '变动前可用余额',
    dataIndex: 'beforeAvailable',
    key: 'beforeAvailable',
    width: 150
  },
  {
    title: '变动前冻结余额',
    dataIndex: 'beforeFreeze',
    key: 'beforeFreeze',
    width: 150
  },
  {
    title: '可用余额变动',
    dataIndex: 'changeAvailable',
    key: 'changeAvailable',
    width: 150
  },
  {
    title: '冻结余额变动',
    dataIndex: 'changeFreeze',
    key: 'changeFreeze',
    width: 150
  },
  {
    title: '变动后可用余额',
    dataIndex: 'afterAvailable',
    key: 'afterAvailable',
    width: 150
  },
  {
    title: '变动后冻结余额',
    dataIndex: 'afterFreeze',
    key: 'afterFreeze',
    width: 150
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
    width: 150
  },
  {
    title: '创建时间',
    dataIndex: 'createTime',
    key: 'createTime',
    width: 180
  }
];

// 业务类型文本映射
const getBizTypeText = (bizType) => {
  const bizTypeMap = {
    'PAY': '支付',
    'REFUND': '退款',
    'SETTLE': '结算',
    'TRANSFER': '转账',
    'FREEZE': '冻结',
    'UNFREEZE': '解冻',
    'WITHDRAW': '提现'
  };
  return bizTypeMap[bizType] || bizType;
};

// 处理取消
const handleCancel = () => {
  emit('update:modelValue', false);
};
</script>
