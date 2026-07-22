<template>
  <a-config-provider :locale="currentLocale">
    <div>
      <router-view />
    </div>
  </a-config-provider>
</template>

<script setup>
import { computed } from 'vue'
import { RouterView } from 'vue-router'
import { useConfigStore } from './stores/config'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import zhTW from 'ant-design-vue/es/locale/zh_TW'
import enUS from 'ant-design-vue/es/locale/en_US'

const configStore = useConfigStore()

const localeMap = {
  'zh-CN': zhCN,
  'zh-TW': zhTW,
  'en-US': enUS,
}

const currentLocale = computed(() => {
  return localeMap[configStore.locale] || zhCN
})
</script>
