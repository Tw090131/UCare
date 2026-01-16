# 快速启动指南

## 前置要求

1. Node.js (v14+)
2. MongoDB (v4.4+)
3. 微信开发者工具
4. 微信小程序账号（用于获取AppID）

## 步骤1：启动MongoDB

确保MongoDB服务正在运行：

```bash
# Windows
net start MongoDB

# macOS/Linux
mongod
```

## 步骤2：配置并启动后端服务

```bash
cd server

# 安装依赖
npm install

# 复制环境变量文件
# Windows
copy .env.example .env

# macOS/Linux
cp .env.example .env

# 编辑 .env 文件，配置数据库连接等信息
# 默认配置通常可以直接使用

# 启动服务
npm start

# 或开发模式（自动重启）
npm run dev
```

服务默认运行在 `http://localhost:3000`

## 步骤3：配置小程序

1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择 `client` 目录
4. 填写你的小程序 AppID（如果没有，可以选择"测试号"）
5. 修改 `client/app.js` 中的 `baseUrl`：
   ```javascript
   baseUrl: 'http://localhost:3000/api', // 本地开发
   // 或
   baseUrl: 'https://your-domain.com/api', // 生产环境
   ```

## 步骤4：创建初始管理员账号

可以通过MongoDB命令行或使用API创建：

```javascript
// 在MongoDB中执行
use ucare
db.users.insertOne({
  username: "admin",
  password: "$2a$10$...", // 使用bcrypt加密的密码
  name: "管理员",
  role: "admin",
  status: "active",
  createdAt: new Date(),
  updatedAt: new Date()
})
```

或者使用Postman等工具调用API创建（需要先实现创建用户接口）。

## 步骤5：测试登录

1. 在微信开发者工具中打开小程序
2. 点击登录（会自动调用微信登录）
3. 如果配置了AppID，会进行真实的微信登录
4. 如果使用测试号，会使用模拟登录

## 常见问题

### 1. 数据库连接失败
- 检查MongoDB是否正在运行
- 检查 `.env` 中的 `MONGODB_URI` 配置是否正确

### 2. 小程序无法连接服务器
- 检查后端服务是否正在运行
- 检查 `app.js` 中的 `baseUrl` 是否正确
- 在微信开发者工具中，设置 -> 项目设置 -> 不校验合法域名（开发阶段）

### 3. 微信登录失败
- 确保已配置正确的 AppID 和 Secret
- 检查网络连接
- 开发阶段可以使用模拟登录

### 4. 端口被占用
- 修改 `server/.env` 中的 `PORT` 配置
- 或使用其他端口，并相应修改小程序的 `baseUrl`

## 下一步

1. 在后台管理系统中创建治疗周期
2. 配置问卷模板
3. 添加健康宣教内容
4. 测试各项功能

## 开发提示

- 后端API文档：查看 `server/routes/` 目录下的路由文件
- 数据库模型：查看 `server/models/` 目录
- 小程序页面：查看 `client/pages/` 目录
