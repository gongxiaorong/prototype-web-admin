# 项目规范（AI 必读）

> 本文件为 AI 编码助手的工作规范，修改代码时必须遵守以下约定。

---

## 一、列表页规范

### 1.1 页面结构

- 页面根容器：`<div class="page-list p-5">`
- 搜索区域：`<a-card class="mb-4">` 包裹 `<a-form>`，**不设置** `layout` 属性（默认垂直布局）
- 搜索字段：使用 `<a-row :gutter="16">` + `<a-col :span="6">` 栅格布局
- 操作按钮：单独一行 `<a-row justify="end">`，内嵌 `<a-space>` 放置按钮（搜索 / 重置）
- 表格区域：`<a-card title="列表标题">` 包裹 `<a-table>`

```html
<!-- 标准结构示例 -->
<div class="page-list p-5">
  <a-card class="mb-4">
    <a-form>
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item label="字段名">
            <a-input placeholder="请输入" />
          </a-form-item>
        </a-col>
        <!-- 更多字段... -->
      </a-row>
      <a-row justify="end">
        <a-col>
          <a-space>
            <a-button type="primary">搜索</a-button>
            <a-button>重置</a-button>
          </a-space>
        </a-col>
      </a-row>
    </a-form>
  </a-card>

  <a-card title="列表标题">
    <a-table
      :columns="columns"
      :data-source="dataList"
      :loading="loading"
      :pagination="pagination"
    />
  </a-card>
</div>
```

### 1.2 数据请求

- 列表数据请求封装在页面 `<script setup>` 内的 `fetchData` 函数
- 查询参数使用 `reactive` 管理（`queryParams`）
- 分页状态使用 `ref` 管理（`pagination`）
- 切换分页/筛选时调用 `fetchData`

```js
// 标准 script setup 结构
import { ref, reactive } from 'vue'

const queryParams = reactive({
  // 搜索字段...
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
  position: ['bottomCenter'],
  showQuickJumper: true,
  showSizeChanger: true,
  pageSizeOptions: ['10', '20', '50', '100'],
  showTotal: (total) => `共 ${total} 条`,
})

const loading = ref(false)
const dataList = ref([])

const fetchData = async () => {
  loading.value = true
  try {
    // 请求逻辑...
  } finally {
    loading.value = false
  }
}
```

### 1.3 表格规范

- `a-table` **不设置** `bordered` 属性
- `a-table` **不设置** `row-key` 属性
- 操作列固定在右侧（`fixed: 'right'`）
- 常见操作：查看、编辑、删除（需二次确认）
- 删除操作必须使用 `a-popconfirm` 二次确认

### 1.4 状态展示

- 状态类字段使用 `a-tag` 配合颜色映射
- 状态颜色映射统一维护在 `src/utils/utils.js`

---

## 二、详情弹窗规范

### 2.1 组件选择

- 详情/编辑弹窗统一使用 `a-modal`
- 可见性控制使用 `v-model:open`（ant-design-vue 4.x 规范，禁止用 `v-model:visible`）

### 2.2 弹窗尺寸

- 查看详情：宽度 720px（`width: 720` 或 `style="width: 720px"`）
- 编辑表单：宽度 600px
- 复杂表单/多列布局：宽度 900px+

### 2.3 详情内容布局

- 详情内容使用 `<a-space direction="vertical">` 垂直排列多个信息区块
- 每个区块使用 `<a-descriptions title="区块标题">` 描述信息
- `a-descriptions` **不设置** `bordered` 属性
- 查看详情时表单项使用纯文本展示（`{{ orderDetail?.fieldName }}`）
- 可空字段使用 `|| '-'` 提供回退显示

```html
<!-- 详情弹窗标准结构 -->
<a-modal
  :open="modelValue"
  title="订单详情"
  width="720px"
  :footer="null"
  @cancel="handleCancel"
>
  <a-space direction="vertical">
    <a-descriptions title="基本信息">
      <a-descriptions-item label="订单号">{{ orderDetail?.orderNo }}</a-descriptions-item>
      <a-descriptions-item label="状态">
        <a-tag :color="getStatusColor(orderDetail?.status)">
          {{ getStatusText(orderDetail?.status) }}
        </a-tag>
      </a-descriptions-item>
      <a-descriptions-item label="创建时间">{{ orderDetail?.createTime }}</a-descriptions-item>
    </a-descriptions>
    <a-descriptions title="其他信息">
      <!-- 更多字段... -->
    </a-descriptions>
  </a-space>
</a-modal>
```

### 2.4 编辑表单布局

- 表单使用 `a-form` + `labelCol`/`wrapperCol` 布局
- 提交前必须进行表单校验（`form.validate()`）

### 2.5 弹窗行为

- 关闭弹窗前若有未保存内容，需提示用户（`a-modal` 的 `closable` + 自定义确认逻辑）
- 弹窗内提交成功后自动关闭并刷新父列表
- 弹窗销毁时清理表单数据（`resetFields`）

---

## 三、新增页面目录规范

```
views/{模块}/{功能}/
├── list/
│   └── index.vue          # 列表页
├── detail/
│   └── index.vue          # 详情弹窗（或独立详情页）
└── components/            # 页面私有组件（可选）
```

---

## 四、验证分档

> 判定以「**能否用静态构建 / 代码断言证明结果正确**」为准：能证明 → ②；必须看实际渲染效果（布局 / 层级 / 滚动 / 动画）→ ①。

| 档 | 触发条件 | 要求 |
| --- | --- | --- |
| ① 渲染 / 流程 | **只在两种情况下用**：<br>a) 新增或重写页面、弹窗、交互流程、状态机；<br>b) 改动涉及布局、层级（z-index / 遮罩）、滚动、动画、自适应，静态断言无法判定结果 | `npm run lint` + `npm run build` + **必须启动 `npm run dev` 实机操作并截图确认** |
| ② 可静态判定 | 模板节点增删 / 层级微调（不影响布局）、`v-if` / `v-for` 条件调整、组件等价替换、筛选与数据过滤变更，以及全部纯值类改动（文案、颜色 / 字号 / 间距 / 尺寸、图标名、**枚举或选项顺序**、常量值、删除纯展示节点） | `npm run lint` + `npm run build`，不启浏览器 |
| ③ 用户指定免验 | 用户明确说「不用验 / 只看代码」 | 仅静态检查 + `npm run lint` |

- 补充：同一控件第 2 次及以后的微调默认 ②；取不准时按 ② 处理，并在汇报里写明依据。
- 涉及表格列宽、弹窗尺寸等纯值改动仍属 ②；只要可能引起换行 / 溢出 / 遮挡等可见变化，按 ① 处理。
- 临时脚本、本地 dev 服务一律用完关闭清理，不留未提交的散落文件。

### 汇报格式

改了哪些文件 / 解决什么问题 / 采用什么方案与取舍 / 执行了哪些验证及结果（含验证档位）/ 未解决项与风险。

---

## 五、待补充

> 在此处追加更多规范条目...
