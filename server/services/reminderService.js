const Reminder = require('../models/Reminder');
const Treatment = require('../models/Treatment');
const moment = require('moment');

// 检查并发送提醒
const checkAndSendReminders = async () => {
    try {
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // 查找需要发送的提醒（提前24小时和当天）
        const reminders = await Reminder.find({
            status: 'pending',
            reminderTime: {
                $gte: now,
                $lte: tomorrow,
            },
        }).populate('patientId', 'openid');

        for (const reminder of reminders) {
            // TODO: 实际发送微信订阅消息
            // await sendWxSubscribeMessage(reminder.patientId.openid, reminder);

            reminder.status = 'sent';
            reminder.sentAt = new Date();
            await reminder.save();

            console.log(`提醒已发送: ${reminder.title} - 患者: ${reminder.patientId.name}`);
        }

        // 处理重复提醒（如每日服药提醒）
        await processRecurringReminders();
    } catch (error) {
        console.error('检查提醒失败:', error);
    }
};

// 处理重复提醒
const processRecurringReminders = async () => {
    try {
        const reminders = await Reminder.find({
            'repeatRule.enabled': true,
            status: { $in: ['pending', 'sent'] },
        });

        const now = new Date();
        const today = moment(now).format('YYYY-MM-DD');

        for (const reminder of reminders) {
            if (reminder.repeatRule.frequency === 'daily') {
                // 检查今天是否已经发送过
                const lastSent = reminder.sentAt ? moment(reminder.sentAt).format('YYYY-MM-DD') : null;

                if (lastSent !== today) {
                    // 检查是否到了提醒时间
                    const times = reminder.repeatRule.times || [];
                    const currentTime = moment(now).format('HH:mm');

                    for (const time of times) {
                        if (currentTime >= time) {
                            // 检查今天这个时间点是否已经发送
                            const checkInToday = reminder.checkIns.find(
                                c => moment(c.date).format('YYYY-MM-DD') === today && moment(c.time).format('HH:mm') === time
                            );

                            if (!checkInToday) {
                                // 创建新的提醒记录
                                const newReminder = new Reminder({
                                    patientId: reminder.patientId,
                                    treatmentId: reminder.treatmentId,
                                    reminderType: reminder.reminderType,
                                    title: reminder.title,
                                    content: reminder.content,
                                    reminderTime: moment(`${today} ${time}`).toDate(),
                                    status: 'pending',
                                });

                                await newReminder.save();
                            }
                        }
                    }
                }
            }
        }
    } catch (error) {
        console.error('处理重复提醒失败:', error);
    }
};

// 根据治疗周期创建提醒
const createTreatmentReminders = async (treatment) => {
    try {
        const reminders = [];

        // 为每个周期创建提醒
        for (const cycle of treatment.cycles) {
            if (cycle.status === 'scheduled') {
                // 提前1天提醒
                const advanceDate = new Date(cycle.scheduledDate);
                advanceDate.setDate(advanceDate.getDate() - 1);

                const advanceReminder = new Reminder({
                    patientId: treatment.patientId,
                    treatmentId: treatment._id,
                    reminderType: 'treatment',
                    title: `治疗提醒：${treatment.regimenName}`,
                    content: `明天是您的第${cycle.cycleNumber}周期治疗日，请按时前往医院。`,
                    reminderTime: advanceDate,
                    advanceHours: 24,
                });

                reminders.push(advanceReminder);

                // 当天提醒
                const sameDayReminder = new Reminder({
                    patientId: treatment.patientId,
                    treatmentId: treatment._id,
                    reminderType: 'treatment',
                    title: `治疗提醒：${treatment.regimenName}`,
                    content: `今天是您的第${cycle.cycleNumber}周期治疗日，请按时前往医院。`,
                    reminderTime: cycle.scheduledDate,
                    advanceHours: 0,
                });

                reminders.push(sameDayReminder);
            }
        }

        await Reminder.insertMany(reminders);
        return reminders;
    } catch (error) {
        console.error('创建治疗提醒失败:', error);
        throw error;
    }
};

// 创建服药提醒
const createMedicationReminder = async (patientId, treatmentId, medicationName, times) => {
    try {
        const reminder = new Reminder({
            patientId,
            treatmentId,
            reminderType: 'medication',
            title: `服药提醒：${medicationName}`,
            content: `今天是您的【${medicationName}】服药日，请按医嘱服用。如有不适，可在小程序中记录。`,
            reminderTime: new Date(),
            repeatRule: {
                enabled: true,
                frequency: 'daily',
                times: times || ['08:00', '20:00'],
            },
        });

        await reminder.save();
        return reminder;
    } catch (error) {
        console.error('创建服药提醒失败:', error);
        throw error;
    }
};

// 服药打卡
const checkInMedication = async (reminderId, status = 'taken', notes = '') => {
    try {
        const reminder = await Reminder.findById(reminderId);

        if (!reminder) {
            throw new Error('提醒不存在');
        }

        const now = new Date();
        const today = moment(now).format('YYYY-MM-DD');

        // 检查今天是否已经打卡
        const existingCheckIn = reminder.checkIns.find(
            c => moment(c.date).format('YYYY-MM-DD') === today
        );

        if (existingCheckIn) {
            existingCheckIn.status = status;
            existingCheckIn.time = now;
            existingCheckIn.notes = notes;
        } else {
            reminder.checkIns.push({
                date: now,
                time: now,
                status,
                notes,
            });

            // 更新连续服药天数
            if (status === 'taken') {
                reminder.consecutiveDays += 1;
            } else {
                reminder.consecutiveDays = 0;
            }
        }

        await reminder.save();
        return reminder;
    } catch (error) {
        console.error('服药打卡失败:', error);
        throw error;
    }
};

module.exports = {
    checkAndSendReminders,
    createTreatmentReminders,
    createMedicationReminder,
    checkInMedication,
};
