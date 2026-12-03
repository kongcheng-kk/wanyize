# 万逸泽的电影（wanyize24001010412）

《高级网页设计I》三级项目 —— 模仿豆瓣电影（PC 端）的电影信息网站。

- **姓名**：万逸泽　**学号**：24001010412
- **学校**：大连东软信息学院
- **选题**：给定题目参考 —— 豆瓣电影 的模仿与制作
- **所选端**：PC 端
- **后端路径**：路径 A（真实后端 + 真实数据库）
- **技术栈**：原生 HTML / CSS / JavaScript（无任何前端框架、无 UI 库、无 CDN 依赖）+ Node.js Express + SQLite（better-sqlite3）

## 一、本地运行步骤

```bash
# 1. 环境要求：Node.js ≥ 18（在 Node 22 下开发测试）
node -v

# 2. 进入后端目录安装依赖（仅需 express 与 better-sqlite3 两个依赖）
cd server
npm install

# 3. 启动服务（首次启动自动建库并写入 24 部电影种子数据）
node app.js

# 4. 浏览器访问
#    前台首页：  http://localhost:3000/
#    后台管理：  http://localhost:3000/admin/login.html
```

| 入口 | 地址 | 账号 |
|---|---|---|
| 前台登录 | http://localhost:3000/login.html | xiaowan / 123456（或自行注册） |
| 后台管理 | http://localhost:3000/admin/login.html | admin / admin123 |

> 端口占用时可 `PORT=8080 node app.js` 修改端口。

## 二、目录结构

```
wanyize24001010412/
├── README.md                  ← 本文件
├── docs/
│   ├── api.md                 ← 接口文档（30+ 个接口）
│   ├── database.md            ← 数据库文档（表结构 / ER / 字段说明）
│   └── prompts.md             ← AI 编程提示词记录
├── front/                     ← 前端（原生 HTML/CSS/JS）
│   ├── index.html             首页：轮播图 / 正在热映 / 分类Tab / 口碑榜
│   ├── list.html              栏目/列表页：多维筛选 + 排序 + 分页 + 懒加载
│   ├── detail.html            内容/详情页（?id= URL 传参按主键加载）
│   ├── search.html            搜索页：即时联想 / 搜索历史 / 高亮
│   ├── rank.html              榜单页：高分榜 / 口碑榜 / 新片榜（数字滚动动画）
│   ├── celebrities.html       影人列表页
│   ├── celebrity.html         影人详情页（?id= 传参）
│   ├── charts.html            数据图表页（原生 Canvas 手写 4 种图表）
│   ├── login.html             登录页（表单校验）
│   ├── register.html          注册页（密码强度 / 两次一致校验）
│   ├── profile.html           个人中心：想看 / 历史 / 我的评论 / 签名编辑
│   ├── admin/                 后台管理（不计入前台 8 页）
│   │   ├── login.html         管理员登录
│   │   ├── dashboard.html     仪表盘（统计卡 + Canvas 折线图 / 环形图）
│   │   ├── movies.html        电影管理（CRUD + 搜索 + 分页）
│   │   ├── celebrities.html   影人管理（CRUD + 搜索 + 分页）
│   │   └── reviews.html       评论管理（CRUD + 搜索 + 分页）
│   ├── css/                   样式（base 公共 + 每页独立）
│   ├── js/                    脚本（common 公共 + 每页独立 + admin/）
│   └── assets/
│       ├── icons.svg          自定义 SVG 图标库（24 个图标，全项目统一引用）
│       └── images/            posters 海报 24 张 / banners 轮播 5 张 / avatars 头像 10 张
├── server/                    后端
│   ├── app.js                 Express 入口（静态资源 + 路由挂载）
│   ├── package.json
│   ├── utils/auth.js          scrypt 密码哈希 + 手写 JWT（HMAC-SHA256）+ 鉴权中间件
│   ├── routes/api.js          前台接口（列表/详情/搜索/榜单/评论/注册登录/影人/统计）
│   ├── routes/admin.js        后台接口（管理员登录/仪表盘/三实体 CRUD）
│   └── db/
│       ├── init.js            建库 + 种子数据（自动执行）
│       ├── database.db        SQLite 数据库文件（运行后生成）
│       ├── schema.sql         表结构
│       └── data-export.json   数据导出（JSON）
└── gen_images.py / gen_banners.py   海报 / 轮播图 / 头像生成脚本（SVG 程序化设计）
```

## 三、作业要求对照

| 要求 | 完成情况 |
|---|---|
| 前端页面 ≥ 8 页 | ✅ 前台 11 页（首页 / 列表 / 详情 / 搜索 / 榜单 / 影人列表 / 影人详情 / 图表 / 登录 / 注册 / 个人中心），后台 5 页另计 |
| 一级/二级/三级页面 | ✅ 首页 → 栏目列表页 → 详情页（URL 传参 ?id= 按主键加载） |
| 登录 / 注册 / 个人中心 | ✅ 表单校验 + JWT + 本地存储 + 我的评论（数据库） |
| 图片、图标、字体全本地 | ✅ 海报/轮播/头像全部本地 SVG；图标为自定义 SVG Symbol Sprite；无任何 CDN |
| 自定义图标 ≥ 3 处 | ✅ icons.svg 定义 24 个自定义图标，导航 / 按钮 / 卡片 / 表格等 60+ 处引用 |
| 命名以姓名拼音开头 | ✅ CSS 类与 ID（wan_ 前缀）、JS 变量与函数（wan_ 前缀）全项目统一 |
| 主数据 JSON 驱动 + 接口 ≥ 5 | ✅ 前台使用 14 个接口（列表 / 详情 / 搜索 / 联想 / 榜单 / 评论读写 / 点赞 / 注册 / 登录 / 用户信息 / 影人 / 统计），后台另 15 个 |
| 必做接口：列表 / 详情 / 搜索 | ✅ /api/movies、/api/movies/:id、/api/search(+suggest) |
| JS 效果 ≥ 6 个 | ✅ 9 个：轮播图、Tab 选项卡、onscroll 回顶/滚动渐入、本地存储（想看/历史/搜索历史）、表单校验、搜索联想+历史、图片懒加载、星级交互评分、点赞乐观更新 |
| 动画 ≥ 3 处（canvas/transition/animation ≥ 2 种） | ✅ Canvas 图表绘制动画 × 6 处（前台 4 图 + 后台仪表盘 2 图）；transition 卡片悬浮/按钮过渡/导航栏；animation 骨架屏 shimmer / 评分数字滚动 / 进场渐入 |
| 后台管理：登录注册 | ✅ 管理员独立登录体系（与前台用户隔离） |
| ≥ 3 实体 CRUD + 搜索 + 分页 | ✅ 电影 / 影人 / 评论 三实体，均支持新增、编辑（模态表单）、删除（确认框）、关键词搜索、分页 |
| 覆盖列表与详情主要内容 | ✅ 管理字段覆盖前台列表卡片与详情页全部主要字段 |
| 未登录访问管理接口被拦截 | ✅ wan_require_admin 中间件返回 401；前端守卫跳转登录页 |
| 仪表盘 | ✅ 4 统计卡（数字滚动动画）+ 近 7 天评论趋势折线图（悬停提示）+ 类型占比环形图 + 最新评论表 |
| Git 发布 | ✅ 已发布至 GitHub（见项目报告） |
| 提交物：源码+README+提示词+数据库文档 | ✅ 本 README + docs/ 三份文档 + database.db / data-export.json / schema.sql |

## 四、评分自评亮点

1. **零框架原生实现**：轮播、Tab、分页、模态框、Toast、下拉联想等组件全部手写，无任何第三方 UI/JS 库。
2. **手写 JWT 与密码加密**：`server/utils/auth.js` 用 node:crypto 实现 HMAC-SHA256 签名 Token 与 scrypt 加盐密码，不依赖 jsonwebtoken/bcrypt。
3. **原生 Canvas 图表**：柱状图 / 直方图 / 面积折线图 / 环形图全部手写（含 requestAnimationFrame 绘制动画、DPR 适配、悬停提示），未使用 ECharts。
4. **程序化设计海报**：24 张海报、5 张轮播图、10 张影人头像由 Python 脚本按「渐变 + 几何构图 + 排版」生成，风格统一且完全本地。
5. **数据一致性设计**：评论创建时间分布于近 7 天，使仪表盘折线图具有真实形态。

## 五、声明

本项目为课程作业，模仿豆瓣电影的页面布局与信息架构用于学习目的，全部内容（文案、海报、数据）为原创设计，未复制豆瓣的任何代码或素材。开发过程使用 AI 编程工具辅助，完整提示词记录见 `docs/prompts.md`。
