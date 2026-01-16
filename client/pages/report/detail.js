// pages/report/detail.js
const app = getApp();
const { showToast } = require('../../utils/util');

Page({
  data: {
    report: null,
  },

  onLoad(options) {
    if (options.id) {
      this.loadReport(options.id);
    }
  },

  // 加载报告详情
  async loadReport(id) {
    wx.showLoading({ title: '加载中...' });

    try {
      const report = await app.request({ url: `/reports/${id}` });
      this.setData({
        report,
      });
    } catch (error) {
      showToast('加载失败');
      console.error(error);
    } finally {
      wx.hideLoading();
    }
  },
});
