# 乳腺癌治疗周期管理与护理支持系统

## 项目简介

本项目是一个完整的乳腺癌患者治疗周期管理与护理支持系统，包含：
- **微信小程序**（患者端）
- **服务端API**（Node.js + Express + MongoDB）
- **后台管理系统**（Web端，待开发）

## 核心功能

### 1. 我的治疗周期
- 时间轴和日历视图展示治疗周期
- 自动计算当前周期和下次治疗日期
- 支持延期标记和周期管理

### 2. 治疗与服药提醒
- 化疗提醒（提前1天、当天、随访）
- 内分泌治疗每日服药提醒
- 服药打卡和连续服药天数统计

### 3. 阶段性需求问卷
- 根据治疗阶段自动推送问卷
- 支持单选、多选、评分、填空等多种题型
- 问卷结果用于护理干预决策

### 4. 不良反应记录
- 标准化不良反应记录（恶心呕吐、腹泻、乏力等）
- 严重程度分级（轻度/中度/重度）
- 智能触发相关宣教内容推送

### 5. 健康宣教中心
- 按治疗方式、问题、阶段分类
- 智能推荐（基于不良反应和治疗阶段）
- 支持图文、视频、音频、动画多种形式

### 6. 我的护理报告
- 自动生成周期/月度报告
- 治疗依从性统计
- 不良反应趋势分析
- 科研数据导出

## 技术栈

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT 认证
- 定时任务（node-cron）

### 前端（小程序）
- 微信小程序原生框架
- 微信登录集成

## 项目结构

```
UCare/
├── server/                 # 服务端
│   ├── models/            # 数据模型
│   ├── routes/            # 路由
│   ├── middleware/        # 中间件
│   ├── services/          # 业务逻辑
│   └── app.js             # 入口文件
├── client/                # 小程序客户端
│   ├── pages/             # 页面
│   ├── utils/             # 工具函数
│   └── app.js             # 小程序入口
└── README.md
```

## 快速开始

### 1. 安装依赖

#### 服务端
```bash
cd server
npm install
```

#### 小程序
使用微信开发者工具打开 `client` 目录

### 2. 配置环境变量

复制 `server/.env.example` 为 `server/.env`，并配置：

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/ucare
JWT_SECRET=your-secret-key-here
WX_APPID=your-wechat-appid
WX_SECRET=your-wechat-secret
```

### 3. 启动服务

```bash
cd server
npm start
# 或开发模式
npm run dev
```

### 4. 配置小程序

1. 在微信公众平台注册小程序，获取 AppID
2. 修改 `client/project.config.json` 中的 `appid`
3. 修改 `client/app.js` 中的 `baseUrl` 为实际服务器地址
4. 在微信开发者工具中打开 `client` 目录

## API 接口文档

### 认证相关
- `POST /api/auth/wx-login` - 微信登录
- `POST /api/auth/admin-login` - 管理员登录
- `GET /api/auth/me` - 获取当前用户信息

### 用户管理
- `GET /api/users` - 获取用户列表（管理员）
- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户信息

### 治疗周期
- `GET /api/treatments` - 获取治疗周期列表
- `GET /api/treatments/:id` - 获取治疗周期详情
- `POST /api/treatments` - 创建治疗周期（管理员）
- `PUT /api/treatments/:id` - 更新治疗周期

### 提醒系统
- `GET /api/reminders` - 获取提醒列表
- `POST /api/reminders` - 创建提醒
- `POST /api/reminders/:id/checkin` - 服药打卡
- `POST /api/reminders/:id/read` - 标记已读

### 问卷系统
- `GET /api/questionnaires/available` - 获取可用问卷（患者）
- `GET /api/questionnaires` - 获取所有问卷（管理员）
- `POST /api/questionnaires/:id/submit` - 提交问卷回答

### 不良反应
- `GET /api/adverse-events` - 获取不良反应记录
- `POST /api/adverse-events` - 创建不良反应记录
- `PUT /api/adverse-events/:id` - 更新记录

### 健康宣教
- `GET /api/educations/recommended` - 获取推荐内容（患者）
- `GET /api/educations` - 获取所有内容
- `GET /api/educations/:id` - 获取内容详情
- `POST /api/educations/:id/read` - 更新阅读进度

### 护理报告
- `GET /api/reports` - 获取报告列表
- `POST /api/reports/generate` - 生成报告
- `GET /api/reports/:id` - 获取报告详情

### 后台管理
- `GET /api/admin/statistics` - 获取统计数据
- `GET /api/admin/export` - 导出数据（科研）

## 数据库模型

### User（用户）
- 患者、护士、管理员三种角色
- 支持微信登录和管理员账号登录

### Treatment（治疗周期）
- 支持化疗、内分泌、靶向三种类型
- 自动计算周期和下次治疗日期
- 支持延期管理

### Reminder（提醒）
- 治疗提醒、服药提醒、随访提醒
- 支持重复提醒规则
- 服药打卡功能

### Questionnaire（问卷）
- 灵活的问卷模板系统
- 支持多种题型
- 根据治疗阶段自动触发

### AdverseEvent（不良反应）
- 标准化记录格式
- 严重程度分级
- 智能推送相关宣教

### Education（健康宣教）
- 多分类管理
- 智能推荐算法
- 阅读进度跟踪

### Report（护理报告）
- 自动生成统计报告
- 支持周期/月度/自定义报告
- 科研数据导出

## 开发注意事项

1. **微信订阅消息**：需要在小程序后台配置订阅消息模板，并在 `reminderService.js` 中实现实际发送逻辑

2. **文件上传**：宣教内容的图片/视频上传需要配置云存储或OSS

3. **定时任务**：提醒检查任务在 `app.js` 中配置，生产环境建议使用更可靠的定时任务服务

4. **数据安全**：生产环境需要配置HTTPS、数据加密、访问限制等安全措施

5. **性能优化**：大量数据查询需要添加分页、索引优化

## 后续开发计划

- [ ] 后台管理系统（Web端）
- [ ] 微信订阅消息集成
- [ ] 文件上传功能
- [ ] 数据可视化图表
- [ ] 消息推送系统
- [ ] 数据导出功能完善

## 许可证

ISC

## 联系方式

如有问题，请联系开发团队。
