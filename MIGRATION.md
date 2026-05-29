# antdv-pro-layout 迁移文档

## 一、依赖变更

### 升级前

```json
{
  "@ant-design-vue/pro-layout": "^3.2.5",
  "@ant-design/icons-vue": "^6.1.0",
  "ant-design-vue": "^3.2.20"
}
```

### 升级后

```json
{
  "antdv-pro-layout": "^4.2.1",
  "@ant-design/icons-vue": "^7.0.0",
  "ant-design-vue": "^4.2.3"
}
```

> `@ant-design-vue/pro-layout` 已移除，替换为社区维护的 `antdv-pro-layout`。

---

## 二、CSS 导入变更

| 文件 | 旧路径 | 新路径 |
|------|--------|--------|
| main.js | `ant-design-vue/dist/antd.css` | `ant-design-vue/dist/reset.css` |
| main.js | `@ant-design-vue/pro-layout/dist/style.css` | `antdv-pro-layout/dist/style.css` |

---

## 三、插件注册变更

```diff
- import ProLayout from '@ant-design-vue/pro-layout'
+ import { ProLayout } from 'antdv-pro-layout'

  app.use(ProLayout)
```

> PageContainer 已注册但当前未在页面中使用。

---

## 四、Locale 导入路径变更

| 文件 | 旧路径 | 新路径 |
|------|--------|--------|
| App.vue | `ant-design-vue/es/locale/zh_CN` | `ant-design-vue/locale/zh_CN` |
| App.vue | `ant-design-vue/es/locale/zh_TW` | `ant-design-vue/locale/zh_TW` |
| App.vue | `ant-design-vue/es/locale/en_US` | `ant-design-vue/locale/en_US` |

---

## 五、BasicLayout.vue 变更

### 5.1 导入路径

```diff
- import { getMenuData, clearMenuItem } from '@ant-design-vue/pro-layout'
+ import { getMenuData, clearMenuItem } from 'antdv-pro-layout'
```

### 5.2 ProLayout 属性映射

| 旧属性 | 新属性 | 说明 |
|--------|--------|------|
| `layout: 'left'` | `layout: 'side'` | 侧边栏布局 |
| `navTheme: 'dark'` | `theme: 'light'` + `menuTheme: 'dark'` | 主题拆分为布局主题和菜单主题 |

### 5.3 当前完整 proConfig

```js
const proConfig = ref({
  title: '管理系统',
  logo: 'https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg',
  layout: 'side',
  theme: 'light',
  menuTheme: 'dark',
  fixedHeader: true,
  fixSiderbar: true,
  splitMenus: true,
})
```

### 5.4 插槽变更

| 旧插槽 | 新插槽 | 说明 |
|--------|--------|------|
| `#rightContentRender` | `#headerContentRightRender` | 右上角用户区域 |
| 无 | `#menuHeaderRender` | 自定义侧边栏头部（Logo + 标题） |
| 无 | `#breadcrumbRender` | 面包屑导航 |

### 5.5 当前 menuHeaderRender 实现

```vue
<template #menuHeaderRender="{ collapsed }">
  <div style="height: 64px; padding-left: 16px; display: flex; align-items: center; gap: 8px">
    <img
      src="https://gw.alipayobjects.com/zos/rmsportal/KDpgvguMpGfqaHPjicRK.svg"
      alt="logo"
      style="width: 28px; height: 28px"
    />
    <h1
      v-if="!collapsed"
      style="font-size: 20px; font-weight: 600; color: #ffffff; white-space: nowrap"
    >
      管理系统
    </h1>
  </div>
</template>
```

---

## 六、ant-design-vue 4.x Breaking Changes

### 6.1 Modal 组件

所有 `a-modal` 组件的可见性控制属性变更：

```diff
- <a-modal :visible="visible" @ok="handleOk">
+ <a-modal :open="visible" @ok="handleOk">

- <DetailModal v-model:visible="detailVisible" />
+ <DetailModal v-model:open="detailVisible" />
```

涉及文件（共 36 个）：

- 所有 Modal 组件文件中的 `:visible` → `:open`
- 所有父组件中的 `v-model:visible` → `v-model:open`

### 6.2 样式文件

```diff
- import 'ant-design-vue/dist/antd.css'
+ import 'ant-design-vue/dist/reset.css'
```

> `reset.css` 是 ant-design-vue 4.x 的新样式入口，体积更小，仅包含 CSS Reset。

---

## 七、未使用但已注册的能力

| 能力 | 状态 | 说明 |
|------|------|------|
| `PageContainer` 组件 | 已注册未使用 | main.js 中已注册，页面可直接使用 |
| `GlobalFooter` 组件 | 未导入 | 需要时从 `antdv-pro-layout` 导入 |
| `#menuFooterRender` 插槽 | 未使用 | 可用于菜单底部版本号等信息 |

---

## 八、参考链接

- [antdv-pro-layout 文档](https://www.npmjs.com/package/antdv-pro-layout)
- [ant-design-vue 4.x 迁移指南](https://www.antdv.com/docs/vue/migration-v4-cn)
- [PageHeader API](https://www.antdv.com/components/page-header-cn#api)
- [Affix API](https://www.antdv.com/components/affix-cn#api)
