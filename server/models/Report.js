const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    // 关联患者
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    // 报告类型：cycle（周期报告）、monthly（月度报告）、custom（自定义）
    reportType: {
        type: String,
        enum: ['cycle', 'monthly', 'custom'],
        required: true,
    },

    // 报告周期
    period: {
        startDate: Date,
        endDate: Date,
    },

    // 治疗依从性统计
    compliance: {
        treatmentRate: Number, // 治疗完成率
        medicationRate: Number, // 服药完成率
        totalTreatments: Number, // 总治疗次数
        completedTreatments: Number, // 完成治疗次数
        totalMedications: Number, // 总服药次数
        completedMedications: Number, // 完成服药次数
        consecutiveDays: Number, // 连续服药天数
    },

    // 不良反应统计
    adverseEvents: {
        total: Number, // 总记录数
        byType: [{
            type: String,
            count: Number,
            severity: {
                mild: Number,
                moderate: Number,
                severe: Number,
            },
        }],
        trend: [{
            date: Date,
            count: Number,
        }],
    },

    // 问卷完成情况
    questionnaires: {
        total: Number,
        completed: Number,
        responses: [{
            questionnaireId: mongoose.Schema.Types.ObjectId,
            completedAt: Date,
            summary: mongoose.Schema.Types.Mixed,
        }],
    },

    // 宣教阅读情况
    educations: {
        totalRead: Number,
        totalRecommended: Number,
        readRate: Number,
        categories: [{
            category: String,
            count: Number,
        }],
    },

    // 满意度评分
    satisfaction: {
        score: Number, // 0-10
        feedback: String,
    },

    // 生成时间
    generatedAt: {
        type: Date,
        default: Date.now,
    },

    // 时间戳
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Report', reportSchema);
