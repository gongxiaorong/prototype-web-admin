<template>
  <a-space :size="4" wrap>
    <a @click="$emit('view', record)">详情</a>
    <template v-if="record.status === 'DRAFT'">
      <a @click="$emit('edit', record)">编辑</a>
      <a-popconfirm title="确定生效该活动？" @confirm="$emit('activate', record)">
        <a>生效</a>
      </a-popconfirm>
      <a-popconfirm title="确定删除该草稿活动？" ok-type="danger" @confirm="$emit('delete', record)">
        <a class="danger-text">删除</a>
      </a-popconfirm>
    </template>
    <template v-else-if="record.status === 'ACTIVE'">
      <a-popconfirm title="确定暂停该活动？" @confirm="$emit('pause', record)">
        <a>暂停</a>
      </a-popconfirm>
      <a-popconfirm title="确定结束该活动？" @confirm="$emit('end', record)">
        <a>结束</a>
      </a-popconfirm>
    </template>
    <template v-else-if="record.status === 'PAUSED'">
      <a-popconfirm title="确定恢复该活动？" @confirm="$emit('resume', record)">
        <a>恢复</a>
      </a-popconfirm>
      <a-popconfirm title="确定结束该活动？" @confirm="$emit('end', record)">
        <a>结束</a>
      </a-popconfirm>
    </template>
    <span v-else class="ended-hint">已结束</span>
  </a-space>
</template>

<script setup>
defineProps({
  record: { type: Object, required: true },
})
defineEmits(['view', 'edit', 'activate', 'pause', 'resume', 'end', 'delete'])
</script>

<style scoped>
.danger-text {
  color: #ff4d4f;
}
.ended-hint {
  color: #999;
}
</style>
