<template>
  <span class="tab-title">
    <a-checkbox :checked="checked" @click.stop @change="(e) => emit('toggle', e.target.checked)" />
    <span class="tab-text" :class="{ 'is-off': !checked }">{{ label }}</span>
  </span>
</template>

<script setup>
defineProps({
  checked: { type: Boolean, default: false },
  label: { type: String, default: '' },
})
const emit = defineEmits(['toggle'])
</script>

<style scoped>
.tab-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.tab-text.is-off {
  color: rgba(0, 0, 0, 0.25);
}
</style>
