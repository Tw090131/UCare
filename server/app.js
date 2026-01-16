const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const cron = require('node-cron');

dotenv.config();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 路由
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const treatmentRoutes = require('./routes/treatments');
const reminderRoutes = require('./routes/reminders');
const questionnaireRoutes = require('./routes/questionnaires');
const adverseEventRoutes = require('./routes/adverseEvents');
const educationRoutes = require('./routes/educations');
const reportRoutes = require('./routes/reports');
const adminRoutes = require('./routes/admin');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/treatments', treatmentRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/questionnaires', questionnaireRoutes);
app.use('/api/adverse-events', adverseEventRoutes);
app.use('/api/educations', educationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);

// 定时任务 - 处理提醒
const reminderService = require('./services/reminderService');
// 每天凌晨1点检查并发送提醒
cron.schedule('0 1 * * *', () => {
  reminderService.checkAndSendReminders();
});

// 数据库连接
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ucare', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('数据库连接成功');
})
.catch((err) => {
  console.error('数据库连接失败:', err);
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
});

module.exports = app;
