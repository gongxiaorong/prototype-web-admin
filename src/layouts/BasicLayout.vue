<template>
  <pro-layout
    v-bind="proConfig"
    v-model:collapsed="state.collapsed"
    v-model:selectedKeys="state.selectedKeys"
    v-model:openKeys="state.openKeys"
    :loading="loading"
    :menu-data="menuData"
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
import { reactive, ref, watch } from 'vue'
import { useRouter, RouterView } from 'vue-router'
import { getMenuData, clearMenuItem } from '@ant-design-vue/pro-layout'
import RightContent from './RightContent.vue'

const router = useRouter()
const { menuData } = getMenuData(clearMenuItem(router.getRoutes()))

const state = reactive({
  collapsed: false,
  openKeys: [],
  selectedKeys: [],
})
const loading = ref(false)
const proConfig = ref({
  title: '管理系统',
  layout: 'left',
  navTheme: 'dark',
  fixedHeader: true,
  fixSiderbar: true,
  splitMenus: true,
})

const currentUser = reactive({
  nickname: 'Admin',
  avatar: 'A',
})

watch(
  router.currentRoute,
  () => {
    const matched = router.currentRoute.value.matched.concat()
    state.selectedKeys = matched.filter((r) => r.name !== 'index').map((r) => r.path)
    state.openKeys = matched
      .filter((r) => r.path !== router.currentRoute.value.path)
      .map((r) => r.path)
  },
  {
    immediate: true,
  },
)
</script>
