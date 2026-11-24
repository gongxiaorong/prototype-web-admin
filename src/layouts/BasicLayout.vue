<template>
  <!-- pro-layout 是 inheritAttrs: false，class 不会透传到 DOM，故用外层 div 承载平台标识类 -->
  <div :class="isPlatformTop ? 'platform-top-nav' : ''">
    <pro-layout
      v-bind="proConfig"
      v-model:collapsed="state.collapsed"
      v-model:selectedKeys="state.selectedKeys"
      v-model:openKeys="state.openKeys"
      :loading="loading"
      :menu-data="layoutMenuData"
      style="min-height: 100vh"
      iconfont-url="//at.alicdn.com/t/font_2804900_2sp8hxw3ln8.js"
    >
    <template #menuHeaderRender="{ collapsed }">
      <div v-if="!collapsed" class="logo-row">
        <img
          src="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
          alt="logo"
          style="width: 28px; height: 28px"
        />
        <h1 class="logo-title">管理系统</h1>
      </div>
    </template>
    <template #headerContentRightRender>
      <RightContent
        :current-user="currentUser"
        :systems="systems"
        :current-system-title="currentSystemTitle"
        @switch-system="handleSystemSwitch"
      />
    </template>
    <RouterView v-slot="{ Component, route }">
      <transition name="slide-left" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </RouterView>
    <template #breadcrumbRender="{ route, params, routes }">
      <span v-if="routes.indexOf(route) === routes.length - 1">
        {{ route.breadcrumbName }}
      </span>
      <RouterLink v-else :to="{ path: route.path, params }">
        {{ route.breadcrumbName }}
      </RouterLink>
    </template>
    </pro-layout>
  </div>
</template>

<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { useRouter, RouterView } from 'vue-router'
import { getMenuData, clearMenuItem } from 'antdv-pro-layout'
import RightContent from './RightContent.vue'
import systems from '@/config/systems'

const router = useRouter()

// 业务系统都挂在 /system 壳路由下，而 getMenuData 只取 path==='/' 的 children 作为菜单树，
// 且 clearMenuItem 会因 /system 无 name 直接丢弃该节点（连同其全部子菜单）。
// 因此这里手动抽出 /system 的 children，套一层虚拟根再交给 getMenuData 生成菜单。
const rootRoutes = router.getRoutes()
const systemShell = rootRoutes.find((r) => r.path === '/system')
// 虚拟根需带 name，否则会被 clearMenuItem 整体过滤丢弃（导致菜单树为空）
const virtualRoot = [
  { path: '/', name: 'root', children: systemShell?.children || [] },
]
const allMenuData = getMenuData(clearMenuItem(virtualRoot)).menuData

const currentTopPath = computed(
  () => '/' + (router.currentRoute.value.path.split('/')[1] || ''),
)

const findMenuNode = (list, path) => {
  for (const node of list) {
    if (node.path === path) return node
    if (node.children?.length) {
      const found = findMenuNode(node.children, path)
      if (found) return found
    }
  }
  return null
}

// 侧边栏只展示当前系统下的子菜单，不再平铺全部系统
const filteredMenuData = computed(() => {
  const node = findMenuNode(allMenuData, currentTopPath.value)
  return node?.children || allMenuData
})

// 管理平台：顶部一级导航（首页/运营中心/…/系统管理），选中项的子菜单显示在左侧
const PLATFORM_TOP = '/car-rental-platform'
const isPlatformTop = computed(() => currentTopPath.value === PLATFORM_TOP)
const platformMenuData = computed(() => {
  const node = findMenuNode(allMenuData, PLATFORM_TOP)
  return node?.children || []
})
const layoutMenuData = computed(() =>
  isPlatformTop.value ? platformMenuData.value : filteredMenuData.value,
)

const currentSystemTitle = computed(
  () => systems.find((s) => s.path === currentTopPath.value)?.title || '系统切换',
)

const handleSystemSwitch = (path) => {
  if (path === currentTopPath.value) return
  router.push(path)
}

const state = reactive({
  collapsed: false,
  openKeys: [],
  selectedKeys: [],
})
const loading = ref(false)
const proConfig = computed(() => ({
  title: '管理系统',
  logo: 'https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg',
  // 管理平台为「顶部一级导航 + 左侧二级菜单」，其余系统保持侧边栏
  layout: isPlatformTop.value ? 'mix' : 'side',
  theme: isPlatformTop.value ? 'dark' : 'light',
  menuTheme: 'dark',
  fixedHeader: true,
  fixSiderbar: true,
  splitMenus: isPlatformTop.value,
  // 顶栏高度：库默认 48px 偏矮，管理平台用 64px（库会自动联动侧边栏偏移）
  headerHeight: isPlatformTop.value ? 64 : 48,
}))

const currentUser = reactive({
  nickname: 'Admin',
  avatar: 'A',
})

watch(
  router.currentRoute,
  () => {
    const matched = router.currentRoute.value.matched.concat()
    // 过滤无 name 的壳路由（如 /system），避免其 path 抢占 selectedKeys[0]
    let keys = matched.filter((r) => r.name && r.name !== 'index').map((r) => r.path)
    // 管理平台 mix 布局下，splitMenus 以 selectedKeys[0] 定位一级菜单，
    // 需剔除系统根路径，保证首个 key 是当前一级模块路径
    if (isPlatformTop.value) {
      keys = keys.filter((k) => k !== PLATFORM_TOP)
    }
    state.selectedKeys = keys
    state.openKeys = matched
      .filter((r) => r.path !== router.currentRoute.value.path)
      .map((r) => r.path)
  },
  {
    immediate: true,
  },
)
</script>

<style scoped>
.logo-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 12px 16px 12px;
}

.logo-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  white-space: nowrap;
}

/* 管理平台顶栏（64px）：logo 区与左侧菜单栏等宽，菜单从侧栏右边缘开始 */
:global(.platform-top-nav .ant-pro-top-nav-header-main) {
  height: 100%;
  padding-left: 0;
}
:global(.platform-top-nav .ant-pro-top-nav-header-main-left) {
  flex: 0 0 200px;
  width: 200px;
  height: 100%;
}
:global(.platform-top-nav .ant-pro-top-nav-header-logo) {
  height: 100%;
  padding-left: 16px;
  overflow: visible;
}
/* 清掉 logo-row 的固定高度与内边距，让它与 64px 顶栏等高居中 */
:global(.platform-top-nav .ant-pro-top-nav-header-logo .logo-row) {
  height: 64px;
  padding: 0;
  line-height: 1;
}
:global(.platform-top-nav .ant-pro-top-nav-header-main-menu) {
  margin-left: 0;
}
:global(.platform-top-nav .ant-pro-top-nav-header-main-menu .ant-menu-horizontal) {
  line-height: 64px;
  border-bottom: none;
}
:global(.platform-top-nav .ant-pro-top-nav-header-main-menu .ant-menu-horizontal > .ant-menu-item),
:global(.platform-top-nav .ant-pro-top-nav-header-main-menu .ant-menu-horizontal > .ant-menu-submenu) {
  height: 64px;
  line-height: 64px;
}
</style>
