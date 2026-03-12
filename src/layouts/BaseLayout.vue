<template>
  <pro-layout
    v-bind="layoutConf"
    v-model:openKeys="state.openKeys"
    v-model:collapsed="state.collapsed"
    v-model:selectedKeys="state.selectedKeys"
  >
    <RouterView />
  </pro-layout>
</template>

<script setup>
import { reactive } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { getMenuData, clearMenuItem } from '@ant-design-vue/pro-layout'

const router = useRouter()

const { menuData } = getMenuData(clearMenuItem(router.getRoutes()))

const state = reactive({
  collapsed: false,
  openKeys: ['/order-details'],
  selectedKeys: ['/order-details'],
})

const layoutConf = reactive({
  navTheme: 'dark',
  layout: 'side',
  contentWidth: 'Fluid',
  menuData,
  title: '支付管理系统',
})
</script>
