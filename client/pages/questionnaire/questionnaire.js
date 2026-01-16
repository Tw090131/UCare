// pages/questionnaire/questionnaire.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    questionnaires: [],
  },

  onLoad() {
    this.loadQuestionnaires();
  },

  // 加载可用问卷
  async loadQuestionnaires() {
    wx.showLoading({ title: '加载中...' });

    try {
      const questionnaires = await app.request({ url: '/questionnaires/available' });
      this.setData({
        questionnaires: questionnaires || [],
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },

  // 开始答题
  startQuestionnaire(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/questionnaire/detail?id=${id}`,
    });
  },
});
