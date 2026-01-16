// pages/index/index.js
const app = getApp();
const { formatTime, showToast } = require('../../utils/util');

Page({
    data: {
        userInfo: null,
        treatments: [],
        reminders: [],
        adverseEvents: [],
        recommendedEducations: [],
        stats: {
            treatmentRate: 0,
            medicationRate: 0,
            consecutiveDays: 0,
        },
    },

    onLoad() {
        this.checkLogin();
    },

    onShow() {
        if (app.globalData.token) {
            this.loadData();
        }
    },

    // 检查登录
    checkLogin() {
        if (!app.globalData.token) {
            app.wxLogin()
                .then(() => {
                    this.loadData();
                })
                .catch((err) => {
                    showToast('登录失败，请重试');
                });
        } else {
            this.loadData();
        }
    },

    // 加载数据
    async loadData() {
        wx.showLoading({ title: '加载中...' });

        try {
            // 并行加载数据
            const [treatments, reminders, adverseEvents, educations] = await Promise.all([
                app.request({ url: '/treatments' }),
                app.request({ url: '/reminders', data: { status: 'pending' } }),
                app.request({ url: '/adverse-events', data: { limit: 5 } }),
                app.request({ url: '/educations/recommended' }),
            ]);

            this.setData({
                treatments: treatments || [],
                reminders: reminders || [],
                adverseEvents: adverseEvents || [],
                recommendedEducations: educations || [],
                userInfo: app.globalData.userInfo,
            });

            // 计算统计数据
            this.calculateStats();
        } catch (error) {
            showToast('加载数据失败');
            console.error(error);
        } finally {
            wx.hideLoading();
        }
    },

    // 计算统计数据
    calculateStats() {
        // TODO: 从报告接口获取统计数据
        // 这里暂时使用模拟数据
    },

    // 跳转到治疗周期
    goToTreatment() {
        wx.switchTab({
            url: '/pages/treatment/treatment',
        });
    },

    // 跳转到提醒
    goToReminder() {
        wx.navigateTo({
            url: '/pages/reminder/reminder',
        });
    },

    // 跳转到不良反应
    goToAdverse() {
        wx.navigateTo({
            url: '/pages/adverse/adverse',
        });
    },

    // 跳转到宣教列表
    goToEducation() {
        wx.switchTab({
            url: '/pages/education/education',
        });
    },

    // 跳转到宣教详情
    goToEducationDetail(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({
            url: `/pages/education/detail?id=${id}`,
        });
    },

    // 跳转到问卷
    goToQuestionnaire() {
        wx.navigateTo({
            url: '/pages/questionnaire/questionnaire',
        });
    },

    // 跳转到报告
    goToReport() {
        wx.navigateTo({
            url: '/pages/report/report',
        });
    },
});
