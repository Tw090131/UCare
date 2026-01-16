const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    // 微信相关
    openid: {
        type: String,
        unique: true,
        sparse: true,
    },
    unionid: String,
    nickname: String,
    avatar: String,

    // 基本信息
    name: {
        type: String,
        required: true,
    },
    phone: String,
    gender: {
        type: String,
        enum: ['male', 'female', 'unknown'],
        default: 'unknown',
    },
    age: Number,
    idCard: String, // 身份证号（脱敏存储）

    // 角色：patient（患者）、nurse（护士）、admin（管理员）
    role: {
        type: String,
        enum: ['patient', 'nurse', 'admin'],
        default: 'patient',
    },

    // 患者专属信息
    diagnosis: String, // 诊断信息
    diagnosisDate: Date, // 确诊日期
    stage: String, // 分期

    // 账号信息
    username: {
        type: String,
        unique: true,
        sparse: true,
    },
    password: {
        type: String,
        select: false, // 默认不返回密码
    },

    // 状态
    status: {
        type: String,
        enum: ['active', 'inactive', 'deleted'],
        default: 'active',
    },

    // 时间戳
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// 密码加密中间件
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

// 密码验证方法
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
