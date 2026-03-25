<template>
  <a-modal :visible="modelValue" :title="isEdit ? '编辑2C2P商户配置' : '新增2C2P商户配置'" width="600px" @cancel="handleCancel">
    <a-form :label-col="{ span: 6 }">
      <!-- <a-form-item label="主商户名称" name="merchantName">
        <a-input placeholder="请输入商户名称" disabled />
      </a-form-item> -->
      <a-form-item label="商户名称" name="merchantName" required>
        <a-input placeholder="请输入商户名称" />
      </a-form-item>
      <a-form-item label="Merchant ID" name="merchantId2c2p" required>
        <a-input placeholder="请输入2C2P Merchant ID" />
      </a-form-item>
      <!-- <a-form-item label="Store ID" name="storeId">
        <a-input placeholder="请输入2C2P Store ID" />
      </a-form-item> -->
      <!-- <a-form-item label="Terminal ID" name="terminalId" required>
        <a-input placeholder="请输入2C2P Terminal ID" />
      </a-form-item> -->
      <!-- <a-form-item label="API Key" name="apiKey" required>
        <a-input type="password" placeholder="请输入2C2P API Key" />
      </a-form-item> -->
      <a-form-item label="API Secret" name="apiSecret" required>
        <a-input type="password" placeholder="请输入2C2P API Secret" />
      </a-form-item>
      <!-- <a-form-item label="JWT Secret" name="jwtSecret">
        <a-input type="password" placeholder="请输入2C2P JWT Secret" />
      </a-form-item> -->
      <!-- <a-form-item label="加密公钥" name="encryptPublicKeyPath" required>
        <a-upload :multiple="false" :show-upload-list="true">
          <a-button>
            <upload-outlined /> 选择文件
          </a-button>
        </a-upload>
      </a-form-item> -->
      <!-- <a-form-item label="验签公钥" name="verifyPublicKeyPath" required>
        <a-upload :multiple="false" :show-upload-list="true">
          <a-button>
            <upload-outlined /> 选择文件
          </a-button>
        </a-upload>
      </a-form-item> -->
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary" @click="handleSave">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
import { message } from 'ant-design-vue';
// import { UploadOutlined } from '@ant-design/icons-vue';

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
  message.success(props.isEdit ? '2C2P配置已更新' : '2C2P配置已新增');
};
</script>

<style scoped></style>
