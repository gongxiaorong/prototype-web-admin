<template>
  <div class="insurance-template-form p-5">
    <a-card :title="isEdit ? '编辑产品模板' : '新增产品模板'">
      <a-form :model="formData" layout="vertical">
        <a-row :gutter="16">
          <a-col :span="12">
            <a-form-item label="模板名称" required>
              <a-input
                v-model:value="formData.templateName"
                placeholder="请输入模板名称"
                :maxlength="50"
              />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="模板类型" required>
              <a-select v-model:value="formData.templateType" style="width: 100%">
                <a-select-option value="basic">基础保障型</a-select-option>
                <a-select-option value="comprehensive">全面保障型</a-select-option>
                <a-select-option value="premium">尊享保障型</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>

        <a-divider>保费配置</a-divider>
        <a-row :gutter="16">
          <a-col :span="6">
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
          <a-col :span="6">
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
          <a-col :span="6">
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
          <a-col :span="6">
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
        </a-row>

        <a-divider>保障范围</a-divider>
        <a-form-item label="保障范围摘要">
          <a-textarea
            v-model:value="formData.coverageSummary"
            placeholder="请输入保障范围摘要"
            :rows="2"
            :maxlength="200"
          />
        </a-form-item>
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

        <a-divider>投保规则</a-divider>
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

        <a-divider>适配分档</a-divider>
        <a-form-item label="适配分档">
          <a-select
            v-model:value="formData.adaptTier"
            mode="multiple"
            placeholder="请选择适配分档"
            style="width: 100%"
          >
            <a-select-option value="A档">A档</a-select-option>
            <a-select-option value="B档">B档</a-select-option>
            <a-select-option value="C档">C档</a-select-option>
            <a-select-option value="入门档">入门档</a-select-option>
            <a-select-option value="进阶档">进阶档</a-select-option>
            <a-select-option value="高端档">高端档</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>

      <div class="footer-buttons">
        <a-button @click="goBack">取消</a-button>
        <a-space class="ml-auto">
          <a-button type="primary" @click="submitForm">提交</a-button>
        </a-space>
      </div>
    </a-card>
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

const getCurrencySymbol = () => {
  return currencyConfig[currentCurrency.value].symbol
}

const isEdit = ref(false)

const formData = reactive({
  id: null,
  templateName: '',
  templateType: 'basic',
  premium: {
    hourly: 0,
    daily: 0,
    weekly: 0,
    monthly: 0,
  },
  coverageSummary: '',
  coverageDetails: [],
  insureRules: [],
  adaptTier: [],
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

const goBack = () => {
  router.push('/car-rental/insurance/template/list')
}

const submitForm = () => {
  if (!formData.templateName) {
    message.error('请输入模板名称')
    return
  }
  if (!formData.templateType) {
    message.error('请选择模板类型')
    return
  }
  if (formData.premium.hourly <= 0 && formData.premium.daily <= 0 && formData.premium.weekly <= 0 && formData.premium.monthly <= 0) {
    message.error('请至少设置一种保费')
    return
  }
  if (formData.coverageDetails.length === 0) {
    message.error('请至少添加一项保障范围')
    return
  }
  if (formData.insureRules.length === 0) {
    message.error('请至少添加一项投保规则')
    return
  }
  message.success(isEdit.value ? '编辑成功' : '新增成功')
  router.push('/car-rental/insurance/template/list')
}

onMounted(() => {
  const id = route.query.id
  if (id) {
    isEdit.value = true
    const mockData = {
      id: 1,
      templateName: '基础意外险模板',
      templateType: 'basic',
      premium: {
        hourly: 5.0,
        daily: 30.0,
        weekly: 180.0,
        monthly: 600.0,
      },
      coverageSummary: '基础车辆与人身保障',
      coverageDetails: [
        { name: '意外身故/伤残保障', amount: '10万', description: '因意外导致身故或伤残的，最高赔付10万元' },
        { name: '意外医疗费用报销', amount: '5000元', description: '因意外产生的医疗费用，最高报销5000元' },
      ],
      insureRules: [
        { type: 'age', content: '投保人年龄限制：18-60周岁' },
        { type: 'vehicle', content: '被保车辆需为已登记在册车辆' },
      ],
      adaptTier: ['A档', '入门档'],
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
</style>