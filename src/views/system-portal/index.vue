<template>
  <div class="system-portal">
    <div class="portal-header">
      <h1 class="portal-title">系统门户</h1>
      <p class="portal-subtitle">请选择要进入的业务系统</p>
    </div>
    <div class="portal-grid">
      <a-card
        v-for="item in systems"
        :key="item.key"
        class="portal-card"
        hoverable
        @click="handleEnter(item)"
      >
        <div class="portal-card-body">
          <component :is="iconMap[item.icon]" class="portal-card-icon" />
          <div class="portal-card-meta">
            <div class="portal-card-title">{{ item.title }}</div>
            <div class="portal-card-desc">{{ item.description }}</div>
          </div>
        </div>
      </a-card>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  CreditCardOutlined,
  ThunderboltOutlined,
  CarOutlined,
  HistoryOutlined,
  AppstoreOutlined,
} from '@ant-design/icons-vue'
import systems from '@/config/systems'

const router = useRouter()

const iconMap = {
  CreditCardOutlined,
  ThunderboltOutlined,
  CarOutlined,
  HistoryOutlined,
  AppstoreOutlined,
}

const handleEnter = (item) => {
  router.push(item.path)
}
</script>

<style scoped>
.system-portal {
  min-height: 100vh;
  padding: 48px 64px;
  background: #f0f2f5;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.portal-header {
  margin-bottom: 32px;
  text-align: center;
}

.portal-title {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.portal-subtitle {
  margin: 8px 0 0;
  font-size: 14px;
  color: rgba(0, 0, 0, 0.45);
}

.portal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  max-width: 1200px;
  width: 100%;
}

.portal-card-body {
  display: flex;
  align-items: center;
  gap: 16px;
}

.portal-card-icon {
  font-size: 36px;
  color: #1890ff;
}

.portal-card-meta {
  flex: 1;
}

.portal-card-title {
  font-size: 16px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.85);
}

.portal-card-desc {
  margin-top: 4px;
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);
  line-height: 1.5;
}
</style>
