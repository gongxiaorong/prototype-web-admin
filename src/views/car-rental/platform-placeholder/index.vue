// 平台端占位页：菜单结构先落地，页面待产品定义后替换
<template>
  <div class="page-list p-5">
    <a-card :title="route.meta.title">
      <a-empty description="页面规划中" />
    </a-card>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>
