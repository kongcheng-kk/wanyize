# agents.md —— 项目规则（AI 编程助手与开发者共同遵守）

> 项目：菜鸟驿站（模仿与制作）——《高级网页设计 I》三级项目
> 作者：万逸泽　学号：24001010412　班级：24004　时间：2026-12-07
>
> 本文件是本项目的"工程宪法"。任何 AI 编程助手（豆包 / Cursor / Copilot 等）与本人在继续开发时，
> 都必须先读本文件，再按这里的约定写代码；不得破坏已有约定。

---

## 一、命名约定

**核心原则：所有"自定义标识符"一律以本人姓/名拼音 `wan`（万逸泽）开头。**

| 对象 | 约定 | 示例 |
| --- | --- | --- |
| 样式文件 | 本人姓名全拼，全站唯一外部 CSS | `css/wanyize.css` |
| CSS 类名 | `wan-` 前缀 + 语义名，小写连字符 | `wan-header`、`wan-card`、`wan-btn-primary`、`wan-status-pending` |
| CSS 变量 | `--wan-` 前缀 | `--wan-blue`、`--wan-green`、`--wan-radius` |
| JS 文件 | `wan` 前缀 + 页面/模块名（驼峰） | `js/wanCommon.js`、`js/wanIndex.js`、`js/wanDetail.js` |
| JS 变量 / 函数 | `wan` 前缀 + 驼峰 | `wanRequest`、`wanEscape`、`wanInitHeader`、`wanPage`、`wanOk` |
| JS 全局命名空间 | `window.wan`（唯一全局对象） | `wan.request()`、`wan.toast()`、`wan.statusHtml()` |
| 后端文件 | `wan` 前缀 + 模块名 | `backend/routes/wanParcelRoutes.js`、`backend/middleware/wanAuth.js` |
| 数据库表 | `wan_` 前缀 + 实体名 | `wan_user`、`wan_company`、`wan_parcel`、`wan_comment`、`wan_favorite` |
| 数据库字段 | `wan_` 前缀 + 字段名 | `wan_id`、`wan_tracking_no`、`wan_pickup_code` |
| 接口路径 | `/api` + 资源名（RESTful 复数） | `/api/parcels`、`/api/parcels/:id`、`/api/comments` |
| 本地存储键 | `wan_station_` 前缀 | `wan_station_token`、`wan_station_user`、`wan_station_search_history` |
| 图片素材 | 英文语义名 + 序号 | `images/banner1.jpg`、`images/parcel3.jpg`、`images/station2.jpg` |

**禁止**：拼音缩写不统一（如 `wz` / `wan` / `wyz` 混用）、无意义命名（`a1`、`test2`、`tmp`）、
汉字文件名或汉字目录名、文件名带空格。

---

## 二、目录约定

前后端分离，资源分类存放，**全部使用英文命名**：

```text
wan-cainiao-station/
├── index.html            # 前台页面（10 个，均在根目录）
├── list.html  detail.html  search.html  send.html  ai.html  about.html
├── login.html  register.html  profile.html
├── agents.md             # 本文件：项目规则
├── README.md             # 项目说明
├── favicon.svg
├── css/                  # 外部样式（wanyize.css）
├── js/                   # 公共脚本 wanCommon.js + 各页面脚本
│   └── vendor/           # 本地化的第三方库（echarts.min.js）
├── fonts/                # 本地图标字体（remixicon.css / .woff2 / .woff / .ttf + LICENSE）
├── images/               # 本地图片素材（13 张）
├── admin/                # 后台管理页面（login / index / parcels / companies / users / comments）
│   └── js/               # 后台公共脚本 wanAdmin.js + 仪表盘 wanDashboard.js + 各实体页配置
├── backend/              # 路径 A：Node.js + Express + SQLite
│   ├── server.js         # 入口
│   ├── package.json
│   ├── .env.example      # 环境变量模板（.env 不提交）
│   ├── db/               # init.sql 建表、seed.js 种子数据、index.js 连接、wan-station.db
│   ├── middleware/       # wanAuth.js（JWT 鉴权）
│   ├── routes/           # 7 个路由文件
│   └── tests/            # wanApiTest.js 接口自测脚本
└── docs/                 # 接口文档、数据库文档、提示词记录、接口自测记录
```

**约定细则**

1. 前台页面放根目录，首页必须是 `index.html`；后台页面放 `admin/`。
2. 页面只引用 `css/wanyize.css` 一个外部样式表，**不写行内 `<style>`**（临时调试除外，提交前清理）。
3. 第三方库必须下载到本地（`js/vendor/`、`fonts/`），**禁止任何 CDN 链接**；禁止引入 Vue / React / jQuery / Bootstrap 等框架或 UI 库，只用原生 HTML5 + CSS3 + ES6+。
4. 图片一律放 `images/`，**不得使用带文字的截图充当页面图片**，页面文字全部由 HTML + CSS 实现。
5. `backend/node_modules/`、`.env`、日志文件、`*.db-shm`、`*.db-wal` 不提交、不打包。
6. 文档放 `docs/`，文件名用英文；提交用的"学号-姓名-xxx.md"由 `docs/` 内对应文件复制到项目外层。

---

## 三、代码风格

### 通用
- 缩进 2 个空格；JS 用单引号、语句末尾加分号；HTML 属性值加双引号；UTF-8 编码、LF 换行。
- **每个文件头部必须写注释块**，包含：文件名、项目名、作者（万逸泽）、学号（24001010412）、班级（24004）、时间（2026-12-07）、文件作用说明。
- 注释使用中文，解释"为什么"，不要逐行翻译代码。

### 前端（原生 JS）
- 每个页面脚本用 IIFE 包裹并开启 `'use strict'`，不向全局暴露变量；公共能力统一挂在 `window.wan`。
- 数据一律通过 `wan.request()`（fetch 封装）从后端接口获取，**页面不写死数据**；统一响应 `{ code, message, data }`。
- 渲染用户输入的内容必须经过 `wan.escape()`，防止 XSS。
- 登录态：token 存 `localStorage`，`wan.request()` 自动带 `Authorization: Bearer <token>`；遇到 `code === 401` 统一清登录态并跳 `login.html`。
- 交互反馈统一用 `wan.toast()` / `wan.openModal()` / `wan.showEmpty()` / `wan.showLoading()`，不写原生 `alert`。

### 后端（Node.js + Express）
- 路由文件只做"参数校验 → SQL → 统一响应"，业务字段白名单在配置里声明，不拼接用户输入到 SQL。
- 统一响应函数：`wanOk(res, data, message)`、`wanFail(res, code, message)`；HTTP 状态码与 `code` 保持一致。
- 需要登录的接口用 `wanRequireAuth`，后台接口用 `wanRequireAdmin`，公开但可识别用户的接口用 `wanOptionalAuth`。
- 密码一律 `bcryptjs` 加密存储（cost = 10），**任何接口都不返回 `wan_password`**。
- 大模型密钥只放 `backend/.env`，由后端读取后调用，**绝不下发到前端**。

### Git 提交
- 提交信息使用 Conventional Commits：`feat:`、`fix:`、`docs:`、`style:`、`refactor:`、`chore:`。
- 每完成一个功能提交一次，禁止一次性提交全部文件。

---

## 四、给 AI 助手的额外约束

1. 先读 `agents.md` 和 `README.md`，再动手；不确定命名时按第一节表格取名。
2. 不要新增框架、构建工具或在线资源；不要改动已确定的配色与页面结构，除非明确要求改版。
3. 修改接口时同步更新 `docs/wan-interface.md`；修改表结构时同步更新 `docs/wan-database.md` 与 `backend/db/init.sql`。
4. 每次改动后跑一遍 `backend/tests/wanApiTest.js`，确保接口自测全部通过再提交。
5. 生成或修改的代码同样要带文件头注释，并保持 `wan` 前缀命名。
