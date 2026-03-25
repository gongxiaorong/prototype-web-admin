<template>
  <a-modal :visible="modelValue" :title="isEdit ? '编辑通联支付商户配置' : '新增通联支付商户配置'" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <a-form-item label="商户名称" name="merchantName" required>
        <a-input placeholder="请输入商户名称" />
      </a-form-item>
      <a-form-item label="通联AppID" name="appIdTonglian" required>
        <a-input placeholder="请输入通联AppID" />
      </a-form-item>
      <a-form-item label="接口密钥" name="secretKey" required>
        <a-input type="password" placeholder="请输入通联接口密钥" />
      </a-form-item>
      <a-form-item label="账户密码" name="pwd" required>
        <a-input type="password" placeholder="请输入通联账户密码" />
      </a-form-item>
      <a-form-item label="账户集编号" name="acctSetNo" required>
        <a-input placeholder="请输入通联账户集编号" />
      </a-form-item>
      <a-form-item label="行业ID" name="industryId">
        <a-input placeholder="请输入行业ID" />
      </a-form-item>
      <a-form-item label="行业名称" name="industryName">
        <a-input placeholder="请输入行业名称" />
      </a-form-item>
      <a-form-item label="私钥证书" name="privateKeyPath" required>
        <a-upload :multiple="false" :show-upload-list="true">
          <a-button>
            <upload-outlined /> 选择文件
          </a-button>
        </a-upload>
      </a-form-item>
      <a-form-item label="公钥证书" name="publicKeyPath" required>
        <a-upload :multiple="false" :show-upload-list="true">
          <a-button>
            <upload-outlined /> 选择文件
          </a-button>
        </a-upload>
      </a-form-item>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { message } from 'ant-design-vue';
import { UploadOutlined } from '@ant-design/icons-vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  record: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue', 'save']);

// 取消
const handleCancel = () => {
  emit('update:modelValue', false);
};

// 保存
const handleSave = () => {
  // 这里可以添加表单验证逻辑
  emit('save', props.record);
  emit('update:modelValue', false);
  message.success(props.isEdit ? '通联支付配置已更新' : '通联支付配置已新增');
};
</script>

<style scoped></style>
