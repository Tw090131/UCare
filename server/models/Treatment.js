const mongoose = require('mongoose');

const treatmentSchema = new mongoose.Schema({
    // 关联患者
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    // 治疗类型：chemotherapy（化疗）、endocrine（内分泌）、targeted（靶向）
    treatmentType: {
        type: String,
        enum: ['chemotherapy', 'endocrine', 'targeted'],
        required: true,
    },

    // 方案名称
    regimenName: {
        type: String,
        required: true,
    },

    // 总周期数
    totalCycles: {
        type: Number,
        required: true,
        min: 1,
    },

    // 当前周期（自动计算）
    currentCycle: {
        type: Number,
        default: 1,
        min: 1,
    },

    // 每周期给药日期（相对于周期开始日期的偏移天数）
    administrationDay: {
        type: Number,
        default: 0, // 0表示周期开始当天
    },

    // 周期长度（天数）
    cycleLength: {
        type: Number,
        required: true,
        default: 21, // 默认21天一个周期
    },

    // 开始日期
    startDate: {
        type: Date,
        required: true,
    },

    // 预计结束日期
    expectedEndDate: Date,

    // 实际结束日期
    actualEndDate: Date,

    // 周期状态：active（进行中）、completed（已完成）、delayed（已延期）、paused（暂停）
    status: {
        type: String,
        enum: ['active', 'completed', 'delayed', 'paused'],
        default: 'active',
    },

    // 延期信息
    delays: [{
        cycleNumber: Number,
        originalDate: Date,
        delayedDate: Date,
        reason: String,
        createdAt: {
            type: Date,
            default: Date.now,
        },
    }],

    // 周期详情
    cycles: [{
        cycleNumber: {
            type: Number,
            required: true,
        },
        scheduledDate: Date, // 计划给药日期
        actualDate: Date, // 实际给药日期
        status: {
            type: String,
            enum: ['scheduled', 'completed', 'delayed', 'missed'],
            default: 'scheduled',
        },
        notes: String,
    }],

    // 创建者（护士/管理员）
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

// 计算当前周期和下次治疗日期
treatmentSchema.methods.calculateCurrentCycle = function () {
    if (this.status === 'completed') {
        return this.totalCycles;
    }

    const now = new Date();
    const startDate = new Date(this.startDate);
    const daysDiff = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
    const calculatedCycle = Math.floor(daysDiff / this.cycleLength) + 1;

    return Math.min(calculatedCycle, this.totalCycles);
};

treatmentSchema.methods.getNextTreatmentDate = function () {
    const currentCycle = this.calculateCurrentCycle();
    if (currentCycle > this.totalCycles) {
        return null; // 治疗已完成
    }

    const startDate = new Date(this.startDate);
    const cycleStartDate = new Date(startDate);
    cycleStartDate.setDate(startDate.getDate() + (currentCycle - 1) * this.cycleLength);

    const nextDate = new Date(cycleStartDate);
    nextDate.setDate(cycleStartDate.getDate() + this.administrationDay);

    return nextDate;
};

module.exports = mongoose.model('Treatment', treatmentSchema);
