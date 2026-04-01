<template>
  <a-modal :visible="modelValue" title="权限配置" width="1000px" @cancel="handleCancel" @ok="handleOk">
    <a-row :gutter="[16, 8]">
      <a-col :span="4" v-for="permission in permissionOptions" :key="permission.value">
        <a-checkbox :value="permission.value">
          {{ permission.label }}<a-tag>{{ permission.value }}</a-tag>
        </a-checkbox>
      </a-col>
    </a-row>
  </a-modal>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  record: {
    type: Object,
    default: null
  },
  channelId: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'save']);

// 权限选项
const permissionOptions = [
  { label: '菜单管理-查看', value: 'menu:view' },
  { label: '菜单管理-新增', value: 'menu:create' },
  { label: '菜单管理-删除', value: 'menu:update' },
  { label: '菜单管理-禁用', value: 'menu:delete' },
  { label: '菜单管理-启用', value: 'menu:enable' },
];

// 表单状态
const formState = ref({
  channelId: '',
  merchantId: '',
  currencies: []
});

// 监听record变化，更新表单数据
watch(() => props.record, (newRecord) => {
  if (newRecord) {
    formState.value.channelId = props.channelId || '';
    formState.value.merchantId = newRecord.merchantId2c2p || newRecord.appIdTonglian || '';
    // 这里应该从API获取已配置的权限，暂时使用空数组
    formState.value.currencies = [];
  }
}, { immediate: true });

// 处理取消
const handleCancel = () => {
  emit('update:modelValue', false);
};

// 处理确定
const handleOk = () => {
  if (formState.value.currencies.length === 0) {
    alert('请至少选择一种权限');
    return;
  }

  // 构建保存数据
  const saveData = {
    channelId: formState.value.channelId,
    merchantId: formState.value.merchantId,
    currencies: formState.value.currencies
  };

  emit('save', saveData);
  emit('update:modelValue', false);
};
</script>

<style scoped></style>
