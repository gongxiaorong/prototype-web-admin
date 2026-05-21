<template>
  <div class="insurance-tier-form p-5">
    <a-card :title="isEdit ? '编辑保险分档' : '新增保险分档'">
      <a-steps :current="currentStep" class="mb-6">
        <a-step title="基础信息" description="填写分档基本信息" />
        <a-step title="保费配置" description="设置保费标准" />
        <a-step title="保障范围" description="定义保障内容" />
        <a-step title="投保规则" description="配置投保条件" />
        <a-step title="车型适配" description="选择适用车型" />
      </a-steps>

      <a-form :model="formData" layout="vertical" ref="formRef">
        <div v-if="currentStep === 0">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-form-item label="分档名称" required>
                <a-input
                  v-model:value="formData.tierName"
                  placeholder="请输入分档名称"
                  :maxlength="50"
                />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="产品编码" required>
                <a-input
                  v-model:value="formData.productCode"
                  placeholder="请输入产品编码"
                  :maxlength="20"
                />
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="生效时长">
                <a-select v-model:value="formData.effectiveDuration">
                  <a-select-option value="immediate">立即生效</a-select-option>
                  <a-select-option value="next_day">次日生效</a-select-option>
                  <a-select-option value="t_plus_2">T+2生效</a-select-option>
                </a-select>
              </a-form-item>
            </a-col>
            <a-col :span="12">
              <a-form-item label="保障范围摘要">
                <a-textarea
                  v-model:value="formData.coverageSummary"
                  placeholder="请输入保障范围摘要"
                  :rows="3"
                  :maxlength="200"
                />
              </a-form-item>
            </a-col>
          </a-row>
        </div>

        <div v-if="currentStep === 1">
          <a-row :gutter="16">
            <a-col :span="8">
              <a-form-item label="时租保费" required>
                <a-input-number
                  v-model:value="formData.premium.hourly"
                  style="width: 100%"
                  :min="0"
                  :precision="2"
                  :addonBefore="getCurrencySymbol()"
                  placeholder="0.00"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="日租保费" required>
                <a-input-number
                  v-model:value="formData.premium.daily"
                  style="width: 100%"
                  :min="0"
                  :precision="2"
                  :addonBefore="getCurrencySymbol()"
                  placeholder="0.00"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="周租保费" required>
                <a-input-number
                  v-model:value="formData.premium.weekly"
                  style="width: 100%"
                  :min="0"
                  :precision="2"
                  :addonBefore="getCurrencySymbol()"
                  placeholder="0.00"
                />
              </a-form-item>
            </a-col>
            <a-col :span="8">
              <a-form-item label="月租保费" required>
                <a-input-number
                  v-model:value="formData.premium.monthly"
                  style="width: 100%"
                  :min="0"
                  :precision="2"
                  :addonBefore="getCurrencySymbol()"
                  placeholder="0.00"
                />
              </a-form-item>
            </a-col>
            <a-col :span="16">
              <a-form-item label="保费说明">
                <a-textarea
                  v-model:value="formData.premium.description"
                  placeholder="请输入保费说明，如计费规则等"
                  :rows="2"
                  :maxlength="200"
                />
              </a-form-item>
            </a-col>
          </a-row>
        </div>

        <div v-if="currentStep === 2">
          <div class="config-header">
            <span class="font-weight-bold">保障范围详情</span>
            <a-button type="primary" size="small" @click="addCoverageItem">
              <template #icon><PlusOutlined /></template>
              添加保障项
            </a-button>
          </div>
          <div v-if="formData.coverageDetails.length === 0" class="empty-tip">
            <p>请添加保障范围详情</p>
          </div>
          <div v-for="(item, idx) in formData.coverageDetails" :key="idx" class="detail-row">
            <a-space :size="12" class="flex-1">
              <a-input
                v-model:value="item.name"
                placeholder="保障项目名称"
                :style="{ width: '200px' }"
              />
              <a-input
                v-model:value="item.amount"
                placeholder="赔付金额"
                :style="{ width: '150px' }"
              />
              <a-textarea
                v-model:value="item.description"
                placeholder="保障说明"
                :rows="2"
                :style="{ flex: 1 }"
              />
            </a-space>
            <a-popconfirm title="确定删除该保障项？" @confirm="delCoverageItem(idx)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </div>
        </div>

        <div v-if="currentStep === 3">
          <div class="config-header">
            <span class="font-weight-bold">投保规则</span>
            <a-button type="primary" size="small" @click="addRuleItem">
              <template #icon><PlusOutlined /></template>
              添加规则
            </a-button>
          </div>
          <div v-if="formData.insureRules.length === 0" class="empty-tip">
            <p>请添加投保规则</p>
          </div>
          <div v-for="(item, idx) in formData.insureRules" :key="idx" class="rule-row">
            <a-space :size="12" class="flex-1">
              <a-select
                v-model:value="item.type"
                :style="{ width: '150px' }"
                placeholder="规则类型"
              >
                <a-select-option value="age">年龄限制</a-select-option>
                <a-select-option value="vehicle">车辆要求</a-select-option>
                <a-select-option value="document">证件要求</a-select-option>
                <a-select-option value="other">其他规则</a-select-option>
              </a-select>
              <a-textarea
                v-model:value="item.content"
                placeholder="规则内容"
                :rows="2"
                :style="{ flex: 1 }"
              />
            </a-space>
            <a-popconfirm title="确定删除该规则？" @confirm="delRuleItem(idx)">
              <a-button type="link" danger size="small">删除</a-button>
            </a-popconfirm>
          </div>
        </div>

        <div v-if="currentStep === 4">
          <a-form-item label="适配车型" required>
            <a-checkbox-group v-model:value="formData.vehicleTypes">
              <a-space wrap>
                <a-checkbox value="electric_two">电动两轮车</a-checkbox>
                <a-checkbox value="electric_three">电动三轮车</a-checkbox>
                <a-checkbox value="electric_four">电动四轮车</a-checkbox>
                <a-checkbox value="gasoline">燃油车</a-checkbox>
              </a-space>
            </a-checkbox-group>
          </a-form-item>
          <a-form-item label="车型说明">
            <a-textarea
              v-model:value="formData.vehicleDescription"
              placeholder="请输入车型适配说明"
              :rows="2"
              :maxlength="200"
            />
          </a-form-item>
          <a-divider />
          <a-card title="分档配置预览" :bordered="false">
            <a-descriptions :column="2">
              <a-descriptions-item label="分档名称">{{ formData.tierName || '-' }}</a-descriptions-item>
              <a-descriptions-item label="产品编码">{{ formData.productCode || '-' }}</a-descriptions-item>
              <a-descriptions-item label="保障范围">{{ formData.coverageSummary || '-' }}</a-descriptions-item>
              <a-descriptions-item label="适配车型">{{ getVehicleTypesText() }}</a-descriptions-item>
              <a-descriptions-item label="时租保费">{{ formatPrice(formData.premium.hourly) }}</a-descriptions-item>
              <a-descriptions-item label="日租保费">{{ formatPrice(formData.premium.daily) }}</a-descriptions-item>
              <a-descriptions-item label="周租保费">{{ formatPrice(formData.premium.weekly) }}</a-descriptions-item>
              <a-descriptions-item label="月租保费">{{ formatPrice(formData.premium.monthly) }}</a-descriptions-item>
            </a-descriptions>
          </a-card>
        </div>
      </a-form>

      <div class="footer-buttons">
        <a-button v-if="currentStep > 0" @click="prevStep">上一步</a-button>
        <a-space v-if="currentStep < 4" class="ml-auto">
          <a-button @click="saveAsTemplate">保存为模板</a-button>
          <a-button type="primary" @click="nextStep">下一步</a-button>
        </a-space>
        <a-space v-else class="ml-auto">
          <a-button @click="saveAsTemplate">保存为模板</a-button>
          <a-button @click="preview">预览效果</a-button>
          <a-button type="primary" @click="submitForm">提交</a-button>
        </a-space>
      </div>
    </a-card>

    <a-modal
      v-model:visible="previewVisible"
      title="前台展示预览"
      width="700px"
      :footer="null"
      @cancel="previewVisible = false"
    >
      <div class="preview-content">
        <div class="preview-card">
          <div class="preview-header">
            <h3>{{ formData.tierName || '保险分档名称' }}</h3>
            <span class="preview-code">{{ formData.productCode || 'PRODUCT-CODE' }}</span>
          </div>
          <div class="preview-body">
            <p class="preview-desc">{{ formData.coverageSummary || '保障范围摘要' }}</p>
            <div class="preview-pricing">
              <div class="price-item">
                <span class="price-label">时租</span>
                <span class="price-value">{{ formatPrice(formData.premium.hourly) }}</span>
              </div>
              <div class="price-item">
                <span class="price-label">日租</span>
                <span class="price-value">{{ formatPrice(formData.premium.daily) }}</span>
              </div>
              <div class="price-item">
                <span class="price-label">周租</span>
                <span class="price-value">{{ formatPrice(formData.premium.weekly) }}</span>
              </div>
              <div class="price-item">
                <span class="price-label">月租</span>
                <span class="price-value">{{ formatPrice(formData.premium.monthly) }}</span>
              </div>
            </div>
            <div v-if="formData.coverageDetails.length" class="preview-coverage">
              <h4>保障范围</h4>
              <ul>
                <li v-for="(item, idx) in formData.coverageDetails" :key="idx">
                  <span class="coverage-name">{{ item.name }}</span>
                  <span class="coverage-amount">{{ item.amount }}</span>
                  <span class="coverage-desc">{{ item.description }}</span>
                </li>
              </ul>
            </div>
            <div class="preview-vehicle">
              <span>适配车型：</span>
              <span>{{ getVehicleTypesText() }}</span>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const route = useRoute()

const currencyConfig = {
  CNY: { symbol: '¥', name: '人民币', code: 'CNY' },
  IDR: { symbol: 'Rp', name: '印尼盾', code: 'IDR' },
  USD: { symbol: '$', name: '美元', code: 'USD' },
  EUR: { symbol: '€', name: '欧元', code: 'EUR' },
}

const currentCurrency = ref('IDR')

const formatPrice = (price) => {
  const config = currencyConfig[currentCurrency.value]
  return `${config.symbol} ${(price || 0).toFixed(2)}`
}

const getCurrencySymbol = () => {
  return currencyConfig[currentCurrency.value].symbol
}

const getVehicleTypesText = () => {
  const map = {
    electric_two: '电动两轮车',
    electric_three: '电动三轮车',
    electric_four: '电动四轮车',
    gasoline: '燃油车',
  }
  if (!formData.vehicleTypes || formData.vehicleTypes.length === 0) return '-'
  return formData.vehicleTypes.map((t) => map[t] || t).join('、')
}

const currentStep = ref(0)
const previewVisible = ref(false)
const isEdit = ref(false)

const formData = reactive({
  id: null,
  tierName: '',
  productCode: '',
  effectiveDuration: 'immediate',
  coverageSummary: '',
  premium: {
    hourly: 0,
    daily: 0,
    weekly: 0,
    monthly: 0,
    description: '',
  },
  coverageDetails: [],
  insureRules: [],
  vehicleTypes: [],
  vehicleDescription: '',
})

const addCoverageItem = () => {
  formData.coverageDetails.push({ name: '', amount: '', description: '' })
}

const delCoverageItem = (idx) => {
  formData.coverageDetails.splice(idx, 1)
}

const addRuleItem = () => {
  formData.insureRules.push({ type: 'other', content: '' })
}

const delRuleItem = (idx) => {
  formData.insureRules.splice(idx, 1)
}

const prevStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

const nextStep = () => {
  if (!validateStep()) return
  if (currentStep.value < 4) {
    currentStep.value++
  }
}

const validateStep = () => {
  if (currentStep.value === 0) {
    if (!formData.tierName) {
      message.error('请输入分档名称')
      return false
    }
    if (!formData.productCode) {
      message.error('请输入产品编码')
      return false
    }
  } else if (currentStep.value === 1) {
    if (formData.premium.hourly <= 0 && formData.premium.daily <= 0 && formData.premium.weekly <= 0 && formData.premium.monthly <= 0) {
      message.error('请至少设置一种保费')
      return false
    }
  } else if (currentStep.value === 2) {
    if (formData.coverageDetails.length === 0) {
      message.error('请至少添加一项保障范围')
      return false
    }
    const hasEmpty = formData.coverageDetails.some((item) => !item.name)
    if (hasEmpty) {
      message.error('请填写完整保障项信息')
      return false
    }
  } else if (currentStep.value === 3) {
    if (formData.insureRules.length === 0) {
      message.error('请至少添加一项投保规则')
      return false
    }
    const hasEmpty = formData.insureRules.some((item) => !item.content)
    if (hasEmpty) {
      message.error('请填写完整规则内容')
      return false
    }
  } else if (currentStep.value === 4) {
    if (!formData.vehicleTypes || formData.vehicleTypes.length === 0) {
      message.error('请选择适配车型')
      return false
    }
  }
  return true
}

const preview = () => {
  previewVisible.value = true
}

const saveAsTemplate = () => {
  if (!validateStep()) return
  message.success('模板保存成功')
}

const submitForm = () => {
  if (!validateStep()) return
  if (!formData.vehicleTypes || formData.vehicleTypes.length === 0) {
    message.error('请选择适配车型')
    return false
  }
  message.success(isEdit.value ? '编辑成功' : '新增成功')
  router.push('/car-rental/insurance/tier/list')
}

onMounted(() => {
  const id = route.query.id
  if (id) {
    isEdit.value = true
    const mockData = {
      id: 1,
      tierName: '基础意外险-A档',
      productCode: 'INS-BA-001',
      effectiveDuration: 'immediate',
      coverageSummary: '基础车辆与人身保障，含意外身故/伤残',
      premium: {
        hourly: 5.0,
        daily: 30.0,
        weekly: 180.0,
        monthly: 600.0,
        description: '',
      },
      coverageDetails: [
        { name: '意外身故/伤残保障', amount: '10万', description: '因意外导致身故或伤残的，最高赔付10万元' },
        { name: '意外医疗费用报销', amount: '5000元', description: '因意外产生的医疗费用，最高报销5000元' },
        { name: '住院津贴', amount: '50元/天', description: '因意外住院的，每天补贴50元，最高180天' },
      ],
      insureRules: [
        { type: 'age', content: '投保人年龄限制：18-60周岁' },
        { type: 'vehicle', content: '被保车辆需为已登记在册车辆' },
        { type: 'other', content: '每人限投一份' },
      ],
      vehicleTypes: ['electric_two'],
      vehicleDescription: '',
    }
    Object.assign(formData, mockData)
  }
})
</script>

<style scoped>
.footer-buttons {
  display: flex;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.config-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.font-weight-bold {
  font-weight: 600;
}

.empty-tip {
  padding: 40px;
  text-align: center;
  background: #fafafa;
  border-radius: 8px;
  color: #999;
}

.detail-row,
.rule-row {
  display: flex;
  align-items: flex-start;
  padding: 12px 16px;
  margin-bottom: 8px;
  background: #fafafa;
  border-radius: 8px;
  gap: 12px;
}

.flex-1 {
  flex: 1;
}

.preview-content {
  padding: 16px;
}

.preview-card {
  border: 1px solid #e8e8e8;
  border-radius: 12px;
  overflow: hidden;
}

.preview-header {
  background: linear-gradient(135deg, #1890ff 0%, #096dd9 100%);
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preview-header h3 {
  color: #fff;
  margin: 0;
  font-size: 18px;
}

.preview-code {
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 12px;
  border-radius: 4px;
  color: #fff;
  font-size: 12px;
}

.preview-body {
  padding: 20px 24px;
}

.preview-desc {
  color: #666;
  margin-bottom: 20px;
  line-height: 1.6;
}

.preview-pricing {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.price-item {
  flex: 1;
  text-align: center;
  padding: 12px;
  background: #f5f5f5;
  border-radius: 8px;
}

.price-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.price-value {
  font-size: 18px;
  font-weight: 600;
  color: #1890ff;
}

.preview-coverage {
  margin-bottom: 16px;
}

.preview-coverage h4 {
  margin-bottom: 12px;
  font-size: 14px;
  color: #333;
}

.preview-coverage ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.preview-coverage li {
  padding: 10px 12px;
  background: #fafafa;
  margin-bottom: 8px;
  border-radius: 6px;
}

.coverage-name {
  font-weight: 500;
  color: #333;
  margin-right: 12px;
}

.coverage-amount {
  color: #1890ff;
  font-weight: 500;
  margin-right: 12px;
}

.coverage-desc {
  color: #666;
  font-size: 13px;
}

.preview-vehicle {
  padding-top: 16px;
  border-top: 1px dashed #e8e8e8;
  color: #666;
}
</style>