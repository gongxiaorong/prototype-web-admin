<template>
  <a-modal
    :visible="modelValue"
    :title="currency ? '编辑货币规则' : '新增货币规则'"
    width="800px"
    @cancel="handleCancel"
  >
    <a-form :label-col="{ span: 8 }">
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="国家/地区" name="country" required>
            <a-input placeholder="请输入" />
          </a-form-item>
          <a-form-item label="货币代码" name="currencyCode" required>
            <a-input placeholder="请输入" />
          </a-form-item>
          <a-form-item label="最小单位" name="minUnit" required>
            <a-select placeholder="请选择">
              <a-select-option value="1">1</a-select-option>
              <a-select-option value="0.1">0.1</a-select-option>
              <a-select-option value="0.01">0.01</a-select-option>
              <a-select-option value="0.001">0.001</a-select-option>
            </a-select>
          </a-form-item>
          <!-- <a-form-item label="取整规则" name="roundingRule" required>
            <a-select placeholder="请选择">
              <a-select-option value="四舍五入">四舍五入</a-select-option>
              <a-select-option value="向上取整">向上取整</a-select-option>
              <a-select-option value="向下取整">向下取整</a-select-option>
            </a-select>
          </a-form-item> -->
          <a-form-item label="货币符号" name="currencySymbol" required>
            <a-input placeholder="请输入" />
          </a-form-item>
          <a-form-item label="千分位分隔符" name="thousandSeparator">
            <a-select placeholder="请选择">
              <a-select-option value=".">.</a-select-option>
              <a-select-option value=",">,</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="货币名称" name="currencyName" required>
            <a-input placeholder="请输入" />
          </a-form-item>
          <a-form-item label="小数位数" name="decimalPlaces" required>
            <a-select placeholder="请选择">
              <a-select-option value="0">0</a-select-option>
              <a-select-option value="1">1</a-select-option>
              <a-select-option value="2">2</a-select-option>
              <a-select-option value="3">3</a-select-option>
            </a-select>
          </a-form-item>
          <!-- <a-form-item label="最小交易金额" name="minTransactionAmount" required>
            <a-input placeholder="请输入" type="number" />
          </a-form-item> -->
          <!-- <a-form-item label="取整步长" name="roundingStep" required>
            <a-input placeholder="请输入" type="number" />
          </a-form-item> -->
          <a-form-item label="符号位置" name="symbolPosition" required>
            <a-select placeholder="请选择">
              <a-select-option value="前置">前置</a-select-option>
              <a-select-option value="后置">后置</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="小数点分隔符" name="decimalSeparator">
            <a-select placeholder="请选择">
              <a-select-option value=".">.</a-select-option>
              <a-select-option value=",">,</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>
    </a-form>
    <template #footer>
      <a-button @click="handleCancel">取消</a-button>
      <a-button type="primary">确定</a-button>
    </template>
  </a-modal>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  currency: null,
})

const emit = defineEmits(['update:modelValue', 'save'])

const handleCancel = () => {
  emit('update:modelValue', false)
}
</script>

<style scoped></style>
