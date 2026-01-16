const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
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

    // 提醒类型：treatment（治疗提醒）、medication（服药提醒）、followup（随访提醒）
    reminderType: {
        type: String,
        enum: ['treatment', 'medication', 'followup'],
        required: true,
    },

    // 提醒标题
    title: {
        type: String,
        required: true,
    },

    // 提醒内容
    content: {
        type: String,
        required: true,
    },

    // 提醒时间
    reminderTime: {
        type: Date,
        required: true,
    },

    // 提前提醒时间（小时）
    advanceHours: {
        type: Number,
        default: 24, // 默认提前24小时
    },

    // 重复规则（用于服药提醒）
    repeatRule: {
        enabled: {
            type: Boolean,
            default: false,
        },
        frequency: {
            type: String,
            enum: ['daily', 'weekly', 'custom'],
        },
        times: [String], // 每天的具体时间，如 ["08:00", "20:00"]
        daysOfWeek: [Number], // 每周的哪几天，0-6（周日-周六）
    },

    // 状态：pending（待发送）、sent（已发送）、completed（已完成）、cancelled（已取消）
    status: {
        type: String,
        enum: ['pending', 'sent', 'completed', 'cancelled'],
        default: 'pending',
    },

    // 是否已读
    isRead: {
        type: Boolean,
        default: false,
    },

    // 打卡记录（用于服药提醒）
    checkIns: [{
        date: Date,
        time: Date,
        status: {
            type: String,
            enum: ['taken', 'missed', 'delayed'],
        },
        notes: String,
    }],

    // 连续服药天数
    consecutiveDays: {
        type: Number,
        default: 0,
    },

    // 发送记录
    sentAt: Date,
    readAt: Date,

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

module.exports = mongoose.model('Reminder', reminderSchema);
