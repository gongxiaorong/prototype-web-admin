<template>
  <a-table
    :columns="columns"
    :data-source="rows"
    :pagination="false"
    size="small"
    row-key="field"
  >
    <template #bodyCell="{ column, record }">
      <template v-if="column.key === 'field'">
        {{ record.field }}
      </template>
      <template v-else-if="column.key === 'before'">
        {{ before?.[record.field] || '-' }}
      </template>
      <template v-else-if="column.key === 'after'">
        {{ after?.[record.field] || '-' }}
      </template>
    </template>
  </a-table>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  fields: { type: Array, default: () => [] },
  before: { type: Object, default: null },
  after: { type: Object, default: null },
})

const columns = [
  { title: '字段', dataIndex: 'field', key: 'field', width: 140 },
  { title: '变更前', key: 'before' },
  { title: '变更后', key: 'after' },
]

const rows = computed(() => (props.fields || []).map((field) => ({ field })))
</script>
