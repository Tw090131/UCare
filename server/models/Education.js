const mongoose = require('mongoose');

const educationSchema = new mongoose.Schema({
    // 标题
    title: {
        type: String,
        required: true,
    },

    // 内容
    content: {
        type: String,
        required: true,
    },

    // 内容类型：text（图文）、video（视频）、audio（语音）、animation（动画）
    contentType: {
        type: String,
        enum: ['text', 'video', 'audio', 'animation'],
        default: 'text',
    },

    // 媒体资源
    mediaUrl: String,
    coverImage: String,

    // 分类
    categories: [{
        type: String,
        enum: [
            'chemotherapy', // 化疗相关
            'endocrine', // 内分泌相关
            'targeted', // 靶向相关
            'adverse_management', // 不良反应处理
            'daily_care', // 日常护理
            'recovery', // 康复期
        ],
    }],

    // 关联的不良反应类型（用于智能推送）
    relatedAdverseEvents: [{
        type: String,
        enum: [
            'nausea_vomiting',
            'diarrhea',
            'constipation',
            'oral_ulcer',
            'fatigue',
            'fever',
            'joint_pain',
            'mood_change',
            'hair_loss',
            'hot_flash',
            'insomnia',
            'other',
        ],
    }],

    // 适用治疗阶段
    treatmentStages: [{
        type: String,
        enum: ['chemotherapy', 'endocrine', 'targeted', 'recovery', 'all'],
    }],

    // 标签
    tags: [String],

    // 阅读时长（分钟）
    readingTime: Number,

    // 状态
    status: {
        type: String,
        enum: ['published', 'draft', 'archived'],
        default: 'published',
    },

    // 创建者
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },

    // 阅读统计
    viewCount: {
        type: Number,
        default: 0,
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

// 患者阅读记录
const educationReadSchema = new mongoose.Schema({
    // 关联患者
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    // 关联宣教内容
    educationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Education',
        required: true,
    },

    // 阅读进度（0-100）
    progress: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },

    // 是否完成
    isCompleted: {
        type: Boolean,
        default: false,
    },

    // 阅读时间
    readAt: {
        type: Date,
        default: Date.now,
    },

    // 时间戳
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = {
    Education: mongoose.model('Education', educationSchema),
    EducationRead: mongoose.model('EducationRead', educationReadSchema),
};
