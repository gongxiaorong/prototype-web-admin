# APP 管理中心 MVP 交付说明

> 适用范围：`src/views/app-center`（应用管理 + 版本管理）
> 状态：MVP（可演示、可交付，前端数据模拟）

---

## 一、MVP 已实现能力

### 1. 应用管理（`client/index.vue`）
- 应用增删改查、启用/禁用
- **树形结构**：父行为应用，展开显示安卓/iOS 平台子行
- 平台维度进入版本管理
- 应用删除保护：**有关联版本时隐藏删除按钮**，无版本数据时可删除

### 2. 版本管理（`VersionManageModal.vue` + `VersionModal.vue`）
- 按「客户端 + 平台」管理版本记录
- 版本字段：版本号、更新标题、更新日志、更新策略、下载地址（安卓）
- 平台差异化：安卓可上传 APK / 填写下载地址；iOS 走 App Store（无需下载配置）
- 多平台同时新增（应用父级"新增版本"入口，可多选平台）
- **版本号校验**：
  - **格式校验**：必须为点分数字（如 `3.4.2`，1-3 段）
  - **递增校验**：不能小于同端同平台已存在最大版本号（多平台模式下分别校验每个选中平台）

### 3. 更新提示策略（三态）
| 策略 | 说明 |
|------|------|
| 静默更新 | 后台自动下载安装，不打扰用户 |
| 建议更新 | 进入 APP 弹窗提示，用户可稍后再说 |
| 强制更新 | 弹窗不可关闭，不更新无法继续使用 |

### 4. 版本生命周期状态机
```
草稿(draft) → 发布 → 已发布(active) → [发布自动下线旧版本] → 已下线(offline)
```
- **草稿**：可编辑、发布、删除
- **已发布**：无操作（下线由新版本发布自动触发）
- **已下线**：不可再发布（符合市场合规）

### 5. 市场合规处理
- iOS 走 App Store 分发，不配置外部下载
- 已下线版本**禁止重新发布**（符合谷歌/苹果市场审核规范）
- 发布新版本时**自动下线**同端同平台其他已发布版本

### 6. 列表展示
- 版本列表按创建时间倒序
- 时间列：创建时间、更新时间、发布时间
- 更新策略/当前状态彩色标签
- 下载地址复制图标
- 筛选：版本号搜索 + 重置

---

## 二、数据模型（Pinia 内存模拟）

### appClient（应用）
```js
{
  id, clientCode, clientName, remark, sort, status,
  children: [{ platform: 1 }, { platform: 2 }]   // 1=安卓 2=iOS
}
```

### appVersion（版本，每条 = 客户端 + 平台 + 版本号）
```js
{
  id, clientId, platform, versionName,
  updateTitle, updateContent, updatePolicy,
  downloadUrl,            // 安卓有值，iOS 为空
  status,                  // draft/active/offline
  createTime, updateTime, publishTime
}
```

**版本号工具（`appVersion.js` 导出）**
- `compareVersions(a, b)`：语义化比较点分版本号，返回 1 / -1 / 0（避免字符串字典序错误，如 `3.10.0` > `3.9.0`）
- `maxVersionOf(clientId, platform, excludeId)`：查询某端已存在的最大版本号（供递增校验）

---

## 三、已知限制（MVP 范围外）

| 限制 | 说明 | 后续建议 |
|------|------|---------|
| 纯前端内存数据 | 数据存 Pinia，刷新即丢失 | 接入真实后端 API |
| 无级联删除 | 有关联版本的应用禁止删除，但不级联清理 | 后端外键约束或软删除 |
| 无权限/审计 | 未记录操作人与操作历史 | 接入用户体系 + 操作日志 |
| 文件上传为模拟 | 上传仅自动回填 URL，未真正上传 | 接入 OSS/对象存储 |
| 无灰度发布 | MVP 阶段砍掉 | 后续按需扩展 |
| check 接口未做完整版本比较 | `getEnabledByClientPlatform` 仅返回 active 版本，移动端需自行判断"是否有新版本" | 可让接口接收 `currentVersion`，用 `compareVersions` 返回是否有新版本 |

---

## 四、后续建议（进阶方向）

1. **接入真实后端**：把 store 内存操作替换为 API 请求，字段对齐数据库表 `app_client` / `app_version`
2. **级联与约束**：删除应用时的版本记录处理、同端同平台版本唯一性约束下沉到后端
3. **灰度发布**：在稳定后引入灰度（白名单/百分比/地域机型）
4. **权限审计**：记录发布/下线操作的操作人与时间

---

## 五、文件清单

| 文件 | 职责 |
|------|------|
| `src/stores/appClient.js` | 应用数据与启停逻辑 |
| `src/stores/appVersion.js` | 版本数据与生命周期逻辑 |
| `src/views/app-center/system/client/index.vue` | 应用管理列表（树形） |
| `src/views/app-center/system/client/components/ClientModal.vue` | 应用新增/编辑弹窗 |
| `src/views/app-center/system/client/components/VersionManageModal.vue` | 版本管理列表 |
| `src/views/app-center/system/version/components/VersionModal.vue` | 版本新增/编辑弹窗（含多平台） |
