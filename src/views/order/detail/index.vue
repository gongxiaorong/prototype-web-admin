<template>
  <a-modal v-model:visible="visible" title="订单详情" width="1300px" @cancel="handleCancel">
    <a-space direction="vertical">
      <div>
        <a-descriptions title="11111111111111">
          <a-descriptions-item label="所属商户">测试商户</a-descriptions-item>
          <a-descriptions-item label="所属应用">测试应用</a-descriptions-item>
          <a-descriptions-item label="应用订单号">22222222222222</a-descriptions-item>
        </a-descriptions>
        <a-descriptions>
          <a-descriptions-item label="支付渠道">2C2P / -</a-descriptions-item>
          <a-descriptions-item label="渠道订单号">33333333333333 / -</a-descriptions-item>
        </a-descriptions>
        <a-descriptions>
          <a-descriptions-item label="币种">人民币-CNY</a-descriptions-item>
          <a-descriptions-item label="订单金额">¥ 100</a-descriptions-item>
          <a-descriptions-item label="订单状态">
            <a-tag color="blue">已创建</a-tag>
            <a-tag color="blue">待支付</a-tag>
            <a-tag color="green">支付成功</a-tag>
            <a-tag color="red">支付失败</a-tag>
            <a-tag>已关闭</a-tag>
          </a-descriptions-item>
        </a-descriptions>
        <a-descriptions>
          <a-descriptions-item label="支付方式">微信</a-descriptions-item>
          <a-descriptions-item label="支付金额">¥ 100</a-descriptions-item>
          <a-descriptions-item label="支付失败原因">错误信息</a-descriptions-item>
        </a-descriptions>
        <a-descriptions>
          <a-descriptions-item label="创建时间">2023-08-01 12:00:00</a-descriptions-item>
          <a-descriptions-item label="支付时间">2023-08-01 12:05:00</a-descriptions-item>
          <a-descriptions-item label="关闭时间">2023-08-01 12:05:00</a-descriptions-item>
        </a-descriptions>
      </div>
      <a-table :columns="columns" :dataSource="dataSource" />
    </a-space>
    <template #footer>
      <a-button type="danger">关闭订单</a-button>
      <a-button type="primary">重发回调</a-button>
    </template>
  </a-modal>
</template>
<script setup>
import { ref } from 'vue'

const visible = ref(true)

const handleCancel = () => {
  visible.value = false
}

const columns = ref([
  {
    title: '平台退款号',
    dataIndex: 'refundNo',
    key: 'refundNo',
  },
  {
    title: '平台订单号',
    dataIndex: 'payOrderNo',
    key: 'payOrderNo',
  },
  {
    title: '退款金额',
    dataIndex: 'refundAmount',
    key: 'refundAmount',
  },
  {
    title: '退款状态',
    dataIndex: 'refundStatus',
    key: 'refundStatus',
  },
  {
    title: '申请时间',
    dataIndex: 'refundApplyTime',
    key: 'refundApplyTime',
  },
  {
    title: '备注',
    dataIndex: 'remark',
    key: 'remark',
  },
  {
    title: '完成时间',
    dataIndex: 'refundCompleteTime',
    key: 'refundCompleteTime',
  },
  {
    title: '失败原因',
    dataIndex: 'refundFailReason',
    key: 'refundFailReason',
  },
])

const dataSource = ref([])
</script>

<style scoped></style>
