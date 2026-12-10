# 菜鸟驿站（模仿与制作）

> 《高级网页设计 I》三级项目 · 路径 A（真实后端 + 真实数据库）
> 作者：万逸泽　学号：24001010412　班级：24004　完成时间：2026-12-07

一个仿照"菜鸟驿站"官网风格制作的**社区快递驿站服务平台**。整体视觉沿用菜鸟驿站的深藏青导航 + 蓝色公告条 + 深蓝首屏 + 亮绿点缀 + 白底线性图标卡片风格（相似度约 70%），并在此基础上加入了属于自己的设计：首页运单号/手机号查件条、Canvas 粒子背景、AI 驿站客服、寄件运费估算、包裹收藏、取件流程引导等。

前端全部使用**原生 HTML5 + CSS3 + ES6+**，不引入任何框架或 UI 库；后端使用 **Node.js + Express + SQLite**，通过 RESTful 接口提供 JSON 数据；AI 客服由后端调用大模型（OpenAI 兼容接口），密钥只保存在后端。

---

## 一、项目概况

| 项目 | 说明 |
| --- | --- |
| 项目名称 | 菜鸟驿站（模仿与制作） |
| 选题来源 | 模仿菜鸟驿站官网（https://www.cainiao.com/）并加入原创功能 |
| 所选端 | PC 端 |
| 前台页面 | 10 个（首页、包裹列表、包裹详情、搜索结果、我要寄件、AI 客服、关于驿站、登录、注册、个人中心） |
| 后台页面 | 6 个（登录、仪表盘、包裹管理、快递公司管理、用户管理、评价管理） |
| 后端实体 | 5 张表：用户、快递公司、包裹、评价、收藏 |
| 接口数量 | 27 个（列表 / 详情 / 搜索 / 查件 / 寄件 / 登录注册 / 评价 / 收藏 / 后台 CRUD / 仪表盘 / 大模型），接口自测 25 项 |
| 大模型调用 | AI 驿站客服（后端代理调用，密钥不下发前端） |

### 功能一览

- **首页**：轮播图、Canvas 粒子背景、运单号/手机号查件、驿站服务卡片、合作快递公司（实时在库数量）、最新入库包裹、取件流程、用户评价、数据面板数字滚动。
- **包裹列表页**：Tab 选项卡切换分类、关键词搜索、状态筛选、分页。
- **包裹详情页**：通过 URL 传参 `detail.html?id=3` 按 id 加载；展示取件码、货架号、物流时间轴、评价列表与提交、相关推荐、收藏与复制取件码。
- **搜索结果页**：关键词搜索 + 本地存储的搜索历史（可点击回填、可清空）。
- **我要寄件**：选择快递公司、填写收件信息、运费估算、下单后写入数据库并生成运单号与取件码。
- **AI 客服**：把驿站实时数据与当前登录用户的包裹信息注入提示词，由后端调用大模型回答。
- **个人中心**：我的包裹（按状态切换）、我的收藏、个人资料、修改密码。
- **后台管理**：4 个实体的增删改查 + 搜索 + 分页，未登录拦截；仪表盘 4 个 ECharts 图表，数据全部来自统计接口。

---

## 二、技术架构

```text
浏览器（原生 HTML/CSS/JS）
   │  fetch（JSON，统一响应 {code,message,data}）
   ▼
Node.js + Express（backend/server.js）
   ├── 路由层 routes/*.js        参数校验 + SQL + 统一响应
   ├── 中间件 middleware/wanAuth.js   JWT 鉴权（401 / 403）
   ├── 数据层 db/index.js        better-sqlite3 连接
   └── 大模型 wanLlmRoutes.js    读取 .env 密钥，fetch 调用 OpenAI 兼容接口
   ▼
SQLite 数据库（backend/db/wan-station.db，5 张 wan_ 前缀表）
```

| 层次 | 技术 | 说明 |
| --- | --- | --- |
| 前端结构 | HTML5 | 语义化标签，每个页面含页头 / 主体 / 页脚，head 中设置 viewport |
| 前端样式 | CSS3（Flex + Grid） | 单一外部样式 `css/wanyize.css`，CSS 变量管理配色 |
| 前端脚本 | 原生 JavaScript（ES6+） | 公共能力挂在 `window.wan`，各页面脚本用 IIFE 封装 |
| 图标 | Remix Icon v4.2.0（本地字体） | `fonts/remixicon.*`，Apache-2.0 许可，无 CDN |
| 图表 | ECharts 5.5.1（本地） | `js/vendor/echarts.min.js` |
| 后端 | Node.js 22 + Express 4 | RESTful 接口 + 统一响应 |
| 数据库 | SQLite（better-sqlite3） | 5 张表，字段统一 `wan_` 前缀 |
| 鉴权 | JWT（jsonwebtoken）+ bcryptjs | 密码加密存储，token 保存在 localStorage |
| 大模型 | OpenAI 兼容接口（deepseek-chat） | 密钥只在 `backend/.env` |

---

## 三、本地运行步骤

### 1. 环境要求

- Node.js ≥ 18（开发环境：v22.23.2）
- npm ≥ 9（开发环境：10.9.8）
- 浏览器：Chrome / Edge / Firefox

### 2. 一键启动（推荐）

双击项目根目录下的 `start.bat` 即可：脚本会自动检测 Node.js、首次运行自动安装依赖、启动服务并打开浏览器。

```text
start.bat  →  http://localhost:3000/
```

> 端口 3000 被占用时脚本会给出提示，可在 `backend/.env` 中把 `WAN_PORT` 改成其他端口。

### 3. 安装依赖（手动方式）

```bash
cd backend
npm install
```

### 4. 配置环境变量（可选）

**不配置也能正常运行**：端口默认 3000，JWT 密钥有内置默认值，只有 AI 客服需要真实密钥。

如需修改，复制 `backend/.env.example` 为 `backend/.env`，按需修改：

```ini
WAN_PORT=3000
WAN_JWT_SECRET=wan-station-24001010412-secret
WAN_JWT_EXPIRES=7d

# 大模型（OpenAI 兼容接口），不填则 AI 客服提示"未配置"
WAN_LLM_BASE_URL=https://api.deepseek.com/v1
WAN_LLM_API_KEY=在这里填写你的_API_KEY
WAN_LLM_MODEL=deepseek-chat
```

> `.env` 含密钥，**不要提交到 Git，也不要放进源码包**。

### 5. 初始化数据库（可选）

源码包已自带数据库文件 `backend/db/wan-station.db`（5 张表、90 条数据），**直接启动即可，无需初始化**。

只有想恢复初始数据时才需要执行（会先删除旧表再重建）：

```bash
cd backend
npm run seed
```

输出示例：

```text
种子数据写入完成：
  wan_user: 11 条
  wan_company: 8 条
  wan_parcel: 48 条
  wan_comment: 16 条
  wan_favorite: 7 条
```

### 6. 启动服务（手动方式）

```bash
cd backend
npm start
```

启动后访问：

| 入口 | 地址 |
| --- | --- |
| 前台首页 | http://localhost:3000/ |
| 后台管理 | http://localhost:3000/admin/login.html |
| 健康检查 | http://localhost:3000/api/health |

### 7. 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员（可进后台） | `wan_admin` | `123456` |
| 普通用户 | `wanyize` | `123456` |

### 8. 接口自测（可选）

```bash
cd backend
npm test
```

脚本会依次请求 25 个接口并打印结果，全部通过后写入 `docs/wan-api-test-log.md`。

### 9. 换一台电脑运行 · 常见问题

源码包 `24001010412-万逸泽.zip` 已包含数据库文件与全部前端资源，换电脑只要三步：

1. 安装 Node.js（18 / 20 / 22 LTS 均可，https://nodejs.org/）。
2. 解压源码包到任意目录（建议使用纯英文路径）。
3. 双击 `wan-cainiao-station/start.bat`，首次会自动安装依赖，随后自动打开浏览器。

| 可能遇到的问题 | 原因 | 解决办法 |
| --- | --- | --- |
| 提示"没有检测到 Node.js" | 未安装 Node 或未加入 PATH | 安装 Node.js 后重新双击 `start.bat` |
| `npm install` 报 node-gyp / 编译失败 | Node 版本过新，没有对应预编译包 | 换成 Node 20 或 22 LTS 再安装 |
| 提示端口 3000 被占用 | 本机已有程序占用该端口 | 关闭该程序，或在 `backend/.env` 中修改 `WAN_PORT` |
| AI 客服显示"未配置大模型密钥" | 源码包不含 `.env`（密钥不外发） | 复制 `.env.example` 为 `.env` 并填写 `WAN_LLM_API_KEY` |
| 想查看数据库内容 | 数据库是 SQLite 文件 | 用 DBeaver / Navicat / DB Browser for SQLite 打开 `backend/db/wan-station.db` |
| 想在 MySQL 中查看数据 | 导出文件是 SQLite 语法 | `AUTOINCREMENT`、`PRAGMA` 等语法与 MySQL 不同，需要另行转换 |

---

## 四、目录结构

```text
wan-cainiao-station/
├── index.html  list.html  detail.html  search.html  send.html  ai.html  about.html
├── login.html  register.html  profile.html
├── agents.md                 # 项目规则（命名约定 / 目录约定 / 代码风格）
├── README.md                 # 本文件
├── start.bat                 # Windows 一键启动脚本
├── favicon.svg
├── css/wanyize.css           # 全站唯一样式文件（本人姓名全拼命名）
├── js/                       # wanCommon.js + 10 个页面脚本 + vendor/echarts.min.js
├── fonts/                    # Remix Icon 本地字体与许可证
├── images/                   # 13 张本地图片素材
├── admin/                    # 后台 6 个页面 + js/（wanAdmin.js、wanDashboard.js、各实体页配置）
├── backend/                  # server.js、routes/、middleware/、db/、tests/、.env.example
└── docs/                     # wan-interface.md、wan-database.md、wan-prompt-log.md、wan-api-test-log.md
```

---

## 五、JavaScript 效果与动画

| 编号 | 类型 | 效果 | 所在页面 | 触发方式 |
| --- | --- | --- | --- | --- |
| 1 | JS | 轮播图（自动播放 + 指示点 + 左右箭头） | 首页 | 定时器 + 点击 |
| 2 | JS | Canvas 粒子背景 | 首页首屏 | requestAnimationFrame |
| 3 | JS | 查件（运单号 / 手机号） | 首页 | 表单 submit |
| 4 | JS | Tab 选项卡（快递公司分类切换） | 列表页 | 点击标签 |
| 5 | JS | 关键词搜索过滤 | 列表页 / 搜索页 | input 事件 + 回车 |
| 6 | JS | 状态筛选 + 分页 | 列表页 | 点击按钮 / 页码 |
| 7 | JS | 表单校验（正则） | 登录 / 注册 / 寄件 / 后台弹窗 | submit 事件 |
| 8 | JS | 滚动监听（导航吸顶、返回顶部） | 全站 | scroll 事件 |
| 9 | JS | 本地存储（登录态、搜索历史、AI 对话历史） | 全站 | localStorage 读写 |
| 10 | JS | 手风琴折叠面板 | 关于驿站 | 点击标题 |
| 11 | JS | IntersectionObserver 数字滚动 | 首页 / 关于驿站 | 进入视口 |
| 12 | JS | 收藏 / 取消收藏、复制取件码 | 详情页 | 点击按钮 |
| 13 | 动画 | CSS transition（卡片悬停、按钮反馈） | 全站 | hover，0.3s ease |
| 14 | 动画 | CSS animation（轮播指示点呼吸、加载骨架、正在输入） | 首页 / 列表 / AI 客服 | 自动，infinite |
| 15 | 动画 | Canvas（首屏粒子网络） | 首页 | requestAnimationFrame |

---

## 六、接口与文档

| 文档 | 路径 |
| --- | --- |
| 接口文档 | `docs/wan-interface.md` |
| 数据库文档 | `docs/wan-database.md` |
| 提示词记录 | `docs/wan-prompt-log.md` |
| 接口自测记录 | `docs/wan-api-test-log.md` |
| 数据库导出 | `backend/db/wan-station-export.sql` |
| 项目规则 | `agents.md` |

---

## 七、许可与素材说明

- 图标字体 Remix Icon v4.2.0，Apache License 2.0，许可证见 `fonts/remixicon-LICENSE.txt`。
- ECharts 5.5.1，Apache License 2.0，本地副本见 `js/vendor/echarts.min.js`。
- 图片素材为本项目生成的无文字实拍风格图片（`images/`），未使用任何带文字的截图。
- 本项目仅用于课程学习，页面风格参考菜鸟驿站官网，不代表菜鸟官方产品。

---

## 八、Git 仓库与发布信息

| 项目 | 内容 |
| --- | --- |
| 仓库地址 | https://github.com/kongcheng-kk/wanyize |
| 项目分支 | `wan-cainiao-station` |
| 项目地址 | https://github.com/kongcheng-kk/wanyize/tree/wan-cainiao-station |
| 克隆命令 | `git clone -b wan-cainiao-station https://github.com/kongcheng-kk/wanyize.git` |
| 提交记录 | 15 次，commit message 遵循 Conventional Commits |

> 说明：该仓库的 `main` 分支是《高级网页设计 I》课程作品集，本项目放在独立分支 `wan-cainiao-station`，克隆时请加 `-b wan-cainiao-station` 参数（或克隆后执行 `git checkout wan-cainiao-station`）。
