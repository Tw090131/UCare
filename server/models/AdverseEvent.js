const mongoose = require('mongoose');

const adverseEventSchema = new mongoose.Schema({
    // 关联患者
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    // 关联治疗（可选）
    treatmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Treatment',
    },

    // 不良反应类型
    eventType: {
        type: String,
        enum: [
            'nausea_vomiting', // 恶心呕吐
            'diarrhea', // 腹泻
            'constipation', // 便秘
            'oral_ulcer', // 口腔溃疡
            'fatigue', // 乏力
            'fever', // 发热
            'joint_pain', // 关节痛
            'mood_change', // 情绪变化
            'hair_loss', // 脱发
            'hot_flash', // 潮热
            'insomnia', // 失眠
            'other', // 其他
        ],
        required: true,
    },

    // 严重程度：mild（轻度）、moderate（中度）、severe（重度）
    severity: {
        type: String,
        enum: ['mild', 'moderate', 'severe'],
        required: true,
    },

    // 发生日期
    occurrenceDate: {
        type: Date,
        required: true,
        default: Date.now,
    },

    // 持续时间（天数）
    duration: Number,

    // 详细描述
    description: String,

    // 处理措施
    management: String,

    // 是否已处理
    isManaged: {
        type: Boolean,
        default: false,
    },

    // 处理时间
    managedAt: Date,

    // 是否已推送宣教内容
    educationPushed: {
        type: Boolean,
        default: false,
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

module.exports = mongoose.model('AdverseEvent', adverseEventSchema);
