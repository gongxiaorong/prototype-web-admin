<template>
  <a-config-provider :locale="zhCN">
    <router-view />
  </a-config-provider>
</template>

<script setup>
import { RouterView } from 'vue-router'
import zhCN from "ant-design-vue/es/locale/zh_CN";
</script>

<style scoped></style>
