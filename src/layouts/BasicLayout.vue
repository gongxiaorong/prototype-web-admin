<template>
  <pro-layout
    v-bind="layoutConf"
    v-model:openKeys="state.openKeys"
    v-model:collapsed="state.collapsed"
    v-model:selectedKeys="state.selectedKeys"
    disable-content-margin
    style="min-height: 100vh"
    iconfont-url="//at.alicdn.com/t/font_2804900_2sp8hxw3ln8.js"
  >
    <template #rightContentRender>
      <RightContent :current-user="currentUser" />
    </template>
    <RouterView v-slot="{ Component, route }">
      <transition name="slide-left" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </RouterView>
  </pro-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterView } from 'vue-router'
import { getMenuData, clearMenuItem } from '@ant-design-vue/pro-layout'
import RightContent from './RightContent.vue'

const router = useRouter()
const { menuData } = getMenuData(clearMenuItem(router.getRoutes()))

const layoutConf = ref({
  title: '支付管理系统',
  layout: 'side',
  navTheme: 'dark',
  contentWidth: 'Fluid',
  menuData,
})

const state = ref({
  collapsed: false,
  openKeys: [],
  selectedKeys: [],
})

const currentUser = ref({
  nickname: 'Admin',
  avatar: 'A',
})
</script>

<style lang="less"></style>
