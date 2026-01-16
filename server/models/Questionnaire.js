const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
    questionId: String,
    questionText: String,
    questionType: {
        type: String,
        enum: ['single', 'multiple', 'rating', 'text', 'date'],
        required: true,
    },
    options: [String], // 选项（用于单选、多选）
    required: {
        type: Boolean,
        default: false,
    },
    order: Number,
});

const questionnaireSchema = new mongoose.Schema({
    // 问卷名称
    name: {
        type: String,
        required: true,
    },

    // 问卷描述
    description: String,

    // 适用治疗阶段
    treatmentStages: [{
        type: String,
        enum: ['chemotherapy', 'endocrine', 'targeted', 'recovery', 'all'],
    }],

    // 适用人群
    targetGroups: [{
        type: String,
        enum: ['chemotherapy', 'endocrine', 'targeted', 'all'],
    }],

    // 触发条件
    triggerConditions: {
        cycleNumber: Number, // 第几周期触发
        daysAfterTreatment: Number, // 治疗后第几天
        adverseEventType: String, // 记录特定不良反应时触发
    },

    // 问题列表
    questions: [questionSchema],

    // 状态
    status: {
        type: String,
        enum: ['active', 'inactive', 'draft'],
        default: 'active',
    },

    // 创建者
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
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

// 问卷回答记录
const questionnaireResponseSchema = new mongoose.Schema({
    // 关联患者
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    // 关联问卷
    questionnaireId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Questionnaire',
        required: true,
    },

    // 关联治疗（可选）
    treatmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Treatment',
    },

    // 回答内容
    responses: [{
        questionId: String,
        answer: mongoose.Schema.Types.Mixed, // 可以是字符串、数组、数字等
    }],

    // 完成状态
    status: {
        type: String,
        enum: ['in_progress', 'completed'],
        default: 'in_progress',
    },

    // 完成时间
    completedAt: Date,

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

module.exports = {
    Questionnaire: mongoose.model('Questionnaire', questionnaireSchema),
    QuestionnaireResponse: mongoose.model('QuestionnaireResponse', questionnaireResponseSchema),
};
