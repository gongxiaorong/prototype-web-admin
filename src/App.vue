<template>
  <a-config-provider :locale="zhCN">
    <div>
      <router-view />
    </div>
  </a-config-provider>
</template>

<script setup>
import { RouterView } from 'vue-router'
import zhCN from "ant-design-vue/es/locale/zh_CN";
</script>

<style scoped></style>
