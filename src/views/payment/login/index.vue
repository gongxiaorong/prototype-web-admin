<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <div class="login-header">
        <div class="logo">
          <a-icon type="ant-design" style="font-size: 32px; color: #1890ff" />
        </div>
        <div class="title">
          <h1>支付管理平台</h1>
        </div>
      </div>

      <a-form :model="loginForm" @submit.prevent="handleSubmit">
        <!-- 登录方式切换 -->
        <div class="login-tabs">
          <a-tabs v-model:activeKey="loginType" @change="handleLoginTypeChange">
            <a-tab-pane key="password" tab="密码登录" />
            <a-tab-pane key="sms" tab="验证码登录" />
          </a-tabs>
        </div>

        <!-- 登录方式选择 -->
        <a-form-item>
          <a-select v-model:value="accountType" placeholder="请选择登录方式">
            <a-select-option v-if="loginType === 'password'" value="username">账号</a-select-option>
            <a-select-option value="phone">手机号</a-select-option>
            <a-select-option value="email">邮箱</a-select-option>
          </a-select>
        </a-form-item>

        <!-- 账号输入 -->
        <a-form-item
          :validate-status="formState.accountError ? 'error' : ''"
          :help="formState.accountError"
        >
          <a-input-group compact v-if="accountType === 'phone'">
            <a-select value="+86" style="width: 30%">
              <a-select-option value="+86">+86</a-select-option>
              <a-select-option value="+85">+85</a-select-option>
              <a-select-option value="+84">+84</a-select-option>
              <a-select-option value="+83">+83</a-select-option>
              <a-select-option value="+82">+82</a-select-option>
              <a-select-option value="+81">+81</a-select-option>
            </a-select>
            <a-input style="width: 70%" :placeholder="getAccountPlaceholder()" />
          </a-input-group>
          <a-input
            v-else
            v-model:value="loginForm.account"
            :placeholder="getAccountPlaceholder()"
            prefix-icon="user"
            @blur="validateAccount"
          />
        </a-form-item>

        <!-- 密码输入（密码登录时显示） -->
        <a-form-item
          v-if="loginType === 'password'"
          :validate-status="formState.passwordError ? 'error' : ''"
          :help="formState.passwordError"
        >
          <a-input-password
            v-model:value="loginForm.password"
            placeholder="请输入密码"
            prefix-icon="lock"
            @blur="validatePassword"
          />
        </a-form-item>

        <!-- 验证码输入（验证码登录时显示） -->
        <a-form-item
          v-if="loginType === 'sms'"
          :validate-status="formState.smsCodeError ? 'error' : ''"
          :help="formState.smsCodeError"
        >
          <a-input
            v-model:value="loginForm.smsCode"
            placeholder="请输入验证码"
            prefix-icon="code"
            @blur="validateSmsCode"
          >
            <template #addonAfter>
              <a-button :disabled="countdown > 0" @click="sendSmsCode">
                {{ countdown > 0 ? `${countdown}s后重发` : '获取验证码' }}
              </a-button>
            </template>
          </a-input>
        </a-form-item>

        <!-- 记住我和忘记密码 -->
        <div class="login-options">
          <a-checkbox v-model:checked="loginForm.remember">记住登录状态</a-checkbox>
          <a href="#" v-if="loginType === 'password'" class="forgot-password">忘记密码</a>
        </div>

        <!-- 登录按钮 -->
        <a-form-item>
          <a-button type="primary" html-type="submit" class="login-button" :loading="loading">
            登录
          </a-button>
        </a-form-item>
      </a-form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { message } from 'ant-design-vue'

// 登录类型：password - 密码登录，sms - 验证码登录
const loginType = ref('password')

// 账号类型：phone - 国际手机号，email - 邮箱，username - 账号
const accountType = ref('phone')

// 登录表单
const loginForm = reactive({
  account: '',
  password: '',
  smsCode: '',
  remember: false,
})

// 表单状态
const formState = reactive({
  accountError: '',
  passwordError: '',
  smsCodeError: '',
})

// 加载状态
const loading = ref(false)

// 验证码倒计时
const countdown = ref(0)

// 获取账号输入框占位符
const getAccountPlaceholder = () => {
  if (loginType.value === 'password') {
    switch (accountType.value) {
      case 'phone':
        return '请输入手机号'
      case 'email':
        return '请输入邮箱'
      case 'username':
        return '请输入账号'
      default:
        return '请输入账号'
    }
  } else {
    // 验证码登录时，根据输入内容自动判断是手机号还是邮箱
    return '请输入邮箱'
  }
}

// 处理登录类型切换
const handleLoginTypeChange = () => {
  // 重置表单
  loginForm.account = ''
  loginForm.password = ''
  loginForm.smsCode = ''
  // 重置错误信息
  formState.accountError = ''
  formState.passwordError = ''
  formState.smsCodeError = ''
}

// 验证账号
const validateAccount = () => {
  if (!loginForm.account) {
    formState.accountError = '请输入账号'
    return false
  }

  if (loginType.value === 'password') {
    switch (accountType.value) {
      case 'phone':
        // 国际手机号验证
        if (!/^\+?[0-9]{8,15}$/.test(loginForm.account)) {
          formState.accountError = '请输入有效的国际手机号'
          return false
        }
        break
      case 'email':
        // 邮箱验证
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.account)) {
          formState.accountError = '请输入有效的邮箱地址'
          return false
        }
        break
      case 'username':
        // 账号验证
        if (loginForm.account.length < 3 || loginForm.account.length > 20) {
          formState.accountError = '账号长度应在3-20个字符之间'
          return false
        }
        break
    }
  } else {
    // 验证码登录时，验证手机号或邮箱
    if (/^\+?[0-9]{8,15}$/.test(loginForm.account)) {
      // 是手机号
    } else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginForm.account)) {
      // 是邮箱
    } else {
      formState.accountError = '请输入有效的手机号或邮箱'
      return false
    }
  }

  formState.accountError = ''
  return true
}

// 验证密码
const validatePassword = () => {
  if (!loginForm.password) {
    formState.passwordError = '请输入密码'
    return false
  }

  if (loginForm.password.length < 6 || loginForm.password.length > 20) {
    formState.passwordError = '密码长度应在6-20个字符之间'
    return false
  }

  formState.passwordError = ''
  return true
}

// 验证验证码
const validateSmsCode = () => {
  if (!loginForm.smsCode) {
    formState.smsCodeError = '请输入验证码'
    return false
  }

  if (!/^[0-9]{6}$/.test(loginForm.smsCode)) {
    formState.smsCodeError = '请输入6位数字验证码'
    return false
  }

  formState.smsCodeError = ''
  return true
}

// 发送验证码
const sendSmsCode = () => {
  if (!validateAccount()) {
    return
  }

  // 模拟发送验证码
  message.success('验证码已发送')

  // 开始倒计时
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 处理登录提交
const handleSubmit = () => {
  // 验证表单
  let isValid = true

  if (!validateAccount()) {
    isValid = false
  }

  if (loginType.value === 'password' && !validatePassword()) {
    isValid = false
  }

  if (loginType.value === 'sms' && !validateSmsCode()) {
    isValid = false
  }

  if (!isValid) {
    return
  }

  // 模拟登录
  loading.value = true
  setTimeout(() => {
    loading.value = false
    message.success('登录成功')
    // 跳转到首页
    window.location.href = '/'
  }, 1000)
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f0f2f5;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    radial-gradient(circle at 10% 20%, rgba(24, 144, 255, 0.1) 0%, transparent 20%),
    radial-gradient(circle at 90% 30%, rgba(24, 144, 255, 0.1) 0%, transparent 25%),
    radial-gradient(circle at 30% 80%, rgba(24, 144, 255, 0.1) 0%, transparent 20%),
    radial-gradient(circle at 70% 60%, rgba(24, 144, 255, 0.1) 0%, transparent 15%);
  z-index: 0;
}

.login-form-wrapper {
  width: 400px;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  margin-bottom: 16px;
}

.title h1 {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}

.title p {
  font-size: 14px;
  color: #999;
}

.login-tabs {
  margin-bottom: 24px;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 14px;
}

.forgot-password {
  color: #1890ff;
}

.other-login {
  margin-top: 24px;
  text-align: center;
}

.divider {
  position: relative;
  margin-bottom: 20px;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background-color: #e8e8e8;
  z-index: 0;
}

.divider span {
  position: relative;
  background-color: #fff;
  padding: 0 16px;
  font-size: 14px;
  color: #999;
  z-index: 1;
}

.login-icons {
  justify-content: center;
}

.login-footer {
  margin-top: 30px;
  text-align: center;
  font-size: 12px;
  color: #999;
}

.login-footer a {
  color: #999;
  margin: 0 8px;
}

.login-footer a:hover {
  color: #1890ff;
}

.separator {
  margin: 0 8px;
  color: #e8e8e8;
}

.copyright {
  margin-top: 12px;
}

.login-button {
  width: 100%;
  height: 40px;
  font-size: 16px;
}

:deep(.ant-form-item) {
  margin-bottom: 16px;
}
</style>
