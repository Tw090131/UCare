// pages/treatment/treatment.js
const app = getApp();
const { formatTime, getTreatmentTypeName, showToast } = require('../../utils/util');

Page({
  data: {
    treatments: [],
    currentView: 'timeline', // timeline 或 calendar
    selectedDate: null,
  },

  onLoad() {
    this.loadTreatments();
  },

  onShow() {
    this.loadTreatments();
  },

  // 加载治疗周期
  async loadTreatments() {
    wx.showLoading({ title: '加载中...' });

    try {
      const treatments = await app.request({ url: '/treatments' });
      
      // 处理数据
      const processedTreatments = treatments.map(treatment => {
        const currentCycle = treatment.calculatedCurrentCycle || treatment.currentCycle;
        const nextDate = treatment.nextTreatmentDate;
        
        return {
          ...treatment,
          currentCycle,
          nextDate: nextDate ? formatTime(new Date(nextDate), 'YYYY-MM-DD') : null,
          typeName: getTreatmentTypeName(treatment.treatmentType),
        };
      });

      this.setData({
        treatments: processedTreatments,
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 切换视图
  switchView(e) {
    const view = e.currentTarget.dataset.view;
    this.setData({
      currentView: view,
    });
  },

  // 查看周期详情
  viewCycleDetail(e) {
    const treatmentId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/treatment/detail?id=${treatmentId}`,
    });
  },
});
